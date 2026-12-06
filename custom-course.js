// ===== Instructor-built courses =====
// Instructors write courses in the portal's course builder. They are stored in Firestore
// (customCourses/{id}) as plain data, and turned into the same shape as the built-in course files
// here, so the game engine and the results dashboard treat them like any other course.
// Everything an instructor types is escaped before it reaches the page.
(function(){
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const para = s => esc(s).replace(/\r?\n/g, '<br>');
const num = v => { const n = parseFloat(String(v==null?'':v).replace(',', '.').replace(/\s/g,'')); return isFinite(n) ? n : NaN; };

// Builder data -> engine course object
function toEngine(id, d){
  const chapters = (d.chapters||[]).map((ch, k) => ({id:String(ch.id), title:String(ch.title||('Chapter '+(k+1))), lo:String(ch.lo||''), n:String(k+1)}));
  const chIds = new Set(chapters.map(c => c.id));
  const levels = (d.levels||[]).filter(L => chIds.has(String(L.ch)) && (L.steps||[]).length).map(L => {
    const steps = (L.steps||[]).map((s, k) => {
      const key = 'u' + (s.id || (L.id + '_' + k));
      const title = esc(s.title || ('Question ' + (k+1)));
      if (s.type === 'num'){
        const answer = num(s.answer), tol = Math.max(0, num(s.tol));
        const st = {type:'num', key, title, unit:esc(s.unit||''), prompt:para(s.prompt), eq:para(s.eq||''),
          answer, hint:para(s.hint || 'Check your units and your arithmetic, then try again.'),
          traps:(s.traps||[]).filter(t => isFinite(num(t.v))).map((t, j) => ({id:key+'-t'+j, v:num(t.v), lab:`Answered ${t.v}${s.unit?' '+s.unit:''}: ${String(t.msg||'common wrong answer').slice(0,90)}`, msg:para(t.msg||'That’s a common wrong answer. Check your working.')}))};
        if (answer === 0) st.abs = isFinite(tol) && tol > 0 ? tol / 100 : 1e-9; else st.rel = (isFinite(tol) ? tol : 2) / 100;
        return st;
      }
      const opts = (s.options||[]).filter(o => String(o.t||'').trim());
      if (s.type === 'multi') return {type:'multi', key, title, prompt:para(s.prompt), hint:s.hint?para(s.hint):'',
        okMsg:para(s.okMsg || 'Correct.'), missLab:'Missed a correct option: ' + String(s.title||'').slice(0,80),
        options:opts.map(o => ({t:para(o.t), ok:!!o.ok, lab:o.ok?undefined:('Wrongly picked: ' + String(o.t).slice(0,80))}))};
      return {type:'choice', key, title, prompt:para(s.prompt),
        options:opts.map(o => ({t:para(o.t), r:o.ok?'ok':'bad', msg:para(o.msg || (o.ok?'Correct.':'Not quite. Try another option.')), lab:o.ok?undefined:('Chose: ' + String(o.t).slice(0,80))}))};
    });
    return {id:L.id|0, ch:String(L.ch), art:'none', name:esc(L.name||'Level'), tag:esc(L.tag||'Level'), tagline:String(L.tagline||''),
      brief:para(L.brief||''), facts:(L.facts||[]).filter(f => f && (f.v||f.l)).map(f => [esc(f.v), esc(f.l)]),
      debrief:para(L.debrief || 'Level complete.'), steps};
  });
  // Levels play chapter by chapter in the order they are listed
  return {id, title:String(d.title||'Untitled course'), field:String(d.field||'Instructor course'), blurb:String(d.blurb||''),
    custom:true, chapters, levels, buildSteps:L => L.steps, art:{none:()=>''}, labels:{}};
}

// Problems that would stop a course from playing properly. Returns a list of messages.
function validate(d){
  const out = [];
  if (!String(d.title||'').trim()) out.push('Give the course a title.');
  if (!(d.chapters||[]).length) out.push('Add at least one chapter.');
  (d.chapters||[]).forEach((ch, ci) => {
    const where0 = `Chapter ${ci+1}`;
    if (!String(ch.title||'').trim()) out.push(`${where0} needs a title.`);
    const ls = (d.levels||[]).filter(L => L.ch === ch.id);
    if (!ls.length) out.push(`${where0} has no levels yet.`);
    ls.forEach((L, li) => {
      const where = `${where0}, level ${li+1}`;
      if (!String(L.name||'').trim()) out.push(`${where} needs a name.`);
      if (!(L.steps||[]).length) out.push(`${where} has no questions.`);
      (L.steps||[]).forEach((s, si) => {
        const w = `${where}, question ${si+1}`;
        if (!String(s.prompt||'').trim()) out.push(`${w}: write the question.`);
        if (s.type === 'num'){
          if (!isFinite(num(s.answer))) out.push(`${w}: the answer must be a number.`);
          if (String(s.tol||'').trim() && !(num(s.tol) >= 0)) out.push(`${w}: the tolerance must be a number.`);
        } else {
          const opts = (s.options||[]).filter(o => String(o.t||'').trim());
          if (opts.length < 2) out.push(`${w}: add at least two answer options.`);
          const right = opts.filter(o => o.ok).length;
          if (s.type === 'choice' && right !== 1) out.push(`${w}: mark exactly one option as correct.`);
          if (s.type === 'multi' && right < 1) out.push(`${w}: mark at least one option as correct.`);
        }
      });
    });
  });
  return out;
}

// Register a stored course so the engine and dashboards can open it
function register(id, d){
  window.COURSES = window.COURSES || {};
  const C = toEngine(id, d); window.COURSES[id] = C; return C;
}

window.CustomCourses = {toEngine, validate, register, esc};
})();
