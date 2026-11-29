'use strict';
// StudentFolio: student ka dashboard aur public page (blue theme). Baaki pages views.js mein hain.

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
  li: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13c0-2 1.5-3 3-3s2.5 1 2.5 3v4"/></svg>',
  gh: '<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
  cert: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 9h8M8 12h5M9 16l-1.5 4L12 18l4.5 2L15 16"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
};

const DECL = 'I hereby declare that the information given above is true to the best of my knowledge and belief.';
const YEARS = ['', '1st year', '2nd year', '3rd year', '4th year', 'Final year', 'Graduated', 'Post graduate', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Other'];

function layout(ctx, o) {
  const u = ctx && ctx.user;
  const nav = u
    ? `<a href="${u.role === 'admin' ? '/admin' : '/dashboard'}">${u.role === 'admin' ? 'Admin' : 'My Profile'}</a><a href="/logout" class="nav-out">Logout</a>`
    : '<a href="/login">Login</a>';
  const helpLink = '<a href="/help" class="nav-help">Help</a>';
  const meta = [
    `<meta name="description" content="${esc(o.desc || 'MO StudentFolio - Student NFC Card. Your resume, one tap away.')}">`,
    `<meta property="og:title" content="${esc(o.title)}">`,
    `<meta property="og:description" content="${esc(o.desc || 'Student profile')}">`,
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
<link rel="stylesheet" id="themeCss" href="/static/student.css?v=20">
</head>
<body class="stu ${esc(o.bodyClass || '')}">
<header class="topbar">
  <a class="brand" href="/"><img class="brand-logo" src="/static/logo-blue.png" alt="MO logo" width="40" height="40"><em>MO</em><span>STUDENTFOLIO</span></a>
  <nav>${helpLink}${nav}</nav>
</header>
${o.body}
${introScript()}
<footer class="foot">MO StudentFolio &middot; Student NFC Card</footer>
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
  var im=document.createElement('img');im.className='intro-logo';im.src='/static/logo-blue.png';im.alt='';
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
    title: 'MO StudentFolio | Student NFC Card',
    bodyClass: 'is-home',
    body: `<main class="hero">
  <img class="hero-logo" src="/static/logo.png" alt="MO StudentFolio logo" width="220" height="220">
  <p class="eyebrow">STUDENT TAB &middot; NFC CARD</p>
  <h1>YOUR RESUME.<br><span>ONE TAP</span> AWAY.</h1>
  <p class="lead">Recruiters, colleges and mentors tap the NFC tag and instantly see your resume, projects, skills, certificates and contact.</p>
  <div class="hero-cta"><a class="btn" href="/login">Student Login</a></div>
</main>`
  });
}

