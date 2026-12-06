// ===== Instructor portal: account, trial/subscription, classes, live results, invites (admin) =====
const APP = (typeof CONFIG!=='undefined' && CONFIG.appName) || 'CivilQuest';
const $ = id => document.getElementById(id);
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const starStr=(n,of=3)=>Array.from({length:of},(_,i)=>`<span class="star ${i<n?'':'off'}">★</span>`).join('');
const main = $('main');
const appUrl = () => (CONFIG.appUrl || location.href.replace(/portal\.html.*$/,''));
const isAdmin = u => !!u && (CONFIG.adminUids||[]).includes(u.uid);
const fmtDate = d => d ? d.toLocaleDateString([], {day:'numeric', month:'short', year:'numeric'}) : '';

// Mistake labels for every course
const LABELS = {};
const computeLabels = C=>{ const L=Object.assign({}, C.labels||{}); C.levels.forEach(lv=>C.buildSteps(lv).forEach(x=>{
  (x.options||[]).forEach((o,k)=>{ if(o.lab) L[`${x.key}-${k}`]=o.lab; });
  (x.traps||[]).forEach(t=>{ if(t.lab) L[t.id]=t.lab; });
  if (x.type==='num' && !L['arith-'+x.key]) L['arith-'+x.key]='Other error: '+x.title;
  if (x.missLab) L[x.key+'-miss']=x.missLab;
  if (x.type==='match' && x.lab) L[x.key+'-wrong']=x.lab;
})); LABELS[C.id]=L; };
Object.values(window.COURSES||{}).forEach(computeLabels);
const BUILTIN = new Set(Object.keys(window.COURSES||{}));
const plain = h => { const t=document.createElement('div'); t.innerHTML=String(h==null?'':h); return t.textContent; };
// Launch offer: free for every instructor until the end of CONFIG.freeUntil (local time)
const freeEnd = () => { const d = CONFIG.freeUntil ? new Date(CONFIG.freeUntil+'T23:59:59') : null; return d && !isNaN(d) ? d : null; };
const inFreePeriod = () => { const d=freeEnd(); return !!d && new Date() <= d; };

const configured = typeof CONFIG!=='undefined' && CONFIG.firebase && CONFIG.firebase.apiKey && !/PASTE/.test(CONFIG.firebase.apiKey) && typeof firebase!=='undefined';
let auth, db, USER=null, PROFILE=null, CLAIMS={}, unsub=null, unsubClasses=null, SIGNING_UP=false, unsubAdmin=null;
const stopAdmin=()=>{ if(unsubAdmin){ unsubAdmin(); unsubAdmin=null; } };

function topbar(){
  $('who').innerHTML = USER && !USER.isAnonymous
    ? `<span class="note">${esc(USER.email||'')}</span><button class="btn ghost" id="signout" type="button">Sign out</button>` : '';
  const so=$('signout'); if (so) so.onclick=()=>auth.signOut();
}

// ---- Access: subscription (Stripe custom claim), invited trial, or admin ----
function access(){
  if (isAdmin(USER)) return {ok:true, label:'Administrator', kind:'admin'};
  if (CLAIMS.stripeRole === 'instructor') return {ok:true, label:'Subscription active', kind:'paid'};
  if (PROFILE && PROFILE.status==='trial' && PROFILE.trialEnds && PROFILE.trialEnds.toDate() > new Date() && !(inFreePeriod() && PROFILE.trialEnds.toDate() < freeEnd()))
    return {ok:true, label:`Free trial until ${fmtDate(PROFILE.trialEnds.toDate())}`, kind:'trial'};
  if (PROFILE && inFreePeriod()) return {ok:true, label:`Free until ${fmtDate(freeEnd())}`, kind:'free'};
  if (PROFILE && PROFILE.status==='trial') return {ok:false, label:'Trial ended', kind:'ended'};
  return {ok:false, label:'No active plan', kind:'none'};
}

// ---- Sign in / create account ----
function renderAuth(mode='signin', msg=''){
  main.innerHTML = `
  <section class="card signin">
    <div class="tabs"><button class="tab ${mode==='signin'?'on':''}" id="t-in" type="button">Sign in</button><button class="tab ${mode==='signup'?'on':''}" id="t-up" type="button">Create instructor account</button></div>
    ${mode==='signin' ? `
    <form id="f-in" class="opts">
      <label class="field"><span>Email</span><input id="in-email" type="email" autocomplete="username" required></label>
      <label class="field"><span>Password</span><input id="in-pass" type="password" autocomplete="current-password" required></label>
      <div class="row"><button class="btn" type="submit">Sign in</button><button class="linkbtn" id="forgot" type="button">Forgot password?</button></div>
    </form>` : `
    <form id="f-up" class="opts">
      <label class="field"><span>Full name</span><input id="up-name" autocomplete="name" required maxlength="80"></label>
      <label class="field"><span>Institution</span><input id="up-inst" autocomplete="organization" required maxlength="120"></label>
      <label class="field"><span>Email</span><input id="up-email" type="email" autocomplete="username" required></label>
      <label class="field"><span>Password (at least 8 characters)</span><input id="up-pass" type="password" autocomplete="new-password" minlength="8" required></label>
      <label class="field"><span>Invite code (optional)</span><input id="up-invite" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20"></label>
      <div class="row"><button class="btn" type="submit">Create account</button></div>
      <p class="note">${inFreePeriod()?`Free for every instructor until ${fmtDate(freeEnd())}: create classes and build your own courses. No invite code or payment needed.`:'Without an invite code, your account is created and you can subscribe when paid plans open.'}</p>
    </form>`}
    <p class="note" id="amsg" role="alert">${esc(msg)}</p>
  </section>`;
  $('t-in').onclick=()=>renderAuth('signin'); $('t-up').onclick=()=>renderAuth('signup');
  if (mode==='signin'){
    $('f-in').onsubmit=async e=>{ e.preventDefault(); $('amsg').textContent='Signing in…';
      try { await auth.signInWithEmailAndPassword($('in-email').value.trim(), $('in-pass').value); }
      catch(err){ $('amsg').textContent = /invalid|wrong-password|user-not-found/.test(err.code||'') ? 'Email or password is incorrect.' : 'Sign-in failed: '+(err.message||err.code); } };
    $('forgot').onclick=async()=>{ const em=$('in-email').value.trim(); if(!em){ $('amsg').textContent='Enter your email first, then tap Forgot password.'; return; }
      try { await auth.sendPasswordResetEmail(em); $('amsg').textContent='Check your email for a link to reset your password.'; } catch(err){ $('amsg').textContent='Could not send the reset email: '+(err.message||err.code); } };
  } else {
    $('f-up').onsubmit=async e=>{ e.preventDefault(); const m=$('amsg');
      const name=$('up-name').value.trim(), inst=$('up-inst').value.trim(), email=$('up-email').value.trim(), pass=$('up-pass').value, invite=$('up-invite').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');
      if (pass.length<8){ m.textContent='Use a password of at least 8 characters.'; return; }
      m.textContent='Creating your account…';
      SIGNING_UP=true;
      try {
        const cred = await auth.createUserWithEmailAndPassword(email, pass);
        USER = cred.user; topbar();
        await createProfile(cred.user, name, inst, invite);
        SIGNING_UP=false;
      } catch(err){
        SIGNING_UP=false;
        if (USER && PROFILE){ renderHome(); const n=document.createElement('p'); n.className='fb mid'; n.textContent=err.message; main.prepend(n); return; }
        m.textContent = err.code==='auth/email-already-in-use' ? 'An account with this email already exists. Sign in instead.'
          : err.code==='invite' ? err.message : 'Could not create the account: '+(err.message||err.code);
      } };
  }
}

