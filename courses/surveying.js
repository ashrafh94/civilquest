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
