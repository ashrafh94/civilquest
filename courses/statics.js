// Course: Statics — forces, particle equilibrium, moments, rigid-body equilibrium, trusses,
// distributed loads, centroids and friction.
// Story: you are the new site engineer on the build crew for a desert music festival stage.
// Content is generic and can be used in any first course on engineering statics.
(function(){
const D2R = Math.PI / 180, sin = d => Math.sin(d * D2R), cos = d => Math.cos(d * D2R);
const deg = r => r / D2R;

// ---- Numbers for each level ----
// Forces as vectors
const TOW = {F1:600, F2:400, a:60};                                     // N, N, degrees between ropes
const TOW_R = Math.sqrt(TOW.F1 ** 2 + TOW.F2 ** 2 + 2 * TOW.F1 * TOW.F2 * cos(TOW.a));
const TOW_TH = deg(Math.atan2(TOW.F2 * sin(TOW.a), TOW.F1 + TOW.F2 * cos(TOW.a)));
const GUY = {T:2.5, a:35};                                              // kN, degrees above horizontal
const HOOK = [[500, 30], [300, 135], [200, 270]];                       // N, direction from +x (anticlockwise)
const HK_X = HOOK.reduce((s, [F, a]) => s + F * cos(a), 0), HK_Y = HOOK.reduce((s, [F, a]) => s + F * sin(a), 0);
const HK_R = Math.hypot(HK_X, HK_Y);

// Particle equilibrium
const RIG = {W:2, a:30, b:45};                                          // kN, left cable angle, right cable angle (from horizontal)
const RIG_TAB = RIG.W / (sin(RIG.a) + cos(RIG.a) * sin(RIG.b) / cos(RIG.b));
const RIG_TAC = RIG_TAB * cos(RIG.a) / cos(RIG.b);
const RIG_FLAT = RIG.W / (2 * sin(10));                                 // symmetric cables at 10°
const BAN = {W:150, a:20, k:5};                                         // N, degrees below horizontal, kN/m
const BAN_T = BAN.W / (2 * sin(BAN.a)), BAN_X = BAN_T / (BAN.k * 1000) * 1000;   // N, mm

// Moments
const WR = {F:200, L:0.3, a:70, need:80};                               // N, m, degrees, N·m
const WR_M = WR.F * WR.L * sin(WR.a), WR_FMIN = WR.need / WR.L;
const POLE = {h:4, wind:600, arm:1.5, sign:250};                        // m, N, m, N
const POLE_M = POLE.wind * POLE.h + POLE.sign * POLE.arm;
const TURN = {F:150, d:0.8};                                            // N each, m apart

// Rigid bodies
const BEAM = {L:6, P1:12, x1:2, P2:4, x2:5};                            // m, kN, m, kN, m
const BEAM_RB = (BEAM.P1 * BEAM.x1 + BEAM.P2 * BEAM.x2) / BEAM.L, BEAM_RA = BEAM.P1 + BEAM.P2 - BEAM_RB;
const CANT = {L:3, w:2, P:5};                                           // m, kN/m, kN at tip
const CANT_V = CANT.w * CANT.L + CANT.P, CANT_M = CANT.w * CANT.L * CANT.L / 2 + CANT.P * CANT.L;
const CRANE = {load:30, a:8, body:120, b:1.5, c:4, fs:1.5};             // kN, m ahead of front wheels, kN, m behind, m behind, factor
const CRANE_W = (CRANE.load * CRANE.a - CRANE.body * CRANE.b) / CRANE.c;
const CRANE_WFS = (CRANE.fs * CRANE.load * CRANE.a - CRANE.body * CRANE.b) / CRANE.c;

// Trusses
const TRI = {span:4, h:1.5, P:10};                                      // m, m, kN at apex
const TRI_LEN = Math.hypot(TRI.span / 2, TRI.h), TRI_R = TRI.P / 2;
const TRI_AC = TRI_R / (TRI.h / TRI_LEN), TRI_AB = TRI_AC * (TRI.span / 2) / TRI_LEN;
const PR = {p:3, h:3, P:20};                                            // panel m, height m, kN at each of 3 interior bottom joints
const PR_R = 1.5 * PR.P;
const PR_TOP = (PR_R * 2 * PR.p - PR.P * PR.p) / PR.h;                  // moment about bottom joint at x = 6 m
const PR_BOT = PR_R * PR.p / PR.h;                                      // moment about top joint at x = 3 m
const PR_DIAG = (PR_R - PR.P) / sin(45);

// Distributed loads, centroids, friction
const SAND = {w:6, L:4.5};                                              // kN/m peak, m
const SAND_R = SAND.w * SAND.L / 2, SAND_X = 2 * SAND.L / 3;
const TS = {bf:200, tf:20, tw:20, hw:180};                              // mm
const TS_Af = TS.bf * TS.tf, TS_Aw = TS.tw * TS.hw, TS_yf = TS.hw + TS.tf / 2, TS_yw = TS.hw / 2;
const TS_Y = (TS_Af * TS_yf + TS_Aw * TS_yw) / (TS_Af + TS_Aw);
const TS_Iown = TS.bf * TS.tf ** 3 / 12 + TS.tw * TS.hw ** 3 / 12;
const TS_I = TS_Iown + TS_Af * (TS_yf - TS_Y) ** 2 + TS_Aw * (TS_Y - TS_yw) ** 2;
const RAMP = {W:500, a:20, mu:0.3};                                     // N, degrees, static friction
const RAMP_HOLD = RAMP.W * sin(RAMP.a) - RAMP.mu * RAMP.W * cos(RAMP.a);
const RAMP_PUSH = RAMP.W * sin(RAMP.a) + RAMP.mu * RAMP.W * cos(RAMP.a);

const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);

// ---- Chapters ----
const CHAPTERS = [
  {id:'vec',   title:'Forces as vectors',      lo:'Components, resultants and the parallelogram law', icon:'vec'},
  {id:'part',  title:'Particle equilibrium',   lo:'Free-body diagrams, cables, pulleys and springs', icon:'cable'},
  {id:'mom',   title:'Moments and couples',    lo:'Moment of a force, Varignon’s theorem and couples', icon:'moment'},
  {id:'rb',    title:'Rigid-body equilibrium', lo:'Supports, beam reactions, fixed ends and tipping', icon:'beam'},
  {id:'truss', title:'Trusses',                lo:'Method of joints, method of sections and zero-force members', icon:'truss'},
  {id:'dist',  title:'Distributed loads, centroids and friction', lo:'Load resultants, composite centroids, second moment of area and dry friction', icon:'ramp'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Forces as vectors =====
  {id:1, ch:'vec', art:'tow', name:'Two tow ropes', tag:'Warm-up',
   tagline:'Day 1: the generator is stuck in the sand',
   brief:`Welcome to the crew. It’s your first morning on the festival site and the main generator is bogged down in soft sand. Rana, the site boss, has two crew members pulling it out with ropes: one pulls with ${TOW.F1} N due east, the other with ${TOW.F2} N at ${TOW.a}° from the first rope. “Engineer,” she says, “what are we actually pulling with?”`,
   facts:[[`${TOW.F1} N`,'rope 1, due east'],[`${TOW.F2} N`,'rope 2'],[`${TOW.a}°`,'between the ropes']],
   steps:[
    {type:'num', key:'st_towR', title:'Resultant pull', unit:'N',
     prompt:'What is the magnitude of the combined pull on the generator?',
     eq:'R² = F<sub>1</sub>² + F<sub>2</sub>² + 2·F<sub>1</sub>·F<sub>2</sub>·cos θ', answer:TOW_R, rel:0.006,
     traps:[{id:'st_towsum', v:TOW.F1 + TOW.F2, lab:'Added force magnitudes as if they were parallel', msg:'1000 N would only be true if both ropes pulled in exactly the same direction. Forces add as vectors.'},
            {id:'st_towminus', v:Math.sqrt(TOW.F1 ** 2 + TOW.F2 ** 2 - 2 * TOW.F1 * TOW.F2 * cos(TOW.a)), lab:'Used the triangle-rule minus sign with the angle between the forces', msg:'With θ measured between the two ropes (tail to tail), the cosine term is added. The minus sign goes with the interior angle of the force triangle (180° − θ).'}],
     hint:'cos 60° = 0.5, so the last term is 2 × 600 × 400 × 0.5.'},
    {type:'num', key:'st_towTh', title:'Which way does it go?', unit:'° from rope 1',
     prompt:'At what angle from rope 1 (due east) does the resultant act?',
     eq:'tan α = F<sub>2</sub> sin θ / (F<sub>1</sub> + F<sub>2</sub> cos θ)', answer:TOW_TH, abs:0.3,
     traps:[{id:'st_towhalf', v:TOW.a / 2, abs:0.3, lab:'Assumed the resultant bisects the angle between unequal forces', msg:'The resultant only splits the angle in half when the two forces are equal. It leans toward the bigger pull.'}],
     hint:'Resolve both ropes into east and north components, then take the arctangent of north over east.'},
    {type:'choice', key:'st_towfix', title:'Pull it straight out',
     prompt:'Rana wants the generator to come out heading due east. Keeping rope 2 at 400 N, what should change?',
     options:[
      {t:'Add a third pull with a southward component equal to rope 2’s northward component', r:'ok', msg:'Right. Cancel the 346 N northward component and the resultant points due east.'},
      {t:'Pull harder on rope 1', r:'mid', lab:'Thought a bigger parallel force removes a perpendicular component', msg:'That swings the resultant closer to east, but it never gets there: the northward component stays at 346 N.'},
      {t:'Nothing. The resultant already points east', r:'bad', lab:'Ignored the perpendicular component of a force', msg:'Rope 2 has a northward component, so the resultant leans north of east.'}]}],
   debrief:`The two ropes pull with about ${f1(TOW_R)} N, ${f1(TOW_TH)}° north of east. Forces are vectors: add them with the parallelogram law or by components, never by adding magnitudes.`},

  {id:2, ch:'vec', art:'hook', name:'Three forces on a hook', tag:'Calculation',
   tagline:'Resolve, sum, recombine',
   brief:'A rigging hook on the stage frame takes three loads: a guy line, a lighting cable and a hanging sandbag. Before the riggers clip anything else on, Rana wants the resultant on the hook.',
   facts:HOOK.map(([F, a]) => [`${F} N`, `at ${a}° from +x`]),
   steps:[
    {type:'num', key:'st_hkX', title:'Sum of x-components', unit:'N',
     prompt:'What is the total x-component of the three forces?',
     eq:'R<sub>x</sub> = Σ F·cos θ', answer:HK_X, rel:0.01,
     traps:[{id:'st_hksign', v:HOOK[0][0] * cos(30) + HOOK[1][0] * Math.abs(cos(135)), lab:'Lost the sign of a component in the second quadrant', msg:'The 300 N force points up and to the left, so its x-component is negative: cos 135° < 0.'},
            {id:'st_hksincos', v:HOOK.reduce((s, [F, a]) => s + F * sin(a), 0), lab:'Swapped sine and cosine when resolving forces', msg:'That is the y-sum. With angles measured from the x-axis, x-components use cosine.'}],
     hint:'500 cos 30° + 300 cos 135° + 200 cos 270°.'},
    {type:'num', key:'st_hkY', title:'Sum of y-components', unit:'N',
     prompt:'What is the total y-component?',
     eq:'R<sub>y</sub> = Σ F·sin θ', answer:HK_Y, rel:0.01,
     traps:[{id:'st_hkdown', v:HK_Y + 400, lab:'Treated a downward force as positive', msg:'The sandbag pulls straight down: sin 270° = −1, so it subtracts 200 N.'}],
     hint:'The sandbag contributes −200 N.'},
    {type:'num', key:'st_hkR', title:'Resultant', unit:'N',
     prompt:'What is the magnitude of the resultant force on the hook?',
     eq:'R = √(R<sub>x</sub>² + R<sub>y</sub>²)', answer:HK_R, rel:0.01,
     traps:[{id:'st_hkadd', v:Math.abs(HK_X) + Math.abs(HK_Y), lab:'Added components instead of combining them with Pythagoras', msg:'Components are perpendicular. Combine them with √(R<sub>x</sub>² + R<sub>y</sub>²).'}],
     hint:'Use your two sums from the previous steps.'}],
   debrief:`The hook sees about ${f1(HK_R)} N at ${f1(deg(Math.atan2(HK_Y, HK_X)))}° above the x-axis. Resolve every force, keep track of signs by quadrant, sum, then recombine.`},

  {id:3, ch:'vec', art:'vec', name:'Toolbox talk', tag:'Concepts',
   tagline:'Scalars, vectors and Newton',
   brief:'Before the heavy lifting starts, Rana runs a safety briefing for the new crew. She wants you to cover the basics so nobody guesses on site.',
   facts:[['3','laws of motion'],['N','unit of force'],['kN·m','unit of moment']],
   steps:[
    {type:'match', key:'st_vecmatch', title:'Scalar or vector?',
     prompt:'Sort each quantity.',
     choices:['Scalar','Vector'],
     items:[
      {t:'Mass of the generator', ans:'Scalar'},
      {t:'Tension pulling along a rope', ans:'Vector'},
      {t:'Length of the stage deck', ans:'Scalar'},
      {t:'Wind load on the backdrop', ans:'Vector'},
      {t:'Moment about a bolt', ans:'Vector'}],
     okMsg:'Right. Anything with a direction (force, moment) is a vector; mass and length are scalars.',
     lab:'Mixed up scalar and vector quantities'},
    {type:'choice', key:'st_vecslide', title:'Slide the force',
     prompt:'A crew member pushes a crate. Does it matter, for the crate’s motion as a rigid body, whether they push from behind or pull with a rope from the front, along the same line?',
     options:[
      {t:'No. A force can slide along its line of action without changing its external effect', r:'ok', msg:'Right. That is the principle of transmissibility.'},
      {t:'Yes. Pushing always has a bigger effect than pulling', r:'bad', lab:'Thought push and pull along the same line differ for a rigid body', msg:'For a rigid body, only the force’s magnitude, direction and line of action matter.'},
      {t:'It depends on the crate’s weight', r:'bad', lab:'Linked transmissibility to the body’s weight', msg:'Weight doesn’t change the rule: the force can slide along its line of action.'}]},
    {type:'multi', key:'st_vecunits', title:'Weight of a 1 t speaker',
     prompt:'A speaker stack has a mass of 1000 kg. Which statements are true? Select all that apply.',
     options:[
      {t:'Its weight is about 9.81 kN', ok:true},
      {t:'Its weight acts vertically downward through its centre of gravity', ok:true},
      {t:'Its weight is 1000 N', ok:false, lab:'Confused mass in kg with weight in N'},
      {t:'Its mass would be the same on the Moon', ok:true}],
     okMsg:'Right. W = m·g = 1000 × 9.81 ≈ 9.81 kN, acting down through the centre of gravity. Mass doesn’t change with gravity; weight does.',
     missLab:'Missed facts about mass and weight',
     hint:'W = m·g.'}],
   debrief:'Force and moment are vectors. A force can slide along its line of action (transmissibility). Weight is mass times g, so 1 tonne weighs about 9.81 kN.'},

  // ===== 2. Particle equilibrium =====
  {id:4, ch:'part', art:'rig', name:'Hang the lighting rig', tag:'Calculation',
   tagline:'Two cables, one heavy light box',
   brief:`The lighting designer wants a ${RIG.W} kN light box hung over the front of stage from two cables. Cable AB runs up to the left at ${RIG.a}° above horizontal, cable AC up to the right at ${RIG.b}°. The cables are rated for 2 kN each. Will they hold?`,
   facts:[[`${RIG.W} kN`,'light box'],[`${RIG.a}°`,'cable AB'],[`${RIG.b}°`,'cable AC']],
   steps:[
    {type:'num', key:'st_rigAB', title:'Tension in AB', unit:'kN',
     prompt:'Draw the free-body diagram of ring A and apply ΣF<sub>x</sub> = 0 and ΣF<sub>y</sub> = 0. What is the tension in cable AB?',
     eq:'T<sub>AB</sub> cos 30° = T<sub>AC</sub> cos 45° &nbsp;&nbsp; T<sub>AB</sub> sin 30° + T<sub>AC</sub> sin 45° = W', answer:RIG_TAB, rel:0.01,
     traps:[{id:'st_righalf', v:RIG.W / 2, lab:'Split the weight equally between unequal cables', msg:'Each cable carrying half only works for symmetric vertical cables. Here they’re angled and unequal.'},
            {id:'st_rigswap', v:RIG_TAC, lab:'Swapped the tensions in the two cables', msg:'That is the tension in AC. The steeper cable carries more of the load.'}],
     hint:'From the x-equation, T<sub>AC</sub> = T<sub>AB</sub> × cos 30° / cos 45°. Substitute into the y-equation.'},
    {type:'num', key:'st_rigAC', title:'Tension in AC', unit:'kN',
     prompt:'What is the tension in cable AC?',
     eq:'T<sub>AC</sub> = T<sub>AB</sub> · cos 30° / cos 45°', answer:RIG_TAC, rel:0.01,
     traps:[{id:'st_rigsum', v:RIG.W - RIG_TAB, lab:'Assumed the cable tensions add up to the weight', msg:'Only the vertical components add up to the weight. The tensions themselves sum to more.'}],
     hint:'Use the horizontal balance.'},
    {type:'choice', key:'st_rigflat', title:'Flatter cables?',
     prompt:`The designer asks to flatten both cables to 10° so they don’t show in the camera shot. With symmetric cables at 10°, each tension becomes ${f2(RIG_FLAT)} kN. What do you tell them?`,
     options:[
      {t:'No. Flat cables need huge tensions to hold the weight, far beyond the 2 kN rating', r:'ok', msg:'Right. The vertical component is T sin θ, so as θ shrinks, T grows fast.'},
      {t:'Fine, because the weight hasn’t changed', r:'bad', lab:'Ignored the effect of cable angle on tension', msg:'The weight is the same, but with sin 10° ≈ 0.17 each cable must pull almost three times the box’s weight.'},
      {t:'Fine, if we use three cables at 10° instead', r:'mid', lab:'Thought extra flat cables fix the angle problem', msg:'More cables spread the load, but each still runs at very high tension. Steeper cables are the real fix.'}]}],
   debrief:`AB carries about ${f2(RIG_TAB)} kN and AC about ${f2(RIG_TAC)} kN, both inside the 2 kN rating. The steeper cable takes more load, and flat cables cause very large tensions.`},

  {id:5, ch:'part', art:'banner', name:'Banner on a pulley', tag:'Calculation',
   tagline:'Same tension both sides',
   brief:`A ${BAN.W} N festival banner hangs from a small pulley that rolls on a cable stretched between two towers. Both sides of the cable sag at ${BAN.a}° below horizontal. One end of the cable has a spring tensioner with stiffness ${BAN.k} kN/m.`,
   facts:[[`${BAN.W} N`,'banner'],[`${BAN.a}°`,'cable sag'],[`${BAN.k} kN/m`,'tensioner spring']],
   steps:[
    {type:'num', key:'st_banT', title:'Cable tension', unit:'N',
     prompt:'Treat the pulley as a particle. What is the tension in the cable?',
     eq:'2·T·sin θ = W', answer:BAN_T, rel:0.01,
     traps:[{id:'st_banhalf', v:BAN.W / 2, lab:'Took cable tension as half the weight, ignoring the angle', msg:'Half the weight is the vertical component of each side, not the tension. Divide by sin 20° as well.'},
            {id:'st_bancos', v:BAN.W / (2 * cos(BAN.a)), lab:'Used cosine for the vertical component of a shallow cable', msg:'The angle is from the horizontal, so the vertical component is T sin θ.'}],
     hint:'A frictionless pulley carries the same tension on both sides.'},
    {type:'num', key:'st_banX', title:'Spring stretch', unit:'mm',
     prompt:'How far does the tensioner spring stretch?',
     eq:'F = k·x', answer:BAN_X, rel:0.01,
     traps:[{id:'st_banunits', v:BAN_X / 1000, lab:'Mixed up m and mm in a spring calculation', msg:'That looks like metres. Give the stretch in millimetres.'}],
     hint:'k = 5 kN/m = 5 N/mm.'},
    {type:'choice', key:'st_banwhy', title:'Why so tight?',
     prompt:'The crew is surprised a 150 N banner puts so much tension in the cable. What would reduce it most?',
     options:[
      {t:'Let the cable sag more, so it hangs at a steeper angle', r:'ok', msg:'Right. A bigger angle means a larger vertical component for the same tension.'},
      {t:'Pull the cable tighter', r:'bad', lab:'Thought tightening a cable reduces its tension', msg:'Tightening flattens the cable and raises the tension further.'},
      {t:'Use a stiffer spring', r:'mid', lab:'Thought spring stiffness changes equilibrium tension', msg:'A stiffer spring stretches less but, for the same geometry, the tension is set by equilibrium, not stiffness.'}]}],
   debrief:`The cable carries about ${f1(BAN_T)} N and the spring stretches about ${f1(BAN_X)} mm. Shallow cables amplify tension; more sag means less tension.`},

  {id:6, ch:'part', art:'fbd', name:'Draw it first', tag:'Concepts',
   tagline:'Free-body diagram drill',
   brief:'A new rigger keeps skipping free-body diagrams. Rana asks you to set up a quick drill so they see what belongs on one and what doesn’t.',
   facts:[['ΣF = 0','particle equilibrium'],['2','equations in 2D'],['3','equations in 3D']],
   steps:[
    {type:'multi', key:'st_fbdwhat', title:'What goes on the FBD?',
     prompt:'For the ring holding the light box in Level 4, which forces belong on its free-body diagram? Select all that apply.',
     options:[
      {t:'Tension in cable AB, pulling away from the ring', ok:true},
      {t:'Tension in cable AC, pulling away from the ring', ok:true},
      {t:'The weight of the light box, pulling down', ok:true},
      {t:'The force the ring exerts on cable AB', ok:false, lab:'Put a force the body exerts on its own FBD'},
      {t:'The reaction at the tower where AB is anchored', ok:false, lab:'Included a force that acts on a different body'}],
     okMsg:'Right. An FBD shows only the forces acting on the isolated body.',
     missLab:'Missed forces on a free-body diagram',
     hint:'Isolate the ring. Only forces acting on it go on the diagram.'},
    {type:'choice', key:'st_fbdcable', title:'Cables only pull',
     prompt:'You solve a two-cable problem and get a negative tension for one cable. What does that mean?',
     options:[
      {t:'The cable would have to push, which it can’t. The arrangement can’t hold the load as drawn', r:'ok', msg:'Right. A cable can only carry tension; a negative answer means it would go slack.'},
      {t:'Just flip the arrow, the magnitude is still fine', r:'mid', lab:'Flipped a negative cable tension instead of rethinking the setup', msg:'For a strut you could, but a cable can’t push. The setup needs to change.'},
      {t:'You made an arithmetic error, tensions can’t come out negative', r:'bad', lab:'Thought equilibrium equations can’t return negative tension', msg:'The equations can return negative values; for a cable that tells you it would go slack.'}]},
    {type:'match', key:'st_fbdcount', title:'How many unknowns can you solve?',
     prompt:'Match each case to the number of independent equilibrium equations available.',
     choices:['2','3','6'],
     items:[
      {t:'A particle in a plane', ans:'2'},
      {t:'A particle in space', ans:'3'},
      {t:'A rigid body in a plane', ans:'3'},
      {t:'A rigid body in space', ans:'6'}],
     okMsg:'Right. Particles need only force balance; rigid bodies add moment balance.',
     lab:'Miscounted the equilibrium equations available'}],
   debrief:'Isolate the body, show every force acting on it and nothing else. Cables only pull. A particle in 2D gives two equations; a rigid body in 2D gives three.'},

  // ===== 3. Moments and couples =====
  {id:7, ch:'mom', art:'wrench', name:'Tighten the deck bolts', tag:'Calculation',
   tagline:'Moment of a force about a bolt',
   brief:`The stage deck is bolted to the scaffold frame. A crew member pulls on a ${WR.L * 100} cm spanner with ${WR.F} N, but at ${WR.a}° to the handle rather than square to it. The bolts need ${WR.need} N·m.`,
   facts:[[`${WR.F} N`,'pull'],[`${WR.L} m`,'spanner length'],[`${WR.a}°`,'angle to handle']],
   steps:[
    {type:'num', key:'st_wrM', title:'Moment on the bolt', unit:'N·m',
     prompt:'What moment does the pull create about the bolt?',
     eq:'M = F · d · sin θ', answer:WR_M, rel:0.01,
     traps:[{id:'st_wrnosin', v:WR.F * WR.L, lab:'Ignored the angle when computing a moment', msg:'Only the component perpendicular to the handle turns the bolt. Multiply by sin 70°.'},
            {id:'st_wrcos', v:WR.F * WR.L * cos(WR.a), lab:'Used cosine for the perpendicular component', msg:'The angle is measured from the handle, so the perpendicular component is F sin θ.'}],
     hint:'The perpendicular distance from the bolt to the line of the force is 0.3 × sin 70°.'},
    {type:'num', key:'st_wrF', title:'Pull it square', unit:'N',
     prompt:'Pulling square to the handle, what force gives the required torque?',
     eq:'F = M / d', answer:WR_FMIN, rel:0.01,
     traps:[{id:'st_wrmult', v:WR.need * WR.L, lab:'Multiplied moment by distance instead of dividing', msg:'Moment is force times distance, so force is moment divided by distance.'}],
     hint:'80 N·m over 0.3 m.'},
    {type:'choice', key:'st_wrbest', title:'Least effort',
     prompt:'Which change lets the crew member tighten the bolt with the least force?',
     options:[
      {t:'Use a longer spanner and pull perpendicular to it', r:'ok', msg:'Right. Both maximise the moment arm.'},
      {t:'Pull along the handle, toward the bolt', r:'bad', lab:'Pulled along the line through the moment centre', msg:'A force whose line passes through the bolt has zero moment arm and no turning effect.'},
      {t:'Grip the spanner closer to the bolt', r:'bad', lab:'Shortened the moment arm to reduce effort', msg:'A shorter arm needs a bigger force for the same moment.'}]}],
   debrief:`The angled pull gives about ${f1(WR_M)} N·m, short of the ${WR.need} N·m needed. Moment depends on the perpendicular distance to the line of action, so pull square and use the full length.`},

  {id:8, ch:'mom', art:'pole', name:'Wind on the light tower', tag:'Calculation',
   tagline:'Moments add up at the base',
   brief:`A ${POLE.h} m light tower is fixed at its base. A desert gust puts ${POLE.wind} N of horizontal wind on the lamp head at the top, and a ${POLE.sign} N sponsor sign hangs from an arm ${POLE.arm} m out from the tower, on the downwind side.`,
   facts:[[`${POLE.h} m`,'tower height'],[`${POLE.wind} N`,'wind at top'],[`${POLE.sign} N`,`sign at ${POLE.arm} m`]],
   steps:[
    {type:'num', key:'st_poleM', title:'Moment at the base', unit:'N·m',
     prompt:'What is the total moment about the base of the tower?',
     eq:'M<sub>O</sub> = Σ F·d (same sense adds)', answer:POLE_M, rel:0.01,
     traps:[{id:'st_poleopp', v:POLE.wind * POLE.h - POLE.sign * POLE.arm, lab:'Gave moments in the same sense opposite signs', msg:'The wind pushes downwind and the sign hangs on the downwind side, so both turn the tower the same way. Add them.'},
            {id:'st_polewind', v:POLE.wind * POLE.h, lab:'Left out the moment of a vertical load on an arm', msg:'The sign’s weight also has a moment arm: it hangs 1.5 m from the tower.'}],
     hint:'Wind: 600 × 4. Sign: 250 × 1.5. Do they turn the tower the same way?'},
    {type:'num', key:'st_turn', title:'Turnstile couple', unit:'N·m',
     prompt:`At the gate, two staff push opposite arms of a turnstile with ${TURN.F} N each, in opposite directions, ${TURN.d} m apart. What couple moment do they apply?`,
     eq:'M = F · d', answer:TURN.F * TURN.d, rel:0.01,
     traps:[{id:'st_turn2', v:2 * TURN.F * TURN.d, lab:'Doubled a couple moment', msg:'A couple’s moment is one force times the distance between the two lines of action.'},
            {id:'st_turnhalf', v:TURN.F * TURN.d / 2, lab:'Used half the separation in a couple', msg:'Each force acts 0.4 m from the centre, so 2 × 150 × 0.4 = 150 × 0.8.'}],
     hint:'Distance between the two lines of action is 0.8 m.'},
    {type:'choice', key:'st_couple', title:'Where is the couple?',
     prompt:'About which point is the moment of the turnstile couple equal to the value you found?',
     options:[
      {t:'Any point at all. A couple’s moment is the same about every point', r:'ok', msg:'Right. A couple is a free vector.'},
      {t:'Only the centre of the turnstile', r:'bad', lab:'Thought a couple’s moment depends on the reference point', msg:'Try it about one of the hands: the other force times 0.8 m gives the same result.'},
      {t:'Only the point midway between the hands', r:'bad', lab:'Thought a couple’s moment depends on the reference point', msg:'A couple has the same moment about every point.'}]}],
   debrief:`The base carries about ${POLE_M.toFixed(0)} N·m. Moments in the same sense add. A couple’s moment is F·d about any point.`},

  {id:9, ch:'mom', art:'moment', name:'Moment mastery', tag:'Concepts',
   tagline:'Varignon and force-couple systems',
   brief:'The structural engineer from the scaffold supplier is on site. She tests you with a quick quiz before letting you sign off the stage frame.',
   facts:[['r × F','moment vector'],['F·d','scalar form'],['free','couple vector']],
   steps:[
    {type:'match', key:'st_mommatch', title:'Name the idea',
     prompt:'Match each statement to its name.',
     choices:['Varignon’s theorem','Couple','Moment arm','Force-couple system'],
     items:[
      {t:'The moment of a force equals the sum of the moments of its components', ans:'Varignon’s theorem'},
      {t:'Two equal, opposite, parallel forces that don’t share a line', ans:'Couple'},
      {t:'The perpendicular distance from the point to the line of action', ans:'Moment arm'},
      {t:'A force moved to a new point plus the moment it had about that point', ans:'Force-couple system'}],
     okMsg:'All matched.',
     lab:'Mixed up moment terminology'},
    {type:'multi', key:'st_momzero', title:'Zero moment',
     prompt:'When is the moment of a force about point O zero? Select all that apply.',
     options:[
      {t:'When the line of action passes through O', ok:true},
      {t:'When the force is zero', ok:true},
      {t:'When the force is vertical', ok:false, lab:'Thought vertical forces have no moment'},
      {t:'When O is far from the point where the force is applied', ok:false, lab:'Thought distance from the application point removes moment'}],
     okMsg:'Right. M = F·d, so either F or the perpendicular distance must be zero.',
     missLab:'Missed conditions for zero moment',
     hint:'M = F × perpendicular distance.'},
    {type:'choice', key:'st_momshift', title:'Move the force',
     prompt:'You want to replace the wind force at the top of the light tower with an equivalent system at the base. What do you need?',
     options:[
      {t:'The same 600 N horizontal force at the base, plus a couple of 2400 N·m', r:'ok', msg:'Right. Moving a force off its line needs a couple equal to its moment about the new point.'},
      {t:'Just the 600 N force at the base', r:'bad', lab:'Moved a force off its line without adding a couple', msg:'That changes the moment about the base. Add the couple to keep the system equivalent.'},
      {t:'Only a 2400 N·m couple', r:'bad', lab:'Replaced a force with a couple alone', msg:'The net force must stay 600 N horizontal too.'}]}],
   debrief:'Varignon lets you take moments of components. A force moved to a new point needs a couple equal to its moment about that point. Moment is zero only when F or d is zero.'},

  // ===== 4. Rigid-body equilibrium =====
  {id:10, ch:'rb', art:'beam', name:'Stage beam reactions', tag:'Calculation',
   tagline:'Pin, roller and two loads',
   brief:`The main stage beam spans ${BEAM.L} m with a pin at A and a roller at B. The drum riser puts ${BEAM.P1} kN on it ${BEAM.x1} m from A and a monitor speaker adds ${BEAM.P2} kN at ${BEAM.x2} m from A. The scaffold supplier needs the support reactions.`,
   facts:[[`${BEAM.L} m`,'span'],[`${BEAM.P1} kN`,`at ${BEAM.x1} m`],[`${BEAM.P2} kN`,`at ${BEAM.x2} m`]],
   steps:[
    {type:'num', key:'st_bmRB', title:'Reaction at B', unit:'kN',
     prompt:'Take moments about A. What is the vertical reaction at B?',
     eq:'ΣM<sub>A</sub> = 0: R<sub>B</sub>·L = P<sub>1</sub>·x<sub>1</sub> + P<sub>2</sub>·x<sub>2</sub>', answer:BEAM_RB, rel:0.01,
     traps:[{id:'st_bmswap', v:BEAM_RA, lab:'Measured load distances from the wrong support', msg:'That is R<sub>A</sub>. Taking moments about A, use distances from A.'},
            {id:'st_bmhalf', v:(BEAM.P1 + BEAM.P2) / 2, lab:'Split total load equally between supports', msg:'Equal shares only hold for symmetric loading. The drum riser is close to A.'}],
     hint:'12 × 2 + 4 × 5, divided by 6.'},
    {type:'num', key:'st_bmRA', title:'Reaction at A', unit:'kN',
     prompt:'What is the vertical reaction at A?',
     eq:'ΣF<sub>y</sub> = 0', answer:BEAM_RA, rel:0.01,
     traps:[{id:'st_bmRAsame', v:BEAM_RB, lab:'Assumed both reactions are equal', msg:'Check ΣF<sub>y</sub>: the two reactions must add to 16 kN.'}],
     hint:'R<sub>A</sub> + R<sub>B</sub> = 16 kN.'},
    {type:'choice', key:'st_bmsupp', title:'Pin or roller?',
     prompt:'Why is one end on a roller instead of two pins?',
     options:[
      {t:'So the beam can expand in the desert heat without building up horizontal force', r:'ok', msg:'Right. A roller gives no horizontal reaction, so the beam is free to expand and stays statically determinate.'},
      {t:'Rollers are stronger than pins', r:'bad', lab:'Thought rollers carry more load than pins', msg:'A roller carries less: one force component instead of two.'},
      {t:'So the beam can rotate at the roller but not at the pin', r:'bad', lab:'Thought a pin prevents rotation', msg:'Both pins and rollers allow rotation. A fixed support is the one that prevents it.'}]}],
   debrief:`R<sub>A</sub> ≈ ${f2(BEAM_RA)} kN and R<sub>B</sub> ≈ ${f2(BEAM_RB)} kN. Take moments about one support to find the other, then check with ΣF<sub>y</sub>.`},

  {id:11, ch:'rb', art:'cant', name:'VIP balcony', tag:'Calculation',
   tagline:'A cantilever and its fixed end',
   brief:`The VIP platform has a ${CANT.L} m cantilever balcony fixed to the main tower. It carries a uniform crowd load of ${CANT.w} kN/m plus a ${CANT.P} kN camera crane at the tip.`,
   facts:[[`${CANT.L} m`,'cantilever'],[`${CANT.w} kN/m`,'crowd load'],[`${CANT.P} kN`,'camera at tip']],
   steps:[
    {type:'num', key:'st_cnV', title:'Vertical reaction', unit:'kN',
     prompt:'What vertical force does the fixed support provide?',
     eq:'V = w·L + P', answer:CANT_V, rel:0.01,
     traps:[{id:'st_cnw', v:CANT.w + CANT.P, lab:'Used a distributed load intensity as a force', msg:'2 kN/m is per metre. Over 3 m it totals 6 kN.'}],
     hint:'Turn the uniform load into one resultant first.'},
    {type:'num', key:'st_cnM', title:'Moment at the support', unit:'kN·m',
     prompt:'What moment does the fixed support provide?',
     eq:'M = w·L·(L/2) + P·L', answer:CANT_M, rel:0.01,
     traps:[{id:'st_cnfull', v:CANT.w * CANT.L * CANT.L + CANT.P * CANT.L, lab:'Placed the resultant of a uniform load at the far end', msg:'The resultant of a uniform load acts at the middle, 1.5 m from the support.'},
            {id:'st_cnnoP', v:CANT.w * CANT.L * CANT.L / 2, lab:'Left the tip load out of the support moment', msg:'The camera crane at the tip adds 5 × 3 = 15 kN·m.'}],
     hint:'The 6 kN resultant acts 1.5 m from the support.'},
    {type:'choice', key:'st_cnfix', title:'What does a fixed end give?',
     prompt:'How many reaction components does a fixed support provide in a 2D problem?',
     options:[
      {t:'Three: horizontal force, vertical force and a moment', r:'ok', msg:'Right. It prevents translation in both directions and rotation.'},
      {t:'Two: horizontal and vertical force', r:'bad', lab:'Treated a fixed support like a pin', msg:'That is a pin. A fixed support also resists rotation, so it adds a moment.'},
      {t:'One: a vertical force', r:'bad', lab:'Treated a fixed support like a roller', msg:'That is a roller. A fixed support gives three reactions.'}]}],
   debrief:`The fixed end gives ${CANT_V} kN up and ${CANT_M} kN·m. Replace distributed loads with their resultants at the centroid before taking moments.`},

  {id:12, ch:'rb', art:'crane', name:'Don’t tip the crane', tag:'Calculation',
   tagline:'Find the counterweight',
   brief:`A mobile crane is lifting a ${CRANE.load} kN truss section. The load hangs ${CRANE.a} m in front of the front wheels. The crane body weighs ${CRANE.body} kN and acts ${CRANE.b} m behind the front wheels. A counterweight sits ${CRANE.c} m behind the front wheels.`,
   facts:[[`${CRANE.load} kN`,`at ${CRANE.a} m in front`],[`${CRANE.body} kN`,`body, ${CRANE.b} m behind`],[`${CRANE.c} m`,'counterweight arm']],
   steps:[
    {type:'choice', key:'st_crtip', title:'At the point of tipping',
     prompt:'If the crane is just about to tip forward, what is the reaction at the rear wheels?',
     options:[
      {t:'Zero. All the weight is on the front wheels, which act as the pivot', r:'ok', msg:'Right. That is the condition you use to find the minimum counterweight.'},
      {t:'Equal to the reaction at the front wheels', r:'bad', lab:'Thought reactions stay equal at tipping', msg:'As it tips, load moves to the front wheels. The rear reaction drops to zero.'},
      {t:'Equal to the load being lifted', r:'bad', lab:'Misread the tipping condition', msg:'At tipping the rear wheels lift off, so their reaction is zero.'}]},
    {type:'num', key:'st_crW', title:'Minimum counterweight', unit:'kN',
     prompt:'Take moments about the front wheels. What is the smallest counterweight that stops the crane tipping?',
     eq:'W·c + W<sub>body</sub>·b = P·a', answer:CRANE_W, rel:0.01,
     traps:[{id:'st_crnobody', v:CRANE.load * CRANE.a / CRANE.c, lab:'Left the crane’s own weight out of the tipping check', msg:'The crane body also resists tipping: 120 kN × 1.5 m.'},
            {id:'st_crsign', v:(CRANE.load * CRANE.a + CRANE.body * CRANE.b) / CRANE.c, lab:'Treated a stabilising moment as overturning', msg:'The body sits behind the front wheels, so it helps hold the crane down.'}],
     hint:'Overturning: 30 × 8. Resisting: 120 × 1.5 + W × 4.'},
    {type:'num', key:'st_crWfs', title:'With a safety factor', unit:'kN',
     prompt:`Site rules want a factor of ${CRANE.fs} on the overturning moment. What counterweight do you need now?`,
     eq:`W·c + W<sub>body</sub>·b = ${CRANE.fs}·P·a`, answer:CRANE_WFS, rel:0.01,
     traps:[{id:'st_crfsall', v:CRANE.fs * CRANE_W, lab:'Applied the safety factor to the counterweight instead of the overturning moment', msg:'The factor goes on the overturning moment. Since the body’s resisting moment stays the same, the counterweight more than triples.'}],
     hint:'Overturning moment becomes 1.5 × 240 = 360 kN·m.'}],
   debrief:`The crane needs at least ${f1(CRANE_W)} kN of counterweight, or ${f1(CRANE_WFS)} kN with the safety factor. At the tipping point the rear reaction is zero, so moments about the front wheels give the answer.`},

  // ===== 5. Trusses =====
  {id:13, ch:'truss', art:'tri', name:'Roof truss, joint by joint', tag:'Calculation',
   tagline:'Method of joints',
   brief:`The sound tent has a simple triangular roof truss: span ${TRI.span} m, height ${TRI.h} m, pin at A, roller at B, and a ${TRI.P} kN speaker cluster hung from the apex C.`,
   facts:[[`${TRI.span} m`,'span'],[`${TRI.h} m`,'height'],[`${TRI.P} kN`,'at apex']],
   steps:[
    {type:'num', key:'st_triR', title:'Support reaction', unit:'kN',
     prompt:'What is the vertical reaction at A?',
     eq:'symmetric load: R<sub>A</sub> = R<sub>B</sub> = P/2', answer:TRI_R, rel:0.01,
     traps:[{id:'st_triRfull', v:TRI.P, lab:'Put the whole load on one support', msg:'The load is at midspan, so each support takes half.'}],
     hint:'The load sits halfway between A and B.'},
    {type:'num', key:'st_triAC', title:'Force in AC', unit:'kN',
     prompt:'At joint A, what is the magnitude of the force in member AC?',
     eq:`F<sub>AC</sub> sin θ = R<sub>A</sub> &nbsp;&nbsp; sin θ = ${TRI.h}/${f1(TRI_LEN)}`, answer:TRI_AC, rel:0.01,
     traps:[{id:'st_triACR', v:TRI_R, lab:'Took the member force equal to its vertical component', msg:'The reaction balances only the vertical component of F<sub>AC</sub>. Divide by sin θ.'},
            {id:'st_triACcos', v:TRI_R / ((TRI.span / 2) / TRI_LEN), lab:'Used the horizontal ratio for a vertical balance', msg:'Vertical balance uses sin θ = 1.5/2.5, not cos θ.'}],
     hint:'AC is 2.5 m long and rises 1.5 m.'},
    {type:'choice', key:'st_triTC', title:'Tension or compression?',
     prompt:'Is member AC in tension or compression?',
     options:[
      {t:'Compression. It pushes on joint A to hold the reaction up', r:'ok', msg:'Right. The top chords of a loaded triangle are squeezed.'},
      {t:'Tension', r:'bad', lab:'Misjudged a top chord as tension', msg:'At A, AC must push down on the joint to balance the upward reaction. That is compression.'}]},
    {type:'num', key:'st_triAB', title:'Force in AB', unit:'kN',
     prompt:'What is the force in the bottom chord AB?',
     eq:'F<sub>AB</sub> = F<sub>AC</sub> cos θ', answer:TRI_AB, rel:0.01,
     traps:[{id:'st_triABsame', v:TRI_AC, lab:'Assumed the two members at a joint carry the same force', msg:'AB balances only the horizontal component of AC.'}],
     hint:'cos θ = 2/2.5.'}],
   debrief:`AC carries about ${f2(TRI_AC)} kN in compression and AB about ${f2(TRI_AB)} kN in tension: the bottom chord ties the feet of the triangle together.`},

  {id:14, ch:'truss', art:'zero', name:'Spot the lazy members', tag:'Concepts',
   tagline:'Zero-force members',
   brief:'The scaffold supplier wants to save weight on the side towers by removing members that “do nothing”. Rana asks you to check which members carry no force under the design loads, and why they still matter.',
   facts:[['2','non-collinear members, no load'],['3','members, two collinear'],['0','force, but still needed']],
   steps:[
    {type:'match', key:'st_zmrule', title:'Apply the rules',
     prompt:'For each unloaded joint, say whether the highlighted member is a zero-force member.',
     choices:['Zero-force','Carries force'],
     items:[
      {t:'Joint with only two members, not in line, and no load or support', ans:'Zero-force'},
      {t:'Joint with three members, two in line, no load: the third member', ans:'Zero-force'},
      {t:'Joint with three members, two in line, a load along the third: the third member', ans:'Carries force'},
      {t:'Joint with two members in line and no load: either member', ans:'Carries force'}],
     okMsg:'Right. At an unloaded joint, two non-collinear members are both zero; with two collinear members, the third is zero.',
     lab:'Misapplied zero-force member rules'},
    {type:'choice', key:'st_zmremove', title:'Remove them?',
     prompt:'The supplier wants to take out every zero-force member. What do you say?',
     options:[
      {t:'No. They brace long compression members against buckling and carry load when the loading changes', r:'ok', msg:'Right. Wind, crowds and rigging all change the load case.'},
      {t:'Yes. They carry no load, so they’re just extra weight', r:'bad', lab:'Thought zero-force members can be removed safely', msg:'They are zero only for this load case. They also brace other members.'},
      {t:'Only remove the ones in the bottom chord', r:'mid', lab:'Removed zero-force members selectively', msg:'Still risky. Check every load case and the buckling of nearby members first.'}]},
    {type:'multi', key:'st_zmass', title:'Ideal truss assumptions',
     prompt:'Which assumptions does the method of joints rely on? Select all that apply.',
     options:[
      {t:'Members are joined by frictionless pins', ok:true},
      {t:'Loads act only at the joints', ok:true},
      {t:'Each member is a two-force member, in pure tension or compression', ok:true},
      {t:'Members are rigidly welded and carry bending', ok:false, lab:'Thought ideal truss members carry bending'}],
     okMsg:'Right. Pinned joints and joint loads make every member a two-force member.',
     missLab:'Missed ideal truss assumptions',
     hint:'What makes a member carry only axial force?'}],
   debrief:'At unloaded joints, two non-collinear members carry nothing, and with two collinear members the third carries nothing. Keep them anyway: loads change and they brace compression members.'},

  {id:15, ch:'truss', art:'pratt', name:'Cut through the roof', tag:'Calculation',
   tagline:'Method of sections',
   brief:`The main roof is a truss of four ${PR.p} m panels, ${PR.h} m deep, spanning ${4 * PR.p} m. The three interior bottom joints each carry ${PR.P} kN of lighting. You need the member forces in the second panel without solving every joint.`,
   facts:[[`${4 * PR.p} m`,'span, 4 panels'],[`${PR.h} m`,'depth'],[`3 × ${PR.P} kN`,'at bottom joints']],
   steps:[
    {type:'num', key:'st_prR', title:'Support reactions', unit:'kN',
     prompt:'What is the reaction at each support?',
     eq:'symmetric: R = ΣP / 2', answer:PR_R, rel:0.01,
     traps:[{id:'st_prRall', v:3 * PR.P, lab:'Put the whole load on one support', msg:'The loading is symmetric, so each support takes half of 60 kN.'}],
     hint:'Total load is 3 × 20 kN.'},
    {type:'num', key:'st_prTop', title:'Top chord, panel 2', unit:'kN',
     prompt:'Cut through panel 2. Take moments about the bottom joint at x = 6 m. What is the magnitude of the top chord force?',
     eq:'F<sub>top</sub>·h = R·6 − P·3', answer:PR_TOP, rel:0.01,
     traps:[{id:'st_prTopnoP', v:PR_R * 2 * PR.p / PR.h, lab:'Left out a load on the cut-off segment', msg:'The 20 kN load at x = 3 m is on the left segment too. Subtract its moment.'}],
     hint:'R × 6 − 20 × 3, divided by 3.'},
    {type:'num', key:'st_prBot', title:'Bottom chord, panel 2', unit:'kN',
     prompt:'Now take moments about the top joint at x = 3 m. What is the bottom chord force?',
     eq:'F<sub>bot</sub>·h = R·3', answer:PR_BOT, rel:0.01,
     traps:[{id:'st_prBotP', v:(PR_R * PR.p - PR.P * PR.p) / PR.h, lab:'Took a moment for a load that passes through the moment centre', msg:'The 20 kN load at x = 3 m is directly below the top joint, so its line of action passes through it: no moment.'}],
     hint:'Only the reaction has a moment arm about that joint.'},
    {type:'num', key:'st_prDiag', title:'Diagonal, panel 2', unit:'kN',
     prompt:'The diagonal in panel 2 runs at 45°. Use vertical equilibrium of the cut segment. What force does it carry?',
     eq:'F<sub>d</sub>·sin 45° = R − P', answer:PR_DIAG, rel:0.01,
     traps:[{id:'st_prDnos', v:PR_R - PR.P, lab:'Equated the diagonal force to the panel shear', msg:'The shear equals only the vertical component of the diagonal. Divide by sin 45°.'}],
     hint:'Shear in panel 2 is 30 − 20 = 10 kN.'}],
   debrief:`Top chord ≈ ${f1(PR_TOP)} kN (compression), bottom chord ≈ ${f1(PR_BOT)} kN (tension), diagonal ≈ ${f2(PR_DIAG)} kN. Pick moment centres where two unknowns meet so each equation has one unknown.`},

  // ===== 6. Distributed loads, centroids, friction =====
  {id:16, ch:'dist', art:'sand', name:'Sand on the platform', tag:'Calculation',
   tagline:'Resultant of a triangular load',
   brief:`A sandstorm has piled sand against the back wall of the camera platform. It loads the ${SAND.L} m deck beam from zero at the front to ${SAND.w} kN/m at the wall, roughly a triangle.`,
   facts:[[`${SAND.L} m`,'beam'],[`0 → ${SAND.w} kN/m`,'triangular load'],['1','resultant to find']],
   steps:[
    {type:'num', key:'st_sdR', title:'Resultant force', unit:'kN',
     prompt:'What is the resultant of the sand load?',
     eq:'R = ½·w<sub>max</sub>·L', answer:SAND_R, rel:0.01,
     traps:[{id:'st_sdfull', v:SAND.w * SAND.L, lab:'Forgot the ½ for a triangular load', msg:'That is a rectangle. A triangle has half the area.'}],
     hint:'The resultant equals the area under the load diagram.'},
    {type:'num', key:'st_sdX', title:'Where does it act?', unit:'m from the front',
     prompt:'How far from the front (zero) end does the resultant act?',
     eq:'x̄ = 2L/3 from the zero end', answer:SAND_X, rel:0.01,
     traps:[{id:'st_sdmid', v:SAND.L / 2, lab:'Placed a triangular load’s resultant at midspan', msg:'The centroid of a triangle is closer to the tall side: 2/3 of the way from the point.'},
            {id:'st_sdthird', v:SAND.L / 3, lab:'Measured the triangle centroid from the wrong end', msg:'L/3 is measured from the tall end. From the zero end it’s 2L/3.'}],
     hint:'The resultant passes through the centroid of the load diagram.'},
    {type:'choice', key:'st_sdwhy', title:'Clear the sand?',
     prompt:'The crew can shovel sand away from either end. Which reduces the bending most for the same amount of sand removed?',
     options:[
      {t:'Shovel from the wall end where it’s deepest', r:'ok', msg:'Right. That removes the most load and shifts the resultant back toward the middle less.'},
      {t:'Shovel from the front end', r:'bad', lab:'Removed load where intensity is lowest', msg:'There’s very little sand there to remove.'},
      {t:'It makes no difference', r:'bad', lab:'Thought load position doesn’t matter for bending', msg:'Where the load sits changes both the reactions and the bending.'}]}],
   debrief:`The sand gives ${f2(SAND_R)} kN acting ${f2(SAND_X)} m from the front. Replace any distributed load by its area, acting at the centroid of the load diagram.`},

  {id:17, ch:'dist', art:'tsec', name:'Centroid of the T-beam', tag:'Calculation',
   tagline:'Composite areas and the parallel axis',
   brief:`The walkway uses a T-section: a ${TS.bf} × ${TS.tf} mm flange on top of a ${TS.tw} × ${TS.hw} mm web. To check its bending strength you need its centroid and second moment of area.`,
   facts:[[`${TS.bf} × ${TS.tf}`,'flange, mm'],[`${TS.tw} × ${TS.hw}`,'web, mm'],[`${TS.hw + TS.tf} mm`,'total depth']],
   steps:[
    {type:'num', key:'st_tsY', title:'Centroid height', unit:'mm from the bottom',
     prompt:'Where is the centroid, measured from the bottom of the web?',
     eq:'ȳ = Σ A<sub>i</sub>·y<sub>i</sub> / Σ A<sub>i</sub>', answer:TS_Y, rel:0.005,
     traps:[{id:'st_tsavg', v:(TS_yf + TS_yw) / 2, lab:'Averaged part centroids without weighting by area', msg:'Weight each centroid by its area. The flange is bigger, so it pulls the centroid up.'},
            {id:'st_tstop', v:TS.hw + TS.tf - TS_Y, lab:'Measured the centroid from the wrong reference', msg:'That is from the top. The question asks from the bottom.'}],
     hint:'Flange: A = 4000 mm² at y = 190 mm. Web: A = 3600 mm² at y = 90 mm.'},
    {type:'num', key:'st_tsI', title:'Second moment of area', unit:'×10⁶ mm⁴',
     prompt:'What is I about the horizontal centroidal axis?',
     eq:'I = Σ (b·h³/12 + A·d²)', answer:TS_I / 1e6, rel:0.01,
     traps:[{id:'st_tsnopa', v:TS_Iown / 1e6, lab:'Forgot the parallel-axis term', msg:'Each part’s own b·h³/12 is about its own centroid. Add A·d² to move it to the section centroid.'}],
     hint:'d is the distance from each part’s centroid to ȳ.'},
    {type:'choice', key:'st_tsflip', title:'Which way up?',
     prompt:'The walkway is a simply supported beam, so its top is in compression. Should the flange go on top or bottom?',
     options:[
      {t:'On top, so the wide flange takes the compression and resists buckling', r:'ok', msg:'Right. That’s the usual T-beam orientation for sagging bending.'},
      {t:'It doesn’t matter, I is the same either way', r:'mid', lab:'Ignored orientation of a T-section under bending', msg:'I is the same, but the stresses at the top and bottom differ, and the thin web edge is poor in compression.'},
      {t:'On the bottom, to lower the centroid', r:'bad', lab:'Put the flange on the tension side of a T-beam', msg:'That leaves the thin web edge in compression, where it can buckle.'}]}],
   debrief:`ȳ ≈ ${f1(TS_Y)} mm from the bottom and I ≈ ${f2(TS_I / 1e6)} × 10⁶ mm⁴. Weight centroids by area, and always add A·d² when moving a part’s I to the section centroid.`},

  {id:18, ch:'dist', art:'ramp', name:'Crate on the loading ramp', tag:'Calculation',
   tagline:'Final day: get the gear off stage',
   brief:`The festival is over and the crew is loading out. A ${RAMP.W} N equipment crate sits on a ${RAMP.a}° ramp. The static friction coefficient between crate and ramp is ${RAMP.mu}. Rana wants to know if it will stay put, and how hard to push.`,
   facts:[[`${RAMP.W} N`,'crate'],[`${RAMP.a}°`,'ramp'],[`μ<sub>s</sub> = ${RAMP.mu}`,'static friction']],
   steps:[
    {type:'choice', key:'st_rpslide', title:'Will it slide?',
     prompt:`tan ${RAMP.a}° = ${f3(Math.tan(RAMP.a * D2R))}. Will the crate slide down on its own?`,
     options:[
      {t:'Yes. tan θ is greater than μ<sub>s</sub>, so friction can’t hold it', r:'ok', msg:'Right. Sliding starts when tan θ exceeds μ<sub>s</sub>.'},
      {t:'No. Friction always holds a crate on a ramp', r:'bad', lab:'Assumed friction always prevents sliding', msg:'Friction has a limit, μ<sub>s</sub>·N. Compare tan θ with μ<sub>s</sub>.'},
      {t:'Only if the crate is heavy enough', r:'bad', lab:'Thought weight decides sliding on an incline', msg:'Weight cancels out: both the driving force and the friction limit scale with W.'}]},
    {type:'num', key:'st_rpHold', title:'Hold it in place', unit:'N',
     prompt:'What force parallel to the ramp, pushing up the slope, just stops it sliding down?',
     eq:'P = W sin θ − μ<sub>s</sub>·W cos θ', answer:RAMP_HOLD, rel:0.02,
     traps:[{id:'st_rpHoldnoF', v:RAMP.W * sin(RAMP.a), lab:'Ignored friction when holding a body on an incline', msg:'Friction helps you here: it acts up the slope against the sliding tendency.'},
            {id:'st_rpHoldwrong', v:RAMP_PUSH, lab:'Put friction in the wrong direction', msg:'That would push it up the ramp. To just hold it, friction acts up the slope alongside your push.'}],
     hint:'The crate wants to slide down, so friction acts up the slope.'},
    {type:'num', key:'st_rpPush', title:'Push it up the ramp', unit:'N',
     prompt:'What force parallel to the ramp is needed to start pushing the crate up?',
     eq:'P = W sin θ + μ<sub>s</sub>·W cos θ', answer:RAMP_PUSH, rel:0.01,
     traps:[{id:'st_rpPushsin', v:RAMP.W * sin(RAMP.a) + RAMP.mu * RAMP.W * sin(RAMP.a), lab:'Used W sin θ for the normal force on an incline', msg:'The normal force on the ramp is W cos θ, not W sin θ.'},
            {id:'st_rpPushflat', v:RAMP.mu * RAMP.W, lab:'Used the flat-ground friction formula on an incline', msg:'On a ramp you also fight the weight component down the slope, and N = W cos θ.'}],
     hint:'Now the crate is about to move up, so friction acts down the slope.'}],
   debrief:`It takes about ${f1(RAMP_HOLD)} N to hold the crate and ${f1(RAMP_PUSH)} N to start it up the ramp. Friction always opposes the motion that is about to happen. That’s the load-out done: great work on your first festival build.`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const ground = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="var(--line)" stroke-width="3"/>`;
const pin = (x, y) => `<path d="M${x} ${y} l-10 16 h20 z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
const roller = (x, y) => `<circle cx="${x}" cy="${y + 7}" r="7" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;

const ART = {
  tow(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two ropes pulling a generator">
    ${ground(10, 350, 120)}<rect x="40" y="70" width="70" height="50" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <text x="75" y="100" text-anchor="middle" class="svgmuted">GEN</text>
    ${arrow(110, 95, 300, 95)}${arrow(110, 95, 205, 30, 'var(--cold)')}
    ${arrow(110, 95, 290, 60, 'var(--good)', 2)}
    <text x="300" y="112" class="svgmuted">600 N</text><text x="210" y="28" class="svgmuted">400 N</text><text x="296" y="58" class="svgtext">R</text>
    <text x="140" y="88" class="svgmuted">60°</text></svg>`; },
  hook(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Three forces on a rigging hook">
    <circle cx="180" cy="80" r="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
    ${arrow(180, 80, 180 + 90 * cos(30), 80 - 90 * sin(30))}${arrow(180, 80, 180 + 70 * cos(135), 80 - 70 * sin(135), 'var(--cold)')}${arrow(180, 80, 180, 140, 'var(--muted)')}
    <text x="262" y="34" class="svgmuted">500 N, 30°</text><text x="70" y="24" class="svgmuted">300 N, 135°</text><text x="190" y="140" class="svgmuted">200 N</text>
    <line x1="120" y1="80" x2="300" y2="80" stroke="var(--line)" stroke-dasharray="4 4"/><text x="304" y="84" class="svgmuted">x</text></svg>`; },
  vec(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Parallelogram law of vector addition">
    ${arrow(60, 120, 220, 120)}${arrow(60, 120, 130, 40, 'var(--cold)')}
    <line x1="220" y1="120" x2="290" y2="40" stroke="var(--line)" stroke-dasharray="4 4"/><line x1="130" y1="40" x2="290" y2="40" stroke="var(--line)" stroke-dasharray="4 4"/>
    ${arrow(60, 120, 290, 40, 'var(--good)')}<text x="140" y="138" class="svgmuted">A</text><text x="76" y="70" class="svgmuted">B</text><text x="180" y="68" class="svgtext">A + B</text></svg>`; },
  rig(){ const A = [180, 110];
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Light box hung from two cables">
    <line x1="10" y1="20" x2="350" y2="20" stroke="var(--ink)" stroke-width="4"/>
    <line x1="${A[0]}" y1="${A[1]}" x2="${A[0] - 90 / Math.tan(30 * D2R)}" y2="20" stroke="var(--cold)" stroke-width="2.5"/>
    <line x1="${A[0]}" y1="${A[1]}" x2="${A[0] + 90}" y2="20" stroke="var(--cold)" stroke-width="2.5"/>
    <rect x="${A[0] - 22}" y="${A[1] + 6}" width="44" height="28" rx="4" fill="var(--hot-soft)" stroke="var(--hot)"/>
    <circle cx="${A[0]}" cy="${A[1]}" r="5" fill="var(--ink)"/><text x="${A[0] - 18}" y="${A[1] - 4}" class="svgtext">A</text>
    <text x="30" y="62" class="svgmuted">B (30°)</text><text x="276" y="44" class="svgmuted">C (45°)</text><text x="${A[0] + 30}" y="${A[1] + 26}" class="svgmuted">2 kN</text></svg>`; },
  banner(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Banner on a pulley on a sagging cable">
    <rect x="14" y="20" width="12" height="120" fill="var(--line)"/><rect x="334" y="20" width="12" height="120" fill="var(--line)"/>
    <polyline points="26,30 180,86 334,30" fill="none" stroke="var(--cold)" stroke-width="2.5"/>
    <circle cx="180" cy="86" r="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <rect x="140" y="98" width="80" height="34" rx="3" fill="var(--hot-soft)" stroke="var(--hot)"/><text x="180" y="120" text-anchor="middle" class="svgtext">FESTIVAL</text>
    <path d="M330 30 l-6 -4 l-6 8 l-6 -8 l-6 8" stroke="var(--ink)" fill="none" stroke-width="2"/>
    <text x="60" y="66" class="svgmuted">20°</text><text x="260" y="16" class="svgmuted">spring tensioner</text></svg>`; },
  fbd(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Free-body diagram of a ring">
    <circle cx="180" cy="80" r="10" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="4 3"/>
    ${arrow(180, 80, 90, 28, 'var(--cold)')}${arrow(180, 80, 250, 10, 'var(--cold)')}${arrow(180, 80, 180, 145)}
    <text x="60" y="24" class="svgmuted">T_AB</text><text x="256" y="18" class="svgmuted">T_AC</text><text x="190" y="140" class="svgmuted">W</text>
    <text x="20" y="140" class="svgtext">Isolate. Show forces ON the body.</text></svg>`; },
  wrench(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Spanner on a bolt with an angled pull">
    <circle cx="60" cy="90" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
    <rect x="70" y="84" width="220" height="12" rx="6" fill="var(--line)"/>
    ${arrow(280, 90, 280 + 70 * cos(110), 90 - 70 * sin(110))}
    <text x="290" y="30" class="svgmuted">200 N at 70°</text><text x="150" y="118" class="svgmuted">0.3 m</text></svg>`; },
  pole(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Light tower with wind load and hanging sign">
    ${ground(20, 340, 140)}<rect x="96" y="20" width="8" height="120" fill="var(--ink)"/>
    <rect x="86" y="14" width="28" height="12" rx="3" fill="var(--hot-soft)" stroke="var(--hot)"/>
    ${arrow(30, 20, 84, 20, 'var(--cold)')}<text x="20" y="12" class="svgmuted">wind 600 N</text>
    <line x1="104" y1="60" x2="180" y2="60" stroke="var(--ink)" stroke-width="3"/><line x1="180" y1="60" x2="180" y2="72" stroke="var(--ink)"/>
    <rect x="156" y="72" width="48" height="26" fill="var(--bg)" stroke="var(--ink)"/><text x="180" y="90" text-anchor="middle" class="svgmuted">250 N</text>
    <text x="130" y="54" class="svgmuted">1.5 m</text><text x="40" y="84" class="svgmuted">4 m</text><text x="96" y="148" class="svgtext">O</text></svg>`; },
  moment(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Moment arm of a force">
    <circle cx="80" cy="110" r="5" fill="var(--ink)"/><text x="64" y="132" class="svgtext">O</text>
    <line x1="40" y1="40" x2="320" y2="40" stroke="var(--line)" stroke-dasharray="4 4"/>${arrow(160, 40, 260, 40)}
    <line x1="80" y1="110" x2="80" y2="40" stroke="var(--cold)" stroke-width="2"/><text x="88" y="80" class="svgmuted">d</text>
    <text x="200" y="30" class="svgmuted">F</text><text x="160" y="120" class="svgtext">M = F · d</text></svg>`; },
  beam(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Simply supported beam with two point loads">
    <rect x="30" y="80" width="300" height="12" fill="var(--line)"/>${pin(30, 92)}${roller(330, 92)}
    ${arrow(130, 30, 130, 78)}${arrow(280, 50, 280, 78)}
    <text x="110" y="24" class="svgmuted">12 kN</text><text x="262" y="44" class="svgmuted">4 kN</text>
    <text x="24" y="130" class="svgtext">A</text><text x="324" y="130" class="svgtext">B</text>
    <text x="70" y="70" class="svgmuted">2 m</text><text x="180" y="140" text-anchor="middle" class="svgmuted">6 m</text></svg>`; },
  cant(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Cantilever with uniform load and tip load">
    <rect x="20" y="20" width="24" height="120" fill="var(--line)"/><rect x="44" y="84" width="270" height="12" fill="var(--ink)"/>
    ${Array.from({length:9}, (_, k) => arrow(60 + k * 30, 54, 60 + k * 30, 82, 'var(--cold)', 2)).join('')}
    ${arrow(312, 30, 312, 82)}<text x="140" y="46" class="svgmuted">2 kN/m</text><text x="292" y="24" class="svgmuted">5 kN</text>
    <text x="180" y="124" text-anchor="middle" class="svgmuted">3 m</text></svg>`; },
  crane(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Mobile crane with counterweight">
    ${ground(10, 350, 130)}<rect x="60" y="90" width="120" height="28" rx="4" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="80" cy="122" r="8" fill="var(--ink)"/><circle cx="160" cy="122" r="8" fill="var(--ink)"/>
    <line x1="150" y1="90" x2="320" y2="20" stroke="var(--ink)" stroke-width="5"/><line x1="320" y1="20" x2="320" y2="80" stroke="var(--muted)"/>
    <rect x="300" y="80" width="40" height="18" fill="var(--hot-soft)" stroke="var(--hot)"/><text x="306" y="114" class="svgmuted">30 kN</text>
    <rect x="30" y="76" width="34" height="22" fill="var(--cold-soft)" stroke="var(--cold)"/><text x="20" y="70" class="svgmuted">W?</text>
    <text x="150" y="146" class="svgtext">tipping edge</text></svg>`; },
  tri(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Triangular roof truss">
    <polygon points="60,120 300,120 180,30" fill="none" stroke="var(--ink)" stroke-width="4"/>${pin(60, 120)}${roller(300, 120)}
    ${arrow(180, 0, 180, 26)}<text x="190" y="16" class="svgmuted">10 kN</text>
    <text x="40" y="118" class="svgtext">A</text><text x="308" y="118" class="svgtext">B</text><text x="186" y="44" class="svgtext">C</text>
    <text x="180" y="146" text-anchor="middle" class="svgmuted">4 m span, 1.5 m high</text></svg>`; },
  zero(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Truss with zero-force members highlighted">
    <polyline points="30,120 330,120" stroke="var(--ink)" stroke-width="4"/><polyline points="90,40 270,40" stroke="var(--ink)" stroke-width="4"/>
    <line x1="30" y1="120" x2="90" y2="40" stroke="var(--ink)" stroke-width="4"/><line x1="330" y1="120" x2="270" y2="40" stroke="var(--ink)" stroke-width="4"/>
    <line x1="90" y1="120" x2="90" y2="40" stroke="var(--muted)" stroke-width="3" stroke-dasharray="6 4"/><line x1="270" y1="120" x2="270" y2="40" stroke="var(--muted)" stroke-width="3" stroke-dasharray="6 4"/>
    <line x1="90" y1="40" x2="180" y2="120" stroke="var(--ink)" stroke-width="4"/><line x1="270" y1="40" x2="180" y2="120" stroke="var(--ink)" stroke-width="4"/>
    <line x1="180" y1="120" x2="180" y2="40" stroke="var(--ink)" stroke-width="4"/>${arrow(180, 120, 180, 146)}
    <text x="20" y="20" class="svgmuted">dashed: zero-force under this load</text></svg>`; },
  pratt(){ const X = k => 30 + k * 75;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Four-panel roof truss cut by a section">
    <line x1="${X(0)}" y1="110" x2="${X(4)}" y2="110" stroke="var(--ink)" stroke-width="4"/><line x1="${X(1)}" y1="35" x2="${X(3)}" y2="35" stroke="var(--ink)" stroke-width="4"/>
    <line x1="${X(0)}" y1="110" x2="${X(1)}" y2="35" stroke="var(--ink)" stroke-width="4"/><line x1="${X(4)}" y1="110" x2="${X(3)}" y2="35" stroke="var(--ink)" stroke-width="4"/>
    ${[1, 2, 3].map(k => `<line x1="${X(k)}" y1="110" x2="${X(k)}" y2="35" stroke="var(--ink)" stroke-width="3"/>`).join('')}
    <line x1="${X(1)}" y1="35" x2="${X(2)}" y2="110" stroke="var(--ink)" stroke-width="3"/><line x1="${X(3)}" y1="35" x2="${X(2)}" y2="110" stroke="var(--ink)" stroke-width="3"/>
    ${[1, 2, 3].map(k => arrow(X(k), 112, X(k), 140, 'var(--hot)', 2)).join('')}
    <line x1="${X(1.5)}" y1="20" x2="${X(1.5)}" y2="130" stroke="var(--cold)" stroke-width="2" stroke-dasharray="6 4"/><text x="${X(1.5) + 4}" y="18" class="svgmuted">cut</text></svg>`; },
  sand(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Triangular sand load on a beam">
    <rect x="30" y="96" width="290" height="10" fill="var(--ink)"/><rect x="320" y="20" width="14" height="110" fill="var(--line)"/>
    <polygon points="30,94 320,94 320,30" fill="var(--hot-soft)" stroke="var(--hot)"/>
    ${arrow(30 + 290 * 2 / 3, 10, 30 + 290 * 2 / 3, 92, 'var(--good)')}<text x="${30 + 290 * 2 / 3 - 70}" y="20" class="svgtext">R at 2L/3</text>
    <text x="270" y="44" class="svgmuted">6 kN/m</text><text x="160" y="128" class="svgmuted">4.5 m</text></svg>`; },
  tsec(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="T-section with centroid">
    <rect x="110" y="16" width="140" height="16" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/>
    <rect x="173" y="32" width="14" height="110" fill="var(--hot-soft)" stroke="var(--hot)" stroke-width="2"/>
    <line x1="90" y1="${142 - 126 * TS_Y / 200}" x2="270" y2="${142 - 126 * TS_Y / 200}" stroke="var(--good)" stroke-dasharray="5 4"/>
    <text x="276" y="${146 - 126 * TS_Y / 200}" class="svgmuted">centroid?</text><text x="256" y="28" class="svgmuted">200 × 20</text><text x="196" y="100" class="svgmuted">20 × 180</text></svg>`; },
  ramp(){ const a = 20 * D2R, x0 = 30, y0 = 130, L = 300, x1 = x0 + L * Math.cos(a), y1 = y0 - L * Math.sin(a);
    const cx = x0 + 170 * Math.cos(a), cy = y0 - 170 * Math.sin(a);
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Crate on an inclined ramp">
    <polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <g transform="rotate(-20 ${cx} ${cy})"><rect x="${cx - 26}" y="${cy - 40}" width="52" height="40" fill="var(--hot-soft)" stroke="var(--hot)" stroke-width="2"/></g>
    ${arrow(cx - 10, cy - 30, cx - 10, cy + 28, 'var(--muted)', 2)}<text x="${cx - 4}" y="${cy + 30}" class="svgmuted">W</text>
    <text x="${x0 + 50}" y="${y0 - 6}" class="svgmuted">20°</text><text x="20" y="20" class="svgtext">μs = 0.3</text></svg>`; },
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
window.COURSES['statics'] = {
  id:'statics', title:'Statics', field:'Structural engineering',
  blurb:'Build a festival stage from day one to load-out: forces and resultants, cables and pulleys, moments, beam and crane equilibrium, trusses, distributed loads, centroids and friction.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