async function createProfile(user, name, inst, invite){
  const ref = db.collection('instructors').doc(user.uid);
  const base = {name, institution:inst, email:user.email, createdAt: firebase.firestore.FieldValue.serverTimestamp()};
  if (invite){
    const inv = await db.collection('invites').doc(invite).get().catch(()=>null);
    if (!inv || !inv.exists || inv.data().usedBy){
      await ref.set({...base, status:'none'});
      const e=new Error('Your account was created, but that invite code is not valid or has already been used. Ask for a new code.'); e.code='invite'; PROFILE=(await ref.get()).data(); throw e;
    }
    const days = inv.data().trialDays||90;
    const ends = new Date(Date.now() + days*86400000 - 60000);
    const batch = db.batch();
    batch.set(ref, {...base, status:'trial', invite, trialEnds: firebase.firestore.Timestamp.fromDate(ends)});
    batch.update(db.collection('invites').doc(invite), {usedBy:user.uid, usedAt: firebase.firestore.FieldValue.serverTimestamp()});
    await batch.commit();
  } else {
    await ref.set({...base, status:'none'});
  }
  PROFILE = (await ref.get()).data(); renderHome();
}

// ---- Home: plan + classes ----
function renderHome(){
  if (unsub){ unsub(); unsub=null; } stopAdmin(); leaveBuilder();
  const a = access();
  main.innerHTML = `
  <section class="card">
    <div class="row" style="justify-content:space-between;align-items:center">
      <div><h4>Your account</h4><h2 class="sectitle">${esc((PROFILE&&PROFILE.name)||USER.email)}</h2><span class="note">${esc((PROFILE&&PROFILE.institution)||'')}</span></div>
      <span class="pill ${a.ok?'':(a.kind==='ended'?'off':'warn')}">${esc(a.label)}</span>
    </div>
    ${a.ok ? '' : `<p class="fb mid">${a.kind==='ended'?'Your free trial has ended.':'You don’t have an active plan yet.'} ${CONFIG.subscribeUrl?`<a href="${esc(CONFIG.subscribeUrl)}" target="_blank" rel="noopener">Subscribe</a> to create classes.`:'Paid plans are opening soon. If a colleague invited you, enter your invite code below.'}</p>
      <form id="f-inv" class="row"><label class="field"><span>Invite code</span><input id="inv-code" autocomplete="off" autocapitalize="characters" maxlength="20"></label><button class="btn" type="submit" style="align-self:flex-end">Activate trial</button></form><p class="note" id="invmsg"></p>`}
  </section>
  ${isAdmin(USER)?`<div class="row"><button class="btn ghost" id="admin" type="button">Manage invite codes</button><button class="btn ghost" id="feedback" type="button">Student feedback</button></div>`:''}
  <section class="card">
    <div class="row" style="justify-content:space-between;align-items:center"><h4>Your courses</h4>${a.ok?'<button class="btn" id="newcourse" type="button">Build a course</button>':''}</div>
    <p class="note">Write your own course: chapters, levels, calculation and multiple-choice questions, hints and feedback for common mistakes. Then create a class with it.</p>
    <div class="classlist" id="mycourses"><p class="note">Loading your courses…</p></div>
  </section>
  <section class="card">
    <div class="row" style="justify-content:space-between;align-items:center"><h4>Your classes</h4>${a.ok?'<button class="btn" id="newclass" type="button">New class</button>':''}</div>
    <div id="newform" hidden>
      <form id="f-class" class="opts">
        <label class="field"><span>Class name</span><input id="c-name" maxlength="80" placeholder="e.g. Air pollution control, Section 2" required></label>
        <label class="field"><span>Course</span><select id="c-course">${courseOptions()}</select></label>
        <div class="row"><button class="btn" type="submit">Create class</button><button class="btn ghost" id="c-cancel" type="button">Cancel</button></div>
        <p class="note" id="cmsg"></p>
      </form>
    </div>
    <div class="classlist" id="classes"><p class="note">Loading your classes…</p></div>
  </section>`;
  const ad=$('admin'); if(ad) ad.onclick=renderAdmin;
  const fbk=$('feedback'); if(fbk) fbk.onclick=renderFeedbackInbox;
  const nco=$('newcourse'); if(nco) nco.onclick=()=>openBuilder(null);
  loadMyCourses();
  const nc=$('newclass'); if(nc) nc.onclick=()=>{ $('newform').hidden=false; $('c-name').focus(); };
  const cc=$('c-cancel'); if(cc) cc.onclick=()=>{ $('newform').hidden=true; };
  const fc=$('f-class'); if(fc) fc.onsubmit=async e=>{ e.preventDefault(); await createClass($('c-name').value.trim(), $('c-course').value); };
  const fi=$('f-inv'); if(fi) fi.onsubmit=async e=>{ e.preventDefault(); const code=$('inv-code').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');
    $('invmsg').textContent='Checking…';
    try { await redeemInvite(code); renderHome(); } catch(err){ $('invmsg').textContent = err.code==='invite'? err.message : 'Could not activate: '+(err.message||err.code); } };
  watchClasses();
}

async function redeemInvite(code){
  const inv = await db.collection('invites').doc(code).get().catch(()=>null);
  if (!inv || !inv.exists || inv.data().usedBy){ const e=new Error('That invite code is not valid or has already been used.'); e.code='invite'; throw e; }
  const ends = new Date(Date.now() + (inv.data().trialDays||90)*86400000 - 60000);
  const ref = db.collection('instructors').doc(USER.uid);
  const batch = db.batch();
  batch.update(ref, {status:'trial', invite:code, trialEnds: firebase.firestore.Timestamp.fromDate(ends)});
  batch.update(db.collection('invites').doc(code), {usedBy:USER.uid, usedAt: firebase.firestore.FieldValue.serverTimestamp()});
  await batch.commit();
  PROFILE = (await ref.get()).data();
}

function watchClasses(){
  if (unsubClasses) unsubClasses();
  unsubClasses = db.collection('classes').where('ownerUid','==',USER.uid).onSnapshot(snap=>{
    const el=$('classes'); if(!el) return;
    const list=snap.docs.map(d=>({code:d.id, ...d.data()})).sort((a,b)=>(b.createdAt&&b.createdAt.seconds||0)-(a.createdAt&&a.createdAt.seconds||0));
    el.innerHTML = list.length ? list.map(c=>{ const C=(window.COURSES||{})[c.course];
      return `<button class="classcard" data-code="${esc(c.code)}" type="button"><span class="eyebrow">${esc(C?C.title:c.course)}</span><h3>${esc(c.name)}</h3>
        <span class="row" style="justify-content:space-between"><span class="mono">${esc(c.code)}</span><span class="pill ${c.active===false?'off':''}">${c.active===false?'Closed':'Open'}</span></span></button>`; }).join('')
      : `<p class="note">No classes yet. ${access().ok?'Create one to get a class code for your students.':''}</p>`;
    el.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>renderClass(list.find(c=>c.code===b.dataset.code)));
  }, err=>{ const el=$('classes'); if(el) el.innerHTML=`<p class="note">Could not load classes: ${esc(err.message||err.code)}</p>`; });
}

