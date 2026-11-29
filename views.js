'use strict';
// Saare pages ka HTML yahin banta hai. Koi package nahi chahiye.

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICON = {
  wa: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.6 8.9c.2 2.6 2.7 5.1 5.4 5.4l1.3-1.2-1.9-1-.9.7a4 4 0 0 1-1.9-1.9l.7-.9-1-1.9z"/></svg>',
  call: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cv: '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/></svg>',
  save: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 14 0M19 8v6M16 11h6"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
};

const SPORTS = ['', 'Football', 'Cricket', 'Hockey', 'Basketball', 'Badminton', 'Tennis', 'Kabaddi', 'Volleyball', 'Athletics', 'Other'];

function layout(ctx, o) {
  const u = ctx && ctx.user;
  const nav = u
    ? `<a href="${u.role === 'admin' ? '/admin' : '/dashboard'}">${u.role === 'admin' ? 'Admin' : 'My Profile'}</a><a href="/logout" class="nav-out">Logout</a>`
    : '<a href="/login">Login</a>';
  const helpLink = '<a href="/help" class="nav-help">Help</a>';
  const meta = [
    `<meta name="description" content="${esc(o.desc || 'MO PlayerFolio - Sports Tab NFC Card. Your sports profile, one tap away.')}">`,
    `<meta property="og:title" content="${esc(o.title)}">`,
    `<meta property="og:description" content="${esc(o.desc || 'Sports profile')}">`,
    o.image ? `<meta property="og:image" content="${esc(o.image)}">` : '',
    o.url ? `<meta property="og:url" content="${esc(o.url)}">` : ''
  ].join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<title>${esc(o.title)}</title>
${meta}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="/static/favicon.png">
<link rel="apple-touch-icon" href="/static/favicon.png">
<link rel="stylesheet" id="themeCss" href="/static/style.css?v=20">
</head>
<body class="${esc(o.bodyClass || '')}">
<header class="topbar">
  <a class="brand" href="/"><img class="brand-logo" src="/static/logo.png" alt="MO logo" width="40" height="40"><em>MO</em><span>PLAYERFOLIO</span></a>
  <nav>${helpLink}${nav}</nav>
</header>
${o.body}
${introScript()}
<footer class="foot">MO PlayerFolio &middot; Sports Tab NFC Card</footer>
</body>
</html>`;
}

function helpBox() {
  return `<div class="helpbox"><b>Madad chahiye?</b><span>Help chat mein apna sandesh likho. Admin yahin jawab dega.</span>
    <div class="help-btns"><a class="btn xs" href="/help">Help chat</a></div></div>`;
}

// Login ke baad: bada logo 3D mein ghoomke upar header mein aa jata hai
function introScript() {
  return `<script>
(function(){
  var KEY='mo_intro';
  try{
    if(location.pathname==='/login'){sessionStorage.removeItem(KEY)}
    document.addEventListener('submit',function(e){var f=e.target;if(f&&f.getAttribute('action')==='/login'){try{sessionStorage.setItem(KEY,'1')}catch(x){}}});
    if(sessionStorage.getItem(KEY)!=='1')return;
    sessionStorage.removeItem(KEY);
  }catch(x){return}
  var target=document.querySelector('.brand-logo');
  if(!target||!target.animate)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var ov=document.createElement('div');ov.className='intro';
  var im=document.createElement('img');im.className='intro-logo';im.src='/static/logo.png';im.alt='';
  ov.appendChild(im);document.body.appendChild(ov);
  var done=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);target.style.visibility=''};
  var go=function(){
    target.style.visibility='hidden';
    var big=im.getBoundingClientRect(),sm=target.getBoundingClientRect();
    var sc=sm.width/big.width;
    var dx=(sm.left+sm.width/2)-(big.left+big.width/2),dy=(sm.top+sm.height/2)-(big.top+big.height/2);
    var a1=im.animate([
      {transform:'perspective(800px) rotateY(-100deg) scale(.5)',opacity:0},
      {transform:'perspective(800px) rotateY(0deg) scale(1)',opacity:1}
    ],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
    a1.onfinish=function(){
      var a2=im.animate([
        {transform:'perspective(800px) rotateY(0deg) translate(0,0) scale(1)'},
        {transform:'perspective(800px) rotateY(360deg) translate('+dx+'px,'+dy+'px) scale('+sc+')'}
      ],{duration:1300,delay:250,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'});
      ov.animate([{opacity:1},{opacity:0}],{duration:900,delay:650,fill:'forwards'});
      a2.onfinish=done;
    };
  };
  if(im.complete)go();else{im.onload=go;im.onerror=done}
  setTimeout(done,5000);
})();
</script>`;
}

function flash(ok, error) {
  return (ok ? `<div class="flash ok">${esc(ok)}</div>` : '') + (error ? `<div class="flash err">${esc(error)}</div>` : '');
}

// ---------- Chhote pages ----------
function home(ctx) {
  return layout(ctx, {
    title: 'MO PlayerFolio | Sports Tab NFC Card',
    bodyClass: 'is-home',
    body: `<main class="hero">
  <img class="hero-logo" src="/static/logo.png" alt="MO PlayerFolio logo" width="220" height="220">
  <p class="eyebrow">SPORTS &amp; STUDENT &middot; NFC CARD</p>
  <h1>YOUR PROFILE.<br><span>ONE TAP</span> AWAY.</h1>
  <p class="lead">Tap the NFC tag and see the full profile instantly. Players: stats, highlights, CV. Students: resume, projects, skills, certificates.</p>
  <div class="kinds">
    <div class="kind k-pl"><b>PlayerFolio</b><span>Sports profile</span></div>
    <div class="kind k-st"><b>StudentFolio</b><span>Resume profile</span></div>
  </div>
  <div class="hero-cta"><a class="btn" href="/login">Login</a></div>
</main>`
  });
}

function login(ctx, o) {
  o = o || {};
  return layout(ctx, {
    title: 'Login | MO PlayerFolio',
    body: `<main class="narrow">
  <section class="panel login">
    <h1 class="h-sm">Welcome back</h1>
    <p class="muted">Admin, player ya student account se login karo.</p>
    ${o.error ? `<div class="flash err">${esc(o.error)}</div>` : ''}
    ${o.msg === 'deactivated' ? '<div class="flash err">Ye account band hai. Admin se baat karo.</div>' : ''}
    <form method="POST" action="/login" autocomplete="on">
      <label class="field"><span>Username</span><input name="username" autocomplete="username" required autofocus></label>
      <label class="field"><span>Password</span><input type="password" name="password" autocomplete="current-password" required></label>
      <button class="btn block" type="submit">Login</button>
    </form>
    <p class="forgot-link"><a href="/forgot">Password bhool gaye?</a></p>
  </section>
  ${helpBox()}
</main>`
  });
}

function forgot(ctx, o) {
  o = o || {};
  return layout(ctx, {
    title: 'Password bhool gaye | MO PlayerFolio',
    body: `<main class="narrow">
  <section class="panel login">
    <h1 class="h-sm">Password bhool gaye?</h1>
    ${o.sent
      ? '<div class="flash ok">Request bhej di gayi hai. Agar ye username sahi hai to admin aapko naya password bata dega. Thoda intezaar karo ya Help chat mein sandesh likho.</div>'
      : `<p class="muted">Apna username likho. Admin ko request jayegi aur wo aapko naya password dega. Login ke baad aap use khud badal sakte ho.</p>
    ${o.error ? `<div class="flash err">${esc(o.error)}</div>` : ''}
    <form method="POST" action="/forgot">
      <label class="field"><span>Username</span><input name="username" autocomplete="username" required autofocus></label>
      <label class="field"><span>Admin ke liye note (optional)</span><input name="note" maxlength="100" placeholder="Jaise: mera WhatsApp number 98xxxxxx"></label>
      <button class="btn block" type="submit">Request bhejo</button>
    </form>`}
    <p class="forgot-link"><a href="/login">&larr; Login par wapas</a></p>
  </section>
  ${helpBox()}
</main>`
  });
}

function helpForm(action, o) {
  return `<form method="POST" action="${action}">
      <label class="field"><span>Aapka message</span><textarea name="message" rows="4" maxlength="600" required placeholder="Apni dikkat likho..."></textarea></label>
      ${o && o.askName ? '<label class="field"><span>Naam / username (optional)</span><input name="name" maxlength="60"></label>' : ''}
      <button class="btn block" type="submit">Bhejo</button>
    </form>`;
}

function help(ctx, o) {
  o = o || {};
  return layout(ctx, {
    title: 'Help | MO PlayerFolio',
    body: `<main class="narrow">
  <section class="panel login">
    <h1 class="h-sm">Help chat</h1>
    <p class="muted">Apna sandesh likho. Admin ka jawab aapko ek chat link par milega. Apna phone number yahan likhne ki zarurat nahi.</p>
    ${o.error ? `<div class="flash err">${esc(o.error)}</div>` : ''}
    ${helpForm('/help', { askName: true })}
    <p class="forgot-link"><a href="/forgot">Password bhool gaye?</a> &middot; <a href="/login">Login</a></p>
  </section>
</main>
<script>try{var c=localStorage.getItem('mo_help');if(c){var p=document.querySelector('.forgot-link');p.insertAdjacentHTML('beforebegin','<p class="forgot-link"><a href="/help/'+c+'">Meri purani chat dekho</a></p>')}}catch(e){}</script>`
  });
}

function helpThread(ctx, o) {
  const th = o.th;
  return layout(ctx, {
    title: 'Help chat | MO PlayerFolio',
    body: `<main class="narrow">
  <section class="panel login">
    <h1 class="h-sm">Help chat</h1>
    <p class="muted">Is page ko bookmark kar lo ya link save rakho. Admin ka jawab yahin dikhega. Page ko refresh karte raho.</p>
    <div class="chat">${o.msgs.map((m) => `<div class="bub ${m.from_admin ? 'adm' : 'me'}"><small>${m.from_admin ? 'Admin' : 'Aap'} &middot; ${esc(String(m.created_at || '').slice(5, 16))}</small>${esc(m.body).replace(/\n/g, '<br>')}</div>`).join('')}</div>
    ${th.closed ? '<div class="flash ok">Ye chat band ho gayi hai. Nayi madad ke liye naya sandesh bhejo.</div><p class="forgot-link"><a href="/help">Nayi chat</a></p>' : helpForm('/help/' + esc(th.code))}
  </section>
</main>
<script>try{localStorage.setItem('mo_help',${JSON.stringify(th.code)})}catch(e){}</script>`
  });
}

function notFound() {
  return layout({ user: null }, { title: 'Not found | MO PlayerFolio', body: '<main class="hero"><p class="eyebrow">404</p><h1>PROFILE <span>NOT FOUND</span></h1><p class="lead">Ye link kisi player se match nahi karta.</p></main>' });
}
function inactive() {
  return layout({ user: null }, { title: 'Unavailable | MO PlayerFolio', body: '<main class="hero"><p class="eyebrow">PROFILE</p><h1>CURRENTLY <span>UNAVAILABLE</span></h1><p class="lead">Ye profile abhi band hai.</p></main>' });
}
function errorPage(ctx, msg) {
  return layout(ctx, { title: 'Error | MO PlayerFolio', body: `<main class="hero"><p class="eyebrow">OOPS</p><h1>SOMETHING <span>WENT WRONG</span></h1><p class="lead">${esc(msg)}</p></main>` });
}

// ---------- Admin ----------
function completeness(pl) {
  if (pl.kind === 'student') {
    const k = [pl.photo, pl.name, pl.position, pl.club, pl.year_of_study, pl.cgpa, pl.city, pl.whatsapp, pl.email, pl.linkedin, pl.github, pl.cv_pdf, pl.bio, pl.education, pl.skills, pl.projects];
    return Math.round(k.filter((x) => String(x || '').trim()).length / k.length * 100);
  }
  const keys = [pl.photo, pl.name, pl.sport, pl.position, pl.age, pl.height_cm, pl.weight_kg, pl.whatsapp, pl.phone, pl.email, pl.instagram, pl.cv_pdf, pl.highlights || pl.video, pl.career, pl.achievements, pl.strengths];
  return Math.round(keys.filter((x) => String(x || '').trim()).length / keys.length * 100);
}
function admin(ctx, o) {
  const total = o.players.length;
  const activeN = o.players.filter((x) => x.active).length;
  const stuN = o.players.filter((x) => x.kind === 'student').length;
  const totalTaps = o.players.reduce((s, x) => s + Number(x.views || 0), 0);
  const cards = o.players.map((pl) => {
    const link = o.baseUrl + '/p/' + pl.slug;
    const pct = completeness(pl);
    const stu = pl.kind === 'student';
    const meta = (stu ? [pl.position, pl.club] : [pl.sport, pl.position]).filter(Boolean).map(esc).join(' &middot; ');
    const chip = (ok, t) => `<span class="mini ${ok ? 'yes' : 'no'}">${t}</span>`;
    const search = [pl.name, pl.username, pl.sport, pl.position, pl.club, pl.city, pl.slug, stu ? 'student' : 'player'].join(' ').toLowerCase();
    const chips = stu
      ? chip(pl.photo, 'Photo') + chip(pl.whatsapp, 'WhatsApp') + chip(pl.linkedin, 'LinkedIn') + chip(pl.github, 'GitHub') + chip(pl.cv_pdf, 'Resume') + chip(pl.cert_pdf, 'Certificates') + chip(pl.highlights || pl.video, 'Video')
      : chip(pl.photo, 'Photo') + chip(pl.whatsapp, 'WhatsApp') + chip(pl.instagram, 'Instagram') + chip(pl.cv_pdf, 'CV') + chip(pl.highlights, 'YouTube') + chip(pl.video, 'Video');
    return `<article class="pcard ${stu ? 'is-stu' : 'is-pl'} ${pl.active ? '' : 'is-off'}" data-search="${esc(search)}" data-status="${pl.active ? 'active' : 'off'}" data-kind="${stu ? 'student' : 'player'}">
  <div class="pc-head">
    <div class="pc-av">${pl.photo ? `<img src="/uploads/${esc(pl.photo)}" alt="">` : `<span>${esc(initials(pl.name || pl.username))}</span>`}</div>
    <div class="pc-id"><b>${esc(pl.name || pl.username)} <span class="kind-tag ${stu ? 'st' : 'pl'}">${stu ? 'Student' : 'Player'}</span></b><small>@${esc(pl.username)}${meta ? ' &middot; ' + meta : ''}</small></div>
    <span class="pill ${pl.active ? 'on' : 'off'}">${pl.active ? 'Active' : 'Deactivated'}</span>
  </div>
  <div class="pc-stats">
    <div><b>${Number(pl.views || 0)}</b><span>Taps</span></div>
    <div><b>${pct}%</b><span>Profile complete</span></div>
  </div>
  <div class="bar"><i style="width:${pct}%"></i></div>
  <div class="pc-chips">${chips}</div>
  <div class="pc-link"><a class="mono" href="/p/${esc(pl.slug)}" target="_blank">/p/${esc(pl.slug)}</a></div>
  <div class="pc-acts">
    <a class="btn xs" href="/admin/edit/${pl.id}">Edit profile</a>
    <a class="btn xs ghost" href="/p/${esc(pl.slug)}" target="_blank">View</a>
    <button type="button" class="btn xs ghost" data-copy="${esc(link)}">Copy link</button>
    <form method="POST" action="/admin/toggle/${pl.id}"><button class="btn xs ${pl.active ? 'danger' : 'ghost'}" type="submit">${pl.active ? 'Deactivate' : 'Activate'}</button></form>
  </div>
  <details class="more"><summary>Password / Delete</summary>
    <form method="POST" action="/admin/password/${pl.id}" class="pwform"><input name="password" placeholder="New password (6+)" minlength="6" required><button class="btn xs ghost" type="submit">Set password</button></form>
    <form method="POST" action="/admin/delete/${pl.id}" data-confirm="Is account ko hamesha ke liye delete karna hai?"><button class="btn xs danger" type="submit">Delete account</button></form>
  </details>
</article>`;
  }).join('');
  return layout(ctx, {
    title: 'Admin | MO PlayerFolio',
    bodyClass: 'is-admin',
    body: `<main class="wrap">
  <div class="adm-head"><div><p class="eyebrow">ADMIN PANEL</p><h1 class="h-md">Control room</h1></div></div>
  ${flash(o.ok, o.error)}
  ${o.weakPassword ? '<div class="flash err"><b>Suraksha chetavni:</b> Aapka admin password abhi default (ChangeMe123!) hai. Neeche "Admin password" se turant badlo.</div>' : ''}
  ${(o.resets && o.resets.length) ? `<section class="panel reset-panel">
    <h2 class="h-sec">Password reset requests (${o.resets.length})</h2>
    <p class="muted">Ye log password bhool gaye hain. Naya password daalo, phir use WhatsApp/call par bata do.</p>
    ${o.resets.map((r) => `<div class="reset-card">
      <div><b>${esc(r.name || r.username)}</b> <span class="muted">@${esc(r.username)} &middot; ${esc(String(r.created_at || '').slice(0, 16))}</span>${r.note ? `<div class="muted">Note: ${esc(r.note)}</div>` : ''}</div>
      <form method="POST" action="/admin/password/${Number(r.user_id)}" class="pwform"><input name="password" placeholder="Naya password (6+)" minlength="6" required><button class="btn xs" type="submit">Password do</button></form>
      <form method="POST" action="/admin/reset-dismiss/${Number(r.id)}"><button class="btn xs ghost" type="submit">Hatao</button></form>
    </div>`).join('')}
  </section>` : ''}
  ${(o.helps && o.helps.length) ? `<section class="panel reset-panel">
    <h2 class="h-sec">Help chat (${o.helps.length})</h2>
    ${o.helps.map((h) => `<details class="help-card"${h.waiting ? ' open' : ''}>
      <summary><b>${esc(h.name || 'Anonymous')}</b> <span class="muted">${esc(String(h.last_at || '').slice(0, 16))}</span>${h.waiting ? ' <span class="pill-new">Naya</span>' : ''}</summary>
      <div class="chat">${h.msgs.map((m) => `<div class="bub ${m.from_admin ? 'me' : 'adm'}"><small>${m.from_admin ? 'Aap' : 'User'} &middot; ${esc(String(m.created_at || '').slice(5, 16))}</small>${esc(m.body).replace(/\n/g, '<br>')}</div>`).join('')}</div>
      <form method="POST" action="/admin/help/reply/${Number(h.id)}" class="helpreply"><textarea name="message" rows="2" maxlength="600" required placeholder="Jawab likho..."></textarea><button class="btn xs" type="submit">Jawab bhejo</button></form>
      <form method="POST" action="/admin/help/close/${Number(h.id)}"><button class="btn xs ghost" type="submit">Chat band karo</button></form>
    </details>`).join('')}
  </section>` : ''}
  <div class="stat-row four">
    <div class="kpi"><b>${total - stuN}</b><span>Players</span></div>
    <div class="kpi"><b>${stuN}</b><span>Students</span></div>
    <div class="kpi"><b>${activeN}</b><span>Active</span></div>
    <div class="kpi"><b>${total - activeN}</b><span>Deactivated</span></div>
    <div class="kpi"><b>${totalTaps}</b><span>Total taps</span></div>
  </div>
  <section class="panel create-panel">
    <h2 class="h-sec">Naya account</h2>
    <form method="POST" action="/admin/create" class="grid3" id="createForm">
      <div class="full kind-pick" role="radiogroup" aria-label="Account type">
        <label class="kp kp-pl"><input type="radio" name="kind" value="player" checked><span><b>Player</b><small>Sports &middot; red theme &middot; 4 templates</small></span></label>
        <label class="kp kp-st"><input type="radio" name="kind" value="student"><span><b>Student</b><small>Resume &middot; blue theme &middot; 4 templates</small></span></label>
      </div>
      <label class="field"><span id="nameLbl">Player ka naam</span><input name="name" placeholder="Rahul Sharma"></label>
      <label class="field"><span>Username (login ke liye)</span><input name="username" required pattern="[A-Za-z0-9_.\-]{3,40}" placeholder="rahul10"></label>
      <label class="field"><span>Password</span><input name="password" required minlength="6" placeholder="kam se kam 6 akshar"></label>
      <div class="full"><button class="btn" type="submit" id="createBtn">Player banao</button></div>
    </form>
  </section>
  <section class="panel">
    <h2 class="h-sec">Saare accounts (${total})</h2>
    ${total ? `<div class="toolbar">
      <input type="search" id="admSearch" placeholder="Naam, username, sport ya college se khojo..." autocomplete="off">
      <div class="filters" id="admFilters"><button type="button" class="chipbtn on" data-f="all">All</button><button type="button" class="chipbtn" data-f="player">Players</button><button type="button" class="chipbtn" data-f="student">Students</button><button type="button" class="chipbtn" data-f="active">Active</button><button type="button" class="chipbtn" data-f="off">Deactivated</button></div>
    </div>
    <div class="pgrid" id="pgrid">${cards}</div>
    <p class="muted" id="admEmpty" hidden>Koi account nahi mila.</p>` : '<p class="muted">Abhi koi account nahi hai. Upar se pehla Player ya Student banao.</p>'}
  </section>
  <section class="panel">
    <h2 class="h-sec">Admin password</h2>
    <form method="POST" action="/admin/mypassword" class="inline-form">
      <label class="field"><span>Naya admin password (8+ akshar)</span><input type="password" name="password" minlength="8" required autocomplete="new-password"></label>
      <button class="btn" type="submit">Badlo</button>
    </form>
  </section>
</main>${scripts()}
<script>
(function(){var cf=document.getElementById('createForm');if(!cf)return;var css=document.getElementById('themeCss'),logo=document.querySelector('.brand-logo'),brand=document.querySelector('.brand span');
function apply(){var st=cf.querySelector('input[name=kind]:checked').value==='student';
css.href=st?'/static/student.css?v=20':'/static/style.css?v=20';if(logo)logo.src=st?'/static/logo-blue.png':'/static/logo.png';if(brand)brand.textContent=st?'STUDENTFOLIO':'PLAYERFOLIO';
document.getElementById('createBtn').textContent=st?'Student banao':'Player banao';document.getElementById('nameLbl').textContent=st?'Student ka naam':'Player ka naam';}
cf.addEventListener('change',function(e){if(e.target.name==='kind')apply()});apply();})();
(function(){var q=document.getElementById('admSearch');if(!q)return;var f='all',cards=[].slice.call(document.querySelectorAll('.pcard'));
function run(){var t=q.value.trim().toLowerCase(),n=0;cards.forEach(function(c){var ok=(f==='all'||c.dataset.status===f||c.dataset.kind===f)&&(!t||c.dataset.search.indexOf(t)>-1);c.hidden=!ok;if(ok)n++;});document.getElementById('admEmpty').hidden=n>0;}
q.addEventListener('input',run);
document.getElementById('admFilters').addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;f=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});run();});})();
</script>`
  });
}

// ---------- Player / admin edit form ----------
function dashboard(ctx, o) {
  const p = o.p;
  if (!p) return layout(ctx, { title: 'Profile | MO PlayerFolio', body: '<main class="narrow"><section class="panel"><p>Is account ka profile nahi mila. Admin se baat karo.</p></section></main>' });
  const v = (k) => esc(p[k]);
  const tplCard = (id, label, sub) => `<label class="tpl"><input type="radio" name="template" value="${id}" ${p.template === id ? 'checked' : ''}><span class="tpl-box tpl-${id}"><i></i><i></i><i></i></span><b>${label}</b><small>${sub}</small></label>`;
  const link = o.baseUrl + '/p/' + p.slug;
  return layout(ctx, {
    title: (o.isAdminEdit ? 'Edit player' : 'My profile') + ' | MO PlayerFolio',
    bodyClass: 'is-admin',
    body: `<main class="wrap">
  ${o.isAdminEdit ? '<p><a class="back" href="/admin">&larr; Admin panel</a></p>' : ''}
  ${o.saved ? '<div class="flash ok">Save ho gaya. Neeche "View public page" se dekh lo.</div>' : ''}
  ${o.ok ? `<div class="flash ok">${esc(o.ok)}</div>` : ''}
  ${o.error ? `<div class="flash err">${esc(o.error)}</div>` : ''}
  <section class="panel linkbox">
    <div><p class="eyebrow">NFC LINK</p><a class="mono big" href="/p/${esc(p.slug)}" target="_blank">${esc(link)}</a><p class="muted">Ye link NFC tag mein likhna hai. Taps: <b>${Number(p.views || 0)}</b></p></div>
    <button type="button" class="btn ghost" data-copy="${esc(link)}">Copy link</button>
  </section>
  <form method="POST" action="${esc(o.action)}" enctype="multipart/form-data" class="stack">
    <section class="panel">
      <h2 class="h-sec">Basic info</h2>
      <div class="photo-row">
        <div class="avatar">${p.photo ? `<img id="photoPrev" src="/uploads/${esc(p.photo)}" alt="">` : `<img id="photoPrev" alt="" hidden><span id="photoPh">${ICON.user}</span>`}</div>
        <label class="field grow"><span>Photo (JPG, PNG ya WEBP, max 8 MB)</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" id="photoIn"></label>
      </div>
      <div class="grid2">
        <label class="field"><span>Naam</span><input name="name" value="${v('name')}" maxlength="80"></label>
        <label class="field"><span>Sport</span><select name="sport">${SPORTS.map((x) => `<option value="${x}" ${p.sport === x ? 'selected' : ''}>${x || 'Select sport'}</option>`).join('')}</select></label>
        <label class="field"><span>Position / Role</span><input name="position" value="${v('position')}" placeholder="Striker, Batsman, Goalkeeper..." maxlength="60"></label>
        <label class="field"><span>Club / Academy</span><input name="club" value="${v('club')}" maxlength="80"></label>
        <label class="field"><span>Nationality</span><input name="nationality" value="${v('nationality')}" maxlength="60"></label>
      </div>
      <div class="grid4">
        <label class="field"><span>Age</span><input name="age" value="${v('age')}" inputmode="numeric" maxlength="3"></label>
        <label class="field"><span>Height (cm)</span><input name="height_cm" value="${v('height_cm')}" inputmode="decimal" maxlength="6"></label>
        <label class="field"><span>Weight (kg)</span><input name="weight_kg" value="${v('weight_kg')}" inputmode="decimal" maxlength="6"></label>
        <label class="field"><span>Jersey no.</span><input name="jersey" value="${v('jersey')}" inputmode="numeric" maxlength="3"></label>
      </div>
      <div class="grid2">
        <label class="field"><span>Foot / Playing hand</span><select name="foot">${['', 'Right', 'Left', 'Both'].map((f) => `<option value="${f}" ${p.foot === f ? 'selected' : ''}>${f || 'Select'}</option>`).join('')}</select></label>
      </div>
      <label class="field"><span>Short bio (optional)</span><textarea name="bio" rows="3" maxlength="600" placeholder="Apne baare mein 1-2 line">${v('bio')}</textarea></label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Contact buttons</h2>
      <div class="grid2">
        <label class="field"><span>WhatsApp number (country code ke saath, jaise 919876543210)</span><input name="whatsapp" value="${v('whatsapp')}" inputmode="tel" maxlength="20"></label>
        <label class="field"><span>WhatsApp ka chhota message</span><input name="whatsapp_msg" value="${v('whatsapp_msg')}" maxlength="200"></label>
        <label class="field"><span>Phone (call button ke liye)</span><input name="phone" value="${v('phone')}" inputmode="tel" maxlength="20"></label>
        <label class="field"><span>Email</span><input name="email" type="email" value="${v('email')}" maxlength="120"></label>
        <label class="field"><span>Instagram (username ya poora link)</span><input name="instagram" value="${v('instagram')}" maxlength="150"></label>
        <label class="field"><span>Location (Google Maps link ya shehar)</span><input name="location" value="${v('location')}" maxlength="300"></label>
      </div>
    </section>

    <section class="panel">
      <h2 class="h-sec">CV (PDF)</h2>
      <label class="field"><span>CV PDF upload (max 8 MB)</span><input type="file" name="cv_pdf" accept="application/pdf">${p.cv_pdf ? `<small><a href="/uploads/${esc(p.cv_pdf)}" target="_blank">Maujooda CV dekho</a></small>` : ''}</label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Highlights video</h2>
      <label class="field big"><span>YouTube link</span><input name="highlights" value="${v('highlights')}" placeholder="https://youtube.com/watch?v=..." maxlength="300" inputmode="url"></label>
      <p class="or">YA / AUR</p>
      <label class="field big"><span>Video file upload (MP4, WebM ya MOV, max 30 MB)</span><input type="file" name="video" accept="video/mp4,video/webm,video/quicktime"></label>
      ${p.video ? `<div class="vprev"><video src="/uploads/${esc(p.video)}" controls playsinline preload="metadata"></video><label class="check"><input type="checkbox" name="remove_video" value="1"> Ye video hata do</label></div>` : ''}
      <small class="muted">Dono daal sakte ho: profile par uploaded video aur YouTube link dono dikhenge. Phone ki bahut badi video ho to pehle chhoti (MP4) bana lo ya YouTube link use karo.</small>
    </section>

    <section class="panel">
      <h2 class="h-sec">Career, achievements, strengths</h2>
      <label class="field"><span>Playing career (har line mein ek club ya saal)</span><textarea name="career" rows="5" maxlength="3000" placeholder="2023-24 | Club ka naam | Midfielder">${v('career')}</textarea></label>
      <label class="field"><span>Achievements (har line mein ek)</span><textarea name="achievements" rows="5" maxlength="3000">${v('achievements')}</textarea></label>
      <label class="field"><span>Strengths (har line mein ek)</span><textarea name="strengths" rows="4" maxlength="1500" placeholder="Passing&#10;Vision&#10;Stamina">${v('strengths')}</textarea></label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Profile design</h2>
      <div class="tpls">
        ${tplCard('classic', 'Classic', 'Clean aur balanced')}
        ${tplCard('bold', 'Bold', 'Bada jersey number')}
        ${tplCard('minimal', 'Minimal', 'Saaf aur simple')}
        ${tplCard('card', 'Player Card', 'Trading card look')}
      </div>
    </section>

    <div class="savebar">
      <button class="btn" type="submit">Save profile</button>
      <a class="btn ghost" href="/p/${esc(p.slug)}" target="_blank">View public page</a>
    </div>
  </form>
  ${o.isAdminEdit ? '' : `<section class="panel">
    <h2 class="h-sec">Password badlo</h2>
    <form method="POST" action="/dashboard/password" class="grid3">
      <label class="field"><span>Purana password</span><input type="password" name="old_password" autocomplete="current-password" required></label>
      <label class="field"><span>Naya password (6+)</span><input type="password" name="new_password" minlength="6" autocomplete="new-password" required></label>
      <label class="field"><span>Naya password dobara</span><input type="password" name="new_password2" minlength="6" autocomplete="new-password" required></label>
      <div class="full"><button class="btn" type="submit">Password badlo</button></div>
    </form>
  </section>`}
