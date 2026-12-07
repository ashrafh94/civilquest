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

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (19–36): three more per chapter ----
const X3 = {T:2.6, v:[3, 4, 12]};                                        // kN, m (anchor to tower top)
const X3_L = Math.hypot(...X3.v), X3_Fz = X3.T * X3.v[2] / X3_L, X3_thz = deg(Math.acos(X3.v[2] / X3_L));
const DOT = {u1:[3, 4, 0], u2:[0, 4, 3], F:500};
const DOT_c = (DOT.u1[0] * DOT.u2[0] + DOT.u1[1] * DOT.u2[1] + DOT.u1[2] * DOT.u2[2]) / 25, DOT_th = deg(Math.acos(DOT_c));
const BT = {W:1.8, n:4, lift:2};                                         // kN, rope segments on moving block, m
const SR = {W:800, a:25};                                                 // N, degrees
const CRS = {r:[2, 0, 4], F:[0, 300, 0]};                                 // m, N
const CRS_M = [CRS.r[1] * CRS.F[2] - CRS.r[2] * CRS.F[1], CRS.r[2] * CRS.F[0] - CRS.r[0] * CRS.F[2], CRS.r[0] * CRS.F[1] - CRS.r[1] * CRS.F[0]];
const CRS_MAG = Math.hypot(...CRS_M);
const FC = {F:5, h:3.5, M2:10};                                           // kN, m, kN·m
const SPK = [[0, 4], [3, 6], [7, 2], [10, 8]];                            // m, kN
const SPK_R = SPK.reduce((s, [, F]) => s + F, 0), SPK_X = SPK.reduce((s, [x, F]) => s + x * F, 0) / SPK_R;
const OH = {w:3, L:8, b:6, P:5};                                          // kN/m over full length, m, support B at m, kN at tip
const OH_RB = (OH.w * OH.L * OH.L / 2 + OH.P * OH.L) / OH.b, OH_RA = OH.w * OH.L + OH.P - OH_RB;
const BOOM = {L:4, h:3, P:6};                                             // m, m, kN
const BOOM_s = BOOM.h / Math.hypot(BOOM.L, BOOM.h), BOOM_c = BOOM.L / Math.hypot(BOOM.L, BOOM.h);
const BOOM_T = BOOM.P / BOOM_s, BOOM_Ax = BOOM_T * BOOM_c;
const JT = {P:12, a:30};                                                  // kN, degrees
const JT_CB = JT.P / sin(JT.a), JT_CA = JT_CB * cos(JT.a);
const CUT = {F:150, a:400, b:25};                                         // N, mm, mm
const TRAP = {w1:2, w2:5, L:6};                                           // kN/m, kN/m, m
const TRAP_R = (TRAP.w1 + TRAP.w2) / 2 * TRAP.L;
const TRAP_X = (TRAP.w1 * TRAP.L * TRAP.L / 2 + (TRAP.w2 - TRAP.w1) * TRAP.L / 2 * (2 * TRAP.L / 3)) / TRAP_R;
const PL = {b:300, t:20, d:160};                                          // mm, mm, mm
const PL_Iflat = PL.b * PL.t ** 3 / 12, PL_Iedge = PL.t * PL.b ** 3 / 12, PL_Ibu = 2 * (PL_Iflat + PL.b * PL.t * PL.d ** 2);
const BOL = {mu:0.25, turns:2, T2:5000};                                  // -, full turns, N
const BOL_E = Math.exp(BOL.mu * 2 * Math.PI * BOL.turns), BOL_T1 = BOL.T2 / BOL_E;
const fx = (v, d = 2) => (+v).toFixed(d);

