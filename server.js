'use strict';
/*
  MO Folio (PlayerFolio + StudentFolio) - koi bhi npm package nahi chahiye.
  Sirf Node.js ke apne built-in modules use hote hain.
*/
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const V = require('./views');
const VS = require('./student');
const viewFor = (prof) => (prof && prof.kind === 'student' ? VS : V);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || __dirname;
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const PUBLIC_DIR = path.join(__dirname, 'public');
const DEFAULT_ADMIN_PASS = 'ChangeMe123!';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || DEFAULT_ADMIN_PASS;
const MAX_BODY = 52 * 1024 * 1024; // photo + CV + video ek saath
const MAX_FILE = 8 * 1024 * 1024; // photo / CV: 8 MB
const MAX_VIDEO = 30 * 1024 * 1024; // video: 30 MB
const TEMPLATES = ['classic', 'bold', 'minimal', 'card'];

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Secret (sessions ke liye) ----------
let SECRET = process.env.SESSION_SECRET;
if (!SECRET) {
  const f = path.join(DATA_DIR, '.session-secret');
  try { SECRET = fs.readFileSync(f, 'utf8').trim(); } catch (e) { /* new */ }
  if (!SECRET) {
    SECRET = crypto.randomBytes(32).toString('hex');
    try { fs.writeFileSync(f, SECRET, { mode: 0o600 }); } catch (e) { /* ignore */ }
  }
}