const CODE_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n=>CODE_CHARS[n%CODE_CHARS.length]).join('');
async function createClass(name, course){
  const m=$('cmsg'); if(!name){ m.textContent='Give the class a name.'; return; }
  m.textContent='Creating…';
  for (let i=0;i<5;i++){
    const code=newCode();
    try {
      await db.collection('classes').doc(code).set({ownerUid:USER.uid, name, course, active:true, createdAt: firebase.firestore.FieldValue.serverTimestamp()});
      $('newform').hidden=true; m.textContent=''; return;
    } catch(err){ if (err.code!=='permission-denied' || i===4){ m.textContent='Could not create the class: '+(err.message||err.code); return; } }
  }
}

// ---- One class: share code + live results ----
let CLS=null, ROWS=[];
function renderClass(c){
  CLS=c; const C=(window.COURSES||{})[c.course];
  const link = appUrl()+'?class='+encodeURIComponent(c.code);
  main.innerHTML = `
  <div class="row"><button class="btn ghost" id="back" type="button">← Your classes</button></div>
  <section class="card">
    <span class="eyebrow">${esc(C?C.title:c.course)}</span><h2 class="sectitle">${esc(c.name)}</h2>
    <div class="sharebox">
      <div class="qr" id="qr" aria-label="QR code that opens the app with this class code"></div>
      <div style="display:flex;flex-direction:column;gap:6px;min-width:0">
        <span class="note">Class code</span><span class="bigcode">${esc(c.code)}</span>
        <span class="note">Students enter this code in the ${esc(APP)} app, or scan the QR code.</span>
        <div class="codebox"><code id="jl">${esc(link)}</code><button class="btn ghost" id="copyl" type="button">Copy link</button></div>
        <div class="row"><span class="pill ${c.active===false?'off':''}">${c.active===false?'Closed to new results':'Open'}</span><button class="linkbtn" id="toggle" type="button">${c.active===false?'Reopen class':'Close class'}</button></div>
        <div class="row"><button class="linkbtn" id="del" type="button" style="color:var(--bad)">Delete class and results…</button></div>
        <div id="delconfirm" hidden class="fb bad"><p style="margin:0 0 8px">This permanently deletes <b>${esc(c.name)}</b> and every student result in it. It can’t be undone. Download the results first if you need them.</p>
          <div class="row"><button class="btn danger" id="delyes" type="button">Delete permanently</button><button class="btn ghost" id="delno" type="button">Cancel</button></div></div>
      </div>
    </div>
  </section>
  <div class="row" style="align-items:center;justify-content:space-between"><h2 class="sectitle">Results</h2><div class="row" style="align-items:center"><span class="live" id="live" hidden><i></i>Live</span><button class="btn ghost" id="dl" type="button">Download results (.csv)</button></div></div>
  <p class="note" id="status">Loading results…</p>
  <div id="out"></div>`;
  $('back').onclick=()=>{ if(unsub){unsub();unsub=null;} renderHome(); };
  try { new QRCode($('qr'), {text:link, width:300, height:300, colorDark:'#13242E', colorLight:'#ffffff', correctLevel:QRCode.CorrectLevel.M}); } catch(e){ $('qr').hidden=true; }
  $('copyl').onclick=async()=>{ try{ await navigator.clipboard.writeText(link); $('copyl').textContent='Copied'; }catch(e){ const r=document.createRange(); r.selectNodeContents($('jl')); const s=getSelection(); s.removeAllRanges(); s.addRange(r); } };
  $('toggle').onclick=async()=>{ try { await db.collection('classes').doc(c.code).update({active: c.active===false}); c.active = c.active===false; renderClass(c); } catch(e){ $('status').textContent='Could not change the class: '+(e.message||e.code); } };
  $('dl').onclick=downloadCsv;
  $('del').onclick=()=>{ $('delconfirm').hidden=false; };
  $('delno').onclick=()=>{ $('delconfirm').hidden=true; };
  $('delyes').onclick=async()=>{ $('delyes').disabled=true; $('delyes').textContent='Deleting…';
    try {
      if (unsub){ unsub(); unsub=null; }
      const snap = await db.collection('attempts').where('ownerUid','==',USER.uid).where('classCode','==',c.code).get();
      for (let i=0;i<snap.docs.length;i+=400){ const b=db.batch(); snap.docs.slice(i,i+400).forEach(d=>b.delete(d.ref)); await b.commit(); }
      await db.collection('classes').doc(c.code).delete();
      renderHome();
    } catch(e){ $('status').textContent='Could not delete the class: '+(e.message||e.code); $('delyes').disabled=false; $('delyes').textContent='Delete permanently'; } };
  if (unsub) unsub();
  unsub = db.collection('attempts').where('ownerUid','==',USER.uid).where('classCode','==',c.code).onSnapshot(snap=>{
    ROWS = snap.docs.map(d=>{ const x=d.data(); return {name:String(x.name||'').trim()||'Student', course:x.course, chapter:x.chapter, level:x.level|0, stars:x.stars|0, mistakes:x.mistakes|0, slips:x.slips||{}, at:x.at&&x.at.toDate?x.at.toDate():null}; });
    $('live').hidden=false; renderResults();
  }, err=>{ $('status').textContent='Could not load results: '+(err.message||err.code); });
}

