// Course: Surveying — measurement and errors, levelling, angles and bearings, traversing,
// areas and volumes, and route curves.
// Story: you join the survey crew setting out a new coastal resort and the road that leads to it.
// Nadia, the chief surveyor, sends you into the field each day.
// Content is generic and can be used in any first course on engineering surveying.
(function(){
const D2R = Math.PI / 180, f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const dms = d => { const s = Math.round(d * 3600); return `${Math.floor(s / 3600)}°${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}′${s % 60 ? String(s % 60).padStart(2, '0') + '″' : ''}`; };
const sta = m => `${Math.floor(m / 1000)}+${(m % 1000).toFixed(2).padStart(6, '0')}`;

// ---- Numbers for each level ----
// Measurement and errors
const TAPE = {L:245.300, T:40, Ts:20, a:11.6e-6, dh:12.0};
const TAPE_CT = TAPE.a * (TAPE.T - TAPE.Ts) * TAPE.L, TAPE_C = TAPE.L + TAPE_CT, TAPE_H = Math.sqrt(TAPE_C ** 2 - TAPE.dh ** 2);
const REP = [152.31, 152.33, 152.35, 152.30, 152.36];
const REP_M = REP.reduce((a, b) => a + b, 0) / REP.length;
const REP_S = Math.sqrt(REP.reduce((a, x) => a + (x - REP_M) ** 2, 0) / (REP.length - 1)), REP_SE = REP_S / Math.sqrt(REP.length);

// Levelling
const LV = {BM:100.000, bs1:1.250, fs1:2.105, bs2:0.875, fsA:1.540};
const LV_HI1 = LV.BM + LV.bs1, LV_TP = LV_HI1 - LV.fs1, LV_HI2 = LV_TP + LV.bs2, LV_A = LV_HI2 - LV.fsA;
const LOOP = {start:50.000, end:50.018, K:1.2, c:12};
const LOOP_E = (LOOP.end - LOOP.start) * 1000, LOOP_A = LOOP.c * Math.sqrt(LOOP.K);
const REC = {a1:1.523, b1:2.874, a2:0.987, b2:2.298};
const REC_D1 = REC.b1 - REC.a1, REC_D2 = REC.b2 - REC.a2, REC_DH = (REC_D1 + REC_D2) / 2, REC_ERR = (REC_D1 - REC_D2) / 2;

// Angles and bearings
const AZ = {az:235.25};
const AZ_BACK = (AZ.az + 180) % 360, AZ_BRG = AZ.az - 180;
const CARRY = {azAB:72.5, angB:110 + 20 / 60};
const CARRY_BA = CARRY.azAB + 180, CARRY_BC = (CARRY_BA + CARRY.angB) % 360;
const PENT = {n:5, mis:75};                                              // seconds
const PENT_SUM = (PENT.n - 2) * 180, PENT_C = PENT.mis / PENT.n;

// Traversing
const LD = {L:250, az:30};
const LD_LAT = LD.L * Math.cos(LD.az * D2R), LD_DEP = LD.L * Math.sin(LD.az * D2R);
const TR = {slat:0.08, sdep:-0.06, P:1200, line:420};
const TR_E = Math.hypot(TR.slat, TR.sdep), TR_PREC = TR.P / TR_E;
const TR_CLAT = -TR.slat * TR.line / TR.P, TR_CDEP = -TR.sdep * TR.line / TR.P;

// Areas and volumes
const PLOT = [[0, 0], [100, 0], [120, 80], [20, 90]];
const PLOT_A = Math.abs(PLOT.reduce((s, [x, y], i) => { const [x2, y2] = PLOT[(i + 1) % PLOT.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
const EA = {A:[40, 60, 30], d:20, swell:0.25, truck:10};
const EA_V = EA.d * ((EA.A[0] + EA.A[1]) / 2 + (EA.A[1] + EA.A[2]) / 2), EA_N = Math.ceil(EA_V * (1 + EA.swell) / EA.truck);

// Curves
const HC = {R:400, D:36, PI:1250};
const HC_T = HC.R * Math.tan(HC.D / 2 * D2R), HC_L = Math.PI * HC.R * HC.D / 180, HC_PC = HC.PI - HC_T, HC_PT = HC_PC + HC_L;
const SE = {V:100, R:400, f:0.12};
const SE_E = SE.V ** 2 / (127 * SE.R) - SE.f;
const VC = {g1:0.03, g2:-0.02, L:200, sPVI:2000, zPVI:50};
const VC_SPVC = VC.sPVI - VC.L / 2, VC_ZPVC = VC.zPVI - VC.g1 * VC.L / 2;
const VC_X = VC.g1 * VC.L / (VC.g1 - VC.g2), VC_ZH = VC_ZPVC + VC.g1 * VC_X + (VC.g2 - VC.g1) / (2 * VC.L) * VC_X ** 2;

// ---- Chapters ----
const CHAPTERS = [
  {id:'err',   title:'Measurement and errors', lo:'Tape corrections, accuracy, precision and random errors', icon:'err'},
  {id:'lev',   title:'Levelling',              lo:'Differential levelling, loop closure and reciprocal levelling', icon:'lev'},
  {id:'ang',   title:'Angles and bearings',    lo:'Azimuths, bearings, carrying directions and angle closure', icon:'ang'},
  {id:'trav',  title:'Traversing',             lo:'Latitudes and departures, misclosure, precision and the compass rule', icon:'trav'},
  {id:'area',  title:'Areas, volumes and contours', lo:'Coordinate areas, end-area volumes and reading contour maps', icon:'area'},
  {id:'curve', title:'Route curves',           lo:'Horizontal curves, superelevation and vertical curves', icon:'curve'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Measurement and errors =====
  {id:1, ch:'err', art:'tape', name:'A hot day with the tape', tag:'Warm-up',
   tagline:'Day 1: correct for heat and slope',
   brief:`Welcome to the survey crew. The resort site is on a sandy hillside by the sea, and it’s ${TAPE.T} °C already. Nadia, the chief surveyor, has you tape a boundary line: ${f3(TAPE.L)} m along the slope with a steel tape standardised at ${TAPE.Ts} °C. The far end is ${TAPE.dh} m higher.`,
   facts:[[`${f3(TAPE.L)} m`,'measured on slope'],[`${TAPE.T} °C`,`tape standard ${TAPE.Ts} °C`],[`${TAPE.dh} m`,'height difference']],
   steps:[
    {type:'num', key:'sv_tapeCt', title:'Temperature correction', unit:'mm',
     prompt:'What is the temperature correction? (Steel expands about 11.6 × 10⁻⁶ per °C.)',
     eq:'C<sub>t</sub> = α·(T − T<sub>s</sub>)·L', answer:TAPE_CT * 1000, rel:0.006,
     traps:[{id:'sv_tapeCtm', v:TAPE_CT, lab:'Gave a tape correction in metres when mm was asked', msg:'That is in metres. Multiply by 1000 for millimetres.'}],
     hint:'11.6×10⁻⁶ × 20 × 245.3 m.'},
    {type:'num', key:'sv_tapeC', title:'Corrected slope distance', unit:'m',
     prompt:'What is the corrected slope distance?',
     eq:'L<sub>corr</sub> = L + C<sub>t</sub>', answer:TAPE_C, abs:0.002,
     traps:[{id:'sv_tapesign', v:TAPE.L - TAPE_CT, abs:0.002, lab:'Applied the temperature correction with the wrong sign', msg:'A hot tape is longer than its marks show, so it reads short. Add the correction.'}],
     hint:'Hot tape stretches: each “metre” on it is a little more than a metre.'},
    {type:'num', key:'sv_tapeH', title:'Horizontal distance', unit:'m',
     prompt:'What is the horizontal distance for the plan?',
     eq:'H = √(S² − Δh²)', answer:TAPE_H, abs:0.002,
     traps:[{id:'sv_tapeHnoslope', v:TAPE_C, abs:0.002, lab:'Used slope distance as horizontal distance', msg:'Plans use horizontal distances. Remove the effect of the 12 m rise.'},
            {id:'sv_tapeHsub', v:TAPE_C - TAPE.dh, abs:0.002, lab:'Subtracted height from slope distance instead of using Pythagoras', msg:'Slope, rise and horizontal form a right triangle: use Pythagoras.'}],
     hint:'Use your corrected slope distance.'}],
   debrief:`Heat adds ${f1(TAPE_CT * 1000)} mm, the slope distance becomes ${f3(TAPE_C)} m, and the horizontal distance is ${f3(TAPE_H)} m. Systematic errors like temperature and slope must be corrected, not averaged out.`},

  {id:2, ch:'err', art:'target', name:'Accurate or precise?', tag:'Concepts',
   tagline:'Know your errors',
   brief:'Back at the site office, Nadia quizzes the new crew on error types before they touch the total station.',
   facts:[['random','averages out'],['systematic','must be corrected'],['blunder','must be caught']],
   steps:[
    {type:'match', key:'sv_errmatch', title:'Name the error',
     prompt:'Classify each error.',
     choices:['Random','Systematic','Blunder'],
     items:[
      {t:'Tape used at 40 °C without correction', ans:'Systematic'},
      {t:'Tiny reading variations from one pointing to the next', ans:'Random'},
      {t:'Recording 152.35 as 125.35 in the field book', ans:'Blunder'},
      {t:'A level whose line of sight tilts slightly upward', ans:'Systematic'}],
     okMsg:'All matched.',
     lab:'Misclassified survey error types'},
    {type:'choice', key:'sv_errprec', title:'Tight but wrong',
     prompt:'Five repeated distances agree within 2 mm, but the tape was 5 cm short. What are the results?',
     options:[
      {t:'Precise but not accurate', r:'ok', msg:'Right. Close together, but all off by the same systematic amount.'},
      {t:'Accurate but not precise', r:'bad', lab:'Confused accuracy with precision', msg:'They agree well (precise), but are offset from the truth (not accurate).'},
      {t:'Both accurate and precise', r:'bad', lab:'Thought repeatability guarantees accuracy', msg:'Repeating a measurement doesn’t remove a systematic error.'}]},
    {type:'multi', key:'sv_errcatch', title:'Catch the blunders',
     prompt:'Which field practices help catch blunders? Select all that apply.',
     options:[
      {t:'Measuring every line forward and back', ok:true},
      {t:'Closing every traverse and level loop', ok:true},
      {t:'Having a second person check the bookings', ok:true},
      {t:'Averaging more repetitions of the same mistake', ok:false, lab:'Thought averaging removes blunders'}],
     okMsg:'Right. Redundancy and checks catch blunders; averaging only reduces random error.',
     missLab:'Missed ways to catch blunders',
     hint:'A blunder hides unless you measure in a way that exposes it.'}],
   debrief:'Random errors average out, systematic errors must be modelled and corrected, and blunders must be caught with independent checks.'},

  {id:3, ch:'err', art:'repeat', name:'Five measurements', tag:'Calculation',
   tagline:'Mean, spread and confidence',
   brief:`A key control line was measured five times with the total station: ${REP.join(', ')} m. Nadia wants the best value and how much to trust it.`,
   facts:[['5','repeats'],[`${REP[0]}–${REP[4]}`,'m'],['random','errors only']],
   steps:[
    {type:'num', key:'sv_repM', title:'Most probable value', unit:'m',
     prompt:'What is the most probable value of the distance?',
     eq:'x̄ = Σx / n', answer:REP_M, abs:0.0005,
     traps:[{id:'sv_repmid', v:REP[2], abs:0.0005, lab:'Took the middle reading instead of the mean', msg:'The middle reading isn’t always the mean. Average all five.'}],
     hint:'Add the five and divide by 5.'},
    {type:'num', key:'sv_repS', title:'Standard deviation', unit:'mm',
     prompt:'What is the standard deviation of a single measurement?',
     eq:'s = √[Σ(x − x̄)² / (n − 1)]', answer:REP_S * 1000, rel:0.01,
     traps:[{id:'sv_repSn', v:Math.sqrt(REP.reduce((a, x) => a + (x - REP_M) ** 2, 0) / REP.length) * 1000, lab:'Divided by n instead of n − 1 for sample standard deviation', msg:'For a sample, divide by n − 1.'}],
     hint:'Residuals: −0.02, +0.02, 0, −0.03, +0.03 m.'},
    {type:'num', key:'sv_repSE', title:'Standard error of the mean', unit:'mm',
     prompt:'What is the standard error of the mean?',
     eq:'σ<sub>x̄</sub> = s / √n', answer:REP_SE * 1000, rel:0.01,
     traps:[{id:'sv_repSEn', v:REP_S / REP.length * 1000, lab:'Divided by n instead of √n for the standard error', msg:'The mean improves with √n, not n.'}],
     hint:'Divide s by √5.'}],
   debrief:`Best value ${REP_M.toFixed(3)} m, s = ${f1(REP_S * 1000)} mm, and the mean is good to about ±${f1(REP_SE * 1000)} mm. Quadrupling the repeats only halves the uncertainty.`},

  // ===== 2. Levelling =====
  {id:4, ch:'lev', art:'level', name:'Level to the hotel site', tag:'Calculation',
   tagline:'Height of instrument method',
   brief:`Nadia needs the ground level at the hotel corner A, starting from benchmark BM (${f3(LV.BM)} m). Your field book: BS on BM ${f3(LV.bs1)}, FS on TP1 ${f3(LV.fs1)}, BS on TP1 ${f3(LV.bs2)}, FS on A ${f3(LV.fsA)}.`,
   facts:[[`${f3(LV.BM)} m`,'benchmark'],['2','instrument setups'],['TP1','turning point']],
   steps:[
    {type:'num', key:'sv_lvHI', title:'First height of instrument', unit:'m',
     prompt:'What is the height of instrument at the first setup?',
     eq:'HI = RL + BS', answer:LV_HI1, abs:0.0005,
     traps:[{id:'sv_lvHIminus', v:LV.BM - LV.bs1, abs:0.0005, lab:'Subtracted a backsight from the benchmark level', msg:'The line of sight is above the benchmark by the backsight reading: add it.'}],
     hint:'100.000 + 1.250.'},
    {type:'num', key:'sv_lvTP', title:'Level of TP1', unit:'m',
     prompt:'What is the reduced level of TP1?',
     eq:'RL = HI − FS', answer:LV_TP, abs:0.0005,
     traps:[{id:'sv_lvTPplus', v:LV_HI1 + LV.fs1, abs:0.0005, lab:'Added a foresight to the height of instrument', msg:'A bigger foresight means the point is further below the line of sight: subtract it.'}],
     hint:'101.250 − 2.105.'},
    {type:'num', key:'sv_lvA', title:'Level of corner A', unit:'m',
     prompt:'What is the reduced level of corner A?',
     eq:'HI<sub>2</sub> = RL<sub>TP1</sub> + BS<sub>2</sub>, RL<sub>A</sub> = HI<sub>2</sub> − FS<sub>A</sub>', answer:LV_A, abs:0.0005,
     traps:[{id:'sv_lvAnoTP', v:LV_HI1 - LV.fsA, abs:0.0005, lab:'Skipped the second setup in a levelling run', msg:'After the turning point you have a new height of instrument. Use TP1’s level plus the second backsight.'}],
     hint:'Check: ΣBS − ΣFS = RL<sub>A</sub> − RL<sub>BM</sub>.'}],
   debrief:`HI = ${f3(LV_HI1)}, TP1 = ${f3(LV_TP)}, A = ${f3(LV_A)} m. Arithmetic check: ΣBS − ΣFS = ${f3(LV.bs1 + LV.bs2 - LV.fs1 - LV.fsA)} m, the change from BM to A.`},

  {id:5, ch:'lev', art:'loop', name:'Close the loop', tag:'Calculation',
   tagline:'Is the misclosure acceptable?',
   brief:`You level a ${LOOP.K} km loop from a benchmark at ${f3(LOOP.start)} m around the resort site and back. Your closing level on the same benchmark works out to ${f3(LOOP.end)} m. The spec allows ${LOOP.c}√K mm (K in km).`,
   facts:[[`${f3(LOOP.start)} m`,'known'],[`${f3(LOOP.end)} m`,'computed'],[`${LOOP.c}√K mm`,'allowable']],
   steps:[
    {type:'num', key:'sv_loopE', title:'Misclosure', unit:'mm',
     prompt:'What is the misclosure?',
     eq:'e = RL<sub>computed</sub> − RL<sub>known</sub>', answer:LOOP_E, rel:0.01,
     traps:[{id:'sv_loopEm', v:LOOP_E / 1000, lab:'Gave misclosure in metres when mm was asked', msg:'Convert to millimetres.'}],
     hint:'50.018 − 50.000.'},
    {type:'num', key:'sv_loopA', title:'Allowable misclosure', unit:'mm',
     prompt:'What misclosure does the spec allow for this loop?',
     eq:`allowable = ${LOOP.c}·√K`, answer:LOOP_A, rel:0.006,
     traps:[{id:'sv_loopAm', v:LOOP.c * Math.sqrt(LOOP.K * 1000), lab:'Used metres instead of km in the √K rule', msg:'K is in kilometres: √1.2, not √1200.'},
            {id:'sv_loopAlin', v:LOOP.c * LOOP.K, lab:'Scaled allowable misclosure linearly with distance', msg:'Random errors grow with the square root of distance.'}],
     hint:'√1.2 ≈ 1.095.'},
    {type:'choice', key:'sv_looppass', title:'What now?',
     prompt:'What should the crew do?',
     options:[
      {t:'Re-level the loop: the misclosure exceeds the allowable', r:'ok', msg:'Right. 18 mm is more than 13 mm. Find the problem before distributing anything.'},
      {t:'Distribute the misclosure and carry on', r:'bad', lab:'Adjusted a loop that failed its closure check', msg:'Only adjust when the misclosure is within the allowable.'},
      {t:'Ignore it, 18 mm is tiny', r:'bad', lab:'Ignored a failed levelling closure', msg:'Small in everyday terms, but outside the spec.'}]}],
   debrief:`Misclosure ${LOOP_E.toFixed(0)} mm against ${f1(LOOP_A)} mm allowed: re-level. Allowable errors grow with √distance.`},

  {id:6, ch:'lev', art:'wadi', name:'Across the wadi', tag:'Calculation',
   tagline:'Reciprocal levelling',
   brief:`The access road crosses a wide wadi, so you can’t set up halfway. You do reciprocal levelling between A and B. Near A: rod A ${f3(REC.a1)}, rod B ${f3(REC.b1)}. Near B: rod A ${f3(REC.a2)}, rod B ${f3(REC.b2)}.`,
   facts:[[`${f3(REC.a1)} / ${f3(REC.b1)}`,'setup near A'],[`${f3(REC.a2)} / ${f3(REC.b2)}`,'setup near B'],['long','sight']],
   steps:[
    {type:'num', key:'sv_recDh', title:'True height difference', unit:'m',
     prompt:'How far is B below A?',
     eq:'Δh = [(b<sub>1</sub> − a<sub>1</sub>) + (b<sub>2</sub> − a<sub>2</sub>)] / 2', answer:REC_DH, abs:0.0005,
     traps:[{id:'sv_recone', v:REC_D1, abs:0.0005, lab:'Used one setup only in reciprocal levelling', msg:'One setup still contains the curvature and collimation error. Average both.'}],
     hint:'1.351 and 1.311.'},
    {type:'num', key:'sv_recErr', title:'Combined error per sight', unit:'mm',
     prompt:'What combined error (collimation, curvature and refraction) affected each long sight?',
     eq:'e = [(b<sub>1</sub> − a<sub>1</sub>) − (b<sub>2</sub> − a<sub>2</sub>)] / 2', answer:REC_ERR * 1000, rel:0.01, traps:[],
     hint:'Half the difference between the two results.'},
    {type:'choice', key:'sv_recwhy', title:'Why it works',
     prompt:'Why does averaging the two setups give the true difference?',
     options:[
      {t:'The long-sight error has the same size but opposite effect from each side, so it cancels', r:'ok', msg:'Right. Same for collimation, curvature and (mostly) refraction.'},
      {t:'Because the second setup is always correct', r:'bad', lab:'Thought one reciprocal setup is error-free', msg:'Both setups have the error; averaging cancels it.'},
      {t:'It doesn’t, it just halves the error', r:'mid', lab:'Thought reciprocal levelling only halves the error', msg:'With simultaneous readings the error cancels, not just halves.'}]}],
   debrief:`B is ${f3(REC_DH)} m below A, and each long sight carried about ${f1(REC_ERR * 1000)} mm of error. Reciprocal levelling cancels it.`},

  // ===== 3. Angles and bearings =====
  {id:7, ch:'ang', art:'compass', name:'Bearings and azimuths', tag:'Calculation',
   tagline:'Two ways to give a direction',
   brief:`The old site plan gives the resort boundary line as an azimuth of ${dms(AZ.az)}. The new contractor’s software wants quadrant bearings, and the crew needs the back direction for setting out.`,
   facts:[[dms(AZ.az),'azimuth'],['from north','clockwise'],['N/S … E/W','bearing']],
   steps:[
    {type:'num', key:'sv_azBack', title:'Back azimuth', unit:'°',
     prompt:'What is the back azimuth, in decimal degrees?',
     eq:'back azimuth = azimuth ± 180°', answer:AZ_BACK, abs:0.01,
     traps:[{id:'sv_azBack360', v:360 - AZ.az, abs:0.01, lab:'Subtracted from 360° instead of adding 180° for back azimuth', msg:'The reverse direction is 180° away, not 360° minus.'}],
     hint:'235.25 − 180.'},
    {type:'choice', key:'sv_azbrg', title:'As a bearing',
     prompt:`How do you write azimuth ${dms(AZ.az)} as a quadrant bearing?`,
     options:[
      {t:`S ${dms(AZ_BRG)} W`, r:'ok', msg:'Right. Between 180° and 270° is the SW quadrant: subtract 180°.'},
      {t:`N ${dms(AZ_BRG)} W`, r:'bad', lab:'Put an azimuth in the wrong quadrant', msg:'235° points south-west, not north-west.'},
      {t:`S ${dms(90 - AZ_BRG)} W`, r:'bad', lab:'Measured a bearing from east-west instead of north-south', msg:'Bearings are measured from north or south, not from east or west.'}]},
    {type:'match', key:'sv_azquad', title:'Quadrant check',
     prompt:'Match each azimuth to its bearing quadrant.',
     choices:['NE','SE','SW','NW'],
     items:[
      {t:'47°', ans:'NE'},
      {t:'128°', ans:'SE'},
      {t:'201°', ans:'SW'},
      {t:'333°', ans:'NW'}],
     okMsg:'All matched.',
     lab:'Mixed up azimuth quadrants'}],
   debrief:`Back azimuth ${AZ_BACK}°, bearing S ${dms(AZ_BRG)} W. Azimuths run clockwise from north through 360°; bearings run up to 90° from north or south.`},

  {id:8, ch:'ang', art:'carry', name:'Carry the direction', tag:'Calculation',
   tagline:'Azimuth from a measured angle',
   brief:`Line AB has azimuth ${dms(CARRY.azAB)}. At B, you measure the clockwise angle from BA to BC as ${dms(CARRY.angB)}. Nadia needs the azimuth of BC for the setting-out sheet.`,
   facts:[[dms(CARRY.azAB),'azimuth AB'],[dms(CARRY.angB),'angle right at B'],['clockwise','from back line']],
   steps:[
    {type:'num', key:'sv_cBA', title:'Azimuth of BA', unit:'°',
     prompt:'What is the azimuth of line BA?',
     eq:'Az<sub>BA</sub> = Az<sub>AB</sub> + 180°', answer:CARRY_BA, abs:0.01, traps:[],
     hint:'Back azimuth of AB.'},
    {type:'num', key:'sv_cBC', title:'Azimuth of BC', unit:'°',
     prompt:'What is the azimuth of line BC (between 0° and 360°)?',
     eq:'Az<sub>BC</sub> = Az<sub>BA</sub> + angle right (− 360° if needed)', answer:CARRY_BC, abs:0.01,
     traps:[{id:'sv_cBCno360', v:CARRY_BA + CARRY.angB, abs:0.01, lab:'Left an azimuth above 360°', msg:'Azimuths run from 0° to 360°. Subtract 360°.'},
            {id:'sv_cBCAB', v:CARRY.azAB + CARRY.angB, abs:0.01, lab:'Added the angle to the forward azimuth instead of the back azimuth', msg:'The angle is measured from BA, so start from the back azimuth.'}],
     hint:'252.5 + 110.333 = 362.833.'},
    {type:'choice', key:'sv_cfix', title:'Check yourself',
     prompt:'How can you check the azimuth chain around a closed traverse?',
     options:[
      {t:'Carry azimuths all the way round and see that you get back the starting azimuth', r:'ok', msg:'Right. Any difference is the angular misclosure.'},
      {t:'Check that all azimuths are below 180°', r:'bad', lab:'Used a meaningless azimuth check', msg:'Azimuths can be anywhere from 0 to 360°.'},
      {t:'There’s no way to check', r:'bad', lab:'Thought azimuth chains can’t be checked', msg:'A closed traverse checks itself.'}]}],
   debrief:`Az BA = ${CARRY_BA}°, Az BC = ${f3(CARRY_BC)}° (${dms(CARRY_BC)}). Start from the back azimuth, add the angle right, and wrap past 360°.`},

  {id:9, ch:'ang', art:'pentagon', name:'Five-sided site boundary', tag:'Calculation',
   tagline:'Angle misclosure',
   brief:`The resort boundary is a five-sided closed traverse. The measured interior angles add up to 540°01′15″.`,
   facts:[['5','sides'],['540°01′15″','measured sum'],['equal','weights']],
   steps:[
    {type:'num', key:'sv_pSum', title:'Theoretical sum', unit:'°',
     prompt:'What should the interior angles of a five-sided figure add up to?',
     eq:'Σ = (n − 2)·180°', answer:PENT_SUM, abs:0.01,
     traps:[{id:'sv_pSum360', v:360, abs:0.01, lab:'Used 360° for the sum of interior angles', msg:'360° is the sum of exterior angles. Interior angles sum to (n − 2)·180°.'}],
     hint:'(5 − 2) × 180.'},
    {type:'num', key:'sv_pC', title:'Correction per angle', unit:'″',
     prompt:'Distributing the misclosure equally, what correction goes on each angle (in seconds, as a positive number to subtract)?',
     eq:'c = misclosure / n', answer:PENT_C, abs:0.5,
     traps:[{id:'sv_pCall', v:PENT.mis, abs:0.5, lab:'Applied the whole misclosure to each angle', msg:'Share it among the five angles.'}],
     hint:'Misclosure is 1′15″ = 75″.'},
    {type:'choice', key:'sv_pallow', title:'Acceptable?',
     prompt:'The spec allows 30″√n. Is a 75″ misclosure acceptable?',
     options:[
      {t:'No. 75″ exceeds 30″√5 ≈ 67″, so re-measure', r:'ok', msg:'Right. 30√5 ≈ 67″, and 75″ exceeds it. Re-observe the angles.'},
      {t:'Yes, any misclosure under 2′ is fine', r:'bad', lab:'Invented a fixed angular tolerance', msg:'Use the spec: 30″√n ≈ 67″ here.'},
      {t:'Yes, distribute and continue', r:'bad', lab:'Adjusted angles that failed the closure check', msg:'Check the tolerance before adjusting.'}]}],
   debrief:`The angles should sum to ${PENT_SUM}°. A 75″ misclosure is over the 67″ allowed, so the crew re-measures; if it had passed, each angle would get −${PENT_C}″.`},

  // ===== 4. Traversing =====
  {id:10, ch:'trav', art:'latdep', name:'Latitudes and departures', tag:'Calculation',
   tagline:'Break a line into north and east',
   brief:`The first leg of the road traverse is ${LD.L} m long at azimuth ${LD.az}°. Nadia needs its north and east components for the coordinate sheet.`,
   facts:[[`${LD.L} m`,'length'],[`${LD.az}°`,'azimuth'],['N, E','components']],
   steps:[
    {type:'num', key:'sv_ldLat', title:'Latitude (northing change)', unit:'m',
     prompt:'What is the latitude of the line?',
     eq:'lat = L·cos(Az)', answer:LD_LAT, abs:0.002,
     traps:[{id:'sv_ldsin', v:LD_DEP, abs:0.002, lab:'Swapped sine and cosine for latitude and departure', msg:'Azimuth is measured from north, so latitude uses cosine.'}],
     hint:'250 × cos 30°.'},
    {type:'num', key:'sv_ldDep', title:'Departure (easting change)', unit:'m',
     prompt:'What is the departure of the line?',
     eq:'dep = L·sin(Az)', answer:LD_DEP, abs:0.002, traps:[],
     hint:'250 × sin 30°.'},
    {type:'choice', key:'sv_ldsign', title:'Signs by quadrant',
     prompt:'For a line with azimuth 210°, what are the signs of latitude and departure?',
     options:[
      {t:'Both negative: it heads south-west', r:'ok', msg:'Right. cos 210° and sin 210° are both negative.'},
      {t:'Latitude positive, departure negative', r:'bad', lab:'Got latitude sign wrong in the SW quadrant', msg:'South means a negative latitude.'},
      {t:'Both positive', r:'bad', lab:'Ignored quadrant signs', msg:'Azimuth 210° points south-west, so both are negative.'}]}],
   debrief:`Latitude ${f3(LD_LAT)} m, departure ${f3(LD_DEP)} m. With azimuths, cosine gives northing and sine gives easting, and the signs come out automatically.`},

  {id:11, ch:'trav', art:'misclose', name:'Does the traverse close?', tag:'Calculation',
   tagline:'Linear misclosure and precision',
   brief:`The closed road traverse has a perimeter of ${TR.P} m. Its latitudes sum to ${TR.slat >= 0 ? '+' : ''}${TR.slat} m and its departures to ${TR.sdep} m. The contract asks for at least 1:10 000.`,
   facts:[[`${TR.P} m`,'perimeter'],[`${TR.slat} m`,'Σ lat'],[`${TR.sdep} m`,'Σ dep']],
   steps:[
    {type:'num', key:'sv_trE', title:'Linear misclosure', unit:'m',
     prompt:'What is the linear misclosure?',
     eq:'e = √(Σlat² + Σdep²)', answer:TR_E, abs:0.0005,
     traps:[{id:'sv_trEsum', v:Math.abs(TR.slat) + Math.abs(TR.sdep), abs:0.0005, lab:'Added misclosure components instead of using Pythagoras', msg:'The two components are perpendicular: combine with Pythagoras.'}],
     hint:'A 6-8-10 triangle in centimetres.'},
    {type:'num', key:'sv_trP', title:'Relative precision', unit:'1 : …',
     prompt:'Express the precision as 1 : X. What is X?',
     eq:'X = perimeter / e', answer:TR_PREC, rel:0.006,
     traps:[{id:'sv_trPinv', v:TR_E / TR.P, lab:'Inverted the relative precision', msg:'Precision is written 1 : (perimeter/misclosure), a big number.'}],
     hint:'1200 / 0.10.'},
    {type:'choice', key:'sv_trpass', title:'Meets the contract?',
     prompt:'Does the traverse meet 1:10 000?',
     options:[
      {t:'Yes, 1:12 000 is better than 1:10 000', r:'ok', msg:'Right. Bigger X means better precision.'},
      {t:'No, 12 000 is bigger than 10 000 so it’s worse', r:'bad', lab:'Read relative precision backwards', msg:'1:12 000 means 1 unit of error per 12 000, which is better.'}]}],
   debrief:`The traverse misses by ${TR_E.toFixed(2)} m: precision 1:${TR_PREC.toFixed(0)}, within spec. Now it can be adjusted.`},

  {id:12, ch:'trav', art:'compassrule', name:'Adjust with the compass rule', tag:'Calculation',
   tagline:'Share the misclosure by length',
   brief:`Now adjust the traverse with the compass (Bowditch) rule. One leg is ${TR.line} m long. Recall Σlat = +${TR.slat} m, Σdep = ${TR.sdep} m and perimeter ${TR.P} m.`,
   facts:[[`${TR.line} m`,'this leg'],[`${TR.P} m`,'perimeter'],['∝ length','compass rule']],
   steps:[
    {type:'num', key:'sv_crLat', title:'Latitude correction', unit:'m',
     prompt:'What correction goes on this leg’s latitude?',
     eq:'c<sub>lat</sub> = −Σlat × (L / P)', answer:TR_CLAT, abs:0.0005,
     traps:[{id:'sv_crLatpos', v:-TR_CLAT, abs:0.0005, lab:'Applied a compass rule correction with the wrong sign', msg:'The latitudes sum too high, so correct them downward: opposite sign to the misclosure.'},
            {id:'sv_crLateq', v:-TR.slat / 4, abs:0.0005, lab:'Shared misclosure equally among legs instead of by length', msg:'The compass rule shares by length: 420/1200 of the total.'}],
     hint:'−0.08 × 420/1200.'},
    {type:'num', key:'sv_crDep', title:'Departure correction', unit:'m',
     prompt:'What correction goes on this leg’s departure?',
     eq:'c<sub>dep</sub> = −Σdep × (L / P)', answer:TR_CDEP, abs:0.0005, traps:[],
     hint:'Σdep is negative, so this correction is positive.'},
    {type:'choice', key:'sv_crwhy', title:'Why by length?',
     prompt:'What does the compass rule assume?',
     options:[
      {t:'Errors build up in proportion to line length, with angles and distances measured to similar precision', r:'ok', msg:'Right. Longer legs get bigger corrections.'},
      {t:'All the error is in one leg', r:'bad', lab:'Misunderstood the compass rule assumption', msg:'It spreads error over every leg.'},
      {t:'Only angles have errors', r:'bad', lab:'Misunderstood the compass rule assumption', msg:'It assumes both angles and distances contribute.'}]}],
   debrief:`This leg gets ${TR_CLAT >= 0 ? '+' : ''}${f3(TR_CLAT)} m on latitude and +${f3(TR_CDEP)} m on departure. The compass rule shares misclosure in proportion to length.`},

  // ===== 5. Areas, volumes, contours =====
  {id:13, ch:'area', art:'plot', name:'Area of the hotel plot', tag:'Calculation',
   tagline:'Coordinates to area',
   brief:`The adjusted coordinates (E, N in metres) of the hotel plot corners are: ${PLOT.map(p => `(${p[0]}, ${p[1]})`).join(', ')}. The developer wants the area for the land registry.`,
   facts:[['4','corners'],['E, N','metres'],['shoelace','method']],
   steps:[
    {type:'num', key:'sv_plotA', title:'Plot area', unit:'m²',
     prompt:'What is the area of the plot?',
     eq:'A = ½·|Σ (E<sub>i</sub>·N<sub>i+1</sub> − E<sub>i+1</sub>·N<sub>i</sub>)|', answer:PLOT_A, rel:0.003,
     traps:[{id:'sv_plotnohalf', v:2 * PLOT_A, rel:0.003, lab:'Forgot to halve the coordinate cross-product sum', msg:'The shoelace sum gives twice the area. Divide by 2.'},
            {id:'sv_plotbox', v:120 * 90, rel:0.003, lab:'Used the bounding rectangle as the area', msg:'The plot isn’t a rectangle. Use the coordinate method.'}],
     hint:'Terms: 0, 8000, 9200, 0.'},
    {type:'num', key:'sv_plotHa', title:'In hectares', unit:'ha',
     prompt:'What is the area in hectares?',
     eq:'1 ha = 10 000 m²', answer:PLOT_A / 10000, rel:0.003, traps:[],
     hint:'Divide by 10 000.'},
    {type:'choice', key:'sv_plotorder', title:'Order matters',
     prompt:'What happens if you list the corners in a random order instead of going around the plot?',
     options:[
      {t:'The method gives a wrong area, because the polygon edges would cross', r:'ok', msg:'Right. Go around the boundary in order, either direction.'},
      {t:'Nothing, order doesn’t matter', r:'bad', lab:'Thought vertex order doesn’t matter in the coordinate method', msg:'The method traces the boundary; a jumbled order traces a different shape.'},
      {t:'The area just becomes negative', r:'mid', lab:'Confused direction with random order', msg:'Reversing direction flips the sign. A random order gives a wrong shape entirely.'}]}],
   debrief:`The plot is ${fmtA(PLOT_A)} m², or ${(PLOT_A / 10000).toFixed(2)} ha. The coordinate method works for any polygon if you go round in order.`},

  {id:14, ch:'area', art:'endarea', name:'Cut for the resort road', tag:'Calculation',
   tagline:'End-area volumes and trucks',
   brief:`Cross-sections along the road through the hillside show cut areas of ${EA.A.join(', ')} m² at stations ${EA.A.map((_, k) => sta(k * EA.d)).join(', ')}. Excavated material swells ${EA.swell * 100}% when loose, and each truck carries ${EA.truck} m³.`,
   facts:[[`${EA.A.join(' / ')} m²`,'cut areas'],[`${EA.d} m`,'station spacing'],[`${EA.swell * 100}%`,'swell']],
   steps:[
    {type:'num', key:'sv_eaV', title:'Cut volume', unit:'m³',
     prompt:'What is the volume of cut by the average end-area method?',
     eq:'V = L·(A<sub>1</sub> + A<sub>2</sub>)/2 per interval', answer:EA_V, rel:0.006,
     traps:[{id:'sv_eaavg', v:EA.d * 2 * (EA.A.reduce((a, b) => a + b, 0) / 3), lab:'Averaged all sections over the whole length instead of interval by interval', msg:'Work one interval at a time: average each pair of end areas.'}],
     hint:'20 × 50 + 20 × 45.'},
    {type:'num', key:'sv_eaN', title:'Truck loads', unit:'trucks',
     prompt:'How many truck loads to haul it away (round up)?',
     eq:'N = V·(1 + swell) / truck', answer:EA_N, abs:0.5,
     traps:[{id:'sv_eaNnoswell', v:Math.ceil(EA_V / EA.truck), abs:0.5, lab:'Ignored swell when counting truck loads', msg:'Dug material takes up more room: add 25%.'}],
     hint:'1900 × 1.25 / 10.'},
    {type:'choice', key:'sv_eabal', title:'Balance it',
     prompt:'Further along, the road needs fill. What should the designer try to do?',
     options:[
      {t:'Balance cut and fill along the route, using a mass-haul diagram, to reduce hauling and disposal', r:'ok', msg:'Right. Moving earth is expensive; reuse cut as fill where you can.'},
      {t:'Always import fill from a quarry', r:'bad', lab:'Ignored earthwork balance', msg:'That wastes the cut and adds cost.'},
      {t:'Make every section all cut', r:'bad', lab:'Ignored earthwork balance', msg:'That creates huge disposal volumes.'}]}],
   debrief:`The cut is ${EA_V} m³, or ${EA_N} loose truck loads. Balance cut and fill to cut the hauling bill.`},

  {id:15, ch:'area', art:'contours', name:'Read the contour map', tag:'Concepts',
   tagline:'Shape of the land from lines',
   brief:'Before choosing the road line, Nadia hands you the contour map of the hillside and asks what it shows.',
   facts:[['1 m','contour interval'],['close','= steep'],['V','points uphill in a valley']],
   steps:[
    {type:'match', key:'sv_conmatch', title:'What feature is it?',
     prompt:'Match each contour pattern to the landform.',
     choices:['Hill','Valley','Ridge','Steep slope'],
     items:[
      {t:'Closed loops with heights rising toward the centre', ans:'Hill'},
      {t:'V-shapes pointing uphill', ans:'Valley'},
      {t:'V or U shapes pointing downhill', ans:'Ridge'},
      {t:'Contours packed very close together', ans:'Steep slope'}],
     okMsg:'All matched.',
     lab:'Misread contour patterns'},
    {type:'multi', key:'sv_conrules', title:'Contour rules',
     prompt:'Which are true for contour lines? Select all that apply.',
     options:[
      {t:'They never cross, except at an overhang', ok:true},
      {t:'Water flows at right angles to them', ok:true},
      {t:'They close on themselves, on or off the map', ok:true},
      {t:'They can split into two lines of the same height', ok:false, lab:'Thought a contour can split'}],
     okMsg:'Right. A contour is a single closed line of equal height.',
     missLab:'Missed contour line rules',
     hint:'A contour is where a horizontal plane cuts the ground.'},
    {type:'choice', key:'sv_congrade', title:'Road grade',
     prompt:'On a 1 m contour map, the road crosses 6 contours in 150 m. What is the average grade?',
     options:[
      {t:'4%', r:'ok', msg:'Right. 6 m rise over 150 m.'},
      {t:'6%', r:'bad', lab:'Took number of contours as percent grade', msg:'Grade is rise over run: 6 / 150.'},
      {t:'25%', r:'bad', lab:'Inverted the grade calculation', msg:'Grade is rise ÷ run, not run ÷ rise.'}]}],
   debrief:'Contours never cross or split, close spacing means steep ground, and Vs point uphill in valleys. Grade = contours crossed × interval ÷ distance.'},

  // ===== 6. Curves =====
  {id:16, ch:'curve', art:'hcurve', name:'Set out the bend', tag:'Calculation',
   tagline:'Horizontal circular curve',
   brief:`The resort road turns through a deflection angle Δ = ${HC.D}° on a curve of radius ${HC.R} m. The intersection point PI is at chainage ${sta(HC.PI)}.`,
   facts:[[`R = ${HC.R} m`,'radius'],[`Δ = ${HC.D}°`,'deflection'],[sta(HC.PI),'PI chainage']],
   steps:[
    {type:'num', key:'sv_hcT', title:'Tangent length', unit:'m',
     prompt:'What is the tangent length from PC to PI?',
     eq:'T = R·tan(Δ/2)', answer:HC_T, abs:0.01,
     traps:[{id:'sv_hcTfull', v:HC.R * Math.tan(HC.D * D2R), abs:0.01, lab:'Used the full deflection angle in the tangent length', msg:'Use half the deflection angle: tan(Δ/2).'}],
     hint:'400 × tan 18°.'},
    {type:'num', key:'sv_hcL', title:'Curve length', unit:'m',
     prompt:'What is the length of the curve?',
     eq:'L = π·R·Δ / 180', answer:HC_L, abs:0.01,
     traps:[{id:'sv_hcLrad', v:HC.R * HC.D, abs:0.01, lab:'Used degrees instead of radians in arc length', msg:'Arc length is R × Δ in radians: multiply by π/180.'}],
     hint:'Δ in radians is 36 × π/180.'},
    {type:'num', key:'sv_hcPT', title:'Chainage of PT', unit:'m',
     prompt:'What is the chainage of the end of the curve (PT), in metres?',
     eq:'PC = PI − T, PT = PC + L', answer:HC_PT, abs:0.02,
     traps:[{id:'sv_hcPTT', v:HC.PI + HC_T, abs:0.02, lab:'Found PT chainage by adding the tangent to PI', msg:'Chainage runs along the curve, not via the PI: PT = PC + L.'}],
     hint:'PC = 1250 − T.'}],
   debrief:`T = ${f2(HC_T)} m, L = ${f2(HC_L)} m, PC at ${sta(HC_PC)}, PT at ${sta(HC_PT)}. Chainage follows the road, so PT = PC + L, not PI + T.`},

  {id:17, ch:'curve', art:'bank', name:'Bank the curve', tag:'Calculation',
   tagline:'Superelevation for speed',
   brief:`The design speed on the resort road is ${SE.V} km/h, and the curve radius is ${SE.R} m. The side friction factor allowed at this speed is ${SE.f}.`,
   facts:[[`${SE.V} km/h`,'design speed'],[`${SE.R} m`,'radius'],[`f = ${SE.f}`,'side friction']],
   steps:[
    {type:'num', key:'sv_seE', title:'Superelevation', unit:'%',
     prompt:'What superelevation is needed?',
     eq:'e + f = V² / (127·R) (V in km/h)', answer:SE_E * 100, rel:0.01,
     traps:[{id:'sv_seEnof', v:SE.V ** 2 / (127 * SE.R) * 100, lab:'Ignored side friction when finding superelevation', msg:'Friction carries part of the sideways force. Subtract f.'}],
     hint:'100² / (127 × 400) ≈ 0.197.'},
    {type:'choice', key:'sv_semax', title:'Too steep?',
     prompt:'The design manual caps superelevation at 8%. Is this curve OK?',
     options:[
      {t:'Yes, it needs about 7.7%, under the cap', r:'ok', msg:'Right.'},
      {t:'No, it needs about 20%', r:'bad', lab:'Forgot to subtract friction from e + f', msg:'0.197 is e + f. Subtract f = 0.12.'},
      {t:'No, superelevation is never allowed on resort roads', r:'bad', lab:'Thought superelevation is not allowed', msg:'Banking curves is standard for safety.'}]},
    {type:'choice', key:'sv_seslow', title:'Slow traffic',
     prompt:'Delivery trucks crawl up this curve slowly. What risk does a high superelevation pose for them?',
     options:[
      {t:'Slow, tall vehicles can slide or tip toward the inside, especially on wet roads', r:'ok', msg:'Right. That is why superelevation is capped.'},
      {t:'None, more banking is always safer', r:'bad', lab:'Thought more superelevation is always safer', msg:'Too much bank is a problem at low speeds.'},
      {t:'They will be pushed to the outside', r:'bad', lab:'Misjudged the effect of superelevation at low speed', msg:'At low speed, gravity pulls them down the bank, to the inside.'}]}],
   debrief:`The curve needs ${f1(SE_E * 100)}% superelevation, within the 8% cap. Banking and friction share the sideways force.`},

  {id:18, ch:'curve', art:'vcurve', name:'The crest by the sea', tag:'Calculation',
   tagline:'Final day: vertical curve',
   brief:`The road climbs at ${VC.g1 * 100}% then drops at ${Math.abs(VC.g2 * 100)}% to the resort entrance. A ${VC.L} m parabolic crest curve is centred on the PVI at chainage ${sta(VC.sPVI)}, level ${f2(VC.zPVI)} m. Nadia needs the high point for the drainage design.`,
   facts:[[`+${VC.g1 * 100}% / ${VC.g2 * 100}%`,'grades'],[`${VC.L} m`,'curve length'],[`${f2(VC.zPVI)} m`,'PVI level']],
   steps:[
    {type:'num', key:'sv_vcZ0', title:'Level at the start (PVC)', unit:'m',
     prompt:'What is the level at the start of the curve?',
     eq:'z<sub>PVC</sub> = z<sub>PVI</sub> − g<sub>1</sub>·L/2', answer:VC_ZPVC, abs:0.005,
     traps:[{id:'sv_vcZ0full', v:VC.zPVI - VC.g1 * VC.L, abs:0.005, lab:'Used the full curve length to the PVC', msg:'The PVC is L/2 = 100 m before the PVI.'}],
     hint:'50 − 0.03 × 100.'},
    {type:'num', key:'sv_vcX', title:'Distance to the high point', unit:'m from PVC',
     prompt:'How far from the PVC is the high point?',
     eq:'x = g<sub>1</sub>·L / (g<sub>1</sub> − g<sub>2</sub>)', answer:VC_X, abs:0.05,
     traps:[{id:'sv_vcXmid', v:VC.L / 2, abs:0.05, lab:'Placed the high point at the middle of an unsymmetrical-grade curve', msg:'The high point is at the middle only when the grades are equal and opposite.'}],
     hint:'0.03 × 200 / 0.05.'},
    {type:'num', key:'sv_vcZH', title:'High point level', unit:'m',
     prompt:'What is the level of the high point?',
     eq:'z = z<sub>PVC</sub> + g<sub>1</sub>·x + (g<sub>2</sub> − g<sub>1</sub>)·x² / (2L)', answer:VC_ZH, abs:0.005,
     traps:[{id:'sv_vcZHpvi', v:VC.zPVI, abs:0.005, lab:'Took the PVI level as the curve high point', msg:'The curve passes below the PVI. Compute it on the parabola.'}],
     hint:'47 + 3.6 − 1.8.'}],
   debrief:`The curve starts at ${f2(VC_ZPVC)} m and peaks ${f1(VC_X)} m in at ${f2(VC_ZH)} m (chainage ${sta(VC_SPVC + VC_X)}). Drain away from that point. The resort road is set out. Great work.`},
];
function fmtA(v){ return Math.round(v).toLocaleString('en'); }

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const north = (x, y) => `${arrow(x, y + 22, x, y, 'var(--ink)', 2)}<text x="${x - 4}" y="${y - 4}" class="svgtext">N</text>`;
const station = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
const tripod = (x, y) => `<path d="M${x} ${y} l-14 34 M${x} ${y} l0 34 M${x} ${y} l14 34" stroke="var(--ink)" stroke-width="2"/><rect x="${x - 14}" y="${y - 12}" width="28" height="12" rx="3" fill="var(--hot-soft)" stroke="var(--ink)"/>`;
const ART = {
  tape(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Taping along a slope">
    <path d="M20 130 L340 40 V130 Z" fill="var(--hot-soft)"/><line x1="30" y1="124" x2="330" y2="44" stroke="var(--ink)" stroke-width="3" stroke-dasharray="10 4"/>
    <line x1="30" y1="124" x2="330" y2="124" stroke="var(--cold)" stroke-dasharray="4 3"/><line x1="330" y1="44" x2="330" y2="124" stroke="var(--cold)" stroke-dasharray="4 3"/>
    <text x="150" y="70" class="svgmuted">slope S</text><text x="160" y="142" class="svgmuted">horizontal H</text><text x="296" y="90" class="svgmuted">Δh</text>
    <circle cx="300" cy="22" r="10" fill="var(--hot)"/><text x="230" y="26" class="svgmuted">40 °C</text></svg>`; },
  target(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Accuracy and precision targets">
    ${[[90, 'precise, not accurate', [[120, 54], [124, 50], [118, 48], [122, 56]]], [270, 'accurate and precise', [[270, 76], [274, 72], [266, 78], [272, 80]]]].map(([cx, t, pts]) =>
      `${[46, 32, 18].map((r, k) => `<circle cx="${cx}" cy="76" r="${r}" fill="${k % 2 ? 'var(--bg)' : 'var(--cold-soft)'}" stroke="var(--ink)"/>`).join('')}${pts.map(([x, y]) => `<circle cx="${x - (cx === 90 ? 0 : 0)}" cy="${y}" r="3" fill="var(--hot)"/>`).join('')}<text x="${cx}" y="140" text-anchor="middle" class="svgmuted">${t}</text>`).join('')}</svg>`; },
  repeat(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Spread of repeated measurements">
    <line x1="30" y1="100" x2="330" y2="100" stroke="var(--line)"/>${REP.map(x => `<circle cx="${180 + (x - REP_M) * 3000}" cy="90" r="6" fill="var(--hot)"/>`).join('')}
    <line x1="180" y1="60" x2="180" y2="110" stroke="var(--cold)" stroke-width="2"/><text x="186" y="66" class="svgtext">mean</text>
    <path d="M60 100 Q180 10 300 100" fill="none" stroke="var(--cold)" stroke-dasharray="4 3"/><text x="140" y="130" class="svgmuted">± s around the mean</text></svg>`; },
  level(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Differential levelling with two setups">
    <path d="M10 120 L120 128 L240 118 L350 132" fill="none" stroke="var(--line)" stroke-width="3"/>
    ${[[20, 'BM'], [130, 'TP1'], [330, 'A']].map(([x, t]) => `<rect x="${x - 3}" y="40" width="6" height="${x === 130 ? 88 : x === 20 ? 80 : 92}" fill="var(--bg)" stroke="var(--ink)"/><text x="${x - 8}" y="34" class="svgmuted">${t}</text>`).join('')}
    ${tripod(75, 76)}${tripod(235, 72)}<line x1="20" y1="70" x2="130" y2="70" stroke="var(--hot)" stroke-dasharray="4 3"/><line x1="130" y1="66" x2="330" y2="66" stroke="var(--hot)" stroke-dasharray="4 3"/>
    <text x="34" y="62" class="svgmuted">BS</text><text x="100" y="62" class="svgmuted">FS</text></svg>`; },
  loop(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Closed levelling loop">
    <path d="M60 110 C40 40 160 10 260 30 S340 120 240 126 S80 140 60 110" fill="none" stroke="var(--cold)" stroke-width="2.5" stroke-dasharray="6 4"/>
    <rect x="50" y="104" width="20" height="14" fill="var(--hot)"/><text x="20" y="140" class="svgtext">BM 50.000</text>
    ${[[110, 40], [200, 22], [300, 60], [250, 124], [150, 132]].map(([x, y]) => station(x, y)).join('')}<text x="200" y="84" class="svgmuted">1.2 km loop</text></svg>`; },
  wadi(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Reciprocal levelling across a wadi">
    <path d="M10 70 H110 Q180 150 250 70 H350" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M130 110 Q180 140 230 110" fill="var(--cold-soft)"/>
    ${tripod(40, 40)}${tripod(320, 40)}<rect x="96" y="30" width="6" height="40" fill="var(--bg)" stroke="var(--ink)"/><rect x="258" y="30" width="6" height="40" fill="var(--bg)" stroke="var(--ink)"/>
    <text x="90" y="24" class="svgtext">A</text><text x="254" y="24" class="svgtext">B</text><line x1="40" y1="34" x2="261" y2="40" stroke="var(--hot)" stroke-dasharray="4 3"/><line x1="320" y1="34" x2="99" y2="44" stroke="var(--cold)" stroke-dasharray="4 3"/></svg>`; },
  compass(){ const a = AZ.az * D2R;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Azimuth and bearing on a compass">
    <circle cx="180" cy="76" r="60" fill="none" stroke="var(--line)"/><line x1="180" y1="10" x2="180" y2="142" stroke="var(--line)"/><line x1="114" y1="76" x2="246" y2="76" stroke="var(--line)"/>
    ${arrow(180, 76, 180 + 58 * Math.sin(a), 76 - 58 * Math.cos(a))}<path d="M180 36 A40 40 0 1 1 ${180 + 40 * Math.sin(a)} ${76 - 40 * Math.cos(a)}" fill="none" stroke="var(--cold)" stroke-dasharray="3 3"/>
    <text x="176" y="8" class="svgtext">N</text><text x="250" y="80" class="svgmuted">E</text><text x="176" y="150" class="svgmuted">S</text><text x="100" y="80" class="svgmuted">W</text><text x="260" y="30" class="svgmuted">azimuth 235°15′</text></svg>`; },
  carry(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Carrying an azimuth through a measured angle">
    ${station(60, 120)}${station(180, 70)}${station(200, 10)}<line x1="60" y1="120" x2="180" y2="70" stroke="var(--ink)" stroke-width="2.5"/><line x1="180" y1="70" x2="200" y2="10" stroke="var(--ink)" stroke-width="2.5"/>
    <path d="M160 78 A22 22 0 1 0 186 50" fill="none" stroke="var(--hot)" stroke-width="2"/>${north(60, 70)}${north(300, 40)}
    <text x="46" y="140" class="svgtext">A</text><text x="190" y="80" class="svgtext">B</text><text x="206" y="16" class="svgtext">C</text><text x="120" y="56" class="svgmuted">angle right</text></svg>`; },
  pentagon(){ const P = Array.from({length:5}, (_, k) => [180 + 60 * Math.sin(k * 72 * D2R), 80 - 60 * Math.cos(k * 72 * D2R)]);
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Five-sided closed traverse">
    <polygon points="${P.map(p => p.join(',')).join(' ')}" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>${P.map(([x, y]) => station(x, y)).join('')}
    <text x="250" y="140" class="svgmuted">Σ interior = (n − 2)·180°</text></svg>`; },
  latdep(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Latitude and departure of a line">
    ${station(120, 130)}${station(120 + 100 * Math.sin(30 * D2R) * 1.6, 130 - 100 * Math.cos(30 * D2R) * 1.2)}
    <line x1="120" y1="130" x2="${120 + 80}" y2="${130 - 104}" stroke="var(--ink)" stroke-width="3"/><line x1="120" y1="130" x2="120" y2="26" stroke="var(--cold)" stroke-dasharray="4 3"/><line x1="120" y1="26" x2="200" y2="26" stroke="var(--hot)" stroke-dasharray="4 3"/>
    <text x="60" y="80" class="svgmuted">latitude</text><text x="140" y="20" class="svgmuted">departure</text>${north(40, 20)}</svg>`; },
  misclose(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Traverse that fails to close">
    <polyline points="60,120 120,30 250,20 310,100 180,135 68,124" fill="none" stroke="var(--ink)" stroke-width="2.5"/>${[[60, 120], [120, 30], [250, 20], [310, 100], [180, 135]].map(([x, y]) => station(x, y)).join('')}
    <circle cx="68" cy="124" r="4" fill="var(--hot)"/><text x="76" y="146" class="svgmuted">misclosure</text></svg>`; },
  compassrule(){ return ART.misclose().replace('Traverse that fails to close', 'Compass rule adjustment').replace('</svg>', '<polyline points="60,120 118,32 247,24 306,104 178,136 60,120" fill="none" stroke="var(--good)" stroke-width="1.5" stroke-dasharray="4 3"/><text x="200" y="80" class="svgmuted">adjusted</text></svg>'); },
  plot(){ const X = e => 60 + e * 1.8, Y = n => 130 - n * 1.3;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Hotel plot from coordinates">
    <polygon points="${PLOT.map(([e, n]) => `${X(e)},${Y(n)}`).join(' ')}" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    ${PLOT.map(([e, n]) => `${station(X(e), Y(n))}<text x="${X(e) + 6}" y="${Y(n) - 6}" class="svgmuted" font-size="9">(${e}, ${n})</text>`).join('')}</svg>`; },
  endarea(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Road cross-sections in cut">
    ${EA.A.map((A, k) => { const w = 20 + A * 0.9, x = 60 + k * 110; return `<path d="M${x - w} 40 L${x - 20} 100 H${x + 20} L${x + w} 40 Z" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="${x - 14}" y="120" class="svgmuted">${A} m²</text><text x="${x - 16}" y="140" class="svgmuted" font-size="9">${sta(k * EA.d)}</text>`; }).join('')}</svg>`; },
  contours(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Contour map of a hillside">
    ${[60, 46, 32, 18].map((r, k) => `<ellipse cx="120" cy="76" rx="${r * 1.4}" ry="${r}" fill="none" stroke="var(--ink)" stroke-width="${k === 0 ? 2 : 1.2}"/>`).join('')}
    ${[0, 1, 2, 3].map(k => `<path d="M${230 + k * 22} 10 L${260 + k * 10} 76 L${230 + k * 22} 140" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`).join('')}
    <text x="104" y="80" class="svgtext">hill</text><text x="300" y="80" class="svgmuted">valley</text></svg>`; },
  hcurve(){ const R = 120, cx = 180, cy = 150, h = HC.D / 2 * D2R;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Horizontal circular curve">
    <path d="M${cx - R * Math.sin(h)} ${cy - R * Math.cos(h)} A${R} ${R} 0 0 1 ${cx + R * Math.sin(h)} ${cy - R * Math.cos(h)}" fill="none" stroke="var(--ink)" stroke-width="5"/>
    <line x1="${cx - R * Math.sin(h)}" y1="${cy - R * Math.cos(h)}" x2="${cx}" y2="${cy - R / Math.cos(h)}" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="${cx + R * Math.sin(h)}" y1="${cy - R * Math.cos(h)}" x2="${cx}" y2="${cy - R / Math.cos(h)}" stroke="var(--line)" stroke-dasharray="4 3"/>
    <text x="${cx - 8}" y="${cy - R / Math.cos(h) - 4}" class="svgtext">PI</text><text x="${cx - R * Math.sin(h) - 26}" y="${cy - R * Math.cos(h) + 4}" class="svgmuted">PC</text><text x="${cx + R * Math.sin(h) + 4}" y="${cy - R * Math.cos(h) + 4}" class="svgmuted">PT</text>
    <text x="${cx - 12}" y="${cy - 60}" class="svgmuted">R</text><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - R}" stroke="var(--cold)" stroke-dasharray="3 3"/></svg>`; },
  bank(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Superelevated road cross-section">
    <polygon points="40,120 320,90 320,100 40,130" fill="var(--line)"/><rect x="170" y="74" width="50" height="26" fill="var(--hot-soft)" stroke="var(--ink)" transform="rotate(-6 195 100)"/>
    ${arrow(195, 92, 195, 140, 'var(--muted)', 2)}${arrow(195, 92, 120, 100, 'var(--cold)', 2)}<text x="80" y="90" class="svgmuted">to centre of curve</text><text x="250" y="80" class="svgmuted">e = rise / width</text></svg>`; },
  vcurve(){ const X = s => 30 + (s - VC_SPVC) * 1.5, Z = z => 120 - (z - VC_ZPVC) * 30;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Crest vertical curve">
    <line x1="${X(VC_SPVC - 10)}" y1="${Z(VC_ZPVC - VC.g1 * 10)}" x2="${X(VC.sPVI)}" y2="${Z(VC.zPVI)}" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="${X(VC.sPVI)}" y1="${Z(VC.zPVI)}" x2="${X(VC.sPVI + 110)}" y2="${Z(VC.zPVI + VC.g2 * 110)}" stroke="var(--line)" stroke-dasharray="4 3"/>
    <path d="M${Array.from({length:41}, (_, k) => { const x = k * VC.L / 40; return `${X(VC_SPVC + x)} ${Z(VC_ZPVC + VC.g1 * x + (VC.g2 - VC.g1) / (2 * VC.L) * x * x)}`; }).join(' L')}" fill="none" stroke="var(--ink)" stroke-width="4"/>
    <circle cx="${X(VC_SPVC + VC_X)}" cy="${Z(VC_ZH)}" r="5" fill="var(--hot)"/><text x="${X(VC_SPVC + VC_X) - 30}" y="${Z(VC_ZH) - 10}" class="svgtext">high point</text><text x="${X(VC.sPVI) - 10}" y="${Z(VC.zPVI) - 6}" class="svgmuted">PVI</text></svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (19–36): three more per chapter ----
const fx = (v, d = 2) => (+v).toFixed(d);
const tnd = d => Math.tan(d * D2R), snd = d => Math.sin(d * D2R), csd = d => Math.cos(d * D2R);
const SAG = {L:30, m:0.8, P:80, P0:50, A:3, E:200};                      // m, kg, N, N, mm², GPa
const SAG_w = SAG.m * 9.81 / SAG.L, SAG_c = SAG_w ** 2 * SAG.L ** 3 / (24 * SAG.P ** 2) * 1000;   // mm
const SAG_t = (SAG.P - SAG.P0) * SAG.L / (SAG.A * 1e-6 * SAG.E * 1e9) * 1000;                      // mm
const EP = {s:3, n:4, a:50, b:20, sa:0.01, sb:0.01};
const EP_sum = EP.s * Math.sqrt(EP.n), EP_A = Math.hypot(EP.b * EP.sa, EP.a * EP.sb);
const WM = [[125.430, 0.010], [125.445, 0.020]];
const WM_x = WM.reduce((s, [x, sd]) => s + x / sd ** 2, 0) / WM.reduce((s, [, sd]) => s + 1 / sd ** 2, 0);
const RF = {bm:50, bs1:1.425, is1:2.110, fs1:0.875, bs2:1.650, fs2:2.345};
const RF_is = RF.bm + RF.bs1 - RF.is1, RF_tp = RF.bm + RF.bs1 - RF.fs1, RF_end = RF_tp + RF.bs2 - RF.fs2;
const CR = {K1:1.2, K2:0.3};
const CR_c = K => 0.0675 * K * K;
const TH = {hd:85, va:12.5, hi:1.55, hp:1.80, rl:20};
const TH_dv = TH.hd * tnd(TH.va), TH_rl = TH.rl + TH.hi + TH_dv - TH.hp;
const CO = {A:[1000, 2000], B:[1150, 1900]};
const CO_dE = CO.B[0] - CO.A[0], CO_dN = CO.B[1] - CO.A[1], CO_L = Math.hypot(CO_dE, CO_dN);
const CO_brg = (Math.atan2(CO_dE, CO_dN) / D2R + 360) % 360;
const MAG = {mb:74.25, dec:3.5};
const MS = {lat:52.30, dep:-31.10};
const MS_L = Math.hypot(MS.lat, MS.dep), MS_brg = (Math.atan2(-MS.dep, -MS.lat) / D2R + 360) % 360;
const TC = {E:500, N:800, L:120, brg:60};
const AM = {k:20, n:7};
const OFF = {h:10, y:[0, 4.2, 6.1, 5.8, 3.5, 2.0, 0]};
const OFF_tr = OFF.h * (OFF.y[0] / 2 + OFF.y.slice(1, -1).reduce((a, b) => a + b, 0) + OFF.y[6] / 2);
const OFF_si = OFF.h / 3 * (OFF.y[0] + OFF.y[6] + 4 * (OFF.y[1] + OFF.y[3] + OFF.y[5]) + 2 * (OFF.y[2] + OFF.y[4]));
const PM = {A1:42, Am:29, A2:18, L:30};
const PM_ea = PM.L * (PM.A1 + PM.A2) / 2, PM_pr = PM.L / 6 * (PM.A1 + 4 * PM.Am + PM.A2);
const BP = {a:100, h1:[1.2, 1.6, 2.0, 1.4], h2:[1.8, 1.5]};
const BP_V = BP.a / 4 * (BP.h1.reduce((a, b) => a + b, 0) + 2 * BP.h2.reduce((a, b) => a + b, 0));
const DA = {R:300, c:20, c1:12.4};
const DA_d = DA.c / (2 * DA.R) / D2R, DA_d1 = DA.c1 / (2 * DA.R) / D2R;
const SP = {V:80, C:0.6, R:300};
const SP_v = SP.V / 3.6, SP_L = SP_v ** 3 / (SP.C * SP.R);
const SV2 = {g1:-3, g2:2, L:200, z:50};
const SV2_x = -SV2.g1 * SV2.L / (SV2.g2 - SV2.g1), SV2_z = SV2.z + SV2.g1 / 100 * SV2_x + (SV2.g2 - SV2.g1) / 100 / (2 * SV2.L) * SV2_x ** 2;

LEVELS.push(
  // ===== Measurement and errors =====
  {id:19, ch:'err', art:'x_sag', name:'Tape in the air', tag:'Calculation',
   tagline:'Sag and tension corrections',
   brief:`Over rough rocks, the crew holds the ${SAG.L} m steel tape off the ground, supported only at its ends. The tape weighs ${SAG.m} kg, is pulled at ${SAG.P} N (standardised at ${SAG.P0} N), and has a cross-section of ${SAG.A} mm² (E = ${SAG.E} GPa).`,
   facts:[[`${SAG.L} m`,'tape'],[`${SAG.m} kg`,'tape mass'],[`${SAG.P} N`,'pull'],[`${SAG.P0} N`,'standard pull']],
   steps:[
    {type:'num', key:'sv2_sag', title:'Sag correction', unit:'mm',
     prompt:'What is the sag correction (as a size)?', eq:'C<sub>s</sub> = w²L³ / (24P²), w in N/m', answer:SAG_c, rel:0.01,
     traps:[{id:'sv2_sagP', v:SAG_w ** 2 * SAG.L ** 3 / (24 * SAG.P) * 1000, lab:'Forgot to square the tension in the sag correction', msg:'The pull is squared in the denominator.'},
            {id:'sv2_sagkg', v:(SAG.m / SAG.L) ** 2 * SAG.L ** 3 / (24 * SAG.P ** 2) * 1000, lab:'Used tape mass in kg instead of weight in newtons', msg:'w is weight per metre: multiply mass by 9.81.'}],
     hint:'w = 0.8 × 9.81 / 30 N/m.'},
    {type:'num', key:'sv2_ten', title:'Tension correction', unit:'mm',
     prompt:'What is the tension correction?', eq:'C<sub>p</sub> = (P − P₀)L / (AE)', answer:SAG_t, rel:0.01,
     traps:[{id:'sv2_tenP', v:SAG.P * SAG.L / (SAG.A * 1e-6 * SAG.E * 1e9) * 1000, lab:'Used the full pull instead of the pull above standard', msg:'Only the extra 30 N stretches the tape beyond its standard length.'}],
     hint:'AE = 3 × 10⁻⁶ × 200 × 10⁹ N.'},
    {type:'choice', key:'sv2_tensign', title:'Signs',
     prompt:'Which way do these corrections act on the measured length?',
     options:[{t:'Sag is subtracted; extra tension is added', r:'ok', msg:'Right. A sagging tape reads long; a stretched tape reads short.'},
      {t:'Both are added', r:'bad', lab:'Got the sign of the sag correction wrong', msg:'A sagging tape reads more than the straight distance, so subtract sag.'},
      {t:'Both are subtracted', r:'bad', lab:'Got the sign of the tension correction wrong', msg:'A stretched tape reads short, so add the tension correction.'}]}],
   debrief:`Sag takes off ${fx(SAG_c, 1)} mm and tension adds ${fx(SAG_t, 1)} mm. There is a “normal tension” where the two cancel.`},

  {id:20, ch:'err', art:'repeat', name:'How errors add up', tag:'Calculation',
   tagline:'Propagation of random errors',
   brief:`A 120 m line is taped in ${EP.n} full lengths, each with a random error of ±${EP.s} mm. Then the resort lawn is measured as ${EP.a} m × ${EP.b} m, each side ±${EP.sa * 100} cm.`,
   facts:[[`±${EP.s} mm`,'per tape length'],[`${EP.n}`,'lengths'],[`${EP.a} × ${EP.b} m`,'lawn']],
   steps:[
    {type:'num', key:'sv2_epS', title:'Error in the total', unit:'mm',
     prompt:'What is the standard error of the 120 m line?', eq:'σ = σ₁ √n', answer:EP_sum, rel:0.01,
     traps:[{id:'sv2_epLin', v:EP.s * EP.n, lab:'Added random errors directly instead of in quadrature', msg:'Random errors partly cancel: they add as √n.'}],
     hint:'3 × √4.'},
    {type:'num', key:'sv2_epA', title:'Error in the area', unit:'m²',
     prompt:'What is the standard error of the lawn area?', eq:'σ<sub>A</sub> = √((b σ<sub>a</sub>)² + (a σ<sub>b</sub>)²)', answer:EP_A, rel:0.01,
     traps:[{id:'sv2_epAlin', v:EP.b * EP.sa + EP.a * EP.sb, lab:'Added error terms directly instead of in quadrature', msg:'Combine independent errors with a square root of sums of squares.'}],
     hint:'√(0.2² + 0.5²).'},
    {type:'choice', key:'sv2_epwhich', title:'Improve the area',
     prompt:'Which side should Nadia measure more carefully to cut the area error most?',
     options:[{t:'The 20 m side, because its error is multiplied by the longer 50 m side', r:'ok', msg:'Right. The short side’s error term is 50 × 0.01 = 0.5 m².'},
      {t:'The 50 m side, because it is longer', r:'bad', lab:'Assumed the longer measurement dominates area error', msg:'Each side’s error is multiplied by the other side.'},
      {t:'Both equally', r:'mid', lab:'Ignored how error terms are weighted', msg:'The terms differ: 0.2 versus 0.5 m².'}]}],
   debrief:`Random errors add in quadrature: ±${fx(EP_sum, 0)} mm on the line and ±${fx(EP_A)} m² on the lawn.`},

  {id:21, ch:'err', art:'target', name:'Blunders, bias and scatter', tag:'Concepts',
   tagline:'And the weighted mean',
   brief:'Two crews measured the same baseline. Nadia wants the best combined value and a quick check on error types.',
   facts:WM.map(([x, sd], k) => [`${x.toFixed(3)} m`, `crew ${k + 1}, ±${sd} m`]),
   steps:[
    {type:'match', key:'sv2_bbmatch', title:'Name the error',
     prompt:'Classify each error.', choices:['Blunder','Systematic','Random'],
     items:[{t:'Writing 21.45 as 12.45', ans:'Blunder'},{t:'A tape that is 5 mm too long', ans:'Systematic'},{t:'Small scatter in repeated readings', ans:'Random'},{t:'Not correcting for temperature', ans:'Systematic'}],
     okMsg:'Right. Blunders are mistakes, systematic errors have a cause you can correct, random ones scatter.', lab:'Misclassified a survey error'},
    {type:'num', key:'sv2_bbwm', title:'Weighted mean', unit:'m',
     prompt:'Weight each crew by 1/σ². What is the weighted mean length?', eq:'x̄ = Σ(x/σ²) / Σ(1/σ²)', answer:WM_x, abs:0.001,
     traps:[{id:'sv2_bbavg', v:(WM[0][0] + WM[1][0]) / 2, abs:0.0005, lab:'Used a simple average for measurements of different precision', msg:'The more precise crew deserves more weight: four times as much here.'}],
     hint:'Weights 10 000 and 2500, so 4 : 1.'},
    {type:'choice', key:'sv2_bbrep', title:'Repeat measurements',
     prompt:'Will repeating a measurement many times remove a systematic error?',
     options:[{t:'No. It reduces random error only', r:'ok', msg:'Right. A long tape stays long however often you use it.'},
      {t:'Yes, it averages out', r:'bad', lab:'Thought repetition removes systematic errors', msg:'Systematic errors repeat with the same sign, so they don’t average out.'},
      {t:'Only if you use a different crew', r:'mid', lab:'Thought changing crew fixes instrument bias', msg:'Different people with the same long tape still read long.'}]}],
   debrief:`The weighted mean is ${fx(WM_x, 3)} m. Correct systematic errors, catch blunders with checks, and reduce random error by repetition.`},

  // ===== Levelling =====
  {id:22, ch:'lev', art:'level', name:'Rise and fall booking', tag:'Calculation',
   tagline:'The field book, line by line',
   brief:`From benchmark BM (RL ${RF.bm.toFixed(3)} m): backsight ${RF.bs1}, intermediate sight ${RF.is1} on the pool corner, foresight ${RF.fs1} on a change point. Move the level: backsight ${RF.bs2}, foresight ${RF.fs2} on the spa floor.`,
   facts:[[`${RF.bm.toFixed(3)} m`,'BM'],[`${RF.bs1} / ${RF.is1} / ${RF.fs1}`,'BS / IS / FS'],[`${RF.bs2} / ${RF.fs2}`,'BS / FS']],
   steps:[
    {type:'num', key:'sv2_rfis', title:'Pool corner RL', unit:'m',
     prompt:'What is the reduced level of the pool corner?', eq:'fall = BS − IS', answer:RF_is, abs:0.002,
     traps:[{id:'sv2_rfisr', v:RF.bm - RF.bs1 + RF.is1, abs:0.002, lab:'Reversed rise and fall', msg:'A bigger staff reading means lower ground: this is a fall.'}],
     hint:'1.425 − 2.110 = −0.685.'},
    {type:'num', key:'sv2_rftp', title:'Change point RL', unit:'m',
     prompt:'What is the RL of the change point?', eq:'RL = RL<sub>prev</sub> + rise', answer:RF_tp, abs:0.002,
     traps:[{id:'sv2_rftpi', v:RF_is - (RF.is1 - RF.fs1), abs:0.002, lab:'Applied a rise as a fall between consecutive readings', msg:'From 2.110 to 0.875 the staff reading drops, so the ground rises 1.235 m.'}],
     hint:'Rise from the IS to the FS.'},
    {type:'num', key:'sv2_rfend', title:'Spa floor RL', unit:'m',
     prompt:'What is the RL of the spa floor?', eq:'Check: ΣBS − ΣFS = last RL − first RL', answer:RF_end, abs:0.002,
     traps:[{id:'sv2_rfendis', v:RF.bm + RF.bs1 + RF.bs2 - RF.fs1 - RF.fs2 - RF.is1, abs:0.002, lab:'Included an intermediate sight in the ΣBS − ΣFS check', msg:'Intermediate sights are not part of the arithmetic check.'}],
     hint:'1.650 − 2.345 = −0.695.'}],
   debrief:`Pool corner ${fx(RF_is, 3)} m, change point ${fx(RF_tp, 3)} m, spa floor ${fx(RF_end, 3)} m. Always run ΣBS − ΣFS as a check.`},

  {id:23, ch:'lev', art:'wadi', name:'Long sights over the bay', tag:'Calculation',
   tagline:'Curvature and refraction',
   brief:`Nadia needs a level carried across the bay with a ${CR.K1} km sight. She asks how much the Earth’s curve and air refraction affect the reading.`,
   facts:[[`${CR.K1} km`,'long sight'],[`${CR.K2 * 1000} m`,'normal sight'],['0.0675 K²','combined, m (K in km)']],
   steps:[
    {type:'num', key:'sv2_crL', title:'Correction over the bay', unit:'m',
     prompt:'What is the combined curvature and refraction correction for 1.2 km?', eq:'c = 0.0675 K²', answer:CR_c(CR.K1), rel:0.01,
     traps:[{id:'sv2_crK', v:0.0675 * CR.K1, lab:'Forgot to square the distance in curvature correction', msg:'The correction grows with distance squared.'},
            {id:'sv2_crC', v:0.0785 * CR.K1 ** 2, lab:'Used curvature alone without refraction', msg:'Refraction bends the sight line down and offsets about 1/7 of curvature: use 0.0675.'}],
     hint:'0.0675 × 1.44.'},
    {type:'num', key:'sv2_crS', title:'At a normal sight', unit:'mm',
     prompt:'What is the correction for a 300 m sight, in mm?', eq:'c = 0.0675 K²', answer:CR_c(CR.K2) * 1000, rel:0.01,
     traps:[{id:'sv2_crSm', v:CR_c(CR.K2), lab:'Gave metres when millimetres were asked', msg:'Multiply by 1000.'}],
     hint:'K = 0.3.'},
    {type:'choice', key:'sv2_crfix', title:'Cancel it',
     prompt:'How do surveyors cancel curvature and refraction in ordinary levelling?',
     options:[{t:'Keep backsight and foresight lengths equal', r:'ok', msg:'Right. Equal sights get equal corrections, which cancel.'},
      {t:'Level only at night', r:'mid', lab:'Thought night work removes curvature', msg:'Night reduces shimmer, but curvature stays. Equal sights cancel it.'},
      {t:'Use a longer staff', r:'bad', lab:'Thought staff length affects curvature', msg:'Staff length doesn’t change the Earth’s curve.'}]}],
   debrief:`Over the bay, the correction is ${fx(CR_c(CR.K1), 3)} m, but only ${fx(CR_c(CR.K2) * 1000, 1)} mm at 300 m. Balance your sights and it cancels.`},

  {id:24, ch:'lev', art:'x_trig', name:'Height of the lighthouse balcony', tag:'Calculation',
   tagline:'Trigonometric heighting',
   brief:`The total station sits on a station with RL ${TH.rl.toFixed(2)} m, instrument height ${TH.hi} m. To a prism on the lighthouse balcony it reads a horizontal distance of ${TH.hd} m and a vertical angle of +12°30′. The prism pole is ${TH.hp} m.`,
   facts:[[`${TH.rl.toFixed(2)} m`,'station RL'],[`${TH.hd} m`,'horizontal distance'],['+12°30′','vertical angle'],[`${TH.hi} / ${TH.hp} m`,'HI / prism']],
   steps:[
    {type:'num', key:'sv2_thdv', title:'Vertical component', unit:'m',
     prompt:'What is the vertical distance from instrument to prism?', eq:'ΔV = HD tan α', answer:TH_dv, rel:0.005,
     traps:[{id:'sv2_thsin', v:TH.hd * snd(TH.va), lab:'Used sine with a horizontal distance', msg:'With horizontal distance, use tan. Sine goes with slope distance.'}],
     hint:'85 × tan 12.5°.'},
    {type:'num', key:'sv2_thrl', title:'Balcony RL', unit:'m',
     prompt:'What is the RL of the balcony floor where the prism pole stands?', eq:'RL = RL<sub>stn</sub> + HI + ΔV − h<sub>prism</sub>', answer:TH_rl, abs:0.01,
     traps:[{id:'sv2_thsig', v:TH.rl - TH.hi + TH_dv + TH.hp, abs:0.01, lab:'Got the signs of instrument and prism heights backwards', msg:'Add the instrument height, subtract the prism height.'},
            {id:'sv2_thnoh', v:TH.rl + TH_dv, abs:0.01, lab:'Left out instrument and target heights', msg:'Include HI and the prism height.'}],
     hint:'20 + 1.55 + ΔV − 1.80.'},
    {type:'choice', key:'sv2_thwhen', title:'When to use it',
     prompt:'Why use trig heighting instead of a spirit level here?',
     options:[{t:'The height difference is large and hard to reach with a staff', r:'ok', msg:'Right. Trig heighting handles steep, inaccessible targets.'},
      {t:'It is always more accurate', r:'bad', lab:'Thought trig heighting beats spirit levelling for accuracy', msg:'Spirit levelling is more precise over short, flat runs.'},
      {t:'Spirit levels don’t work near the sea', r:'bad', lab:'Gave a false reason for avoiding levelling', msg:'They work fine; the problem is the height difference.'}]}],
   debrief:`The balcony floor is at RL ${fx(TH_rl, 2)} m. Trig heighting needs HI, target height and the right trig function.`},

  // ===== Angles and bearings =====
  {id:25, ch:'ang', art:'compass', name:'Bearing from coordinates', tag:'Calculation',
   tagline:'Inverse calculation',
   brief:`Two control points: A (E ${CO.A[0]}, N ${CO.A[1]}) and B (E ${CO.B[0]}, N ${CO.B[1]}) in metres. Nadia wants the distance and whole-circle bearing A→B.`,
   facts:[[`${CO.A.join(', ')}`,'A (E, N)'],[`${CO.B.join(', ')}`,'B (E, N)']],
   steps:[
    {type:'num', key:'sv2_coL', title:'Distance AB', unit:'m',
     prompt:'What is the horizontal distance AB?', eq:'L = √(ΔE² + ΔN²)', answer:CO_L, rel:0.002,
     traps:[{id:'sv2_coLs', v:Math.abs(CO_dE) + Math.abs(CO_dN), lab:'Added coordinate differences instead of using Pythagoras', msg:'Square, add, square root.'}],
     hint:'ΔE = 150, ΔN = −100.'},
    {type:'num', key:'sv2_cob', title:'Bearing A→B', unit:'°',
     prompt:'What is the whole-circle bearing from A to B (in decimal degrees)?', eq:'θ = atan2(ΔE, ΔN)', answer:CO_brg, abs:0.05,
     traps:[{id:'sv2_cobq', v:Math.atan(Math.abs(CO_dE / CO_dN)) / D2R, abs:0.05, lab:'Ignored the quadrant when converting arctan to a bearing', msg:'ΔN is negative and ΔE positive, so the line points south-east: 180° − 56.3°.'},
            {id:'sv2_cobback', v:(CO_brg + 180) % 360, abs:0.05, lab:'Gave the back bearing B→A instead of A→B', msg:'Work from A to B: ΔE = E<sub>B</sub> − E<sub>A</sub>, ΔN = N<sub>B</sub> − N<sub>A</sub>.'}],
     hint:'Draw it first: which quadrant?'},
    {type:'choice', key:'sv2_coqd', title:'Quadrant bearing',
     prompt:'How would you write this as a quadrant bearing?',
     options:[{t:'S 56°19′ E', r:'ok', msg:'Right. 180° − 123°41′ = 56°19′ east of south.'},
      {t:'N 56°19′ E', r:'bad', lab:'Put a south-east line in the north-east quadrant', msg:'ΔN is negative, so it is south of east-west.'},
      {t:'S 33°41′ E', r:'bad', lab:'Measured a quadrant bearing from the east-west line', msg:'Quadrant bearings are measured from north or south.'}]}],
   debrief:`AB is ${fx(CO_L, 2)} m on a bearing of ${dms(CO_brg)}. Sketch the quadrant before trusting the calculator.`},

  {id:26, ch:'ang', art:'x_decl', name:'Magnetic to true', tag:'Calculation',
   tagline:'Declination',
   brief:`An old site plan gives a boundary’s magnetic bearing as 74°15′. The local magnetic declination is ${MAG.dec}° east (3°30′ E).`,
   facts:[['74°15′','magnetic bearing'],['3°30′ E','declination']],
   steps:[
    {type:'num', key:'sv2_mgT', title:'True bearing', unit:'°',
     prompt:'What is the true bearing in decimal degrees?', eq:'True = magnetic + east declination', answer:MAG.mb + MAG.dec, abs:0.02,
     traps:[{id:'sv2_mgW', v:MAG.mb - MAG.dec, abs:0.02, lab:'Subtracted an east declination', msg:'East declination: magnetic north is east of true, so add it.'}],
     hint:'74.25 + 3.5.'},
    {type:'num', key:'sv2_mgB', title:'True back bearing', unit:'°',
     prompt:'What is the true back bearing of the same line?', eq:'Back bearing = bearing ± 180°', answer:MAG.mb + MAG.dec + 180, abs:0.02,
     traps:[{id:'sv2_mgB90', v:MAG.mb + MAG.dec + 90, abs:0.02, lab:'Added 90° instead of 180° for a back bearing', msg:'The reverse direction is 180° away.'}],
     hint:'Add 180°.'},
    {type:'choice', key:'sv2_mgwhy', title:'Old plans',
     prompt:'Why must old magnetic bearings be treated with care?',
     options:[{t:'Declination changes over the years, so the plan’s value may be out of date', r:'ok', msg:'Right. Note the date of the survey and correct with the declination for that date.'},
      {t:'Compasses were less accurate in the past', r:'mid', lab:'Blamed old instruments instead of changing declination', msg:'Partly, but the bigger issue is that magnetic north moves.'},
      {t:'True north moves every year', r:'bad', lab:'Thought true north drifts', msg:'True north is fixed; magnetic north wanders.'}]}],
   debrief:`True bearing ${fx(MAG.mb + MAG.dec, 2)}°, back bearing ${fx(MAG.mb + MAG.dec + 180, 2)}°. With an east declination add it; with a west declination subtract it.`},

  {id:27, ch:'ang', art:'carry', name:'Face left, face right', tag:'Concepts',
   tagline:'Good angle-measuring habits',
   brief:'Before the boundary traverse, Nadia checks that you know why the crew turns the telescope over and measures every angle twice.',
   facts:[['FL + FR','two faces'],['mean','cancels many errors']],
   steps:[
    {type:'multi', key:'sv2_ffcancel', title:'What do two faces cancel?',
     prompt:'Averaging face-left and face-right readings cancels which errors?',
     options:[{t:'Collimation error', ok:true},{t:'Trunnion axis tilt', ok:true},{t:'Vertical index error (for vertical angles)', ok:true},{t:'Not levelling the instrument', ok:false, lab:'Thought two-face readings cancel a mislevelled instrument'}],
     okMsg:'Right. Instrument axis errors cancel; poor levelling does not.', missLab:'Missed which errors two-face readings cancel'},
    {type:'match', key:'sv2_ffmatch', title:'Match the term',
     prompt:'Match each term.', choices:['Horizontal angle','Zenith angle','Azimuth'],
     items:[{t:'Angle between two lines in the horizontal plane', ans:'Horizontal angle'},{t:'Angle down from straight up', ans:'Zenith angle'},{t:'Clockwise angle from north', ans:'Azimuth'}],
     okMsg:'Right.', lab:'Mixed up angle terms'},
    {type:'choice', key:'sv2_ffcent', title:'Centring',
     prompt:'Why does centring over the mark matter most on short lines?',
     options:[{t:'A small offset is a large angle error when the line is short', r:'ok', msg:'Right. 5 mm over 10 m is about 100″; over 500 m, only 2″.'},
      {t:'Short lines need more precise distances', r:'bad', lab:'Linked centring to distance accuracy', msg:'The issue is angle error from the offset.'},
      {t:'It doesn’t matter on short lines', r:'bad', lab:'Reversed the effect of centring error', msg:'Short lines are the most sensitive.'}]}],
   debrief:'Measure on both faces, centre carefully, and be extra careful on short legs.'},

  // ===== Traversing =====
  {id:28, ch:'trav', art:'misclose', name:'The missing leg', tag:'Calculation',
   tagline:'Close the traverse by calculation',
   brief:`A closed traverse around the hotel plot has one leg that couldn’t be measured because a crane was in the way. The known legs sum to ΣLat = +${MS.lat} m and ΣDep = ${MS.dep} m.`,
   facts:[[`+${MS.lat} m`,'ΣLat known'],[`${MS.dep} m`,'ΣDep known']],
   steps:[
    {type:'num', key:'sv2_msL', title:'Missing leg length', unit:'m',
     prompt:'How long is the missing leg?', eq:'L = √(Lat² + Dep²)', answer:MS_L, rel:0.002,
     traps:[{id:'sv2_msLs', v:MS.lat - MS.dep, lab:'Added latitude and departure instead of using Pythagoras', msg:'They are perpendicular components.'}],
     hint:'Its lat and dep cancel the known sums.'},
    {type:'num', key:'sv2_msB', title:'Missing leg bearing', unit:'°',
     prompt:'What is its whole-circle bearing?', eq:'Lat = −52.30, Dep = +31.10', answer:MS_brg, abs:0.05,
     traps:[{id:'sv2_msBr', v:(MS_brg + 180) % 360, abs:0.05, lab:'Gave the reverse bearing of the missing leg', msg:'The missing leg must cancel the others: its lat is negative and dep positive, so it heads south-east.'}],
     hint:'South-east quadrant.'},
    {type:'choice', key:'sv2_msrisk', title:'The catch',
     prompt:'What is the risk of computing a leg instead of measuring it?',
     options:[{t:'All the traverse errors end up in that leg, with no check left', r:'ok', msg:'Right. A computed leg closes perfectly by definition.'},
      {t:'It is less precise than a tape', r:'mid', lab:'Missed that a computed leg removes the closure check', msg:'Precision isn’t the main issue; losing the check is.'},
      {t:'There is no risk', r:'bad', lab:'Ignored loss of redundancy in a computed leg', msg:'Without a closure check, blunders go unnoticed.'}]}],
   debrief:`The missing leg is ${fx(MS_L, 2)} m at ${dms(MS_brg)}. Remember it carries every error, unchecked.`},

  {id:29, ch:'trav', art:'latdep', name:'From bearing to coordinates', tag:'Calculation',
   tagline:'Set out the gatehouse',
   brief:`From control point A (E ${TC.E.toFixed(3)}, N ${TC.N.toFixed(3)}), the gatehouse corner B is ${TC.L} m away on a bearing of ${TC.brg}°.`,
   facts:[[`${TC.E}, ${TC.N}`,'A (E, N)'],[`${TC.L} m`,'distance'],[`${TC.brg}°`,'bearing']],
   steps:[
    {type:'num', key:'sv2_tcE', title:'Easting of B', unit:'m',
     prompt:'What is the easting of B?', eq:'E<sub>B</sub> = E<sub>A</sub> + L sin θ', answer:TC.E + TC.L * snd(TC.brg), abs:0.005,
     traps:[{id:'sv2_tcEc', v:TC.E + TC.L * csd(TC.brg), abs:0.005, lab:'Used cosine for the departure', msg:'With bearings from north, departure (east) uses sine.'}],
     hint:'120 sin 60°.'},
    {type:'num', key:'sv2_tcN', title:'Northing of B', unit:'m',
     prompt:'What is the northing of B?', eq:'N<sub>B</sub> = N<sub>A</sub> + L cos θ', answer:TC.N + TC.L * csd(TC.brg), abs:0.005,
     traps:[{id:'sv2_tcNs', v:TC.N + TC.L * snd(TC.brg), abs:0.005, lab:'Used sine for the latitude', msg:'Latitude (north) uses cosine of the bearing.'}],
     hint:'120 cos 60°.'},
    {type:'choice', key:'sv2_tcchk', title:'Check it',
     prompt:'How should the crew check the set-out point B?',
     options:[{t:'Measure to B from a second control point', r:'ok', msg:'Right. An independent check catches set-out blunders.'},
      {t:'Re-measure from A with the same numbers', r:'mid', lab:'Checked a set-out point with the same data', msg:'That repeats any blunder in the bearing or coordinates.'},
      {t:'No check is needed with a total station', r:'bad', lab:'Skipped set-out checks', msg:'Every set-out point needs an independent check.'}]}],
   debrief:`B is at E ${fx(TC.E + TC.L * snd(TC.brg), 3)}, N ${fx(TC.N + TC.L * csd(TC.brg), 3)}. Departure uses sine, latitude cosine.`},

  {id:30, ch:'trav', art:'pentagon', name:'Allowable angular misclosure', tag:'Concepts',
   tagline:'Is the traverse good enough?',
   brief:`The resort boundary traverse has ${AM.n} angles. The specification allows ${AM.k}″√n of angular misclosure.`,
   facts:[[`${AM.n}`,'angles'],[`${AM.k}″√n`,'allowance']],
   steps:[
    {type:'num', key:'sv2_amA', title:'Allowance', unit:'″',
     prompt:'What is the allowable angular misclosure in seconds?', eq:'allow = k √n', answer:AM.k * Math.sqrt(AM.n), rel:0.01,
     traps:[{id:'sv2_amn', v:AM.k * AM.n, lab:'Multiplied by n instead of √n for an angular allowance', msg:'Random angle errors grow with √n.'}],
     hint:'20 × √7.'},
    {type:'match', key:'sv2_amrule', title:'Which adjustment?',
     prompt:'Match each adjustment to its use.', choices:['Compass (Bowditch) rule','Transit rule','Least squares'],
     items:[{t:'Distances and angles similarly precise; most common by hand', ans:'Compass (Bowditch) rule'},{t:'Angles much more precise than distances', ans:'Transit rule'},{t:'Rigorous adjustment with weights, done by software', ans:'Least squares'}],
     okMsg:'Right.', lab:'Mismatched traverse adjustment methods'},
    {type:'choice', key:'sv2_amover', title:'Over the limit',
     prompt:'The angular misclosure is 95″. What next?',
     options:[{t:'Find the problem and re-measure; don’t adjust', r:'ok', msg:'Right. Over the limit suggests a blunder. Look for it first.'},
      {t:'Spread the 95″ equally over the angles', r:'bad', lab:'Adjusted out a misclosure above the allowance', msg:'Adjustment is only for small random errors within the allowance.'},
      {t:'Accept it; it is only seconds', r:'bad', lab:'Accepted an out-of-tolerance misclosure', msg:'95″ is well over the 53″ allowance.'}]}],
   debrief:`Allowance ${fx(AM.k * Math.sqrt(AM.n), 0)}″. Within it, adjust; outside it, find the blunder.`},

  // ===== Areas, volumes, contours =====
  {id:31, ch:'area', art:'x_offsets', name:'Area along the beach', tag:'Calculation',
   tagline:'Trapezoidal versus Simpson’s rule',
   brief:`The beach lawn runs between a straight survey line and a curved shoreline. Offsets every ${OFF.h} m are ${OFF.y.join(', ')} m.`,
   facts:[[`${OFF.h} m`,'spacing'],[`${OFF.y.length}`,'offsets'],[OFF.y.join(', '),'offsets (m)']],
   steps:[
    {type:'num', key:'sv2_oftr', title:'Trapezoidal rule', unit:'m²',
     prompt:'What area does the trapezoidal rule give?', eq:'A = h (y₁/2 + y₂ + … + y<sub>n</sub>/2)', answer:OFF_tr, rel:0.005,
     traps:[{id:'sv2_ofavg', v:OFF.y.reduce((a, b) => a + b, 0) / OFF.y.length * OFF.h * (OFF.y.length - 1), lab:'Multiplied the plain average offset by the line length', msg:'The end offsets need half weight. Use the trapezoidal formula.'}],
     hint:'Sum of interior offsets × 10.'},
    {type:'num', key:'sv2_ofsi', title:'Simpson’s rule', unit:'m²',
     prompt:'What area does Simpson’s rule give?', eq:'A = h/3 (y₁ + y<sub>n</sub> + 4Σodd + 2Σeven)', answer:OFF_si, rel:0.005,
     traps:[{id:'sv2_ofsiw', v:OFF.h / 3 * (4 * (OFF.y[2] + OFF.y[4]) + 2 * (OFF.y[1] + OFF.y[3] + OFF.y[5])), lab:'Swapped the 4 and 2 weights in Simpson’s rule', msg:'The second, fourth, sixth offsets get weight 4.'}],
     hint:'Offsets 2, 4, 6 get ×4; 3, 5 get ×2.'},
    {type:'choice', key:'sv2_ofwhich', title:'Which is better?',
     prompt:'For a smoothly curving shoreline, which is usually more accurate?',
     options:[{t:'Simpson’s rule, which fits parabolas between offsets', r:'ok', msg:'Right. It needs an even number of intervals, which we have.'},
      {t:'The trapezoidal rule, because it is simpler', r:'bad', lab:'Equated simpler with more accurate', msg:'Straight lines cut corners on a curve.'},
      {t:'They are always identical', r:'bad', lab:'Thought the two rules always agree', msg:'They differ here by 8 m².'}]}],
   debrief:`Trapezoidal ${fx(OFF_tr, 0)} m², Simpson ${fx(OFF_si, 0)} m². Simpson needs an even number of intervals.`},

  {id:32, ch:'area', art:'endarea', name:'Prismoidal cut', tag:'Calculation',
   tagline:'Better than averaging end areas',
   brief:`A ${PM.L} m stretch of the resort road has cut cross-sections of ${PM.A1} m² and ${PM.A2} m² at its ends, and ${PM.Am} m² at the middle.`,
   facts:[[`${PM.A1} m²`,'start'],[`${PM.Am} m²`,'middle'],[`${PM.A2} m²`,'end'],[`${PM.L} m`,'length']],
   steps:[
    {type:'num', key:'sv2_pmea', title:'End-area volume', unit:'m³',
     prompt:'What volume does the average end-area method give?', eq:'V = L (A₁ + A₂)/2', answer:PM_ea, rel:0.005,
     traps:[{id:'sv2_pmeam', v:PM.L * PM.Am, lab:'Used the middle area times length for the end-area method', msg:'The end-area method uses only the two end areas.'}],
     hint:'30 × 30.'},
    {type:'num', key:'sv2_pmpr', title:'Prismoidal volume', unit:'m³',
     prompt:'What volume does the prismoidal formula give?', eq:'V = L/6 (A₁ + 4A<sub>m</sub> + A₂)', answer:PM_pr, rel:0.005,
     traps:[{id:'sv2_pmpr3', v:PM.L / 3 * (PM.A1 + 4 * PM.Am + PM.A2), lab:'Used L/3 instead of L/6 in the prismoidal formula', msg:'The prismoidal formula has L/6 in front.'}],
     hint:'5 × (42 + 116 + 18).'},
    {type:'choice', key:'sv2_pmwhy', title:'Which to pay for?',
     prompt:'The contractor is paid by volume. Which method is fairer here?',
     options:[{t:'Prismoidal, because the middle section shows the real shape', r:'ok', msg:'Right. End areas overestimate by 20 m³ here.'},
      {t:'End areas, because it is the bigger number', r:'bad', lab:'Chose a method by which number is larger', msg:'Fair payment needs the more accurate method.'},
      {t:'Either; the difference is always zero', r:'bad', lab:'Thought both methods always agree', msg:'They agree only if the area varies linearly.'}]}],
   debrief:`End areas give ${PM_ea} m³, prismoidal ${PM_pr} m³. Use the prismoidal correction when sections vary a lot.`},

  {id:33, ch:'area', art:'x_grid', name:'The borrow pit', tag:'Calculation',
   tagline:'Spot heights on a grid',
   brief:`Two 10 m × 10 m grid squares mark a borrow pit for road fill. Cut depths at the four outer corners are ${BP.h1.join(', ')} m; at the two shared middle points ${BP.h2.join(' and ')} m.`,
   facts:[['10 × 10 m','each square'],[BP.h1.join(', '),'corner depths'],[BP.h2.join(', '),'shared points']],
   steps:[
    {type:'num', key:'sv2_bpV', title:'Volume', unit:'m³',
     prompt:'What volume will be dug?', eq:'V = (A/4)(Σh₁ + 2Σh₂)', answer:BP_V, rel:0.005,
     traps:[{id:'sv2_bpV1', v:BP.a / 4 * (BP.h1.reduce((a, b) => a + b, 0) + BP.h2.reduce((a, b) => a + b, 0)), lab:'Gave shared grid points single weight', msg:'A point shared by two squares counts twice.'}],
     hint:'25 × (6.2 + 2 × 3.3).'},
    {type:'num', key:'sv2_bpd', title:'Average depth', unit:'m',
     prompt:'What is the average depth over the pit?', eq:'d = V / A<sub>total</sub>', answer:BP_V / (2 * BP.a), rel:0.005,
     traps:[{id:'sv2_bpd6', v:(BP.h1.reduce((a, b) => a + b, 0) + BP.h2.reduce((a, b) => a + b, 0)) / 6, lab:'Averaged all spot heights without weights', msg:'Weighted average: divide the volume by 200 m².'}],
     hint:'Total area 200 m².'},
    {type:'choice', key:'sv2_bpbulk', title:'Trucks needed',
     prompt:'Will the trucks carry exactly 320 m³?',
     options:[{t:'No. Excavated soil bulks up, so the loose volume is larger', r:'ok', msg:'Right. Allow a bulking factor, often 10–30%.'},
      {t:'Yes, volume doesn’t change', r:'bad', lab:'Ignored bulking of excavated soil', msg:'Loosened soil takes up more space.'},
      {t:'No, it will be smaller', r:'bad', lab:'Thought excavated soil shrinks', msg:'It shrinks when compacted, but bulks when dug.'}]}],
   debrief:`${BP_V} m³ in place, about ${fx(BP_V / 200, 1)} m deep on average. Remember bulking when ordering trucks.`},

  // ===== Route curves =====
  {id:34, ch:'curve', art:'hcurve', name:'Deflection angles', tag:'Calculation',
   tagline:'Set out the bend with chords',
   brief:`The resort road bend has radius ${DA.R} m. Pegs go every ${DA.c} m along the curve, after a first sub-chord of ${DA.c1} m from the tangent point.`,
   facts:[[`${DA.R} m`,'radius'],[`${DA.c} m`,'chord'],[`${DA.c1} m`,'first sub-chord']],
   steps:[
    {type:'num', key:'sv2_dad', title:'Deflection per full chord', unit:'°',
     prompt:'What is the deflection angle for one 20 m chord?', eq:'δ = c / (2R) rad', answer:DA_d, rel:0.005,
     traps:[{id:'sv2_dad2', v:2 * DA_d, lab:'Used the arc’s central angle instead of half of it', msg:'The tangential deflection is half the central angle.'},
            {id:'sv2_dadr', v:DA.c / (2 * DA.R), lab:'Gave radians when degrees were asked', msg:'Multiply by 180/π.'}],
     hint:'20/600 rad.'},
    {type:'num', key:'sv2_dad1', title:'First sub-chord', unit:'°',
     prompt:'What is the deflection angle for the 12.4 m sub-chord?', eq:'δ₁ = c₁ / (2R) rad', answer:DA_d1, rel:0.005,
     traps:[{id:'sv2_dad1f', v:DA_d, lab:'Used a full chord deflection for a sub-chord', msg:'Scale by the sub-chord length.'}],
     hint:'12.4/600 rad.'},
    {type:'choice', key:'sv2_datot', title:'Check at the end',
     prompt:'At the far tangent point, the total deflection angle from the start should equal…',
     options:[{t:'half the curve’s intersection angle Δ', r:'ok', msg:'Right. A great field check.'},
      {t:'the full intersection angle Δ', r:'bad', lab:'Thought total deflection equals the full intersection angle', msg:'Deflections are half the central angles, so they total Δ/2.'},
      {t:'90°', r:'bad', lab:'Assumed total deflection is always 90°', msg:'It depends on Δ.'}]}],
   debrief:`Each 20 m chord deflects ${dms(DA_d)}; the sub-chord ${dms(DA_d1)}. The sum must come to Δ/2.`},

  {id:35, ch:'curve', art:'bank', name:'Easing into the bend', tag:'Calculation',
   tagline:'Transition spiral length',
   brief:`Nadia adds transition spirals so drivers aren’t jolted into the ${SP.R} m curve. Design speed is ${SP.V} km/h, and the comfort limit on the rate of change of lateral acceleration is ${SP.C} m/s³.`,
   facts:[[`${SP.V} km/h`,'design speed'],[`${SP.R} m`,'radius'],[`${SP.C} m/s³`,'C']],
   steps:[
    {type:'num', key:'sv2_spv', title:'Speed', unit:'m/s',
     prompt:'Convert the design speed to m/s.', eq:'v = V / 3.6', answer:SP_v, rel:0.005,
     traps:[{id:'sv2_spv36', v:SP.V * 3.6, lab:'Multiplied by 3.6 instead of dividing', msg:'km/h ÷ 3.6 = m/s.'}],
     hint:'80 / 3.6.'},
    {type:'num', key:'sv2_spL', title:'Spiral length', unit:'m',
     prompt:'What transition length is needed?', eq:'L<sub>s</sub> = v³ / (C R)', answer:SP_L, rel:0.01,
     traps:[{id:'sv2_spLk', v:SP.V ** 3 / (SP.C * SP.R), lab:'Used km/h in a formula needing m/s', msg:'Convert speed to m/s first.'},
            {id:'sv2_spL2', v:SP_v ** 2 / (SP.C * SP.R), lab:'Used v² instead of v³ for spiral length', msg:'The Shortt formula uses v³.'}],
     hint:'22.2³ / (0.6 × 300).'},
    {type:'choice', key:'sv2_spwhy', title:'Why spirals?',
     prompt:'What does the spiral do for drivers?',
     options:[{t:'Lets curvature and superelevation build up gradually', r:'ok', msg:'Right. No sudden lurch at the tangent point.'},
      {t:'Makes the road shorter', r:'bad', lab:'Thought transitions shorten the route', msg:'They change curvature gradually; length is a side effect.'},
      {t:'Allows a smaller radius', r:'mid', lab:'Thought spirals reduce the required radius', msg:'The radius is set by speed and friction; spirals smooth the entry.'}]}],
   debrief:`A ${fx(SP_L, 0)} m spiral brings drivers smoothly into the curve and gives room to build up superelevation.`},

  {id:36, ch:'curve', art:'vcurve', name:'Low point of the sag', tag:'Calculation',
   tagline:'Where the water collects',
   brief:`Finale: the road dips toward the resort gate on a sag curve. Grades are ${SV2.g1}% in and +${SV2.g2}% out, curve length ${SV2.L} m, and the start of the curve (PVC) is at RL ${SV2.z.toFixed(2)} m.`,
   facts:[[`${SV2.g1}%`,'g₁'],[`+${SV2.g2}%`,'g₂'],[`${SV2.L} m`,'L'],[`${SV2.z.toFixed(2)} m`,'PVC RL']],
   steps:[
    {type:'num', key:'sv2_svx', title:'Distance to low point', unit:'m',
     prompt:'How far from the PVC is the lowest point?', eq:'x = −g₁ L / (g₂ − g₁)', answer:SV2_x, rel:0.005,
     traps:[{id:'sv2_svxm', v:SV2.L / 2, lab:'Put the low point at the middle of an unsymmetric sag', msg:'The grades differ, so the low point shifts toward the gentler side.'}],
     hint:'3 × 200 / 5.'},
    {type:'num', key:'sv2_svz', title:'Low point RL', unit:'m',
     prompt:'What is the RL of the low point?', eq:'z = z<sub>PVC</sub> + g₁x + (g₂ − g₁)x²/(2L)', answer:SV2_z, abs:0.005,
     traps:[{id:'sv2_svzt', v:SV2.z + SV2.g1 / 100 * SV2_x, abs:0.005, lab:'Read the RL off the tangent instead of the curve', msg:'Add the parabolic offset (g₂ − g₁)x²/2L.'}],
     hint:'50 − 3.6 + 1.8.'},
    {type:'choice', key:'sv2_svdr', title:'Drainage',
     prompt:'What must go at the low point?',
     options:[{t:'A drain inlet, so storm water doesn’t pond on the road', r:'ok', msg:'Right. Sag low points collect all the runoff.'},
      {t:'A speed hump', r:'bad', lab:'Ignored drainage at a sag low point', msg:'The key need is drainage.'},
      {t:'Nothing special', r:'bad', lab:'Ignored ponding at a sag low point', msg:'Water collects at the low point.'}]}],
   debrief:`The low point is ${fx(SV2_x, 0)} m from the PVC at RL ${fx(SV2_z, 2)} m. Put the drain there. The resort road is set out. Well done.`}
);

Object.assign(ART, {
  x_sag(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Steel tape sagging between two supports">
    ${tripod(40, 60)}${tripod(320, 60)}<path d="M40 60 Q180 120 320 60" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="40" y1="60" x2="320" y2="60" stroke="var(--muted)" stroke-dasharray="4 4"/><text x="150" y="54" class="svgmuted">chord (true)</text><text x="150" y="112" class="svgmuted">tape (sags)</text>
    ${arrow(320, 60, 350, 60, 'var(--cold)', 2)}<text x="320" y="48" class="svgmuted">P</text></svg>`; },
  x_trig(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Total station sighting a prism on a tall building">
    <line x1="20" y1="130" x2="340" y2="130" stroke="var(--line)" stroke-width="3"/>${tripod(60, 96)}
    <rect x="270" y="20" width="40" height="110" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><rect x="262" y="40" width="56" height="6" fill="var(--ink)"/>
    <line x1="290" y1="40" x2="290" y2="22" stroke="var(--hot)" stroke-width="2"/><circle cx="290" cy="20" r="4" fill="var(--hot)"/>
    <line x1="60" y1="96" x2="290" y2="20" stroke="var(--cold)" stroke-width="2" stroke-dasharray="5 4"/><line x1="60" y1="96" x2="290" y2="96" stroke="var(--muted)" stroke-dasharray="3 3"/>
    <text x="110" y="90" class="svgmuted">α</text><text x="150" y="112" class="svgmuted">HD</text></svg>`; },
  x_decl(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="True north and magnetic north with declination">
    ${arrow(180, 140, 180, 14, 'var(--ink)', 2)}<text x="170" y="10" class="svgtext">TN</text>
    ${arrow(180, 140, 210, 18, 'var(--hot)', 2)}<text x="212" y="16" class="svgmuted">MN</text>
    ${arrow(180, 140, 320, 90, 'var(--cold)', 3)}<text x="250" y="80" class="svgmuted">line</text>
    <text x="186" y="40" class="svgmuted">δ</text></svg>`; },
  x_offsets(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Offsets from a survey line to a curved shoreline">
    <line x1="30" y1="120" x2="330" y2="120" stroke="var(--ink)" stroke-width="3"/>
    <path d="M30 120 C80 40 160 30 210 60 S300 110 330 120" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/>
    ${[80, 130, 180, 230, 280].map(x => `<line x1="${x}" y1="120" x2="${x}" y2="60" stroke="var(--muted)" stroke-dasharray="3 3"/>`).join('')}
    <text x="40" y="140" class="svgmuted">offsets every 10 m</text></svg>`; },
  x_grid(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two grid squares with spot heights">
    <rect x="80" y="30" width="100" height="100" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/><rect x="180" y="30" width="100" height="100" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    ${[[80, 30], [280, 30], [280, 130], [80, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/>`).join('')}
    ${[[180, 30], [180, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="var(--hot)"/>`).join('')}
    <text x="186" y="24" class="svgmuted">shared (×2)</text></svg>`; }
});
}
// ==== EXTENSION LEVELS END ====
// ---- Option order ----
// Options are written correct-first for readability. Shuffle them with a fixed seed per step,
// so the order is the same on every phone and in the instructor portal (mistake labels use the index).
function seeded(arr, key){
  let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--){ h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const BUILT = new Map();
function buildSteps(L){
  if (!BUILT.has(L.id)) BUILT.set(L.id, L.steps.map(st => (st.type === 'choice' || st.type === 'multi') ? Object.assign({}, st, {options:seeded(st.options, st.key)}) : st));
  return BUILT.get(L.id);
}

window.COURSES = window.COURSES || {};
window.COURSES['surveying'] = {
  id:'surveying', title:'Surveying', field:'Geomatics engineering',
  blurb:'Survey and set out a coastal resort and its access road: tape corrections and errors, levelling, bearings, traversing, areas and earthworks, and road curves.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