// ---------- Passwords ----------
function hashPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return 's1:' + salt + ':' + crypto.scryptSync(pw, salt, 64).toString('hex');
}
function checkPw(pw, stored) {
  if (!stored || !stored.startsWith('s1:')) return false;
  const [, salt, hash] = stored.split(':');
  const a = crypto.scryptSync(pw, salt, 64);
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- Database ----------
const db = new DatabaseSync(path.join(DATA_DIR, 'playerfolio.db'));
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'player',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS reset_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  username TEXT NOT NULL,
  note TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  handled INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS help_threads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT DEFAULT '',
  closed INTEGER DEFAULT 0,
  waiting INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  last_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS help_msgs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id INTEGER NOT NULL,
  from_admin INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT DEFAULT '',
  photo TEXT DEFAULT '',
  position TEXT DEFAULT '',
  age TEXT DEFAULT '',
  weight_kg TEXT DEFAULT '',
  height_cm TEXT DEFAULT '',
  foot TEXT DEFAULT '',
  sport TEXT DEFAULT '',
  jersey TEXT DEFAULT '',
  whatsapp TEXT DEFAULT '',
  whatsapp_msg TEXT DEFAULT 'Hello, I saw your profile and would like to connect.',
  instagram TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  location TEXT DEFAULT '',
  cv_pdf TEXT DEFAULT '',
  video TEXT DEFAULT '',
  highlights TEXT DEFAULT '',
  career TEXT DEFAULT '',
  achievements TEXT DEFAULT '',
  strengths TEXT DEFAULT '',
  template TEXT DEFAULT 'classic'
);
`);
// Purane database ko naye columns de do (data nahi mitega)
{
  const have = db.prepare('PRAGMA table_info(profiles)').all().map((c) => c.name);
  const add = [['club', "TEXT DEFAULT ''"], ['nationality', "TEXT DEFAULT ''"], ['bio', "TEXT DEFAULT ''"], ['views', 'INTEGER DEFAULT 0'], ['sport', "TEXT DEFAULT ''"], ['video', "TEXT DEFAULT ''"],
    ['year_of_study', "TEXT DEFAULT ''"], ['cgpa', "TEXT DEFAULT ''"], ['city', "TEXT DEFAULT ''"], ['linkedin', "TEXT DEFAULT ''"], ['github', "TEXT DEFAULT ''"], ['portfolio', "TEXT DEFAULT ''"],
    ['education', "TEXT DEFAULT ''"], ['skills', "TEXT DEFAULT ''"], ['projects', "TEXT DEFAULT ''"], ['certificates', "TEXT DEFAULT ''"], ['extracurricular', "TEXT DEFAULT ''"], ['cert_pdf', "TEXT DEFAULT ''"],
    ['kind', "TEXT DEFAULT 'player'"], ['dob', "TEXT DEFAULT ''"], ['gender', "TEXT DEFAULT ''"], ['languages', "TEXT DEFAULT ''"], ['hobbies', "TEXT DEFAULT ''"], ['address', "TEXT DEFAULT ''"],
    ['decl_on', "TEXT DEFAULT ''"], ['decl_text', "TEXT DEFAULT ''"], ['decl_place', "TEXT DEFAULT ''"], ['decl_date', "TEXT DEFAULT ''"], ['signature', "TEXT DEFAULT ''"]];
  for (const [c, def] of add) if (!have.includes(c)) db.exec(`ALTER TABLE profiles ADD COLUMN ${c} ${def}`);
}

// ---------- Admin account ----------
{
  const admin = db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get();
  if (!admin) {
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)').run(ADMIN_USER, hashPw(ADMIN_PASS), 'admin');
    console.log('Admin created. Username:', ADMIN_USER);
  } else if (!String(admin.password_hash).startsWith('s1:')) {
    // Purane version ka password format alag tha, isliye admin ka password ADMIN_PASS se dobara set hota hai
    db.prepare('UPDATE users SET password_hash = ?, username = ? WHERE id = ?').run(hashPw(ADMIN_PASS), ADMIN_USER, admin.id);
    console.log('Admin password reset from ADMIN_PASS (old format).');
  }
  // Password kho jaye to: RESET_ADMIN=1 aur naya ADMIN_PASS (8+ akshar) set karke site chalao, phir RESET_ADMIN hata do
  if (admin && ['1', 'yes', 'true'].includes(String(process.env.RESET_ADMIN || '').toLowerCase())) {
    if (!process.env.ADMIN_PASS || process.env.ADMIN_PASS.length < 8 || process.env.ADMIN_PASS === DEFAULT_ADMIN_PASS) {
      console.log('RESET_ADMIN ignore hua: ADMIN_PASS naya hona chahiye (kam se kam 8 akshar, ChangeMe123! nahi).');
    } else {
      db.prepare('UPDATE users SET password_hash = ?, username = ?, active = 1 WHERE id = ?').run(hashPw(ADMIN_PASS), ADMIN_USER, admin.id);
      console.log('ADMIN PASSWORD RESET ho gaya. Ab Render/PC se RESET_ADMIN hata do, warna har restart par password dobara yahi set hoga.');
    }
  }
}

// ---------- Helpers ----------
const MIME = {
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

function clip(v, n) { return String(v == null ? '' : v).replace(/\r\n/g, '\n').trim().slice(0, n); }
function isHttp(u) { return /^https?:\/\/[^\s]+$/i.test(u); }

function makeSlug(text) {
  const base = String(text || 'player').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'player';
  let slug = base, n = 1;
  while (db.prepare('SELECT 1 FROM profiles WHERE slug = ?').get(slug)) { n += 1; slug = base + '-' + n; }
  return slug;
}

function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function sign(s) { return crypto.createHmac('sha256', SECRET).update(s).digest('base64url'); }
function isHttps(req) { return req.headers['x-forwarded-proto'] === 'https' || !!req.socket.encrypted; }
function cookieStr(req, name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` + (isHttps(req) ? '; Secure' : '');
}
function makeSession(userId) {
  const payload = Buffer.from(JSON.stringify({ u: userId, e: Date.now() + 7 * 864e5 })).toString('base64url');
  return payload + '.' + sign(payload);
}
function readSession(req) {
  const raw = parseCookies(req).sid;
  if (!raw) return null;
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return null;
  const good = sign(payload);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  let data;
  try { data = JSON.parse(Buffer.from(payload, 'base64url').toString()); } catch (e) { return null; }
  if (!data || data.e < Date.now()) return null;
  const u = db.prepare('SELECT id, username, role, active FROM users WHERE id = ?').get(data.u);
  if (!u || !u.active) return null;
  return { id: Number(u.id), username: u.username, role: u.role };
}

function baseUrl(req) {
  const proto = isHttps(req) ? 'https' : 'http';
  return proto + '://' + (req.headers.host || 'localhost');
}

function send(res, status, body, headers) {
  const h = Object.assign({
    'Content-Type': 'text/html; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  }, headers || {});
  res.writeHead(status, h);
  res.end(body);
}
function redirect(res, loc, extraHeaders) {
  res.writeHead(302, Object.assign({ Location: loc }, extraHeaders || {}));
  res.end();
}

async function readBody(req) {
  const len = Number(req.headers['content-length'] || 0);
  if (len > MAX_BODY) throw Object.assign(new Error('Upload bahut bada hai (max 52 MB)'), { code: 'TOO_BIG' });
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY) throw Object.assign(new Error('Upload bahut bada hai (max 52 MB)'), { code: 'TOO_BIG' });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}
// Form (urlencoded ya multipart) ko Node ke apne parser se padhte hain
async function readForm(req) {
  const buf = await readBody(req);
  const ct = req.headers['content-type'] || 'application/x-www-form-urlencoded';
  const fd = await new Request('http://local/', { method: 'POST', headers: { 'content-type': ct }, body: buf }).formData();
  const fields = {}, files = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v === 'string') fields[k] = v;
    else if (v && v.size > 0) files[k] = v;
  }
  return { fields, files };
}