function renderResults(){
  const C=(window.COURSES||{})[CLS.course]; const labels=LABELS[CLS.course]||{};
  if (!C){ const cls=CLS; $('status').textContent='Loading the course…';
    ensureCourse(cls.course).then(ok=>{ if (CLS!==cls) return; if (ok) renderResults(); else $('status').textContent='This class uses a course that has been deleted, so results can’t be shown by level.'; }); return; }
  const key = n => n.toLowerCase().replace(/\s+/g,' ');
  const students={};
  ROWS.forEach(r=>{ const k=key(r.name); const s=students[k]=students[k]||{name:r.name, levels:{}, last:null}; const l=s.levels[r.level]=s.levels[r.level]||{stars:0,attempts:0}; l.stars=Math.max(l.stars,r.stars); l.attempts++; if(r.at&&(!s.last||r.at>s.last)) s.last=r.at; });
  const list=Object.values(students).sort((a,b)=>a.name.localeCompare(b.name));
  const tally={}; ROWS.forEach(r=>Object.entries(r.slips).forEach(([k,c])=>{ const t=tally[k]=tally[k]||{count:0,students:new Set(),levels:new Set()}; t.count+=(c|0)||1; t.students.add(key(r.name)); t.levels.add(r.level); }));
  const top=Object.entries(tally).sort((a,b)=>b[1].students.size-a[1].students.size||b[1].count-a[1].count).slice(0,10);
  const maxS=top.length?top[0][1].students.size:1;
  const lname = id => { const L=C.levels.find(l=>l.id===id); return L?plain(L.name):('Level '+id); };
  $('status').textContent = ROWS.length ? `${ROWS.length} results from ${list.length} students. Updates live as students play.` : 'No results yet. They appear here the moment a student finishes a level.';
  $('out').innerHTML = `
  <div class="casegrid">
    <div class="kv"><b>${list.length}</b><span>students</span></div>
    ${C.chapters.map(ch=>{ const ids=C.levels.filter(l=>l.ch===ch.id).map(l=>l.id); const fin=list.filter(s=>ids.every(id=>s.levels[id])).length; const st=list.filter(s=>ids.some(id=>s.levels[id])).length; const all=[]; list.forEach(s=>ids.forEach(id=>{ if(s.levels[id]) all.push(s.levels[id].stars); })); const avg=all.length?all.reduce((a,b)=>a+b,0)/all.length:0;
      return `<div class="kv"><b>${fin} / ${st} · ${all.length?avg.toFixed(1)+'★':'–'}</b><span>${esc(ch.title)}: finished / started</span></div>`; }).join('')}
  </div>
  <section class="card" style="margin-top:16px"><h4>Most common mistakes</h4>
    ${top.length?`<ul class="bars">${top.map(([k,v])=>`<li><div class="barlab"><span>${esc(labels[k]||k)}</span><b>${v.students.size} ${v.students.size===1?'student':'students'}</b></div><div class="bar"><i style="width:${(v.students.size/maxS*100).toFixed(0)}%"></i></div><small class="note">${[...v.levels].sort((a,b)=>a-b).map(l=>esc(lname(l))).join(', ')} · ${v.count} ${v.count===1?'time':'times'} in total</small></li>`).join('')}</ul>`:'<p class="note">No mistakes recorded yet.</p>'}
  </section>
  <section class="card" style="margin-top:16px"><h4>Students</h4>
    ${list.length?`<div class="tablewrap"><table class="roster"><thead><tr><th></th>${C.chapters.map(ch=>`<th class="chgroup" colspan="${C.levels.filter(l=>l.ch===ch.id).length}">${esc(ch.title)}</th>`).join('')}<th></th></tr>
      <tr><th>Student</th>${C.chapters.map(ch=>C.levels.filter(l=>l.ch===ch.id).map((l,k)=>`<th title="${esc(plain(l.name))}">${k+1}</th>`).join('')).join('')}<th>Last active</th></tr></thead><tbody>
      ${list.map(s=>`<tr><td>${esc(s.name)}</td>${C.chapters.map(ch=>C.levels.filter(l=>l.ch===ch.id).map(l=>{ const v=s.levels[l.id]; return `<td>${v?`<span title="${v.attempts} attempt(s)">${starStr(v.stars)}</span>`:'<span class="note">–</span>'}</td>`; }).join('')).join('')}<td class="note">${s.last?s.last.toLocaleString([], {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}</td></tr>`).join('')}
      </tbody></table></div>`:'<p class="note">No students yet.</p>'}
  </section>`;
}

function downloadCsv(){
  const C=(window.COURSES||{})[CLS.course]; const labels=LABELS[CLS.course]||{};
  const q=v=>`"${String(v).replace(/"/g,'""')}"`; const z=n=>String(n).padStart(2,'0');
  const stamp=d=>`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
  const lines=[['Time','Student','Chapter','Level','Level name','Stars','Mistakes','Mistake codes','Mistake descriptions'].map(q).join(',')];
  ROWS.slice().sort((a,b)=>(a.at||0)-(b.at||0)).forEach(r=>{ const L=C&&C.levels.find(l=>l.id===r.level); const ch=C&&C.chapters.find(c=>c.id===r.chapter);
    lines.push([r.at?stamp(r.at):'', r.name, ch?ch.title:r.chapter, r.level, L?plain(L.name):'', r.stars, r.mistakes, Object.entries(r.slips).map(([k,v])=>`${k}:${v}`).join(';'), Object.keys(r.slips).map(k=>labels[k]||k).join('; ')].map(q).join(',')); });
  const blob=new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${APP}-${CLS.code}-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

// ---- Admin: invite codes for colleagues ----
function renderAdmin(){
  if (unsub){ unsub(); unsub=null; }
  main.innerHTML = `
  <div class="row"><button class="btn ghost" id="back" type="button">← Home</button></div>
  <section class="card">
    <h4>Invite colleagues</h4>
    <p class="prompt">Each invite code gives one instructor a free trial. Share it privately; it works once.</p>
    <form id="f-new" class="row">
      <label class="field"><span>Trial length (days)</span><input id="n-days" type="number" min="7" max="365" value="90"></label>
      <label class="field" style="flex:1;min-width:12rem"><span>Note (who it’s for)</span><input id="n-note" maxlength="80" placeholder="e.g. Dr. Sara, Civil Eng."></label>
      <button class="btn" type="submit" style="align-self:flex-end">Create invite code</button>
    </form>
    <p class="note" id="nmsg"></p>
  </section>
  <section class="card"><h4>Invite codes</h4><div class="tablewrap" id="invs"><p class="note">Loading…</p></div></section>`;
  $('back').onclick=renderHome;
  $('f-new').onsubmit=async e=>{ e.preventDefault(); const days=Math.max(7,Math.min(365,parseInt($('n-days').value)||90)); const note=$('n-note').value.trim();
    const code='INV-'+newCode();
    try { await db.collection('invites').doc(code).set({trialDays:days, note, usedBy:null, createdAt: firebase.firestore.FieldValue.serverTimestamp()}); $('nmsg').innerHTML=`Created <b class="mono">${code}</b>. Send it to your colleague with the portal link.`; $('n-note').value=''; }
    catch(err){ $('nmsg').textContent='Could not create the code: '+(err.message||err.code); } };
  stopAdmin();
  unsubAdmin = db.collection('invites').onSnapshot(snap=>{
    const el=$('invs'); if(!el) return;
    const rows=snap.docs.map(d=>({code:d.id,...d.data()})).sort((a,b)=>(b.createdAt&&b.createdAt.seconds||0)-(a.createdAt&&a.createdAt.seconds||0));
    el.innerHTML = rows.length?`<table class="roster"><thead><tr><th>Code</th><th>For</th><th>Trial</th><th>Status</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="mono">${esc(r.code)}</td><td>${esc(r.note||'')}</td><td>${r.trialDays} days</td><td>${r.usedBy?'<span class="pill">Used</span>':'<span class="pill warn">Unused</span>'}</td></tr>`).join('')}</tbody></table>`:'<p class="note">No invite codes yet.</p>';
  }, err=>{ const el=$('invs'); if(el) el.innerHTML=`<p class="note">Could not load invites: ${esc(err.message||err.code)}</p>`; });
}

// ---- Start ----
if (!configured){ main.innerHTML='<p class="fb mid">Firebase isn’t set up yet. Fill in config.js.</p>'; }
else {
  firebase.initializeApp(CONFIG.firebase); auth=firebase.auth(); db=firebase.firestore();
  auth.onAuthStateChanged(async u=>{
    if (unsub){ unsub(); unsub=null; } if (unsubClasses){ unsubClasses(); unsubClasses=null; } stopAdmin();
    USER = (u && !u.isAnonymous) ? u : null; topbar();
    if (SIGNING_UP) return;   // sign-up flow renders the account itself
    if (!USER){ PROFILE=null; return renderAuth('signin'); }
    try { const t=await USER.getIdTokenResult(); CLAIMS=t.claims||{}; } catch(e){ CLAIMS={}; }
    main.innerHTML='<p class="note">Loading your account…</p>';
    try {
      const snap = await db.collection('instructors').doc(USER.uid).get();
      if (snap.exists){ PROFILE=snap.data(); return renderHome(); }
      renderFinishProfile();
    } catch(e){ main.innerHTML=`<p class="fb bad">Could not load your account: ${esc(e.message||e.code)}</p>`; }
  });
}