LEVELS.push(
  // ===== 1. Forces as vectors =====
  {id:19, ch:'vec', art:'x_space', name:'Guy wire in 3D', tag:'Calculation',
   tagline:'Day 2: the delay tower goes up',
   brief:`The sound delay tower needs a guy wire. It runs from the tower top down to a ground anchor. From the anchor, the tower top is ${X3.v[0]} m east, ${X3.v[1]} m north and ${X3.v[2]} m up. Rana tensions the wire to ${X3.T} kN.`,
   facts:[[`${X3.v.join(', ')} m`,'x, y, z from anchor to top'],[`${X3.T} kN`,'wire tension']],
   steps:[
    {type:'num', key:'sx_3dL', title:'Wire length', unit:'m',
     prompt:'How long is the guy wire?', eq:'L = √(x² + y² + z²)', answer:X3_L, rel:0.01,
     traps:[{id:'sx_3dsum', v:X3.v[0] + X3.v[1] + X3.v[2], lab:'Added coordinate distances instead of using Pythagoras in 3D', msg:'Coordinates are perpendicular. Square, add and take the root.'}],
     hint:'3² + 4² + 12² is a perfect square.'},
    {type:'num', key:'sx_3dFz', title:'Vertical component', unit:'kN',
     prompt:'What is the vertical (z) component of the wire tension?', eq:'F<sub>z</sub> = T · z / L', answer:X3_Fz, rel:0.01,
     traps:[{id:'sx_3dFzsum', v:X3.T * X3.v[2] / (X3.v[0] + X3.v[1] + X3.v[2]), lab:'Built a unit vector from the sum of coordinates instead of the length', msg:'The unit vector divides each coordinate by the true length, 13 m.'},
            {id:'sx_3dFzT', v:X3.T, lab:'Took the whole tension as the vertical component', msg:'Only part of the tension acts vertically. Multiply by the direction cosine z/L.'}],
     hint:'Direction cosine cos γ = z / L.'},
    {type:'num', key:'sx_3dth', title:'Angle from vertical', unit:'°',
     prompt:'What angle does the wire make with the vertical z-axis?', eq:'γ = cos⁻¹(z / L)', answer:X3_thz, abs:0.3,
     traps:[{id:'sx_3dcomp', v:90 - X3_thz, abs:0.3, lab:'Gave the angle from the ground instead of from the axis asked', msg:'That is the angle above the ground. The question asks for the angle from the vertical.'}],
     hint:'cos γ = 12/13.'}],
   debrief:`The wire is ${fx(X3_L, 1)} m long and pulls down on the tower top with ${fx(X3_Fz)} kN vertically. In 3D, build the unit vector from the coordinates divided by the true length.`},

  {id:20, ch:'vec', art:'x_space', name:'Angle between two cables', tag:'Calculation',
   tagline:'The dot product earns its keep',
   brief:`Two cables leave the same anchor ring. Cable 1 points along (3, 4, 0) and cable 2 along (0, 4, 3), both in metres. Cable 1 pulls with ${DOT.F} N. The riggers want the angle between the cables and how much of cable 1’s pull acts along cable 2.`,
   facts:[['(3, 4, 0)','cable 1 direction'],['(0, 4, 3)','cable 2 direction'],[`${DOT.F} N`,'cable 1 force']],
   steps:[
    {type:'num', key:'sx_dot', title:'Dot product of unit vectors', unit:'(no units)',
     prompt:'Both direction vectors have length 5. What is u₁ · u₂?', eq:'u₁·u₂ = (x₁x₂ + y₁y₂ + z₁z₂) / (|a||b|)', answer:DOT_c, abs:0.005,
     traps:[{id:'sx_dotraw', v:16, abs:0.05, lab:'Forgot to divide by the vector lengths in the dot product', msg:'16 is a·b. Divide by 5 × 5 to get the unit-vector product.'}],
     hint:'0 + 16 + 0, then divide by 25.'},
    {type:'num', key:'sx_dotth', title:'Angle between the cables', unit:'°',
     prompt:'What is the angle between the cables?', eq:'θ = cos⁻¹(u₁·u₂)', answer:DOT_th, abs:0.3,
     traps:[{id:'sx_dot90', v:90 - DOT_th, abs:0.3, lab:'Used the complement of the angle from the dot product', msg:'cos⁻¹ gives the angle directly. No need to subtract from 90°.'}],
     hint:'cos⁻¹ 0.64.'},
    {type:'num', key:'sx_dotproj', title:'Projection on cable 2', unit:'N',
     prompt:'What component of cable 1’s force acts along cable 2’s line?', eq:'F<sub>∥</sub> = F (u₁·u₂)', answer:DOT.F * DOT_c, rel:0.01,
     traps:[{id:'sx_dotdiv', v:DOT.F / DOT_c, lab:'Divided by the cosine instead of multiplying for a projection', msg:'A projection is always smaller than the force. Multiply by cos θ.'}],
     hint:'Multiply the force by the dot product you found.'}],
   debrief:`The cables are ${fx(DOT_th, 1)}° apart and ${fx(DOT.F * DOT_c, 0)} N of cable 1 acts along cable 2. The dot product gives angles and projections in one line.`},

  {id:21, ch:'vec', art:'vec', name:'Vector toolkit', tag:'Concepts',
   tagline:'Which operation for which job?',
   brief:'Rana wants the crew’s new engineer to explain the vector tools before the 3D rigging plan is signed off.',
   facts:[['·','dot product'],['×','cross product'],['1','length of a unit vector']],
   steps:[
    {type:'match', key:'sx_vtmatch', title:'What comes out?',
     prompt:'Match each operation with its result.', choices:['Scalar','Vector'],
     items:[{t:'Dot product of two forces', ans:'Scalar'},{t:'Cross product r × F', ans:'Vector'},{t:'Magnitude of a force', ans:'Scalar'},{t:'Unit vector along a cable', ans:'Vector'}],
     okMsg:'Right. Dot products and magnitudes are scalars; cross products and unit vectors are vectors.', lab:'Confused scalar and vector results of vector operations'},
    {type:'multi', key:'sx_vtcos', title:'Direction cosines',
     prompt:'A force has direction angles α, β, γ with the x, y and z axes. Which statements are true?',
     options:[{t:'cos²α + cos²β + cos²γ = 1', ok:true},{t:'The direction cosines are the components of the unit vector', ok:true},{t:'α + β + γ = 180°', ok:false, lab:'Thought direction angles add up like angles in a triangle'},{t:'F<sub>x</sub> = F cos α', ok:true}],
     okMsg:'Right. Direction cosines are the unit vector’s components, so their squares sum to 1.', missLab:'Missed properties of direction cosines'},
    {type:'choice', key:'sx_vtperp', title:'Perpendicular check',
     prompt:'Two cables have u₁ · u₂ = 0. What does that tell you?',
     options:[{t:'They are perpendicular', r:'ok', msg:'Right. cos 90° = 0.'},
      {t:'They are parallel', r:'bad', lab:'Thought a zero dot product means parallel vectors', msg:'Parallel unit vectors give a dot product of ±1.'},
      {t:'One of them carries no force', r:'bad', lab:'Read a zero dot product as zero force', msg:'Unit vectors always have length 1. A zero dot product is about the angle.'}]}],
   debrief:'Use the dot product for angles and projections, the cross product for moments, and unit vectors to point a known force along a known line.'},

  // ===== 2. Particle equilibrium =====
  {id:22, ch:'part', art:'x_pulley', name:'Block and tackle', tag:'Calculation',
   tagline:'Four ropes, a quarter of the pull',
   brief:`A ${BT.W} kN speaker cabinet has to go up ${BT.lift} m onto the wing platform. The crew rig a block and tackle with ${BT.n} rope segments holding the moving block. Ignore pulley friction.`,
   facts:[[`${BT.W} kN`,'cabinet'],[`${BT.n}`,'segments on moving block'],[`${BT.lift} m`,'lift height']],
   steps:[
    {type:'num', key:'sx_btP', title:'Pull on the rope', unit:'kN',
     prompt:'What pull must the crew apply to hold the cabinet steady?', eq:'n·T = W', answer:BT.W / BT.n, rel:0.01,
     traps:[{id:'sx_bt2', v:BT.W / 2, lab:'Counted only two rope segments on a multi-sheave block', msg:'Every segment touching the moving block carries the same tension. There are four.'},
            {id:'sx_bt3', v:BT.W / 3, lab:'Missed one supporting rope segment', msg:'Count every segment that pulls up on the moving block: four.'}],
     hint:'Draw a free-body diagram of the moving block.'},
    {type:'num', key:'sx_btL', title:'Rope pulled through', unit:'m',
     prompt:'How much rope must the crew pull to lift the cabinet 2 m?', eq:'L = n · h', answer:BT.n * BT.lift, rel:0.01,
     traps:[{id:'sx_btLh', v:BT.lift, lab:'Thought a pulley system saves force without costing extra rope', msg:'Work in equals work out: a quarter of the force means four times the distance.'},
            {id:'sx_btLq', v:BT.lift / BT.n, lab:'Divided the lift by the mechanical advantage', msg:'The rope moves further than the load, not less.'}],
     hint:'Each of the four segments shortens by 2 m.'},
    {type:'choice', key:'sx_btreal', title:'Real pulleys',
     prompt:'On site, the crew measures a pull a bit higher than your answer. Why?',
     options:[{t:'Sheave friction and rope bending add resistance', r:'ok', msg:'Right. Real blocks are 85–95% efficient per sheave.'},
      {t:'The cabinet weighs more when it is moving at constant speed', r:'bad', lab:'Thought constant-speed motion adds weight', msg:'At constant speed the forces still balance. The extra comes from friction.'},
      {t:'Your answer must be wrong', r:'mid', lab:'Distrusted an ideal model rather than explaining losses', msg:'The ideal answer is right for frictionless pulleys. Friction explains the gap.'}]}],
   debrief:`Each of the ${BT.n} segments carries ${fx(BT.W / BT.n)} kN, but the crew pulls ${BT.n * BT.lift} m of rope. Mechanical advantage trades force for distance.`},

  {id:23, ch:'part', art:'x_slope', name:'Hold the crate on the ramp', tag:'Calculation',
   tagline:'Smooth ramp, rope along the slope',
   brief:`A ${SR.W} N road case sits on a smooth (frictionless) loading ramp at ${SR.a}°. A crew member holds it with a rope parallel to the ramp.`,
   facts:[[`${SR.W} N`,'road case'],[`${SR.a}°`,'ramp angle'],['smooth','no friction']],
   steps:[
    {type:'num', key:'sx_srT', title:'Rope tension', unit:'N',
     prompt:'Take axes along and across the ramp. What is the rope tension?', eq:'T = W sin θ', answer:SR.W * sin(SR.a), rel:0.01,
     traps:[{id:'sx_srcos', v:SR.W * cos(SR.a), lab:'Used cosine for the weight component along a slope', msg:'Along the slope, the weight component is W sin θ. W cos θ presses into the ramp.'},
            {id:'sx_srW', v:SR.W, lab:'Took the full weight as the rope force on a slope', msg:'The ramp carries part of the weight. Only W sin θ acts along the slope.'}],
     hint:'Resolve the weight along the slope.'},
    {type:'num', key:'sx_srN', title:'Normal force', unit:'N',
     prompt:'What normal force does the ramp exert on the case?', eq:'N = W cos θ', answer:SR.W * cos(SR.a), rel:0.01,
     traps:[{id:'sx_srNsin', v:SR.W * sin(SR.a), lab:'Swapped sine and cosine on an inclined plane', msg:'Perpendicular to the ramp, the weight component is W cos θ.'}],
     hint:'Resolve the weight perpendicular to the slope.'},
    {type:'num', key:'sx_srH', title:'Horizontal rope instead', unit:'N',
     prompt:'If the rope were horizontal instead of along the ramp, what tension would hold the case?', eq:'T cos θ = W sin θ', answer:SR.W * Math.tan(SR.a * D2R), rel:0.01,
     traps:[{id:'sx_srHsame', v:SR.W * sin(SR.a), lab:'Assumed rope direction does not change the tension needed', msg:'A horizontal rope only partly pulls along the slope, so it must pull harder.'}],
     hint:'Balance forces along the slope: the rope’s component along the slope is T cos θ.'}],
   debrief:`Along the slope the rope needs ${fx(SR.W * sin(SR.a), 0)} N. A horizontal rope needs ${fx(SR.W * Math.tan(SR.a * D2R), 0)} N, because only part of its pull acts up the slope.`},

  {id:24, ch:'part', art:'fbd', name:'Three-force check', tag:'Concepts',
   tagline:'What a free body tells you',
   brief:'Before the next lift, Rana quizzes you on the rules that make free-body diagrams quick and safe.',
   facts:[['2','equations for a 2D particle'],['3','equations for a 3D particle']],
   steps:[
    {type:'match', key:'sx_tfmatch', title:'Force from each connection',
     prompt:'Match each connection to the force it puts on the particle.', choices:['Pulls along its line','Pushes perpendicular to the surface','Force depends on stretch'],
     items:[{t:'Cable', ans:'Pulls along its line'},{t:'Smooth surface', ans:'Pushes perpendicular to the surface'},{t:'Spring', ans:'Force depends on stretch'},{t:'Rope over a pulley', ans:'Pulls along its line'}],
     okMsg:'Right. Cables only pull, smooth surfaces only push normally, and springs follow F = kx.', lab:'Mixed up the forces from cables, surfaces and springs'},
    {type:'choice', key:'sx_tfconc', title:'Three forces',
     prompt:'A ring is held in equilibrium by exactly three non-parallel forces. What must be true?',
     options:[{t:'Their lines of action meet at one point', r:'ok', msg:'Right. Three non-parallel forces in equilibrium are concurrent.'},
      {t:'They are equal in size', r:'bad', lab:'Thought forces in equilibrium must be equal', msg:'They need to sum to zero, not be equal.'},
      {t:'They are 120° apart', r:'bad', lab:'Thought three balanced forces must be evenly spaced', msg:'Only equal forces sit 120° apart. Unequal forces form a closed triangle.'}]},
    {type:'num', key:'sx_tfunk', title:'How many unknowns?', unit:'unknowns',
     prompt:'For a particle in 3D, what is the maximum number of unknown forces you can solve for?', eq:'ΣF<sub>x</sub> = ΣF<sub>y</sub> = ΣF<sub>z</sub> = 0', answer:3, abs:0.01,
     traps:[{id:'sx_tf2', v:2, abs:0.01, lab:'Used the 2D equation count for a 3D particle', msg:'In 3D you have three force equations.'},{id:'sx_tf6', v:6, abs:0.01, lab:'Counted moment equations for a particle', msg:'A particle has no size, so moment equations add nothing.'}],
     hint:'One force equation per axis.'}],
   debrief:'Three non-parallel forces in equilibrium meet at a point and form a closed triangle. A 2D particle gives two equations, a 3D particle three.'},

  // ===== 3. Moments and couples =====
  {id:25, ch:'mom', art:'x_space', name:'Moment in 3D', tag:'Calculation',
   tagline:'The cross product, row by row',
   brief:`A rope pulls on the corner of the scaffold tower. Measured from the base O, the corner is at r = (${CRS.r.join(', ')}) m and the rope force is F = (${CRS.F.join(', ')}) N.`,
   facts:[[`(${CRS.r.join(', ')}) m`,'position vector r'],[`(${CRS.F.join(', ')}) N`,'force F']],
   steps:[
    {type:'num', key:'sx_crMx', title:'Moment about x', unit:'N·m',
     prompt:'What is M<sub>x</sub>? Keep the sign.', eq:'M<sub>x</sub> = r<sub>y</sub>F<sub>z</sub> − r<sub>z</sub>F<sub>y</sub>', answer:CRS_M[0], rel:0.01,
     traps:[{id:'sx_crMxs', v:-CRS_M[0], lab:'Reversed the order of terms in a cross product', msg:'The sign flips if you swap the order. M<sub>x</sub> = r<sub>y</sub>F<sub>z</sub> − r<sub>z</sub>F<sub>y</sub>.'}],
     hint:'0 × 0 − 4 × 300.'},
    {type:'num', key:'sx_crMz', title:'Moment about z', unit:'N·m',
     prompt:'What is M<sub>z</sub>?', eq:'M<sub>z</sub> = r<sub>x</sub>F<sub>y</sub> − r<sub>y</sub>F<sub>x</sub>', answer:CRS_M[2], rel:0.01,
     traps:[{id:'sx_crMzs', v:-CRS_M[2], lab:'Got the sign of a cross-product component backwards', msg:'Check the order: r<sub>x</sub>F<sub>y</sub> − r<sub>y</sub>F<sub>x</sub>.'}],
     hint:'2 × 300 − 0.'},
    {type:'num', key:'sx_crM', title:'Size of the moment', unit:'N·m',
     prompt:'What is the magnitude of the moment about O?', eq:'|M| = √(M<sub>x</sub>² + M<sub>y</sub>² + M<sub>z</sub>²)', answer:CRS_MAG, rel:0.01,
     traps:[{id:'sx_crMadd', v:Math.abs(CRS_M[0]) + Math.abs(CRS_M[2]), lab:'Added moment components instead of combining them as a vector', msg:'Moment components are perpendicular. Use Pythagoras.'}],
     hint:'M<sub>y</sub> is zero here.'}],
   debrief:`M = (${CRS_M.join(', ')}) N·m, about ${fx(CRS_MAG, 0)} N·m in size. The cross product handles the geometry for you, as long as the order is r × F.`},

  {id:26, ch:'mom', art:'x_couple', name:'Move the wind load', tag:'Calculation',
   tagline:'Force-couple systems',
   brief:`Wind pushes the backdrop with a resultant of ${FC.F} kN acting horizontally ${FC.h} m above the base O. The structural checker wants an equivalent force and couple at O.`,
   facts:[[`${FC.F} kN`,'wind resultant'],[`${FC.h} m`,'height above O']],
   steps:[
    {type:'num', key:'sx_fcM', title:'Couple at the base', unit:'kN·m',
     prompt:'Move the wind force down to O. What couple must you add?', eq:'M = F · d', answer:FC.F * FC.h, rel:0.01,
     traps:[{id:'sx_fcdiv', v:FC.F / FC.h, lab:'Divided force by distance for a moment', msg:'A moment is force times perpendicular distance.'}],
     hint:'The couple equals the moment the force had about O.'},
    {type:'choice', key:'sx_fcF', title:'The force at O',
     prompt:'What force acts at O in the equivalent system?',
     options:[{t:'The same 5 kN, horizontal, same direction', r:'ok', msg:'Right. Moving a force keeps its size and direction; only a couple is added.'},
      {t:'No force, just the couple', r:'bad', lab:'Thought a force-couple system drops the force', msg:'The force stays. The couple replaces the effect of moving it.'},
      {t:'A force reduced by the height ratio', r:'bad', lab:'Thought moving a force changes its magnitude', msg:'The force is unchanged. Only its line of action moves.'}]},
    {type:'num', key:'sx_fcd', title:'Back to a single force', unit:'m',
     prompt:`Another panel has ${FC.F} kN at O plus a ${FC.M2} kN·m couple. How high above O would a single equivalent ${FC.F} kN force act?`, eq:'d = M / F', answer:FC.M2 / FC.F, rel:0.01,
     traps:[{id:'sx_fcdx', v:FC.M2 * FC.F, lab:'Multiplied a moment by a force to get a distance', msg:'Distance is moment divided by force.'}],
     hint:'Reverse the move: d = M/F.'}],
   debrief:`The wind is equivalent to ${FC.F} kN at the base plus a ${fx(FC.F * FC.h, 1)} kN·m couple. Any force can move if you add the couple it would have caused.`},

  {id:27, ch:'mom', art:'x_couple', name:'Balance the speaker truss', tag:'Calculation',
   tagline:'Where does the resultant act?',
   brief:'A 10 m truss carries four speaker clusters. The motor hoist will lift it from one point, and the truss has to hang level.',
   facts:SPK.map(([x, F]) => [`${F} kN`, `at ${x} m`]),
   steps:[
    {type:'num', key:'sx_spR', title:'Total load', unit:'kN',
     prompt:'What is the resultant of the four loads?', eq:'R = ΣF', answer:SPK_R, rel:0.01,
     traps:[{id:'sx_spavg', v:SPK_R / 4, lab:'Averaged parallel forces instead of adding them', msg:'Parallel forces add directly. The resultant is the sum.'}],
     hint:'Add them up.'},
    {type:'num', key:'sx_spX', title:'Hoist point', unit:'m',
     prompt:'How far from the left end should the hoist attach for the truss to hang level?', eq:'x̄ = Σ(F·x) / ΣF', answer:SPK_X, rel:0.01,
     traps:[{id:'sx_spmid', v:5, lab:'Placed the resultant at the middle of the span regardless of the loads', msg:'Only equal loads would balance at mid-span. Take moments.'},
            {id:'sx_spsum', v:SPK.reduce((s, [x, F]) => s + x * F, 0), lab:'Forgot to divide the moment sum by the total force', msg:'That is ΣF·x in kN·m. Divide by the total load.'}],
     hint:'0 × 4 + 3 × 6 + 7 × 2 + 10 × 8, then divide by 20.'},
    {type:'choice', key:'sx_spwhy', title:'Why there?',
     prompt:'Why does the truss hang level when lifted at x̄?',
     options:[{t:'The loads have zero net moment about that point', r:'ok', msg:'Right. With no net moment about the hoist, nothing rotates.'},
      {t:'It is where the heaviest cluster is', r:'bad', lab:'Thought the resultant acts at the largest load', msg:'The heaviest load pulls x̄ toward it, but every load matters.'},
      {t:'Equal weight sits on each side', r:'mid', lab:'Balanced weights rather than moments', msg:'Close, but it is moments that balance, not weights.'}]}],
   debrief:`The ${SPK_R} kN resultant acts ${fx(SPK_X, 1)} m from the left end. Hang the truss there and it stays level.`},

  // ===== 4. Rigid-body equilibrium =====
  {id:28, ch:'rb', art:'x_beam2', name:'The overhanging deck', tag:'Calculation',
   tagline:'Load beyond the support',
   brief:`The front-of-stage deck beam is ${OH.L} m long. It rests on a pin at A (x = 0) and a roller at B (x = ${OH.b} m), so it overhangs ${OH.L - OH.b} m. It carries ${OH.w} kN/m along its whole length and a ${OH.P} kN camera at the tip.`,
   facts:[[`${OH.w} kN/m`,'over 8 m'],[`${OH.P} kN`,'at the tip'],[`${OH.b} m`,'A to B']],
   steps:[
    {type:'num', key:'sx_ohRB', title:'Reaction at B', unit:'kN',
     prompt:'Take moments about A. What is the reaction at B?', eq:'R<sub>B</sub>·6 = w·L·(L/2) + P·L', answer:OH_RB, rel:0.01,
     traps:[{id:'sx_ohhalf', v:(OH.w * OH.L + OH.P) / 2, lab:'Split the total load equally between supports despite an overhang', msg:'The supports are not symmetric about the load. Take moments.'},
            {id:'sx_ohspan', v:(OH.w * OH.b * OH.b / 2) / OH.b, lab:'Ignored the load on the overhang', msg:'The overhang load and the camera both push down on B.'}],
     hint:'The UDL resultant is 24 kN at 4 m.'},
    {type:'num', key:'sx_ohRA', title:'Reaction at A', unit:'kN',
     prompt:'What is the vertical reaction at A?', eq:'R<sub>A</sub> = ΣF − R<sub>B</sub>', answer:OH_RA, rel:0.01,
     traps:[{id:'sx_ohRAn', v:-OH_RA, lab:'Lost the sign when solving for a support reaction', msg:'R<sub>A</sub> comes out positive (upward) here.'}],
     hint:'Total load is 29 kN.'},
    {type:'choice', key:'sx_ohlift', title:'Heavier camera',
     prompt:'The director wants a much heavier camera crane at the tip. What could happen at A?',
     options:[{t:'R<sub>A</sub> could turn negative, so A must be tied down', r:'ok', msg:'Right. The overhang lever lifts the far end; uplift needs a hold-down.'},
      {t:'A just carries more downward load', r:'bad', lab:'Missed uplift at the back support of an overhang', msg:'A tip load beyond B lifts A, reducing its reaction.'},
      {t:'Nothing changes at A', r:'bad', lab:'Thought a tip load only affects the nearer support', msg:'Taking moments about B shows A’s reaction falls as P rises.'}]}],
   debrief:`B carries ${fx(OH_RB)} kN and A ${fx(OH_RA)} kN. Overhang loads lift the far support, so check for uplift.`},

  {id:29, ch:'rb', art:'x_beam2', name:'Boom and cable', tag:'Calculation',
   tagline:'A sign arm off the tower',
   brief:`A ${BOOM.L} m horizontal boom is pinned to the tower at A. A cable runs from its tip back to the tower ${BOOM.h} m above A. A ${BOOM.P} kN sign hangs at the tip. Ignore the boom’s weight.`,
   facts:[[`${BOOM.L} m`,'boom'],[`${BOOM.h} m`,'cable anchor above A'],[`${BOOM.P} kN`,'sign at tip']],
   steps:[
    {type:'num', key:'sx_bmT', title:'Cable tension', unit:'kN',
     prompt:'Take moments about A. What is the cable tension?', eq:'T sin θ · L = P · L', answer:BOOM_T, rel:0.01,
     traps:[{id:'sx_bmcos', v:BOOM.P / BOOM_c, lab:'Used the horizontal component of the cable for a vertical balance', msg:'The cable’s vertical component is T sin θ, with sin θ = 3/5.'},
            {id:'sx_bmP', v:BOOM.P, lab:'Assumed cable tension equals the hanging load', msg:'The cable is inclined, so it must pull harder than the load.'}],
     hint:'The cable forms a 3-4-5 triangle.'},
    {type:'num', key:'sx_bmAx', title:'Horizontal pin force', unit:'kN',
     prompt:'What horizontal force does the pin at A carry?', eq:'A<sub>x</sub> = T cos θ', answer:BOOM_Ax, rel:0.01,
     traps:[{id:'sx_bmAxs', v:BOOM_T * BOOM_s, lab:'Swapped components of an inclined cable force', msg:'Horizontal is T cos θ, with cos θ = 4/5.'}],
     hint:'ΣF<sub>x</sub> = 0.'},
    {type:'choice', key:'sx_bmtwo', title:'What is the boom doing?',
     prompt:'With no weight of its own and load only at the ends, what does the boom carry?',
     options:[{t:'Pure axial compression', r:'ok', msg:'Right. It is a two-force member pushed between the cable and the pin.'},
      {t:'Pure tension', r:'bad', lab:'Read the boom force direction backwards', msg:'The cable pulls the tip toward the tower, so the boom is squeezed.'},
      {t:'Mainly bending', r:'mid', lab:'Missed that a pinned, end-loaded member is a two-force member', msg:'All loads meet at its ends, so it only carries axial force.'}]}],
   debrief:`The cable pulls with ${fx(BOOM_T)} kN and the boom pushes the pin with ${fx(BOOM_Ax)} kN. End-loaded pinned members carry axial force only.`},

  {id:30, ch:'rb', art:'x_beam2', name:'Supports and determinacy', tag:'Concepts',
   tagline:'Count before you calculate',
   brief:'The structural checker sends back two sketches marked “indeterminate?”. Rana asks you to explain what that means before you redesign the supports.',
   facts:[['3','equilibrium equations in 2D'],['6','in 3D']],
   steps:[
    {type:'match', key:'sx_sdmatch', title:'Unknowns per support',
     prompt:'How many reaction unknowns does each 2D support give?', choices:['1','2','3'],
     items:[{t:'Roller', ans:'1'},{t:'Pin', ans:'2'},{t:'Fixed end', ans:'3'},{t:'Cable', ans:'1'},{t:'Smooth surface', ans:'1'}],
     okMsg:'Right. Each support provides one reaction for every motion it stops.', lab:'Miscounted reactions at a support'},
    {type:'multi', key:'sx_sddet', title:'Which beams are determinate?',
     prompt:'Select every 2D beam you can solve with statics alone.',
     options:[{t:'Pin at one end, roller at the other', ok:true},{t:'Fixed at one end, free at the other', ok:true},{t:'Pins at both ends', ok:false, lab:'Missed the extra unknown with two pins'},{t:'Fixed at one end, roller at the other', ok:false, lab:'Missed the extra unknown of a propped cantilever'}],
     okMsg:'Right. Three unknowns, three equations. Two pins or a propped cantilever give four.', missLab:'Missed which support layouts are statically determinate'},
    {type:'choice', key:'sx_sdroll', title:'Why a roller?',
     prompt:'Why does the long stage beam sit on a roller at one end?',
     options:[{t:'It lets the beam expand in the desert heat without building up force', r:'ok', msg:'Right. A pin at both ends would restrain thermal expansion.'},
      {t:'Rollers are stronger than pins', r:'bad', lab:'Thought rollers are stronger supports', msg:'A roller carries fewer reactions, not more.'},
      {t:'So the beam can be moved later', r:'bad', lab:'Confused a roller support with a movable structure', msg:'The roller allows small horizontal movement only.'}]}],
   debrief:'Pins give two reactions, rollers one, fixed ends three. With three unknowns and three equations, the beam is determinate.'},

  // ===== 5. Trusses =====
  {id:31, ch:'truss', art:'x_truss2', name:'The lighting boom joint', tag:'Calculation',
   tagline:'Two members, one load',
   brief:`A small wall-mounted truss holds a ${JT.P} kN light at joint C. Member CA is horizontal back to the wall. Member CB rises from C to the wall at ${JT.a}° above horizontal.`,
   facts:[[`${JT.P} kN`,'at C'],[`${JT.a}°`,'member CB']],
   steps:[
    {type:'num', key:'sx_jtCB', title:'Force in CB', unit:'kN',
     prompt:'Use joint C. What is the force in CB?', eq:'F<sub>CB</sub> sin 30° = P', answer:JT_CB, rel:0.01,
     traps:[{id:'sx_jtcos', v:JT.P / cos(JT.a), lab:'Used cosine for the vertical component of an inclined member', msg:'The angle is from horizontal, so the vertical part is F sin θ.'},
            {id:'sx_jtP', v:JT.P, lab:'Assumed the inclined member carries exactly the load', msg:'An inclined member needs more force than the load to give the vertical component.'}],
     hint:'Only CB has a vertical component.'},
    {type:'num', key:'sx_jtCA', title:'Force in CA', unit:'kN',
     prompt:'What is the size of the force in CA?', eq:'F<sub>CA</sub> = F<sub>CB</sub> cos 30°', answer:JT_CA, rel:0.01,
     traps:[{id:'sx_jtCAs', v:JT_CB * sin(JT.a), lab:'Swapped sine and cosine for the horizontal component', msg:'Horizontal component: F<sub>CB</sub> cos 30°.'}],
     hint:'ΣF<sub>x</sub> = 0 at C.'},
    {type:'choice', key:'sx_jtTC', title:'Tension or compression?',
     prompt:'Which member is in compression?',
     options:[{t:'CA, the horizontal member', r:'ok', msg:'Right. CB hangs C up from above (tension) and CA pushes it out from the wall (compression).'},
      {t:'CB, the inclined member', r:'bad', lab:'Mixed up tension and compression in a bracket truss', msg:'CB pulls up toward the wall, so it is in tension.'},
      {t:'Both', r:'bad', lab:'Assumed every truss member is in compression', msg:'Their horizontal components must cancel, so one pulls and one pushes.'}]}],
   debrief:`CB carries ${fx(JT_CB, 1)} kN tension and CA ${fx(JT_CA, 1)} kN compression. Start with a joint that has only two unknowns.`},

  {id:32, ch:'truss', art:'x_truss2', name:'Bolt cutters', tag:'Calculation',
   tagline:'Frames and machines',
   brief:`Someone lost the padlock key for the cable store. You grab the bolt cutters. You squeeze the handles with ${CUT.F} N at ${CUT.a} mm from the pivot, and the blades bite ${CUT.b} mm from the pivot.`,
   facts:[[`${CUT.F} N`,'hand force'],[`${CUT.a} mm`,'handle arm'],[`${CUT.b} mm`,'blade arm']],
   steps:[
    {type:'num', key:'sx_ctF', title:'Blade force', unit:'N',
     prompt:'Take moments about the pivot for one handle. What force do the blades apply?', eq:'F<sub>b</sub> · b = F · a', answer:CUT.F * CUT.a / CUT.b, rel:0.01,
     traps:[{id:'sx_ctinv', v:CUT.F * CUT.b / CUT.a, lab:'Inverted the lever ratio', msg:'The long handle multiplies your force. The blade force is bigger, not smaller.'}],
     hint:'150 × 400 / 25.'},
    {type:'num', key:'sx_ctMA', title:'Mechanical advantage', unit:'×',
     prompt:'What is the mechanical advantage?', eq:'MA = F<sub>b</sub> / F', answer:CUT.a / CUT.b, rel:0.01,
     traps:[{id:'sx_ctMAinv', v:CUT.b / CUT.a, lab:'Gave the lever ratio upside down', msg:'MA is output over input, here larger than 1.'}],
     hint:'Ratio of arms.'},
    {type:'choice', key:'sx_ctframe', title:'Truss or frame?',
     prompt:'Why can’t you analyse the cutters with the method of joints?',
     options:[{t:'The handles carry forces at more than two points, so they bend', r:'ok', msg:'Right. Frames and machines have multiforce members; analyse each member as a rigid body.'},
      {t:'There are no pins', r:'bad', lab:'Thought frames have no pinned connections', msg:'There are pins. The issue is members loaded at three or more points.'},
      {t:'It is too small to count as a structure', r:'bad', lab:'Linked the analysis method to size', msg:'Size doesn’t matter. Multiforce members do.'}]}],
   debrief:`The blades bite with ${fx(CUT.F * CUT.a / CUT.b, 0)} N, a mechanical advantage of ${CUT.a / CUT.b}. Machines use multiforce members, so take each part as a rigid body.`},

  {id:33, ch:'truss', art:'zero', name:'Is it a truss?', tag:'Concepts',
   tagline:'Stability and counting',
   brief:'The roof supplier sends three truss layouts. Rana wants to know which can be solved by statics before anyone orders steel.',
   facts:[['m + r = 2j','determinate plane truss'],['j','number of joints']],
   steps:[
    {type:'num', key:'sx_trm', title:'How many members?', unit:'members',
     prompt:'A plane truss has 8 joints and is supported by a pin and a roller (3 reactions). How many members make it just determinate?', eq:'m = 2j − r', answer:13, abs:0.01,
     traps:[{id:'sx_trm16', v:16, abs:0.01, lab:'Forgot to subtract the reactions in the truss count', msg:'Use m + r = 2j, so m = 16 − 3.'}],
     hint:'2 × 8 − 3.'},
    {type:'match', key:'sx_trclass', title:'Classify each truss',
     prompt:'Each truss is properly supported (r = 3). Classify it.', choices:['Determinate','Indeterminate','Unstable'],
     items:[{t:'j = 6, m = 9', ans:'Determinate'},{t:'j = 6, m = 10', ans:'Indeterminate'},{t:'j = 6, m = 8', ans:'Unstable'},{t:'j = 5, m = 7', ans:'Determinate'}],
     okMsg:'Right. m + r = 2j is determinate, more is indeterminate, fewer is unstable.', lab:'Misclassified a truss by member count'},
    {type:'choice', key:'sx_trtri', title:'Why triangles?',
     prompt:'Why are trusses built from triangles?',
     options:[{t:'A triangle can’t change shape without a member changing length', r:'ok', msg:'Right. A pinned square racks into a parallelogram; a triangle can’t.'},
      {t:'Triangles use less steel than squares', r:'mid', lab:'Gave a cost reason instead of the stability reason', msg:'They can be efficient, but the key reason is that they keep their shape.'},
      {t:'It looks better on stage', r:'bad', lab:'Gave an aesthetic reason for triangulation', msg:'Triangles are about stability, not looks.'}]}],
   debrief:'Check m + r = 2j before solving. Triangles keep their shape, so a fully triangulated truss is stable.'},

  // ===== 6. Distributed loads, centroids and friction =====
  {id:34, ch:'dist', art:'x_dist2', name:'Sloping sandbag pile', tag:'Calculation',
   tagline:'A trapezoid is a rectangle plus a triangle',
   brief:`Sandbags on a ${TRAP.L} m platform beam are stacked higher at one end. The load rises from ${TRAP.w1} kN/m to ${TRAP.w2} kN/m.`,
   facts:[[`${TRAP.w1} kN/m`,'small end'],[`${TRAP.w2} kN/m`,'big end'],[`${TRAP.L} m`,'length']],
   steps:[
    {type:'num', key:'sx_tpR', title:'Resultant', unit:'kN',
     prompt:'What is the total load?', eq:'R = (w₁ + w₂)/2 · L', answer:TRAP_R, rel:0.01,
     traps:[{id:'sx_tpmax', v:TRAP.w2 * TRAP.L, lab:'Used the peak intensity over the whole length', msg:'The load varies. Use the area of the trapezoid.'}],
     hint:'Area of a trapezoid.'},
    {type:'num', key:'sx_tpX', title:'Where it acts', unit:'m',
     prompt:'How far from the small end does the resultant act?', eq:'x̄ = Σ(R<sub>i</sub>x<sub>i</sub>) / ΣR<sub>i</sub>', answer:TRAP_X, rel:0.01,
     traps:[{id:'sx_tpmid', v:TRAP.L / 2, lab:'Put the resultant of a varying load at mid-length', msg:'The load is heavier at the big end, so the resultant sits past the middle.'},
            {id:'sx_tptri', v:2 * TRAP.L / 3, lab:'Used the triangle centroid for a trapezoid', msg:'That is only the triangle part. Combine it with the rectangle.'}],
     hint:'Rectangle 12 kN at 3 m, triangle 9 kN at 4 m.'},
    {type:'choice', key:'sx_tpwhy', title:'Splitting shapes',
     prompt:'Why split the trapezoid into a rectangle and a triangle?',
     options:[{t:'Each part has a known area and centroid, so moments are easy', r:'ok', msg:'Right. Composite shapes are sums of simple ones.'},
      {t:'The beam only feels the triangle', r:'bad', lab:'Ignored the uniform part of a trapezoidal load', msg:'The rectangle is real load too.'},
      {t:'Trapezoids have no centroid', r:'bad', lab:'Thought some shapes have no centroid', msg:'Every area has a centroid. Splitting just makes it easy to find.'}]}],
   debrief:`The pile adds ${TRAP_R} kN at ${fx(TRAP_X)} m from the small end. Split varying loads into simple shapes.`},

  {id:35, ch:'dist', art:'x_plate', name:'Plates on edge', tag:'Calculation',
   tagline:'Where the material sits matters',
   brief:`The platform uses ${PL.b} × ${PL.t} mm steel plates. A rigger asks whether it matters if a plate is laid flat or stood on edge as a beam. Then the fabricator proposes a built-up section with two plates as flanges, each centroid ${PL.d} mm from the neutral axis.`,
   facts:[[`${PL.b} × ${PL.t} mm`,'plate'],[`${PL.d} mm`,'flange offset']],
   steps:[
    {type:'num', key:'sx_plE', title:'Plate on edge', unit:'mm⁴',
     prompt:'What is I of one plate stood on edge (bending about its strong axis)?', eq:'I = t·b³ / 12', answer:PL_Iedge, rel:0.01,
     traps:[{id:'sx_plF', v:PL_Iflat, lab:'Cubed the wrong dimension for the bending axis', msg:'That is the plate laid flat. On edge, the 300 mm depth is cubed.'}],
     hint:'20 × 300³ / 12.'},
    {type:'num', key:'sx_plBU', title:'Built-up section', unit:'mm⁴',
     prompt:'What is I of the two flange plates (laid flat) about the section’s neutral axis?', eq:'I = 2(I<sub>own</sub> + A·d²)', answer:PL_Ibu, rel:0.01,
     traps:[{id:'sx_plone', v:PL_Ibu / 2, lab:'Counted only one flange in a built-up section', msg:'There are two plates, one above and one below.'},
            {id:'sx_pld', v:2 * (PL_Iflat + PL.b * PL.t * PL.d), lab:'Forgot to square the distance in the parallel-axis theorem', msg:'The parallel-axis term is A·d², not A·d.'}],
     hint:'Each plate: A = 6000 mm², d = 160 mm.'},
    {type:'choice', key:'sx_plwhy', title:'Why I-beams?',
     prompt:'Why do steel beams put most of their material in the flanges?',
     options:[{t:'I grows with distance squared, so material far from the axis resists bending best', r:'ok', msg:'Right. That is the parallel-axis term at work.'},
      {t:'Flanges are easier to weld', r:'bad', lab:'Gave a fabrication reason instead of a mechanics one', msg:'It’s about stiffness: material far from the axis adds most to I.'},
      {t:'The web carries all the bending', r:'bad', lab:'Thought the web resists most of the bending', msg:'The web mostly carries shear. The flanges carry most of the bending.'}]}],
   debrief:`On edge the plate is ${fx(PL_Iedge / PL_Iflat, 0)} times stiffer than flat. Putting material far from the axis is why beams look like an I.`},

  {id:36, ch:'dist', art:'x_dist2', name:'Rope round the bollard', tag:'Calculation',
   tagline:'Load-out: belt friction',
   brief:`Load-out night. A crew member lowers a ${BOL.T2 / 1000} kN load by wrapping the rope ${BOL.turns} full turns round a steel bollard. The friction coefficient is ${BOL.mu}.`,
   facts:[[`${BOL.T2 / 1000} kN`,'load side'],[`${BOL.turns}`,'full turns'],[`${BOL.mu}`,'μ']],
   steps:[
    {type:'num', key:'sx_blE', title:'Friction ratio', unit:'×',
     prompt:'What is the tension ratio T₂/T₁?', eq:'T₂/T₁ = e<sup>μβ</sup>, β in radians', answer:BOL_E, rel:0.01,
     traps:[{id:'sx_blone', v:Math.exp(BOL.mu * 2 * Math.PI), lab:'Used one turn instead of the number of turns wrapped', msg:'Two full turns is β = 4π rad.'},
            {id:'sx_blhalf', v:Math.exp(BOL.mu * Math.PI * BOL.turns), lab:'Took a full turn as π radians', msg:'One full turn is 2π radians.'}],
     hint:'β = 2 × 2π.'},
    {type:'num', key:'sx_blT1', title:'Holding force', unit:'N',
     prompt:'What force must the crew member hold?', eq:'T₁ = T₂ / e<sup>μβ</sup>', answer:BOL_T1, rel:0.01,
     traps:[{id:'sx_blmu', v:BOL.T2 * BOL.mu, lab:'Used flat-surface friction instead of the capstan equation', msg:'Friction builds up exponentially around a curved surface.'}],
     hint:'5000 / e<sup>π</sup>.'},
    {type:'choice', key:'sx_blmore', title:'One more turn',
     prompt:'What happens to the holding force if the crew adds another half turn?',
     options:[{t:'It drops by a further factor of e<sup>μπ</sup>, about 2.2', r:'ok', msg:'Right. Each extra bit of wrap multiplies the ratio.'},
      {t:'It drops by a quarter', r:'bad', lab:'Treated wrap angle as giving a linear reduction', msg:'The effect is exponential, not linear.'},
      {t:'It doesn’t change; only μ matters', r:'bad', lab:'Ignored wrap angle in belt friction', msg:'Wrap angle is in the exponent alongside μ.'}]}],
   debrief:`Two turns cut ${BOL.T2} N down to about ${fx(BOL_T1, 0)} N. That’s why sailors and riggers trust a few wraps on a bollard. Load-out done. Great work this season.`}
);