function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: '.jpg', kind: 'image' };
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: '.png', kind: 'image' };
  if (buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return { ext: '.webp', kind: 'image' };
  if (buf.length > 5 && buf.slice(0, 5).toString() === '%PDF-') return { ext: '.pdf', kind: 'pdf' };
  if (buf.length > 12 && buf.slice(4, 8).toString() === 'ftyp') return { ext: buf.slice(8, 12).toString() === 'qt  ' ? '.mov' : '.mp4', kind: 'video' };
  if (buf.length > 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return { ext: '.webm', kind: 'video' };
  return null;
}
async function saveUpload(file, wantKind) {
  if (wantKind === 'video' ? file.size > MAX_VIDEO : file.size > MAX_FILE) throw new Error(wantKind === 'video' ? 'Video 30 MB se badi hai. Chhoti video lo ya YouTube link do' : 'File 8 MB se badi hai');
  const buf = Buffer.from(await file.arrayBuffer());
  const t = sniff(buf);
  if (!t || t.kind !== wantKind) throw new Error(wantKind === 'image' ? 'Photo JPG, PNG ya WEBP honi chahiye' : wantKind === 'video' ? 'Video MP4, WebM ya MOV honi chahiye' : 'CV sirf PDF file ho sakti hai');
  const name = Date.now() + '-' + crypto.randomBytes(5).toString('hex') + t.ext;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return name;
}
function removeUpload(name) {
  if (!name) return;
  try { fs.unlinkSync(path.join(UPLOAD_DIR, path.basename(name))); } catch (e) { /* ignore */ }
}

function serveFile(req, res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, V.notFound());
    const ext = path.extname(file).toLowerCase();
    const h = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cache,
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff'
    };
    // Video ke liye Range support (iPhone/Safari ko zaroori hai)
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
      let end = m[1] && m[2] ? Number(m[2]) : st.size - 1;
      end = Math.min(end, st.size - 1);
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
      res.writeHead(206, Object.assign(h, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 }));
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, Object.assign(h, { 'Content-Length': st.size }));
    fs.createReadStream(file).pipe(res);
  });
}

// Login par zyada galat koshish rokne ke liye
const attempts = new Map();
function tooMany(ip) {
  const a = attempts.get(ip);
  return a && a.until > Date.now() && a.n >= 8;
}
function failed(ip) {
  const a = attempts.get(ip);
  if (!a || a.until < Date.now()) attempts.set(ip, { n: 1, until: Date.now() + 10 * 60 * 1000 });
  else a.n += 1;
}

// Chhota rate limiter: key par windowMs mein max se zyada hit hon to true
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.until < now) { hits.set(key, { n: 1, until: now + windowMs }); return false; }
  h.n += 1;
  return h.n > max;
}
function clientIp(req) {
  return req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress;
}