function renderFinishProfile(){
  main.innerHTML = `
  <section class="card signin">
    <h4>Finish your profile</h4>
    <form id="f-fp" class="opts">
      <label class="field"><span>Full name</span><input id="fp-name" required maxlength="80"></label>
      <label class="field"><span>Institution</span><input id="fp-inst" required maxlength="120"></label>
      <label class="field"><span>Invite code (optional)</span><input id="fp-inv" maxlength="20" autocapitalize="characters"></label>
      <div class="row"><button class="btn" type="submit">Save</button></div>
      <p class="note" id="fpmsg"></p>
    </form>
  </section>`;
  $('f-fp').onsubmit=async e=>{ e.preventDefault();
    try { await createProfile(USER, $('fp-name').value.trim(), $('fp-inst').value.trim(), $('fp-inv').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'')); }
    catch(err){ $('fpmsg').textContent = err.code==='invite' ? err.message : 'Could not save: '+(err.message||err.code); if (err.code==='invite') setTimeout(renderHome, 2500); } };
}

// ===================== Instructor course builder =====================
let MYCOURSES = [], myCoursesReady = null;
function courseOptions(selected){
  const builtin = Object.values(window.COURSES||{}).filter(c=>BUILTIN.has(c.id));
  const mine = MYCOURSES.filter(c=>(window.COURSES||{})[c.id]);
  const opt = c => `<option value="${esc(c.id)}" ${c.id===selected?'selected':''}>${esc(c.title)}</option>`;
  return (mine.length?`<optgroup label="Your courses">${mine.map(opt).join('')}</optgroup>`:'') + `<optgroup label="${esc(APP)} courses">${builtin.map(opt).join('')}</optgroup>`;
}
function registerMine(id, d){
  try { const C = CustomCourses.register(id, d); computeLabels(C); return C; } catch(e){ return null; }
}
function loadMyCourses(){
  myCoursesReady = db.collection('customCourses').where('ownerUid','==',USER.uid).get().then(snap=>{
    MYCOURSES = snap.docs.map(d=>{ const x=d.data(); registerMine(d.id, x); return {id:d.id, title:x.title||'Untitled course', data:x,
      levels:(x.levels||[]).length, chapters:(x.chapters||[]).length, updated:x.updatedAt&&x.updatedAt.toDate?x.updatedAt.toDate():null}; })
      .sort((a,b)=>(b.updated||0)-(a.updated||0));
    const el=$('mycourses'); if(el){
      el.innerHTML = MYCOURSES.length ? MYCOURSES.map(c=>`<button class="classcard" data-course="${esc(c.id)}" type="button"><span class="eyebrow">Your course</span><h3>${esc(c.title)}</h3>
        <span class="row" style="justify-content:space-between"><span class="note">${c.chapters} chapters · ${c.levels} levels</span><span class="note">${c.updated?'Saved '+fmtDate(c.updated):''}</span></span></button>`).join('')
        : `<p class="note">No courses yet.${access().ok?' Tap Build a course to start one.':''}</p>`;
      el.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>openBuilder(MYCOURSES.find(c=>c.id===b.dataset.course)));
    }
    const sel=$('c-course'); if(sel){ const v=sel.value; sel.innerHTML=courseOptions(v); }
  }).catch(err=>{ const el=$('mycourses'); if(el) el.innerHTML=`<p class="note">Could not load your courses: ${esc(err.message||err.code)}</p>`; });
  return myCoursesReady;
}
// A class might use a course from another instructor's account (rare) or one not loaded yet
async function ensureCourse(id){
  if ((window.COURSES||{})[id]) return true;
  if (myCoursesReady) await myCoursesReady.catch(()=>{});
  if ((window.COURSES||{})[id]) return true;
  try { const d = await db.collection('customCourses').doc(id).get(); if (d.exists){ registerMine(id, d.data()); return true; } } catch(e){}
  return false;
}