Object.assign(ART, {
  x_slope(){ const a = 25 * D2R, x0 = 30, y0 = 130, L = 300, x1 = x0 + L * Math.cos(a), y1 = y0 - L * Math.sin(a);
    const cx = x0 + 160 * Math.cos(a), cy = y0 - 160 * Math.sin(a);
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Case on a smooth ramp held by a rope">
    <polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <g transform="rotate(-25 ${cx} ${cy})"><rect x="${cx - 24}" y="${cy - 36}" width="48" height="36" fill="var(--hot-soft)" stroke="var(--hot)" stroke-width="2"/>
    <line x1="${cx + 24}" y1="${cy - 18}" x2="${cx + 120}" y2="${cy - 18}" stroke="var(--cold)" stroke-width="3"/></g>
    <text x="${x0 + 50}" y="${y0 - 6}" class="svgmuted">θ</text><text x="20" y="20" class="svgtext">smooth ramp</text></svg>`; },
  x_plate(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Plate laid flat, plate on edge, and a two-plate built-up section">
    <rect x="20" y="70" width="90" height="10" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/><text x="30" y="100" class="svgmuted">flat</text>
    <rect x="150" y="30" width="10" height="90" fill="var(--hot-soft)" stroke="var(--hot)" stroke-width="2"/><text x="136" y="140" class="svgmuted">on edge</text>
    <rect x="220" y="24" width="110" height="10" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/><rect x="220" y="116" width="110" height="10" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/>
    <rect x="270" y="34" width="10" height="82" fill="var(--line)"/><line x1="210" y1="75" x2="340" y2="75" stroke="var(--good)" stroke-dasharray="5 4"/>
    <text x="296" y="70" class="svgmuted">d</text></svg>`; },
  x_space(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="3D axes with a cable from origin to a point">
    <line x1="80" y1="120" x2="300" y2="120" stroke="var(--line)" stroke-width="2"/><line x1="80" y1="120" x2="80" y2="14" stroke="var(--line)" stroke-width="2"/>
    <line x1="80" y1="120" x2="30" y2="146" stroke="var(--line)" stroke-width="2"/>
    <text x="304" y="124" class="svgmuted">y</text><text x="84" y="14" class="svgmuted">z</text><text x="20" y="146" class="svgmuted">x</text>
    <line x1="80" y1="120" x2="230" y2="30" stroke="var(--hot)" stroke-width="3"/><circle cx="230" cy="30" r="5" fill="var(--hot)"/>
    <line x1="230" y1="30" x2="230" y2="120" stroke="var(--muted)" stroke-dasharray="4 4"/>
    <text x="238" y="28" class="svgtext">B</text><text x="60" y="116" class="svgtext">O</text><text x="140" y="60" class="svgmuted">r, F</text></svg>`; },
  x_pulley(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Block and tackle lifting a cabinet">
    <rect x="120" y="4" width="120" height="8" fill="var(--line)"/><circle cx="180" cy="28" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="180" cy="88" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    ${[166, 174, 186, 194].map(x => `<line x1="${x}" y1="28" x2="${x}" y2="88" stroke="var(--cold)" stroke-width="2"/>`).join('')}
    <line x1="196" y1="28" x2="280" y2="120" stroke="var(--cold)" stroke-width="2"/>${arrow(280, 120, 296, 140, 'var(--hot)', 2)}
    <rect x="150" y="110" width="60" height="34" fill="var(--hot-soft)" stroke="var(--hot)"/><text x="180" y="132" text-anchor="middle" class="svgmuted">W</text>
    <text x="300" y="132" class="svgmuted">pull</text></svg>`; },
  x_couple(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="A force moved to a point with an added couple">
    ${ground(20, 340, 136)}<rect x="60" y="20" width="10" height="116" fill="var(--ink)"/>
    ${arrow(10, 30, 58, 30)}<text x="10" y="22" class="svgmuted">F</text><text x="76" y="80" class="svgmuted">d</text>
    <text x="150" y="80" class="svgtext">=</text>
    <rect x="240" y="20" width="10" height="116" fill="var(--ink)"/>${arrow(190, 130, 238, 130)}
    <path d="M270 110 a26 26 0 1 0 -6 22" fill="none" stroke="var(--cold)" stroke-width="3"/><text x="290" y="96" class="svgmuted">M = F·d</text></svg>`; },
  x_beam2(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Beam on two supports with an overhang">
    <rect x="20" y="80" width="320" height="12" fill="var(--line)"/>${pin(20, 92)}${roller(260, 92)}
    ${Array.from({length:10}, (_, k) => arrow(32 + k * 32, 50, 32 + k * 32, 78, 'var(--cold)', 2)).join('')}
    ${arrow(336, 20, 336, 78)}<text x="14" y="130" class="svgtext">A</text><text x="254" y="130" class="svgtext">B</text>
    <text x="280" y="140" class="svgmuted">overhang</text></svg>`; },
  x_truss2(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Wall bracket truss with a load at the tip">
    <rect x="30" y="10" width="16" height="130" fill="var(--line)"/>
    <line x1="46" y1="110" x2="280" y2="110" stroke="var(--ink)" stroke-width="5"/><line x1="46" y1="${110 - 234 * Math.tan(30 * D2R)}" x2="280" y2="110" stroke="var(--ink)" stroke-width="5"/>
    <circle cx="280" cy="110" r="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>${arrow(280, 112, 280, 146)}
    <text x="56" y="104" class="svgtext">A</text><text x="56" y="${110 - 234 * Math.tan(30 * D2R) + 16}" class="svgtext">B</text><text x="290" y="104" class="svgtext">C</text></svg>`; },
  x_dist2(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Trapezoidal load and a rope wrapped round a bollard">
    <polygon points="20,80 180,80 180,30 20,60" fill="var(--hot-soft)" stroke="var(--hot)"/><rect x="20" y="82" width="160" height="10" fill="var(--ink)"/>
    <circle cx="270" cy="80" r="30" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/>
    <path d="M240 80 a30 30 0 1 1 30 30" fill="none" stroke="var(--cold)" stroke-width="4"/>
    ${arrow(240, 80, 240, 140, 'var(--hot)', 2)}${arrow(270, 110, 340, 110, 'var(--cold)', 2)}
    <text x="210" y="146" class="svgmuted">T₂ load</text><text x="300" y="104" class="svgmuted">T₁ hold</text></svg>`; }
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
window.COURSES['statics'] = {
  id:'statics', title:'Statics', field:'Structural engineering',
  blurb:'Build a festival stage from day one to load-out: forces and resultants, cables and pulleys, moments, beam and crane equilibrium, trusses, distributed loads, centroids and friction.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