// Link: poora https link ya (domain.com/...) chalega, aur username handle bhi (LinkedIn/GitHub ke liye alag banega)
function cleanLink(v, n) {
  v = clip(v, n || 200);
  if (!v) return '';
  if (/^https?:\/\/[^\s]+$/i.test(v)) return v;
  if (/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(\/[^\s]*)?$/.test(v)) return 'https://' + v;
  return '';
}
function cleanHandle(v) { return clip(v, 150).replace(/^@/, ''); }
function studentFromForm(f, cur, photoName, cvName, videoName, certName, signName) {
  const tpl = TEMPLATES.includes(f.template) ? f.template : cur.template || 'classic';
  const hl = clip(f.highlights, 300);
  const li = clip(f.linkedin, 200), gh = clip(f.github, 200);
  return {
    name: clip(f.name, 80), photo: photoName, age: clip(f.age, 3),
    position: clip(f.position, 80), club: clip(f.club, 100), year_of_study: clip(f.year_of_study, 30),
    cgpa: clip(f.cgpa, 20), city: clip(f.city, 60),
    bio: clip(f.bio, 600), whatsapp: clip(f.whatsapp, 20), whatsapp_msg: clip(f.whatsapp_msg, 200),
    instagram: cleanHandle(f.instagram), phone: clip(f.phone, 20), email: clip(f.email, 120),
    linkedin: /^https?:\/\//i.test(li) ? cleanLink(li) : cleanHandle(li).replace(/^.*linkedin\.com\/in\//i, '').replace(/[^A-Za-z0-9._%-]/g, ''),
    github: /^https?:\/\//i.test(gh) ? cleanLink(gh) : cleanHandle(gh).replace(/^.*github\.com\//i, '').replace(/[^A-Za-z0-9._-]/g, ''),
    portfolio: cleanLink(f.portfolio, 200),
    cv_pdf: cvName, cert_pdf: certName, video: videoName, highlights: isHttp(hl) ? hl : '',
    education: clip(f.education, 2000), skills: clip(f.skills, 1000), projects: clip(f.projects, 3000),
    career: clip(f.career, 3000), certificates: clip(f.certificates, 2000),
    achievements: clip(f.achievements, 3000), extracurricular: clip(f.extracurricular, 2000),
    dob: /^\d{4}-\d{2}-\d{2}$/.test(f.dob || '') ? f.dob : '', gender: ['Male', 'Female', 'Other', 'Prefer not to say'].includes(f.gender) ? f.gender : '',
    nationality: clip(f.nationality, 60), languages: clip(f.languages, 200), hobbies: clip(f.hobbies, 300), address: clip(f.address, 300),
    decl_on: f.decl_on === '1' ? '1' : '', decl_text: clip(f.decl_text, 400), decl_place: clip(f.decl_place, 60),
    decl_date: /^\d{4}-\d{2}-\d{2}$/.test(f.decl_date || '') ? f.decl_date : '', signature: signName,
    template: tpl
  };
}
function playerFromForm(f, cur, photoName, cvName, videoName) {
  const tpl = TEMPLATES.includes(f.template) ? f.template : cur.template || 'classic';
  const hl = clip(f.highlights, 300);
  return {
    name: clip(f.name, 80), photo: photoName, position: clip(f.position, 60), age: clip(f.age, 3),
    weight_kg: clip(f.weight_kg, 6), height_cm: clip(f.height_cm, 6),
    sport: clip(f.sport, 30),
    foot: ['Right', 'Left', 'Both'].includes(f.foot) ? f.foot : '',
    jersey: clip(f.jersey, 3), club: clip(f.club, 80), nationality: clip(f.nationality, 60),
    bio: clip(f.bio, 600), whatsapp: clip(f.whatsapp, 20), whatsapp_msg: clip(f.whatsapp_msg, 200),
    instagram: clip(f.instagram, 150), phone: clip(f.phone, 20), email: clip(f.email, 120),
    location: clip(f.location, 300), cv_pdf: cvName, video: videoName, highlights: isHttp(hl) ? hl : '',
    career: clip(f.career, 3000), achievements: clip(f.achievements, 3000), strengths: clip(f.strengths, 1500),
    template: tpl
  };
}
function updateProfile(userId, data) {
  const keys = Object.keys(data);
  db.prepare(`UPDATE profiles SET ${keys.map((k) => k + ' = ?').join(', ')} WHERE user_id = ?`).run(...keys.map((k) => data[k]), userId);
}
async function handleProfileSave(req, userId) {
  const cur = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId);
  if (!cur) return { ok: false, error: 'Profile nahi mila' };
  const { fields, files } = await readForm(req);
  const isStu = cur.kind === 'student';
  let photo = cur.photo, cv = cur.cv_pdf, video = cur.video || '', cert = cur.cert_pdf || '', sign = cur.signature || '';
  try {
    if (files.photo) { const n = await saveUpload(files.photo, 'image'); removeUpload(photo); photo = n; }
    if (files.cv_pdf) { const n = await saveUpload(files.cv_pdf, 'pdf'); removeUpload(cv); cv = n; }
    if (isStu && files.signature) { const n = await saveUpload(files.signature, 'image'); removeUpload(sign); sign = n; }
    else if (isStu && fields.remove_signature === '1' && sign) { removeUpload(sign); sign = ''; }
    if (isStu && files.cert_pdf) { const n = await saveUpload(files.cert_pdf, 'pdf'); removeUpload(cert); cert = n; }
    else if (isStu && fields.remove_cert === '1' && cert) { removeUpload(cert); cert = ''; }
    if (files.video) { const n = await saveUpload(files.video, 'video'); removeUpload(video); video = n; }
    else if (fields.remove_video === '1' && video) { removeUpload(video); video = ''; }
  } catch (e) { return { ok: false, error: e.message }; }
  updateProfile(userId, isStu ? studentFromForm(fields, cur, photo, cv, video, cert, sign) : playerFromForm(fields, cur, photo, cv, video));
  return { ok: true };
}