function login(ctx, o) {
  o = o || {};
  return layout(ctx, {
    title: 'Login | MO StudentFolio',
    body: `<main class="narrow">
  <section class="panel login">
    <h1 class="h-sm">Welcome back</h1>
    <p class="muted">Admin ya student account se login karo.</p>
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
    title: 'Password bhool gaye | MO StudentFolio',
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
    title: 'Help | MO StudentFolio',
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
    title: 'Help chat | MO StudentFolio',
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
  return layout({ user: null }, { title: 'Not found | MO StudentFolio', body: '<main class="hero"><p class="eyebrow">404</p><h1>PROFILE <span>NOT FOUND</span></h1><p class="lead">Ye link kisi player se match nahi karta.</p></main>' });
}
function inactive() {
  return layout({ user: null }, { title: 'Unavailable | MO StudentFolio', body: '<main class="hero"><p class="eyebrow">PROFILE</p><h1>CURRENTLY <span>UNAVAILABLE</span></h1><p class="lead">Ye profile abhi band hai.</p></main>' });
}
function errorPage(ctx, msg) {
  return layout(ctx, { title: 'Error | MO StudentFolio', body: `<main class="hero"><p class="eyebrow">OOPS</p><h1>SOMETHING <span>WENT WRONG</span></h1><p class="lead">${esc(msg)}</p></main>` });
}

// ---------- Admin ----------
function completeness(pl) {
  const keys = [pl.photo, pl.name, pl.position, pl.club, pl.year_of_study, pl.cgpa, pl.city, pl.whatsapp, pl.email, pl.linkedin, pl.github, pl.cv_pdf, pl.education, pl.skills, pl.projects, pl.highlights || pl.video];
  return Math.round(keys.filter((x) => String(x || '').trim()).length / keys.length * 100);
}
function admin(ctx, o) {
  const total = o.players.length;
  const activeN = o.players.filter((x) => x.active).length;
  const totalTaps = o.players.reduce((s, x) => s + Number(x.views || 0), 0);
  const cards = o.players.map((pl) => {
    const link = o.baseUrl + '/p/' + pl.slug;
    const pct = completeness(pl);
    const meta = [pl.position, pl.club].filter(Boolean).map(esc).join(' &middot; ');
    const chip = (ok, t) => `<span class="mini ${ok ? 'yes' : 'no'}">${t}</span>`;
    const search = [pl.name, pl.username, pl.position, pl.club, pl.city, pl.slug].join(' ').toLowerCase();
    return `<article class="pcard ${pl.active ? '' : 'is-off'}" data-search="${esc(search)}" data-status="${pl.active ? 'active' : 'off'}">
  <div class="pc-head">
    <div class="pc-av">${pl.photo ? `<img src="/uploads/${esc(pl.photo)}" alt="">` : `<span>${esc(initials(pl.name || pl.username))}</span>`}</div>
    <div class="pc-id"><b>${esc(pl.name || pl.username)}</b><small>@${esc(pl.username)}${meta ? ' &middot; ' + meta : ''}</small></div>
    <span class="pill ${pl.active ? 'on' : 'off'}">${pl.active ? 'Active' : 'Deactivated'}</span>
  </div>
  <div class="pc-stats">
    <div><b>${Number(pl.views || 0)}</b><span>Taps</span></div>
    <div><b>${pct}%</b><span>Profile complete</span></div>
  </div>
  <div class="bar"><i style="width:${pct}%"></i></div>
  <div class="pc-chips">${chip(pl.photo, 'Photo')}${chip(pl.whatsapp, 'WhatsApp')}${chip(pl.linkedin, 'LinkedIn')}${chip(pl.github, 'GitHub')}${chip(pl.cv_pdf, 'Resume')}${chip(pl.cert_pdf, 'Certificates')}${chip(pl.highlights || pl.video, 'Video')}</div>
  <div class="pc-link"><a class="mono" href="/p/${esc(pl.slug)}" target="_blank">/p/${esc(pl.slug)}</a></div>
  <div class="pc-acts">
    <a class="btn xs" href="/admin/edit/${pl.id}">Edit profile</a>
    <a class="btn xs ghost" href="/p/${esc(pl.slug)}" target="_blank">View</a>
    <button type="button" class="btn xs ghost" data-copy="${esc(link)}">Copy link</button>
    <form method="POST" action="/admin/toggle/${pl.id}"><button class="btn xs ${pl.active ? 'danger' : 'ghost'}" type="submit">${pl.active ? 'Deactivate' : 'Activate'}</button></form>
  </div>
  <details class="more"><summary>Password / Delete</summary>
    <form method="POST" action="/admin/password/${pl.id}" class="pwform"><input name="password" placeholder="New password (6+)" minlength="6" required><button class="btn xs ghost" type="submit">Set password</button></form>
    <form method="POST" action="/admin/delete/${pl.id}" data-confirm="Is student ko hamesha ke liye delete karna hai?"><button class="btn xs danger" type="submit">Delete student</button></form>
  </details>
</article>`;
  }).join('');
  return layout(ctx, {
    title: 'Admin | MO StudentFolio',
    bodyClass: 'is-admin',
    body: `<main class="wrap">
  <div class="adm-head"><div><p class="eyebrow">ADMIN PANEL</p><h1 class="h-md">Students control room</h1></div></div>
  ${flash(o.ok, o.error)}
  ${o.weakPassword ? '<div class="flash err"><b>Suraksha chetavni:</b> Aapka admin password abhi default (ChangeMe123!) hai. Neeche "Admin password" se turant badlo.</div>' : ''}
  ${(o.resets && o.resets.length) ? `<section class="panel reset-panel">
    <h2 class="h-sec">Password reset requests (${o.resets.length})</h2>
    <p class="muted">Ye students password bhool gaye hain. Naya password daalo, phir use WhatsApp/call par bata do.</p>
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
    <div class="kpi"><b>${total}</b><span>Students</span></div>
    <div class="kpi"><b>${activeN}</b><span>Active</span></div>
    <div class="kpi"><b>${total - activeN}</b><span>Deactivated</span></div>
    <div class="kpi"><b>${totalTaps}</b><span>Total taps</span></div>
  </div>
  <section class="panel">
    <h2 class="h-sec">Naya student account</h2>
    <form method="POST" action="/admin/create" class="grid3">
      <label class="field"><span>Student ka naam</span><input name="name" placeholder="Rahul Sharma"></label>
      <label class="field"><span>Username (login ke liye)</span><input name="username" required pattern="[A-Za-z0-9_.\-]{3,40}" placeholder="rahul10"></label>
      <label class="field"><span>Password</span><input name="password" required minlength="6" placeholder="kam se kam 6 akshar"></label>
      <div class="full"><button class="btn" type="submit">Student banao</button></div>
    </form>
  </section>
  <section class="panel">
    <h2 class="h-sec">Saare students (${total})</h2>
    ${total ? `<div class="toolbar">
      <input type="search" id="admSearch" placeholder="Naam, username, course ya college se khojo..." autocomplete="off">
      <div class="filters" id="admFilters"><button type="button" class="chipbtn on" data-f="all">All</button><button type="button" class="chipbtn" data-f="active">Active</button><button type="button" class="chipbtn" data-f="off">Deactivated</button></div>
    </div>
    <div class="pgrid" id="pgrid">${cards}</div>
    <p class="muted" id="admEmpty" hidden>Koi student nahi mila.</p>` : '<p class="muted">Abhi koi student nahi hai. Upar se pehla student banao.</p>'}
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
(function(){var q=document.getElementById('admSearch');if(!q)return;var f='all',cards=[].slice.call(document.querySelectorAll('.pcard'));
function run(){var t=q.value.trim().toLowerCase(),n=0;cards.forEach(function(c){var ok=(f==='all'||c.dataset.status===f)&&(!t||c.dataset.search.indexOf(t)>-1);c.hidden=!ok;if(ok)n++;});document.getElementById('admEmpty').hidden=n>0;}
q.addEventListener('input',run);
document.getElementById('admFilters').addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;f=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});run();});})();
</script>`
  });
}

// ---------- Student / admin edit form ----------
function dashboard(ctx, o) {
  const p = o.p;
  if (!p) return layout(ctx, { title: 'Profile | MO StudentFolio', body: '<main class="narrow"><section class="panel"><p>Is account ka profile nahi mila. Admin se baat karo.</p></section></main>' });
  const v = (k) => esc(p[k]);
  const tplCard = (id, label, sub) => `<label class="tpl"><input type="radio" name="template" value="${id}" ${p.template === id ? 'checked' : ''}><span class="tpl-box tpl-${id}"><i></i><i></i><i></i></span><b>${label}</b><small>${sub}</small></label>`;
  const link = o.baseUrl + '/p/' + p.slug;
  return layout(ctx, {
    title: (o.isAdminEdit ? 'Edit student' : 'My profile') + ' | MO StudentFolio',
    bodyClass: 'is-admin',
    body: `<main class="wrap">
  ${o.isAdminEdit ? '<p><a class="back" href="/admin">&larr; Admin panel</a></p>' : ''}
  ${o.saved ? '<div class="flash ok">Save ho gaya. Neeche "View public page" se dekh lo.</div>' : ''}
  ${o.ok ? `<div class="flash ok">${esc(o.ok)}</div>` : ''}
  ${o.error ? `<div class="flash err">${esc(o.error)}</div>` : ''}
  <section class="panel linkbox">
    <div><p class="eyebrow">NFC LINK</p><a class="mono big" href="/p/${esc(p.slug)}" target="_blank">${esc(link)}</a><p class="muted">Ye link NFC tag / QR mein likhna hai. Taps: <b>${Number(p.views || 0)}</b></p></div>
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
        <label class="field"><span>Poora naam</span><input name="name" value="${v('name')}" maxlength="80"></label>
        <label class="field"><span>Course / Branch</span><input name="position" value="${v('position')}" placeholder="B.Tech Computer Science, BBA, B.Com..." maxlength="80"></label>
        <label class="field"><span>College / School</span><input name="club" value="${v('club')}" maxlength="100"></label>
        <label class="field"><span>Year / Class</span><select name="year_of_study">${YEARS.map((x) => `<option value="${x}" ${p.year_of_study === x ? 'selected' : ''}>${x || 'Select'}</option>`).join('')}</select></label>
      </div>
      <div class="grid4">
        <label class="field"><span>CGPA / Percentage</span><input name="cgpa" value="${v('cgpa')}" placeholder="8.5 ya 82%" maxlength="20"></label>
        <label class="field"><span>City</span><input name="city" value="${v('city')}" maxlength="60"></label>
        <label class="field"><span>Age</span><input name="age" value="${v('age')}" inputmode="numeric" maxlength="3"></label>
      </div>
      <label class="field"><span>Career objective / About me (2-3 line)</span><textarea name="bio" rows="3" maxlength="600" placeholder="Main kya banna chahta hoon, kis field mein interest hai">${v('bio')}</textarea></label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Contact aur social links</h2>
      <p class="muted">Sirf wahi bharo jo public karna chahte ho. Aadhaar, PAN ya ghar ka pata kabhi mat daalo.</p>
      <div class="grid2">
        <label class="field"><span>WhatsApp number (country code ke saath, jaise 919876543210)</span><input name="whatsapp" value="${v('whatsapp')}" inputmode="tel" maxlength="20"></label>
        <label class="field"><span>WhatsApp ka chhota message</span><input name="whatsapp_msg" value="${v('whatsapp_msg')}" maxlength="200"></label>
        <label class="field"><span>Phone (call button ke liye)</span><input name="phone" value="${v('phone')}" inputmode="tel" maxlength="20"></label>
        <label class="field"><span>Email</span><input name="email" type="email" value="${v('email')}" maxlength="120"></label>
        <label class="field"><span>LinkedIn (username ya poora link)</span><input name="linkedin" value="${v('linkedin')}" placeholder="rahul-sharma-123" maxlength="200"></label>
        <label class="field"><span>GitHub (username ya poora link)</span><input name="github" value="${v('github')}" placeholder="rahulsharma" maxlength="200"></label>
        <label class="field"><span>Portfolio / Website link</span><input name="portfolio" value="${v('portfolio')}" placeholder="https://..." maxlength="200" inputmode="url"></label>
        <label class="field"><span>Instagram (username ya poora link)</span><input name="instagram" value="${v('instagram')}" maxlength="150"></label>
      </div>
    </section>

    <section class="panel">
      <h2 class="h-sec">Documents (PDF)</h2>
      <label class="field"><span>Resume PDF (max 8 MB)</span><input type="file" name="cv_pdf" accept="application/pdf">${p.cv_pdf ? `<small><a href="/uploads/${esc(p.cv_pdf)}" target="_blank">Maujooda resume dekho</a></small>` : ''}</label>
      <label class="field"><span>Certificates PDF (saare certificate ek PDF mein, max 8 MB)</span><input type="file" name="cert_pdf" accept="application/pdf">${p.cert_pdf ? `<small><a href="/uploads/${esc(p.cert_pdf)}" target="_blank">Maujooda certificates dekho</a></small><label class="check"><input type="checkbox" name="remove_cert" value="1"> Ye certificates PDF hata do</label>` : ''}</label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Intro video</h2>
      <label class="field big"><span>YouTube link</span><input name="highlights" value="${v('highlights')}" placeholder="https://youtube.com/watch?v=..." maxlength="300" inputmode="url"></label>
      <p class="or">YA / AUR</p>
      <label class="field big"><span>Video file upload (MP4, WebM ya MOV, max 30 MB)</span><input type="file" name="video" accept="video/mp4,video/webm,video/quicktime"></label>
      ${p.video ? `<div class="vprev"><video src="/uploads/${esc(p.video)}" controls playsinline preload="metadata"></video><label class="check"><input type="checkbox" name="remove_video" value="1"> Ye video hata do</label></div>` : ''}
      <small class="muted">Dono daal sakte ho. Badi video ho to YouTube link use karo.</small>
    </section>

    <section class="panel">
      <h2 class="h-sec">Resume details</h2>
      <p class="muted">Har line mein ek entry likho. Link daaloge to wo public page par clickable ban jayega.</p>
      <label class="field"><span>Education (degree | college | saal | marks)</span><textarea name="education" rows="4" maxlength="2000" placeholder="B.Tech CSE | ABC College | 2022-2026 | 8.2 CGPA&#10;Class 12 | XYZ School | 2022 | 88%&#10;Class 10 | XYZ School | 2020 | 91%">${v('education')}</textarea></label>
      <label class="field"><span>Skills (comma ya nayi line se alag karo)</span><textarea name="skills" rows="3" maxlength="1000" placeholder="Python, Excel, Public speaking, Canva">${v('skills')}</textarea></label>
      <label class="field"><span>Projects (project ka naam | 1 line kya banaya | link)</span><textarea name="projects" rows="5" maxlength="3000" placeholder="Attendance App | College ke liye Android app | https://github.com/...">${v('projects')}</textarea></label>
      <label class="field"><span>Internship / Experience</span><textarea name="career" rows="4" maxlength="3000" placeholder="Summer 2025 | Company | Intern | Kya kaam kiya">${v('career')}</textarea></label>
      <label class="field"><span>Certificates / Courses (naam ya link)</span><textarea name="certificates" rows="3" maxlength="2000" placeholder="Google Data Analytics | Coursera">${v('certificates')}</textarea></label>
      <label class="field"><span>Achievements (awards, competitions)</span><textarea name="achievements" rows="4" maxlength="3000">${v('achievements')}</textarea></label>
      <label class="field"><span>Extra-curricular (clubs, sports, volunteering)</span><textarea name="extracurricular" rows="3" maxlength="2000">${v('extracurricular')}</textarea></label>
    </section>

    <section class="panel">
      <h2 class="h-sec">Personal details</h2>
      <p class="muted">Sab optional hai. Jo bharoge wahi public page par dikhega. Poora ghar ka pata mat daalo, sirf area/city kaafi hai.</p>
      <div class="grid2">
        <label class="field"><span>Date of birth</span><input type="date" name="dob" value="${v('dob')}"></label>
        <label class="field"><span>Gender</span><select name="gender">${['', 'Male', 'Female', 'Other', 'Prefer not to say'].map((x) => `<option value="${x}" ${p.gender === x ? 'selected' : ''}>${x || 'Select'}</option>`).join('')}</select></label>
        <label class="field"><span>Nationality</span><input name="nationality" value="${v('nationality')}" placeholder="Indian" maxlength="60"></label>
        <label class="field"><span>Languages known</span><input name="languages" value="${v('languages')}" placeholder="Hindi, English, Punjabi" maxlength="200"></label>
        <label class="field"><span>Hobbies</span><input name="hobbies" value="${v('hobbies')}" placeholder="Reading, Cricket, Music" maxlength="300"></label>
        <label class="field"><span>Address (area, city)</span><input name="address" value="${v('address')}" placeholder="Sector 21, Pune" maxlength="300"></label>
      </div>
    </section>

    <section class="panel">
      <h2 class="h-sec">Declaration &amp; Signature</h2>
      <label class="check"><input type="checkbox" name="decl_on" value="1" ${p.decl_on === '1' ? 'checked' : ''}> Public page par declaration dikhao</label>
      <label class="field"><span>Declaration</span><textarea name="decl_text" rows="2" maxlength="400">${esc(p.decl_text || DECL)}</textarea></label>
      <div class="grid2">
        <label class="field"><span>Place</span><input name="decl_place" value="${v('decl_place')}" placeholder="Pune" maxlength="60"></label>
        <label class="field"><span>Date</span><input type="date" name="decl_date" value="${v('decl_date')}"></label>
      </div>
      <div class="photo-row">
        <div class="avatar sig-prev">${p.signature ? `<img src="/uploads/${esc(p.signature)}" alt="">` : '<span>Sign</span>'}</div>
        <label class="field grow"><span>Signature photo (safed kagaz par sign karke photo lo, JPG/PNG)</span><input type="file" name="signature" accept="image/jpeg,image/png,image/webp">${p.signature ? '<label class="check"><input type="checkbox" name="remove_signature" value="1"> Signature hata do</label>' : ''}</label>
      </div>
    </section>

    <section class="panel">
      <h2 class="h-sec">Profile design</h2>
      <div class="tpls">
        ${tplCard('classic', 'Classic', 'Clean aur balanced')}
        ${tplCard('bold', 'Bold', 'Bada naam aur photo')}
        ${tplCard('minimal', 'Minimal', 'Saaf aur simple')}
        ${tplCard('card', 'ID Card', 'Student card look')}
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
  const email = String(p.email || '').trim();
  const li = String(p.linkedin || '').trim(), gh = String(p.github || '').trim(), pf = String(p.portfolio || '').trim();
  const http = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '');
  return {
    wa: digits ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(p.whatsapp_msg || '') : '',
    tel: tel ? 'tel:' + tel : '',
    ig: ig ? (/^https?:\/\//i.test(ig) ? http(ig) : 'https://instagram.com/' + ig.replace(/^@/, '').replace(/[^A-Za-z0-9._]/g, '')) : '',
    mail: /^[^\s@<>"]+@[^\s@<>"]+$/.test(email) ? 'mailto:' + email : '',
    li: li ? (/^https?:\/\//i.test(li) ? http(li) : 'https://www.linkedin.com/in/' + encodeURIComponent(li)) : '',
    gh: gh ? (/^https?:\/\//i.test(gh) ? http(gh) : 'https://github.com/' + encodeURIComponent(gh)) : '',
    web: http(pf),
    cv: p.cv_pdf ? '/uploads/' + p.cv_pdf : '',
    cert: p.cert_pdf ? '/uploads/' + p.cert_pdf : '',
    video: p.video ? '/uploads/' + p.video : '',
    yt: /^https?:\/\//i.test(p.highlights || '') ? p.highlights : ''
  };
}
function ytEmbed(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : '';
}
const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>');
const commaList = (t) => String(t || '').split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);
const lines = (t) => String(t || '').split('\n').map((s) => s.trim()).filter(Boolean);
function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?'; }

function act(href, icon, label, cls, ext) {
  if (!href) return '';
  return `<a class="act ${cls || ''}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${icon}<span>${label}</span></a>`;
}
function actions(L) {
  return `<div class="acts-grid">
  ${act(L.wa, ICON.wa, 'WhatsApp', 'primary', true)}
  ${act(L.cv, ICON.cv, 'Resume (PDF)', '', true)}
  ${act(L.tel, ICON.call, 'Call')}
  ${act(L.mail, ICON.mail, 'Email')}
  ${act(L.li, ICON.li, 'LinkedIn', '', true)}
  ${act(L.gh, ICON.gh, 'GitHub', '', true)}
  ${act(L.web, ICON.globe, 'Portfolio', '', true)}
  ${act(L.ig, ICON.ig, 'Instagram', '', true)}
  ${act(L.cert, ICON.cert, 'Certificates', '', true)}
</div>`;
}
function stats(p) {
  const list = [[p.year_of_study, 'Year'], [p.cgpa, 'CGPA / %'], [p.age, 'Age'], [p.city, 'City']].filter((x) => x[0]);
  if (!list.length) return '';
  return `<div class="statbar">${list.map((x) => `<div><b>${esc(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div>`;
}
function sections(p, L) {
  const emb = ytEmbed(L.yt);
  const edu = lines(p.education), skills = commaList(p.skills), proj = lines(p.projects), exp = lines(p.career), certs = lines(p.certificates), ach = lines(p.achievements), extra = lines(p.extracurricular);
  const list = (title, arr, cls) => {
    if (!arr.length) return '';
    const tag = cls === 'timeline' ? 'ol' : 'ul';
    return `<section class="panel"><h2 class="h-sec">${title}</h2><${tag} class="${cls}">${arr.map((l) => `<li>${linkify(l)}</li>`).join('')}</${tag}></section>`;
  };
  let out = '';
  if (p.bio) out += `<section class="panel"><h2 class="h-sec">Career objective</h2><p class="bio">${esc(p.bio)}</p></section>`;
  if (L.video || L.yt) {
    out += `<section class="panel"><h2 class="h-sec">Intro video</h2>${L.video ? `<div class="video file"><video src="${esc(L.video)}" controls playsinline preload="metadata"></video></div>` : ''}${emb ? `<div class="video"><iframe src="${esc(emb)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''}
    ${L.yt ? `<a class="act yt" href="${esc(L.yt)}" target="_blank" rel="noopener">${ICON.play}<span>Watch on YouTube</span></a>` : ''}</section>`;
  }
  out += list('Education', edu, 'timeline');
  if (skills.length) out += `<section class="panel"><h2 class="h-sec">Skills</h2><div class="chips">${skills.map((l) => `<span>${esc(l)}</span>`).join('')}</div></section>`;
  out += list('Projects', proj, 'ach');
  out += list('Internship / Experience', exp, 'timeline');
  out += list('Certificates', certs, 'ach');
  out += list('Achievements', ach, 'ach');
  out += list('Extra-curricular', extra, 'ach');
  const fmt = (d) => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
  const pd = [['Date of birth', fmt(p.dob)], ['Gender', p.gender], ['Nationality', p.nationality], ['Languages', p.languages], ['Hobbies', p.hobbies], ['Address', p.address]].filter((x) => x[1]);
  if (pd.length) out += `<section class="panel"><h2 class="h-sec">Personal details</h2><dl class="pdet">${pd.map((x) => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></section>`;
  if (p.decl_on === '1') {
    out += `<section class="panel decl"><h2 class="h-sec">Declaration</h2><p class="bio">${esc(p.decl_text || DECL)}</p>
    <div class="decl-foot"><div>${p.decl_place ? `<span>Place: <b>${esc(p.decl_place)}</b></span>` : ''}${p.decl_date ? `<span>Date: <b>${esc(fmt(p.decl_date))}</b></span>` : ''}</div>
    <div class="sig">${p.signature ? `<img src="/uploads/${esc(p.signature)}" alt="Signature">` : ''}<b>${esc(p.name || '')}</b></div></div></section>`;
  }
  return out;
}
function utility(p, pageUrl) {
  return `<div class="util">
  <a class="act ghost" href="/p/${esc(p.slug)}/contact.vcf">${ICON.save}<span>Save contact</span></a>
  <button type="button" class="act ghost" data-share="${esc(pageUrl)}" data-title="${esc(p.name || 'Student')}">${ICON.share}<span>Share</span></button>
</div>`;
}
function photoTag(p, cls) {
  return p.photo ? `<img class="${cls}" src="/uploads/${esc(p.photo)}" alt="${esc(p.name)}">` : `<div class="${cls} ph">${esc(initials(p.name))}</div>`;
}
const sub = (p) => [p.position, p.club].filter(Boolean).map(esc).join(' &middot; ');

function tplClassic(p, L, pageUrl) {
  return `<main class="pf pf-classic">
  <section class="hero-card">
    ${photoTag(p, 'hero-img')}
    <div class="hero-shade"></div>
    <div class="hero-meta"><h1>${esc(p.name || 'Student')}</h1><p>${sub(p)}${p.city ? ' &middot; ' + esc(p.city) : ''}</p></div>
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
    ${photoTag(p, 'bold-img')}
    <div class="bold-meta"><h1>${esc(p.name || 'Student')}</h1><p>${sub(p)}</p></div>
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
    <div><h1>${esc(p.name || 'Student')}</h1><p>${sub(p)}</p></div>
  </section>
  <p class="min-facts">${[p.year_of_study ? esc(p.year_of_study) : '', p.cgpa ? 'CGPA ' + esc(p.cgpa) : '', p.age ? 'Age ' + esc(p.age) : '', p.city ? esc(p.city) : ''].filter(Boolean).join(' &nbsp;&middot;&nbsp; ')}</p>
  ${actions(L)}
  ${utility(p, pageUrl)}
  ${sections(p, L)}
</main>`;
}
function tplCard(p, L, pageUrl) {
  const s = [[p.year_of_study, 'YEAR'], [p.cgpa, 'CGPA'], [p.age, 'AGE'], [p.city, 'CITY']].filter((x) => x[0]);
  return `<main class="pf pf-card">
  <section class="fut">
    <div class="fut-top">
      <div class="fut-id"><b>${esc(initials(p.club || 'ID'))}</b><span>${esc(String(p.position || 'STU').slice(0, 4))}</span></div>
      ${photoTag(p, 'fut-img')}
    </div>
    <h1>${esc(p.name || 'Student')}</h1>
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
  const desc = [p.position, p.club, p.city].filter(Boolean).join(' | ') || 'Student profile';
  return layout(ctx, {
    title: (p.name || 'Student') + ' | MO StudentFolio',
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

module.exports = { dashboard, profile };