</main>${scripts()}`
  });
}

// ---------- Public profile ----------
function buildLinks(p) {
  const digits = String(p.whatsapp || '').replace(/[^0-9]/g, '');
  const tel = String(p.phone || '').replace(/[^0-9+]/g, '');
  const ig = String(p.instagram || '').trim();
  const loc = String(p.location || '').trim();
  const email = String(p.email || '').trim();
  return {
    wa: digits ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(p.whatsapp_msg || '') : '',
    tel: tel ? 'tel:' + tel : '',
    ig: ig ? (/^https?:\/\//i.test(ig) ? ig : 'https://instagram.com/' + ig.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '')) : '',
    mail: /^[^\s@<>"]+@[^\s@<>"]+$/.test(email) ? 'mailto:' + email : '',
    map: loc ? (/^https?:\/\//i.test(loc) ? loc : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(loc)) : '',
    cv: p.cv_pdf ? '/uploads/' + p.cv_pdf : '',
    video: p.video ? '/uploads/' + p.video : '',
    yt: /^https?:\/\//i.test(p.highlights || '') ? p.highlights : ''
  };
}
function ytEmbed(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : '';
}
const lines = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean);
function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?'; }

function act(href, icon, label, cls, ext) {
  if (!href) return '';
  return `<a class="act ${cls || ''}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${icon}<span>${label}</span></a>`;
}
function actions(L) {
  return `<div class="acts-grid">
  ${act(L.wa, ICON.wa, 'WhatsApp', 'primary', true)}
  ${act(L.tel, ICON.call, 'Call')}
  ${act(L.mail, ICON.mail, 'Email')}
  ${act(L.ig, ICON.ig, 'Instagram', '', true)}
  ${act(L.map, ICON.pin, 'Location', '', true)}
  ${act(L.cv, ICON.cv, 'CV (PDF)', '', true)}
</div>`;
}
function stats(p, withFoot) {
  const items = [[p.age, 'Age'], [p.height_cm, 'Height cm'], [p.weight_kg, 'Weight kg']];
  if (withFoot !== false) items.push([p.foot, 'Foot/Hand']);
  const list = items.filter((x) => x[0]);
  if (!list.length) return '';
  return `<div class="statbar">${list.map((x) => `<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div>`;
}
function sections(p, L) {
  const emb = ytEmbed(L.yt);
  const career = lines(p.career), ach = lines(p.achievements), str = lines(p.strengths);
  let out = '';
  if (p.bio) out += `<section class="panel"><h2 class="h-sec">About</h2><p class="bio">${esc(p.bio)}</p></section>`;
  if (L.video || L.yt) {
    out += `<section class="panel"><h2 class="h-sec">Highlights</h2>${L.video ? `<div class="video file"><video src="${esc(L.video)}" controls playsinline preload="metadata"></video></div>` : ''}${emb ? `<div class="video"><iframe src="${esc(emb)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''}
    ${L.yt ? `<a class="act yt" href="${esc(L.yt)}" target="_blank" rel="noopener">${ICON.play}<span>Watch on YouTube</span></a>` : ''}</section>`;
  }
  if (career.length) out += `<section class="panel"><h2 class="h-sec">Playing career</h2><ol class="timeline">${career.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></section>`;
  if (ach.length) out += `<section class="panel"><h2 class="h-sec">Achievements</h2><ul class="ach">${ach.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></section>`;
  if (str.length) out += `<section class="panel"><h2 class="h-sec">Strengths</h2><div class="chips">${str.map((l) => `<span>${esc(l)}</span>`).join('')}</div></section>`;
  return out;
}
function utility(p, pageUrl) {
  return `<div class="util">
  <a class="act ghost" href="/p/${esc(p.slug)}/contact.vcf">${ICON.save}<span>Save contact</span></a>
  <button type="button" class="act ghost" data-share="${esc(pageUrl)}" data-title="${esc(p.name || 'Player')}">${ICON.share}<span>Share</span></button>
</div>`;
}
function photoTag(p, cls) {
  return p.photo ? `<img class="${cls}" src="/uploads/${esc(p.photo)}" alt="${esc(p.name)}">` : `<div class="${cls} ph">${esc(initials(p.name))}</div>`;
}
const sub = (p) => [p.sport, p.position, p.club].filter(Boolean).map(esc).join(' &middot; ');