function vcard(p, url) {
  const e = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
  const who = p.kind === 'student' ? 'Student' : 'Player';
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + e(p.name || who), 'N:;' + e(p.name || who) + ';;;'];
  if (p.club) lines.push('ORG:' + e(p.club));
  const title = (p.kind === 'student' ? [p.position, p.year_of_study] : [p.sport, p.position]).filter(Boolean).join(' - ');
  if (title) lines.push('TITLE:' + e(title));
  if (p.phone) lines.push('TEL;TYPE=CELL:' + e(p.phone));
  if (p.email) lines.push('EMAIL:' + e(p.email));
  lines.push('URL:' + url, 'END:VCARD');
  return lines.join('\r\n') + '\r\n';
}

// ---------- Routes ----------
async function route(req, res) {
  const url = new URL(req.url, 'http://local');
  const p = decodeURI(url.pathname).replace(/\/+$/, '') || '/';
  const method = req.method;
  const user = readSession(req);
  const q = url.searchParams;
  const ctx = { user };

  if (p === '/healthz') return send(res, 200, 'ok', { 'Content-Type': 'text/plain' });

  // Static files
  if (method === 'GET' && p.startsWith('/static/')) {
    const f = path.join(PUBLIC_DIR, path.basename(p));
    return serveFile(req, res, f, 'public, max-age=300');
  }
  if (method === 'GET' && p.startsWith('/uploads/')) {
    return serveFile(req, res, path.join(UPLOAD_DIR, path.basename(p)), 'public, max-age=86400');
  }

  if (p === '/' && method === 'GET') {
    if (user) return redirect(res, user.role === 'admin' ? '/admin' : '/dashboard');
    return send(res, 200, V.home(ctx));
  }

  // ----- Login / logout -----
  if (p === '/login' && method === 'GET') {
    if (user) return redirect(res, user.role === 'admin' ? '/admin' : '/dashboard');
    return send(res, 200, V.login(ctx, { msg: q.get('msg') }));
  }
  if (p === '/login' && method === 'POST') {
    const ip = req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress;
    if (tooMany(ip)) return send(res, 429, V.login(ctx, { error: 'Bahut zyada koshish. 10 minute baad dobara try karo.' }));
    const { fields } = await readForm(req);
    const u = db.prepare('SELECT * FROM users WHERE username = ?').get(clip(fields.username, 60));
    if (!u || !checkPw(String(fields.password || ''), u.password_hash)) {
      failed(ip);
      return send(res, 401, V.login(ctx, { error: 'Username ya password galat hai' }));
    }
    if (!u.active) return send(res, 403, V.login(ctx, { error: 'Ye account band (deactivated) hai. Admin se baat karo.' }));
    attempts.delete(ip);
    return redirect(res, u.role === 'admin' ? '/admin' : '/dashboard', { 'Set-Cookie': cookieStr(req, 'sid', makeSession(Number(u.id)), 7 * 86400) });
  }
  // ----- Help chat (phone number kisi ko nahi dikhta) -----
  if (p === '/help' && method === 'GET') return send(res, 200, V.help(ctx, {}));
  if (p === '/help' && method === 'POST') {
    if (limited('help:' + clientIp(req), 6, 60 * 60 * 1000)) return send(res, 429, V.help(ctx, { error: 'Bahut zyada chat. Thodi der baad try karo.' }));
    const { fields } = await readForm(req);
    const name = clip(fields.name, 60), msg = clip(fields.message, 600);
    if (!msg) return send(res, 400, V.help(ctx, { error: 'Pehle apna sandesh likho.' }));
    if (db.prepare('SELECT COUNT(*) AS c FROM help_threads WHERE closed = 0').get().c >= 500) return send(res, 503, V.help(ctx, { error: 'Abhi help busy hai. Baad mein try karo.' }));
    const code = crypto.randomBytes(8).toString('base64url').replace(/[^A-Za-z0-9]/g, 'x').slice(0, 10);
    const info = db.prepare('INSERT INTO help_threads (code, name) VALUES (?, ?)').run(code, name);
    db.prepare('INSERT INTO help_msgs (thread_id, from_admin, body) VALUES (?, 0, ?)').run(Number(info.lastInsertRowid), msg);
    return redirect(res, '/help/' + code);
  }
  const hm = p.match(/^\/help\/([A-Za-z0-9]{10})$/);
  if (hm) {
    const th = db.prepare('SELECT * FROM help_threads WHERE code = ?').get(hm[1]);
    if (!th) return send(res, 404, V.notFound());
    if (method === 'POST') {
      const { fields } = await readForm(req);
      const msg = clip(fields.message, 600);
      const n = db.prepare('SELECT COUNT(*) AS c FROM help_msgs WHERE thread_id = ?').get(th.id).c;
      if (th.closed) return redirect(res, '/help/' + th.code);
      if (msg && n < 80 && !limited('helpmsg:' + th.id, 12, 60 * 60 * 1000)) {
        db.prepare('INSERT INTO help_msgs (thread_id, from_admin, body) VALUES (?, 0, ?)').run(th.id, msg);
        db.prepare("UPDATE help_threads SET waiting = 1, last_at = CURRENT_TIMESTAMP WHERE id = ?").run(th.id);
      }
      return redirect(res, '/help/' + th.code);
    }
    const msgs = db.prepare('SELECT from_admin, body, created_at FROM help_msgs WHERE thread_id = ? ORDER BY id').all(th.id);
    return send(res, 200, V.helpThread(ctx, { th, msgs }), { 'Cache-Control': 'no-store' });
  }

  // ----- Password bhool gaye -----
  if (p === '/forgot' && method === 'GET') return send(res, 200, V.forgot(ctx, {}));
  if (p === '/forgot' && method === 'POST') {
    if (limited('forgot:' + clientIp(req), 5, 10 * 60 * 1000)) return send(res, 429, V.forgot(ctx, { error: 'Bahut zyada request. 10 minute baad dobara try karo.' }));
    const { fields } = await readForm(req);
    const username = clip(fields.username, 60), note = clip(fields.note, 100);
    const u = username ? db.prepare("SELECT id, username, active FROM users WHERE username = ? AND role = 'player'").get(username) : null;
    if (u && u.active) {
      const pending = db.prepare('SELECT 1 FROM reset_requests WHERE user_id = ? AND handled = 0').get(u.id);
      const total = db.prepare('SELECT COUNT(*) AS c FROM reset_requests WHERE handled = 0').get().c;
      if (!pending && total < 300) db.prepare('INSERT INTO reset_requests (user_id, username, note) VALUES (?, ?, ?)').run(u.id, u.username, note);
    }
    // Hamesha ek hi jawab: isse koi ye nahi jaan sakta ki username hai ya nahi
    return send(res, 200, V.forgot(ctx, { sent: true }));
  }
  if (p === '/logout') return redirect(res, '/login', { 'Set-Cookie': cookieStr(req, 'sid', '', 0) });

  // ----- Public profile (NFC tap) : sirf dekhne ke liye -----
  let m = p.match(/^\/p\/([a-z0-9-]+)(\/contact\.vcf)?$/);
  if (m && method === 'GET') {
    const row = db.prepare('SELECT profiles.*, users.active AS active FROM profiles JOIN users ON users.id = profiles.user_id WHERE profiles.slug = ?').get(m[1]);
    if (!row) return send(res, 404, V.notFound());
    if (!row.active) return send(res, 410, V.inactive());
    const pageUrl = baseUrl(req) + '/p/' + row.slug;
    if (m[2]) {
      return send(res, 200, vcard(row, pageUrl), {
        'Content-Type': 'text/vcard; charset=utf-8',
        'Content-Disposition': 'attachment; filename="' + (row.slug || 'profile') + '.vcf"'
      });
    }
    const headers = {};
    const seen = 'seen_' + row.slug;
    if (!user && !parseCookies(req)[seen]) {
      db.prepare('UPDATE profiles SET views = COALESCE(views, 0) + 1 WHERE id = ?').run(row.id);
      headers['Set-Cookie'] = `${seen}=1; Path=/; Max-Age=1800; SameSite=Lax`;
    }
    return send(res, 200, viewFor(row).profile(ctx, row, pageUrl), headers);
  }

  // ----- Login zaroori hai -----
  if (!user) {
    if (p.startsWith('/admin') || p === '/dashboard') return redirect(res, '/login');
    return send(res, 404, V.notFound());
  }

  // ----- Player/Student apna password badle -----
  if (p === '/dashboard/password' && method === 'POST') {
    if (user.role === 'admin') return redirect(res, '/admin');
    const { fields } = await readForm(req);
    const bad = (m) => redirect(res, '/dashboard?error=' + encodeURIComponent(m));
    if (limited('pw:' + user.id, 6, 10 * 60 * 1000)) return bad('Bahut zyada koshish. Thodi der baad try karo.');
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
    if (!checkPw(String(fields.old_password || ''), row.password_hash)) return bad('Purana password galat hai');
    const np = String(fields.new_password || '');
    if (np.length < 6) return bad('Naya password kam se kam 6 akshar ka ho');
    if (np !== String(fields.new_password2 || '')) return bad('Naya password dono baar same likho');
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPw(np), user.id);
    return redirect(res, '/dashboard?ok=' + encodeURIComponent('Password badal gaya'));
  }

  // ----- Player/Student dashboard -----
  if (p === '/dashboard') {
    if (user.role === 'admin') return redirect(res, '/admin');
    if (method === 'GET') {
      const prof = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(user.id);
      return send(res, 200, viewFor(prof).dashboard(ctx, { p: prof, action: '/dashboard', saved: q.get('saved') === '1', ok: q.get('ok'), error: q.get('error'), baseUrl: baseUrl(req) }));
    }
    if (method === 'POST') {
      let r;
      try { r = await handleProfileSave(req, user.id); } catch (e) { r = { ok: false, error: e.message }; }
      return redirect(res, '/dashboard?' + (r.ok ? 'saved=1' : 'error=' + encodeURIComponent(r.error)));
    }
  }

  // ----- Admin -----
  if (p.startsWith('/admin')) {
    if (user.role !== 'admin') return send(res, 403, V.errorPage(ctx, 'Sirf admin ke liye'));

    if (p === '/admin' && method === 'GET') {
      const players = db.prepare(`SELECT profiles.*, users.id AS id, users.username AS username, users.active AS active
        FROM users LEFT JOIN profiles ON profiles.user_id = users.id WHERE users.role = 'player' ORDER BY users.id DESC`).all();
      const resets = db.prepare(`SELECT r.id, r.user_id, r.username, r.note, r.created_at, profiles.name FROM reset_requests r
        LEFT JOIN profiles ON profiles.user_id = r.user_id WHERE r.handled = 0 ORDER BY r.id DESC`).all();
      const helps = db.prepare('SELECT * FROM help_threads WHERE closed = 0 ORDER BY waiting DESC, last_at DESC LIMIT 100').all();
      for (const h of helps) h.msgs = db.prepare('SELECT from_admin, body, created_at FROM help_msgs WHERE thread_id = ? ORDER BY id').all(h.id);
      const adminRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
      return send(res, 200, V.admin(ctx, {
        players, resets, helps, ok: q.get('ok'), error: q.get('error'), baseUrl: baseUrl(req),
        weakPassword: checkPw(DEFAULT_ADMIN_PASS, adminRow.password_hash)
      }));
    }
    if (method === 'POST') {
      const { fields } = await readForm(req);
      const back = (k, msg) => redirect(res, '/admin?' + k + '=' + encodeURIComponent(msg));
      if (p === '/admin/create') {
        const username = clip(fields.username, 40), password = String(fields.password || ''), name = clip(fields.name, 80);
        if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) return back('error', 'Username 3 se 40 letters/numbers ka ho (space nahi)');
        if (password.length < 6) return back('error', 'Password kam se kam 6 akshar ka ho');
        if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) return back('error', 'Ye username pehle se hai');
        const kind = fields.kind === 'student' ? 'student' : 'player';
        const info = db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)').run(username, hashPw(password), 'player');
        db.prepare('INSERT INTO profiles (user_id, slug, name, kind) VALUES (?, ?, ?, ?)').run(Number(info.lastInsertRowid), makeSlug(name || username), name, kind);
        return back('ok', (kind === 'student' ? 'Student' : 'Player') + ' account ban gaya: ' + username);
      }
      if (p === '/admin/mypassword') {
        const pw = String(fields.password || '');
        if (pw.length < 8) return back('error', 'Admin password kam se kam 8 akshar ka ho');
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPw(pw), user.id);
        return back('ok', 'Admin password badal gaya');
      }
      m = p.match(/^\/admin\/help\/(reply|close)\/(\d+)$/);
      if (m) {
        const tid = Number(m[2]);
        if (m[1] === 'close') { db.prepare('UPDATE help_threads SET closed = 1, waiting = 0 WHERE id = ?').run(tid); return back('ok', 'Chat band kar di'); }
        const msg = clip(fields.message, 600);
        if (!msg) return back('error', 'Jawab khali hai');
        db.prepare('INSERT INTO help_msgs (thread_id, from_admin, body) VALUES (?, 1, ?)').run(tid, msg);
        db.prepare('UPDATE help_threads SET waiting = 0, last_at = CURRENT_TIMESTAMP WHERE id = ?').run(tid);
        return back('ok', 'Jawab bhej diya');
      }
      m = p.match(/^\/admin\/reset-dismiss\/(\d+)$/);
      if (m) {
        db.prepare('UPDATE reset_requests SET handled = 1 WHERE id = ?').run(Number(m[1]));
        return back('ok', 'Request hata di');
      }
      m = p.match(/^\/admin\/(toggle|password|delete)\/(\d+)$/);
      if (m) {
        const id = Number(m[2]);
        const target = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'player'").get(id);
        if (!target) return back('error', 'Account nahi mila');
        if (m[1] === 'toggle') {
          db.prepare('UPDATE users SET active = 1 - active WHERE id = ?').run(id);
          return back('ok', 'Account status badal gaya');
        }
        if (m[1] === 'password') {
          const pw = String(fields.password || '');
          if (pw.length < 6) return back('error', 'Password kam se kam 6 akshar ka ho');
          db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPw(pw), id);
          db.prepare('UPDATE reset_requests SET handled = 1 WHERE user_id = ?').run(id);
          return back('ok', 'Password badal gaya. Ab use WhatsApp/call par naya password bata do.');
        }
        if (m[1] === 'delete') {
          const prof = db.prepare('SELECT photo, cv_pdf, video, cert_pdf, signature FROM profiles WHERE user_id = ?').get(id);
          if (prof) { removeUpload(prof.photo); removeUpload(prof.cv_pdf); removeUpload(prof.video); removeUpload(prof.cert_pdf); removeUpload(prof.signature); }
          db.prepare('DELETE FROM reset_requests WHERE user_id = ?').run(id);
          db.prepare('DELETE FROM profiles WHERE user_id = ?').run(id);
          db.prepare('DELETE FROM users WHERE id = ?').run(id);
          return back('ok', 'Account delete ho gaya');
        }
      }
    }
    m = p.match(/^\/admin\/edit\/(\d+)$/);
    if (m) {
      const id = Number(m[1]);
      if (method === 'GET') {
        const prof = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(id);
        if (!prof) return redirect(res, '/admin');
        return send(res, 200, viewFor(prof).dashboard(ctx, { p: prof, action: '/admin/edit/' + id, saved: q.get('saved') === '1', error: q.get('error'), baseUrl: baseUrl(req), isAdminEdit: true }));
      }
    }
    return send(res, 404, V.notFound());
  }

  return send(res, 404, V.notFound());
}