// ---- Builder state ----
let DRAFT=null, DRAFT_ID=null, DIRTY=false, BVIEW=null;   // BVIEW: null = outline, or a level id being edited
const rid = (n=8) => Array.from(crypto.getRandomValues(new Uint32Array(n)), x=>'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%56]).join('');
window.addEventListener('beforeunload', e=>{ if (DIRTY){ e.preventDefault(); e.returnValue=''; } });
function leaveBuilder(){ DRAFT=null; DRAFT_ID=null; DIRTY=false; BVIEW=null; }
const blankStep = type => type==='num' ? {id:rid(6), type:'num', title:'', prompt:'', eq:'', answer:'', unit:'', tol:'2', hint:'', traps:[]}
  : type==='multi' ? {id:rid(6), type:'multi', title:'', prompt:'', hint:'', okMsg:'', options:[{t:'',ok:true},{t:'',ok:false},{t:'',ok:false}]}
  : {id:rid(6), type:'choice', title:'', prompt:'', options:[{t:'',ok:true,msg:''},{t:'',ok:false,msg:''},{t:'',ok:false,msg:''}]};
function newLevel(ch){ const L={id:DRAFT.nextLevel++, ch, name:'', tag:'', brief:'', facts:[], debrief:'', steps:[blankStep('num')]}; DRAFT.levels.push(L); return L; }
function newChapter(){ const ch={id:'ch'+(DRAFT.nextId++), title:'', lo:''}; DRAFT.chapters.push(ch); return ch; }

function openBuilder(c){
  if (!c && !access().ok){ return; }
  DRAFT_ID = c ? c.id : null;
  DRAFT = c ? JSON.parse(JSON.stringify(Object.assign({}, c.data, {createdAt:null, updatedAt:null})))
    : {title:'', field:'', blurb:'', chapters:[], levels:[], nextLevel:1, nextId:1};
  delete DRAFT.createdAt; delete DRAFT.updatedAt;
  DRAFT.nextLevel = Math.max(DRAFT.nextLevel||1, ...DRAFT.levels.map(l=>(l.id|0)+1));
  DRAFT.nextId = DRAFT.nextId||1;
  if (!DRAFT.chapters.length){ const ch=newChapter(); newLevel(ch.id); }
  DIRTY=!c; BVIEW=null; renderBuilder();
}

// Generic two-way binding: data-b="levels.2.steps.0.prompt"
function getPath(path){ return path.split('.').reduce((o,k)=>o==null?o:o[k], DRAFT); }
function setPath(path, v){ const ks=path.split('.'); const last=ks.pop(); const o=ks.reduce((o,k)=>o[k], DRAFT); o[last]=v; }
function markDirty(){ DIRTY=true; const st=$('bsave-state'); if(st){ st.textContent='Unsaved changes'; st.className='pill warn'; } }
function wireBinds(root){
  root.querySelectorAll('[data-b]').forEach(el=>{
    el.addEventListener('input', ()=>{ setPath(el.dataset.b, el.type==='checkbox'?el.checked:el.value); markDirty(); });
    if (el.tagName==='SELECT') el.addEventListener('change', ()=>{ setPath(el.dataset.b, el.value); markDirty(); });
  });
}
const fld = (label, path, opts={}) => {
  const v = getPath(path); const val = v==null?'':v;
  return `<label class="field ${opts.cls||''}" ${opts.style?`style="${opts.style}"`:''}><span>${label}</span>${opts.area
    ? `<textarea data-b="${path}" rows="${opts.rows||3}" maxlength="${opts.max||4000}" placeholder="${esc(opts.ph||'')}">${esc(val)}</textarea>`
    : `<input data-b="${path}" value="${esc(val)}" maxlength="${opts.max||200}" placeholder="${esc(opts.ph||'')}" ${opts.mode?`inputmode="${opts.mode}"`:''}>`}</label>`;
};
function builderTop(){
  return `<div class="row" style="justify-content:space-between;align-items:center">
    <button class="btn ghost" id="bback" type="button">${BVIEW===null?'← Home':'← Course outline'}</button>
    <div class="row" style="align-items:center"><span class="pill ${DIRTY?'warn':''}" id="bsave-state">${DIRTY?'Unsaved changes':(DRAFT_ID?'Saved':'')}</span>
      ${DRAFT_ID?`<a class="btn ghost" id="bpreview" href="${esc(appUrl()+'?course='+encodeURIComponent(DRAFT_ID))}" target="_blank" rel="noopener">Try it as a student</a>`:''}
      <button class="btn" id="bsave" type="button">Save course</button></div></div>
  <div id="bmsg"></div>`;
}
function wireTop(){
  $('bback').onclick=()=>{ if (BVIEW!==null){ BVIEW=null; renderBuilder(); return; }
    if (DIRTY && !confirmLeave()) return; leaveBuilder(); renderHome(); };
  $('bsave').onclick=saveCourse;
  const pv=$('bpreview'); if(pv) pv.onclick=e=>{ if(DIRTY){ e.preventDefault(); showBmsg('mid','Save your changes first, so the preview shows them.'); } };
}
function confirmLeave(){ const m=$('bmsg'); if (m && m.dataset.leave==='1') return true;
  showBmsg('mid','You have unsaved changes. Save the course, or tap Home again to leave without saving.'); $('bmsg').dataset.leave='1'; return false; }
function showBmsg(cls, html){ const m=$('bmsg'); if(m){ m.innerHTML=`<p class="fb ${cls}">${html}</p>`; m.dataset.leave=''; m.scrollIntoView({block:'nearest'}); } }

function renderBuilder(){
  if (unsub){ unsub(); unsub=null; } stopAdmin();
  if (BVIEW!==null) return renderLevelEditor(BVIEW);
  main.innerHTML = builderTop() + `
  <section class="card">
    <h4>Course builder</h4>
    <div class="opts">
      ${fld('Course title','title',{max:120, ph:'e.g. Hydraulics for Civil Engineers'})}
      ${fld('Subject area (shown above the title)','field',{max:60, ph:'e.g. Water resources'})}
      ${fld('Short description for students','blurb',{area:true, rows:2, max:400, ph:'One or two sentences about what students will do.'})}
    </div>
  </section>
  ${DRAFT.chapters.map((ch,ci)=>{ const ls=DRAFT.levels.filter(l=>l.ch===ch.id); return `
  <section class="card bchapter">
    <div class="row" style="justify-content:space-between;align-items:center"><h4>Chapter ${ci+1}</h4>
      <div class="row"><button class="linkbtn" data-chup="${ci}" type="button" ${ci===0?'disabled':''}>Move up</button><button class="linkbtn" data-chdown="${ci}" type="button" ${ci===DRAFT.chapters.length-1?'disabled':''}>Move down</button><button class="linkbtn danger-link" data-chdel="${ci}" type="button">Delete chapter</button></div></div>
    <div class="row">${fld('Chapter title',`chapters.${ci}.title`,{max:80, style:'flex:1;min-width:14rem', ph:'e.g. Pipe flow'})}${fld('What students learn',`chapters.${ci}.lo`,{max:160, style:'flex:2;min-width:14rem', ph:'e.g. Head loss, Moody chart and pipes in series'})}</div>
    <ol class="blevels">${ls.map((L,li)=>`<li><div><b>${esc(L.name||'Untitled level')}</b> <span class="note">${L.steps.length} question${L.steps.length===1?'':'s'}</span></div>
      <div class="row"><button class="btn ghost" data-ledit="${L.id}" type="button">Edit</button><button class="linkbtn" data-lup="${L.id}" type="button" ${li===0?'disabled':''}>Up</button><button class="linkbtn" data-ldown="${L.id}" type="button" ${li===ls.length-1?'disabled':''}>Down</button><button class="linkbtn danger-link" data-ldel="${L.id}" type="button">Delete</button></div></li>`).join('')}</ol>
    <div class="row"><button class="btn ghost" data-ladd="${ch.id}" type="button">+ Add level</button></div>
  </section>`; }).join('')}
  <div class="row"><button class="btn ghost" id="chadd" type="button">+ Add chapter</button></div>
  ${DRAFT_ID?`<section class="card"><h4>Delete this course</h4><p class="note">Classes that use it will stop working for students. Their results stay in the class.</p>
    <div class="row"><button class="linkbtn danger-link" id="cdel" type="button">Delete course…</button></div>
    <div id="cdelconfirm" hidden class="fb bad"><p style="margin:0 0 8px">Delete <b>${esc(DRAFT.title||'this course')}</b> permanently? This can’t be undone.</p>
    <div class="row"><button class="btn danger" id="cdelyes" type="button">Delete permanently</button><button class="btn ghost" id="cdelno" type="button">Cancel</button></div></div></section>`:''}`;
  wireTop(); wireBinds(main);
  const re = () => { markDirty(); renderBuilder(); };
  const move = (arr, i, j) => { const [x]=arr.splice(i,1); arr.splice(j,0,x); };
  main.querySelectorAll('[data-chup]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.chup; move(DRAFT.chapters,i,i-1); re(); });
  main.querySelectorAll('[data-chdown]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.chdown; move(DRAFT.chapters,i,i+1); re(); });
  main.querySelectorAll('[data-chdel]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.chdel; const ch=DRAFT.chapters[i]; const n=DRAFT.levels.filter(l=>l.ch===ch.id).length;
    if (n && b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent=`Tap again to delete it and its ${n} level${n===1?'':'s'}`; return; }
    DRAFT.chapters.splice(i,1); DRAFT.levels=DRAFT.levels.filter(l=>l.ch!==ch.id); re(); });
  main.querySelectorAll('[data-ladd]').forEach(b=>b.onclick=()=>{ const L=newLevel(b.dataset.ladd); markDirty(); BVIEW=L.id; renderBuilder(); });
  main.querySelectorAll('[data-ledit]').forEach(b=>b.onclick=()=>{ BVIEW=+b.dataset.ledit; renderBuilder(); });
  const lmove = (id, dir) => { const L=DRAFT.levels.find(l=>l.id===id); const sib=DRAFT.levels.filter(l=>l.ch===L.ch); const k=sib.indexOf(L); const other=sib[k+dir]; if(!other) return;
    const a=DRAFT.levels.indexOf(L), c=DRAFT.levels.indexOf(other); DRAFT.levels[a]=other; DRAFT.levels[c]=L; re(); };
  main.querySelectorAll('[data-lup]').forEach(b=>b.onclick=()=>lmove(+b.dataset.lup,-1));
  main.querySelectorAll('[data-ldown]').forEach(b=>b.onclick=()=>lmove(+b.dataset.ldown,1));
  main.querySelectorAll('[data-ldel]').forEach(b=>b.onclick=()=>{ if (b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to delete'; return; }
    DRAFT.levels=DRAFT.levels.filter(l=>l.id!==+b.dataset.ldel); re(); });
  $('chadd').onclick=()=>{ const ch=newChapter(); newLevel(ch.id); re(); };
  const cd=$('cdel'); if(cd){ cd.onclick=()=>{ $('cdelconfirm').hidden=false; }; $('cdelno').onclick=()=>{ $('cdelconfirm').hidden=true; };
    $('cdelyes').onclick=async()=>{ try { await db.collection('customCourses').doc(DRAFT_ID).delete(); delete window.COURSES[DRAFT_ID]; leaveBuilder(); renderHome(); }
      catch(e){ showBmsg('bad','Could not delete the course: '+esc(e.message||e.code)); } }; }
}

function renderLevelEditor(id){
  const li = DRAFT.levels.findIndex(l=>l.id===id); if (li<0){ BVIEW=null; return renderBuilder(); }
  const L = DRAFT.levels[li]; const P = `levels.${li}`;
  const ch = DRAFT.chapters.find(c=>c.id===L.ch);
  const stepHtml = (s, si) => { const S=`${P}.steps.${si}`; const head = `<div class="row" style="justify-content:space-between;align-items:center"><h4>Question ${si+1} · ${s.type==='num'?'Calculation':s.type==='multi'?'Select all that apply':'Multiple choice'}</h4>
      <div class="row"><button class="linkbtn" data-sup="${si}" type="button" ${si===0?'disabled':''}>Up</button><button class="linkbtn" data-sdown="${si}" type="button" ${si===L.steps.length-1?'disabled':''}>Down</button><button class="linkbtn danger-link" data-sdel="${si}" type="button">Delete</button></div></div>
      ${fld('Short title (shown on the worksheet)',`${S}.title`,{max:60, ph:s.type==='num'?'e.g. Head loss':'e.g. Pick the pump'})}
      ${fld('Question',`${S}.prompt`,{area:true, rows:2, max:1000})}`;
    if (s.type==='num') return `<div class="bstep">${head}
      <div class="row">${fld('Correct answer',`${S}.answer`,{mode:'decimal', max:30, style:'flex:1;min-width:8rem', ph:'e.g. 12.5'})}${fld('Unit',`${S}.unit`,{max:20, style:'flex:1;min-width:6rem', ph:'e.g. m'})}${fld('Tolerance (± %)',`${S}.tol`,{mode:'decimal', max:8, style:'flex:1;min-width:6rem', ph:'2'})}</div>
      ${fld('Formula to show (optional)',`${S}.eq`,{max:200, ph:'e.g. hf = f (L/D) V²/2g'})}
      ${fld('Hint',`${S}.hint`,{area:true, rows:2, max:500, ph:'Shown when the student taps Hint.'})}
      <div class="field"><span>Common wrong answers (optional): when a student enters one, they get your message</span>
        ${(s.traps||[]).map((t,ti)=>`<div class="row btrap">${fld('Wrong answer',`${S}.traps.${ti}.v`,{mode:'decimal', max:30, style:'flex:1;min-width:7rem'})}${fld('What to tell them',`${S}.traps.${ti}.msg`,{max:300, style:'flex:3;min-width:14rem', ph:'e.g. You used the diameter instead of the radius.'})}<button class="linkbtn danger-link" data-tdel="${si}.${ti}" type="button">Remove</button></div>`).join('')}
        <div><button class="btn ghost" data-tadd="${si}" type="button">+ Add a wrong answer</button></div></div></div>`;
    return `<div class="bstep">${head}
      <div class="field"><span>Options: ${s.type==='multi'?'tick every correct one':'pick the correct one'}</span>
      ${s.options.map((o,oi)=>`<div class="row bopt"><label class="bok">${s.type==='multi'
        ? `<input type="checkbox" data-b="${S}.options.${oi}.ok" ${o.ok?'checked':''}>`
        : `<input type="radio" name="ok-${s.id}" data-ok="${si}.${oi}" ${o.ok?'checked':''}>`} correct</label>
        ${fld('Option '+(oi+1),`${S}.options.${oi}.t`,{max:300, style:'flex:2;min-width:12rem'})}
        ${s.type==='choice'?fld(o.ok?'Message when picked':'Why it’s wrong',`${S}.options.${oi}.msg`,{max:400, style:'flex:2;min-width:12rem'}):''}
        <button class="linkbtn danger-link" data-odel="${si}.${oi}" type="button" ${s.options.length<=2?'disabled':''}>Remove</button></div>`).join('')}
      <div><button class="btn ghost" data-oadd="${si}" type="button" ${s.options.length>=8?'disabled':''}>+ Add option</button></div></div>
      ${s.type==='multi'?fld('Message when they get it right',`${S}.okMsg`,{area:true, rows:2, max:500})+fld('Hint (optional)',`${S}.hint`,{max:500}):''}</div>`;
  };
  main.innerHTML = builderTop() + `
  <section class="card">
    <span class="eyebrow">${esc(DRAFT.title||'Untitled course')} · ${esc(ch?ch.title||'Untitled chapter':'')}</span>
    <h4>Level</h4>
    <div class="opts">
      <div class="row">${fld('Level name',`${P}.name`,{max:80, style:'flex:2;min-width:14rem', ph:'e.g. Sizing the main pipe'})}${fld('Label (optional)',`${P}.tag`,{max:24, style:'flex:1;min-width:8rem', ph:'e.g. Warm-up'})}</div>
      ${fld('The story or problem (students read this first)',`${P}.brief`,{area:true, rows:4, max:2000, ph:'Set the scene: who needs what, and the data they have.'})}
      <div class="field"><span>Key numbers shown beside the story (optional)</span>
        ${(L.facts||[]).map((f,fi)=>`<div class="row">${fld('Value',`${P}.facts.${fi}.v`,{max:30, style:'flex:1;min-width:7rem', ph:'e.g. 0.3 m'})}${fld('What it is',`${P}.facts.${fi}.l`,{max:60, style:'flex:2;min-width:10rem', ph:'e.g. pipe diameter'})}<button class="linkbtn danger-link" data-fdel="${fi}" type="button">Remove</button></div>`).join('')}
        <div><button class="btn ghost" id="fadd" type="button" ${(L.facts||[]).length>=8?'disabled':''}>+ Add a number</button></div></div>
    </div>
  </section>
  ${L.steps.map(stepHtml).map(h=>`<section class="card">${h}</section>`).join('')}
  <section class="card"><h4>Add a question</h4><div class="row">
    <button class="btn ghost" data-sadd="num" type="button">+ Calculation</button><button class="btn ghost" data-sadd="choice" type="button">+ Multiple choice</button><button class="btn ghost" data-sadd="multi" type="button">+ Select all that apply</button></div></section>
  <section class="card">${fld('Wrap-up shown when the level is finished (optional)',`${P}.debrief`,{area:true, rows:3, max:1500, ph:'The key idea to take away.'})}</section>
  <div class="row"><button class="btn" id="ldone" type="button">Done with this level</button></div>`;
  wireTop(); wireBinds(main);
  const re = () => { markDirty(); renderLevelEditor(id); };
  const move = (arr, i, j) => { const [x]=arr.splice(i,1); arr.splice(j,0,x); };
  $('ldone').onclick=()=>{ BVIEW=null; renderBuilder(); window.scrollTo({top:0}); };
  $('fadd').onclick=()=>{ (L.facts=L.facts||[]).push({v:'',l:''}); re(); };
  main.querySelectorAll('[data-fdel]').forEach(b=>b.onclick=()=>{ L.facts.splice(+b.dataset.fdel,1); re(); });
  main.querySelectorAll('[data-sadd]').forEach(b=>b.onclick=()=>{ L.steps.push(blankStep(b.dataset.sadd)); re(); });
  main.querySelectorAll('[data-sup]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.sup; move(L.steps,i,i-1); re(); });
  main.querySelectorAll('[data-sdown]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.sdown; move(L.steps,i,i+1); re(); });
  main.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{ if (b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to delete'; return; } L.steps.splice(+b.dataset.sdel,1); re(); });
  main.querySelectorAll('[data-tadd]').forEach(b=>b.onclick=()=>{ const s=L.steps[+b.dataset.tadd]; (s.traps=s.traps||[]).push({v:'',msg:''}); re(); });
  main.querySelectorAll('[data-tdel]').forEach(b=>b.onclick=()=>{ const [si,ti]=b.dataset.tdel.split('.').map(Number); L.steps[si].traps.splice(ti,1); re(); });
  main.querySelectorAll('[data-oadd]').forEach(b=>b.onclick=()=>{ const s=L.steps[+b.dataset.oadd]; s.options.push(s.type==='choice'?{t:'',ok:false,msg:''}:{t:'',ok:false}); re(); });
  main.querySelectorAll('[data-odel]').forEach(b=>b.onclick=()=>{ const [si,oi]=b.dataset.odel.split('.').map(Number); L.steps[si].options.splice(oi,1); re(); });
  main.querySelectorAll('[data-ok]').forEach(r=>r.onchange=()=>{ const [si,oi]=r.dataset.ok.split('.').map(Number); L.steps[si].options.forEach((o,k)=>o.ok=k===oi); re(); });
}

async function saveCourse(){
  const btn=$('bsave'); const probs = CustomCourses.validate(DRAFT);
  const size = JSON.stringify(DRAFT).length;
  if (size > 900000){ showBmsg('bad','This course is too large to save in one piece. Split it into two courses.'); return; }
  btn.disabled=true; btn.textContent='Saving…';
  const data = Object.assign({}, DRAFT, {ownerUid:USER.uid, v:1,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()});
  data.title = String(data.title||'').trim() || 'Untitled course';
  const isNew = !DRAFT_ID;
  if (isNew) data.createdAt = firebase.firestore.FieldValue.serverTimestamp(); else delete data.createdAt;
  const id = DRAFT_ID || ('c-'+rid(12));
  try {
    if (isNew) await db.collection('customCourses').doc(id).set(data);
    else await db.collection('customCourses').doc(id).set(data, {merge:true});
    DRAFT_ID=id; DIRTY=false; DRAFT.title=data.title;
    registerMine(id, data);
    const st=$('bsave-state'); if(st){ st.textContent='Saved'; st.className='pill'; }
    renderBuilder();
    if (probs.length) showBmsg('mid', `Saved. Before students use it, fix ${probs.length===1?'this':'these'}:<ul>${probs.slice(0,12).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>${probs.length>12?`<p>…and ${probs.length-12} more.</p>`:''}Levels with problems may not play correctly.`);
    else showBmsg('ok', `Saved. ${isNew?'You can now create a class with this course from Home, or ':''}Tap <b>Try it as a student</b> to play it.`);
    loadMyCourses();
  } catch(e){
    btn.disabled=false; btn.textContent='Save course';
    showBmsg('bad', e.code==='permission-denied' ? (access().ok ? 'Could not save: permission denied. Try signing out and in again.' : 'You need an active plan to create courses.') : 'Could not save: '+esc(e.message||e.code));
  }
}

// ===================== Admin: student feedback inbox =====================
let FEEDBACK=[];
function renderFeedbackInbox(){
  if (unsub){ unsub(); unsub=null; } stopAdmin();
  main.innerHTML = `
  <div class="row"><button class="btn ghost" id="back" type="button">← Home</button></div>
  <section class="card">
    <div class="row" style="justify-content:space-between;align-items:center"><h4>Student feedback</h4>
      <div class="row" style="align-items:flex-end"><label class="field"><span>Course</span><select id="fb-filter"><option value="">All courses</option></select></label>
      <button class="btn ghost" id="fb-csv" type="button">Download (.csv)</button></div></div>
    <p class="note" id="fb-status">Loading…</p>
    <div id="fb-list"></div>
  </section>`;
  $('back').onclick=renderHome;
  const draw = () => {
    const f=$('fb-filter').value; const rows=FEEDBACK.filter(r=>!f||r.course===f);
    const rated=rows.filter(r=>r.rating); const avg=rated.length?(rated.reduce((a,r)=>a+r.rating,0)/rated.length).toFixed(1):null;
    $('fb-status').textContent = FEEDBACK.length ? `${rows.length} note${rows.length===1?'':'s'}${avg?` · average rating ${avg} of 5 from ${rated.length}`:''}. Newest first; updates live.` : 'No feedback yet. Students send it from the Send feedback link in the app.';
    $('fb-list').innerHTML = rows.map(r=>`<div class="fbitem"><div class="row" style="justify-content:space-between"><span class="eyebrow">${esc(r.courseTitle||r.course)}${r.levelName?' · '+esc(r.levelName):''}</span><span class="note">${r.at?r.at.toLocaleString([], {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):''}</span></div>
      ${r.rating?`<div>${starStr(r.rating,5)}</div>`:''}<p style="white-space:pre-wrap;margin:6px 0">${esc(r.message)}</p>
      <span class="note">${esc(r.name||'Anonymous')}${r.classCode?` · ${esc(r.className||'')} (${esc(r.classCode)})`:' · practice mode'} · ${esc(r.platform||'')}${r.email?` · <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>`:''}</span></div>`).join('');
  };
  $('fb-filter').onchange=draw;
  $('fb-csv').onclick=()=>{ const f=$('fb-filter').value; const q=v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`;
    const lines=[['Time','Course','Course ID','Level','Rating','Feedback','Student','Class','Class code','Email','Platform'].map(q).join(',')];
    FEEDBACK.filter(r=>!f||r.course===f).forEach(r=>lines.push([r.at?r.at.toISOString():'', r.courseTitle, r.course, r.levelName, r.rating||'', r.message, r.name, r.className, r.classCode, r.email, r.platform].map(q).join(',')));
    const blob=new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download=`${APP}-feedback-${new Date().toISOString().slice(0,10)}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); };
  unsubAdmin = db.collection('feedback').onSnapshot(snap=>{
    FEEDBACK = snap.docs.map(d=>{ const x=d.data(); return {...x, at:x.at&&x.at.toDate?x.at.toDate():null}; }).sort((a,b)=>(b.at||0)-(a.at||0));
    const sel=$('fb-filter'); if(!sel) return; const v=sel.value; const courses={}; FEEDBACK.forEach(r=>courses[r.course]=r.courseTitle||r.course);
    sel.innerHTML='<option value="">All courses</option>'+Object.entries(courses).sort((a,b)=>a[1].localeCompare(b[1])).map(([id,t])=>`<option value="${esc(id)}" ${id===v?'selected':''}>${esc(t)}</option>`).join('');
    draw();
  }, err=>{ const el=$('fb-status'); if(el) el.textContent='Could not load feedback: '+(err.message||err.code); });
}