function tplClassic(p, L, pageUrl) {
  return `<main class="pf pf-classic">
  <section class="hero-card">
    ${photoTag(p, 'hero-img')}
    <div class="hero-shade"></div>
    ${p.jersey ? `<div class="hero-no">${esc(p.jersey)}</div>` : ''}
    <div class="hero-meta"><h1>${esc(p.name || 'Player')}</h1><p>${sub(p)}${p.nationality ? ' &middot; ' + esc(p.nationality) : ''}</p></div>
  </section>
  ${stats(p)}
  ${actions(L)}
  ${utility(p, pageUrl)}
  ${sections(p, L)}
</main>`;
}
function tplBold(p, L, pageUrl) {
  return `<main class="pf pf-bold">
  <section class="bold-hero">
    ${p.jersey ? `<div class="bold-no">${esc(p.jersey)}</div>` : ''}
    ${photoTag(p, 'bold-img')}
    <div class="bold-meta"><h1>${esc(p.name || 'Player')}</h1><p>${sub(p)}</p></div>
  </section>
  <div class="bold-body">
    ${stats(p)}
    ${actions(L)}
    ${utility(p, pageUrl)}
    ${sections(p, L)}
  </div>
</main>`;
}
function tplMinimal(p, L, pageUrl) {
  return `<main class="pf pf-min">
  <section class="min-head">
    ${photoTag(p, 'min-img')}
    <div><h1>${esc(p.name || 'Player')}</h1><p>${sub(p)}${p.jersey ? ' &middot; #' + esc(p.jersey) : ''}</p></div>
  </section>
  <p class="min-facts">${[p.age ? 'Age ' + esc(p.age) : '', p.height_cm ? esc(p.height_cm) + ' cm' : '', p.weight_kg ? esc(p.weight_kg) + ' kg' : '', p.foot ? 'Foot/Hand: ' + esc(p.foot) : '', p.nationality ? esc(p.nationality) : ''].filter(Boolean).join(' &nbsp;&middot;&nbsp; ')}</p>
  ${actions(L)}
  ${utility(p, pageUrl)}
  ${sections(p, L)}
</main>`;
}
function tplCard(p, L, pageUrl) {
  const s = [[p.age, 'AGE'], [p.height_cm, 'HGT'], [p.weight_kg, 'WGT'], [p.foot ? p.foot.slice(0, 1) : '', 'F/H']].filter((x) => x[0]);
  return `<main class="pf pf-card">
  <section class="fut">
    <div class="fut-top">
      <div class="fut-id">${p.jersey ? `<b>${esc(p.jersey)}</b>` : ''}<span>${esc(String(p.position || '').slice(0, 3))}</span></div>
      ${photoTag(p, 'fut-img')}
    </div>
    <h1>${esc(p.name || 'Player')}</h1>
    <div class="fut-line"></div>
    <div class="fut-stats">${s.map((x) => `<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div>
    ${p.club ? `<p class="fut-club">${esc(p.club)}</p>` : ''}
  </section>
  ${actions(L)}
  ${utility(p, pageUrl)}
  ${sections(p, L)}
</main>`;
}

function profile(ctx, p, pageUrl) {
  const L = buildLinks(p);
  const t = { classic: tplClassic, bold: tplBold, minimal: tplMinimal, card: tplCard }[p.template] || tplClassic;
  const img = p.photo ? pageUrl.replace(/\/p\/.*$/, '') + '/uploads/' + p.photo : '';
  const desc = [p.sport, p.position, p.club, p.nationality].filter(Boolean).join(' | ') || 'Sports profile';
  return layout(ctx, {
    title: (p.name || 'Player') + ' | MO PlayerFolio',
    desc, image: img, url: pageUrl, bodyClass: 'is-profile',
    body: t(p, L, pageUrl) + scripts()
  });
}

function scripts() {
  return `<script>
(function(){
  document.addEventListener('click',function(e){
    var c=e.target.closest('[data-copy]');
    if(c){var v=c.getAttribute('data-copy');var done=function(){var o=c.textContent;c.textContent='Copied!';setTimeout(function(){c.textContent=o},1400)};
      if(navigator.clipboard){navigator.clipboard.writeText(v).then(done,function(){prompt('Link copy karo:',v)})}else{prompt('Link copy karo:',v)}}
    var s=e.target.closest('[data-share]');
    if(s){var u=s.getAttribute('data-share'),t=s.getAttribute('data-title');
      if(navigator.share){navigator.share({title:t,url:u}).catch(function(){})}
      else if(navigator.clipboard){navigator.clipboard.writeText(u);var l=s.querySelector('span');var o=l.textContent;l.textContent='Link copied';setTimeout(function(){l.textContent=o},1400)}
      else{prompt('Link copy karo:',u)}}
  });
  var flashBtn=function(e){var b=e.target.closest&&e.target.closest('.btn,.act');if(!b)return;b.classList.add('hit');setTimeout(function(){b.classList.remove('hit')},420)};
  document.addEventListener('pointerdown',flashBtn);
  document.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')flashBtn(e)});
  document.addEventListener('submit',function(e){var m=e.target.getAttribute('data-confirm');if(m&&!confirm(m))e.preventDefault()});
  var pi=document.getElementById('photoIn');
  if(pi)pi.addEventListener('change',function(){var f=pi.files[0];if(!f)return;var img=document.getElementById('photoPrev');var ph=document.getElementById('photoPh');img.src=URL.createObjectURL(f);img.hidden=false;if(ph)ph.hidden=true});
})();
</script>`;
}

module.exports = { home, login, forgot, help, helpThread, notFound, inactive, errorPage, admin, dashboard, profile };