// Admin edit POST (multipart) ko alag se handle karne ke liye route ko wrap karte hain
const origRoute = route;
async function routeWrapper(req, res) {
  const pathOnly = (req.url || '').split('?')[0].replace(/\/+$/, '');
  const m = pathOnly.match(/^\/admin\/edit\/(\d+)$/);
  if (m && req.method === 'POST') {
    const user = readSession(req);
    if (!user) return redirect(res, '/login');
    if (user.role !== 'admin') return send(res, 403, V.errorPage({ user }, 'Sirf admin ke liye'));
    const id = Number(m[1]);
    let r;
    try { r = await handleProfileSave(req, id); } catch (e) { r = { ok: false, error: e.message }; }
    return redirect(res, '/admin/edit/' + id + '?' + (r.ok ? 'saved=1' : 'error=' + encodeURIComponent(r.error)));
  }
  return origRoute(req, res);
}

const server = http.createServer(async (req, res) => {
  try {
    await routeWrapper(req, res);
  } catch (e) {
    console.error('Error:', e);
    if (!res.headersSent) send(res, e.code === 'TOO_BIG' ? 413 : 500, V.errorPage({ user: null }, e.code === 'TOO_BIG' ? e.message : 'Kuch gadbad ho gayi. Dobara try karo.'));
    else res.end();
  }
});
server.listen(PORT, () => console.log('MO Folio (Player + Student) chal raha hai: http://localhost:' + PORT));
