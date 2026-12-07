// Course: Fluid Mechanics — hydrostatics, buoyancy, Bernoulli and continuity, momentum,
// pipe flow, open channels and similitude.
// Story: you are the hydraulic engineer for Oasis Water Park, a new park built beside a desert wadi
// that floods a few times a year. Layla, the park's chief engineer, brings you each problem.
// Content is generic and can be used in any first course on fluid mechanics for civil engineers.
(function(){
const G = 9.81, RHO = 1000, PATM = 101.325;                             // m/s², kg/m³, kPa
const area = d => Math.PI * d * d / 4;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);

// ---- Numbers for each level ----
// Hydrostatics
const POOL = {h:4};
const POOL_P = RHO * G * POOL.h / 1000, POOL_PABS = POOL_P + PATM;      // kPa
const MAN = {hw:0.4, hm:0.25, sg:13.6};                                 // m water above interface, m mercury, SG
const MAN_P = (MAN.sg * RHO * G * MAN.hm - RHO * G * MAN.hw) / 1000;    // kPa gauge
const MAN_H = MAN_P * 1000 / (RHO * G);
const GATE = {b:2, h:3};                                                // m wide, m tall, top at the surface
const GATE_F = RHO * G * (GATE.h / 2) * GATE.b * GATE.h / 1000;         // kN
const GATE_YCP = GATE.h / 2 + (GATE.b * GATE.h ** 3 / 12) / (GATE.h / 2 * GATE.b * GATE.h);

// Buoyancy
const PON = {L:6, B:4, H:1, m:8000, free:0.2, person:75};
const PON_D = PON.m / (RHO * PON.L * PON.B);
const PON_EXTRA = RHO * PON.L * PON.B * (PON.H - PON.free) - PON.m;
const PON_SEA = PON.m / (1025 * PON.L * PON.B);
const BLK = {air:4.8, sub:2.8};                                         // kN
const BLK_FB = BLK.air - BLK.sub, BLK_V = BLK_FB * 1000 / (RHO * G), BLK_RHO = BLK.air * 1000 / G / BLK_V;

// Bernoulli
const JET = {h:8, d:0.05};
const JET_V = Math.sqrt(2 * G * JET.h), JET_Q = area(JET.d) * JET_V * 1000;   // m/s, L/s
const VEN = {D1:0.2, D2:0.1, dp:30};                                    // m, m, kPa
const VEN_V2 = Math.sqrt(2 * VEN.dp * 1000 / RHO / (1 - (VEN.D2 / VEN.D1) ** 4));
const VEN_Q = area(VEN.D2) * VEN_V2 * 1000;
const SIP = {drop:3, crest:2};
const SIP_V = Math.sqrt(2 * G * SIP.drop);
const SIP_P = (-RHO * G * SIP.crest - RHO * SIP_V ** 2 / 2) / 1000;     // kPa gauge

// Momentum
const NOZ = {Q:0.015, D1:0.065, D2:0.025};
const NOZ_V1 = NOZ.Q / area(NOZ.D1), NOZ_V2 = NOZ.Q / area(NOZ.D2);
const NOZ_P1 = RHO / 2 * (NOZ_V2 ** 2 - NOZ_V1 ** 2) / 1000;            // kPa gauge
const NOZ_F = NOZ_P1 * 1000 * area(NOZ.D1) - RHO * NOZ.Q * (NOZ_V2 - NOZ_V1);   // N, force the hose must hold back
const PLT = {d:0.04, V:15, u:5};
const PLT_F = RHO * area(PLT.d) * PLT.V ** 2, PLT_FM = RHO * area(PLT.d) * (PLT.V - PLT.u) ** 2;

// Pipe flow
const NU_W = 1.0e-6, NU_OIL = 1.0e-4;
const RE = {D:0.1, V:1.5};
const RE_W = RE.V * RE.D / NU_W, RE_OIL = RE.V * RE.D / NU_OIL;
const MAIN = {L:500, D:0.2, V:1.8, f:0.02, lift:15, eta:0.75};
const MAIN_HF = MAIN.f * MAIN.L / MAIN.D * MAIN.V ** 2 / (2 * G);
const MAIN_Q = area(MAIN.D) * MAIN.V, MAIN_H = MAIN.lift + MAIN_HF;
const MAIN_P = RHO * G * MAIN_Q * MAIN_H / MAIN.eta / 1000;            // kW
const OIL = {D:0.05, V:1, L:50};
const OIL_RE = OIL.V * OIL.D / NU_OIL, OIL_F = 64 / OIL_RE, OIL_HF = OIL_F * OIL.L / OIL.D * OIL.V ** 2 / (2 * G);

// Open channels and similitude
const CH = {b:4, y:1.5, S:0.001, n:0.015};
const CH_A = CH.b * CH.y, CH_P = CH.b + 2 * CH.y, CH_R = CH_A / CH_P;
const CH_V = Math.pow(CH_R, 2 / 3) * Math.sqrt(CH.S) / CH.n, CH_Q = CH_V * CH_A;
const CH_FR = CH_V / Math.sqrt(G * CH.y), CH_YC = Math.cbrt((CH_Q / CH.b) ** 2 / G);
const MOD = {Lr:25, Vm:1.2, Qm:0.02};
const MOD_VP = MOD.Vm * Math.sqrt(MOD.Lr), MOD_QP = MOD.Qm * Math.pow(MOD.Lr, 2.5);

// ---- Chapters ----
const CHAPTERS = [
  {id:'hyd',  title:'Hydrostatics',               lo:'Pressure with depth, manometers and forces on gates', icon:'hyd'},
  {id:'buoy', title:'Buoyancy and floating',      lo:'Archimedes’ principle, draft, apparent weight and stability', icon:'buoy'},
  {id:'bern', title:'Bernoulli and continuity',   lo:'Jets, Venturi meters and siphons', icon:'bern'},
  {id:'mom',  title:'Momentum',                   lo:'Forces from jets, nozzles and moving plates', icon:'mom'},
  {id:'pipe', title:'Pipe flow',                  lo:'Reynolds number, friction losses and pump power', icon:'pipe'},
  {id:'open', title:'Open channels and models',   lo:'Manning’s equation, Froude number, critical depth and similitude', icon:'open'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Hydrostatics =====
  {id:1, ch:'hyd', art:'pool', name:'The wave pool floor', tag:'Warm-up',
   tagline:'Day 1: pressure on the deep end',
   brief:`Welcome to Oasis Water Park. Layla, the chief engineer, hands you the drawings for the wave pool. The deep end is ${POOL.h} m of fresh water, and the tile supplier wants to know the pressure the floor tiles will see.`,
   facts:[[`${POOL.h} m`,'water depth'],['1000 kg/m³','water'],[`${PATM} kPa`,'atmosphere']],
   steps:[
    {type:'num', key:'fm_poolP', title:'Gauge pressure on the floor', unit:'kPa',
     prompt:'What is the gauge pressure at the bottom of the deep end?',
     eq:'p = ρ·g·h', answer:POOL_P, rel:0.006,
     traps:[{id:'fm_poolnog', v:RHO * POOL.h / 1000, lab:'Left g out of the hydrostatic equation', msg:'ρh gives kg/m², not a pressure. Multiply by g = 9.81 m/s².'},
            {id:'fm_poolPa', v:RHO * G * POOL.h, lab:'Gave pressure in Pa when kPa was asked', msg:'That is in pascals. Divide by 1000 for kPa.'}],
     hint:'1000 × 9.81 × 4, in Pa. Then convert to kPa.'},
    {type:'num', key:'fm_poolPabs', title:'Absolute pressure', unit:'kPa',
     prompt:'What is the absolute pressure at the same point?',
     eq:'p<sub>abs</sub> = p<sub>gauge</sub> + p<sub>atm</sub>', answer:POOL_PABS, rel:0.006,
     traps:[{id:'fm_poolabsminus', v:PATM - POOL_P, lab:'Subtracted atmospheric pressure to get absolute', msg:'Absolute pressure adds the atmosphere on top of the gauge pressure.'}],
     hint:'Add 101.325 kPa.'},
    {type:'choice', key:'fm_poolpara', title:'The narrow well',
     prompt:'Next to the pool there is a narrow 4 m deep inspection well, also full of water. How does the pressure at its bottom compare with the pool floor?',
     options:[
      {t:'The same. Hydrostatic pressure depends only on depth, not on the shape or size of the container', r:'ok', msg:'Right. This is the hydrostatic paradox.'},
      {t:'Much less, because the well holds far less water', r:'bad', lab:'Thought hydrostatic pressure depends on the volume of fluid', msg:'Pressure depends on depth. The well holds less water but its bottom is just as deep.'},
      {t:'More, because the water is squeezed into a narrow space', r:'bad', lab:'Thought container shape changes hydrostatic pressure', msg:'Container shape has no effect. Only depth, density and g matter.'}]}],
   debrief:`The floor sees about ${f2(POOL_P)} kPa gauge, ${f1(POOL_PABS)} kPa absolute. Hydrostatic pressure grows linearly with depth, whatever the shape of the container.`},

  {id:2, ch:'hyd', art:'mano', name:'Read the manometer', tag:'Calculation',
   tagline:'A mercury U-tube on the supply pipe',
   brief:`The old pump house has a mercury U-tube manometer on the main supply pipe. From the pipe centre A, water fills the tube down ${MAN.hw} m to the mercury. The mercury on the open side stands ${MAN.hm} m above that interface. Layla wants the pipe pressure before reusing the line.`,
   facts:[[`${MAN.hw} m`,'water, A to interface'],[`${MAN.hm} m`,'mercury rise'],[`SG ${MAN.sg}`,'mercury']],
   steps:[
    {type:'num', key:'fm_manP', title:'Pressure at A', unit:'kPa (gauge)',
     prompt:'Walk through the tube from A to the open end. What is the gauge pressure at A?',
     eq:'p<sub>A</sub> + ρ<sub>w</sub>·g·h<sub>w</sub> − ρ<sub>Hg</sub>·g·h<sub>m</sub> = 0', answer:MAN_P, rel:0.006,
     traps:[{id:'fm_mannow', v:MAN.sg * RHO * G * MAN.hm / 1000, lab:'Ignored the water column in a manometer', msg:'The 0.4 m of water between A and the mercury also counts: going down adds pressure.'},
            {id:'fm_mansign', v:(MAN.sg * RHO * G * MAN.hm + RHO * G * MAN.hw) / 1000, lab:'Got the sign of a manometer column wrong', msg:'Going down a column adds pressure; going up subtracts it. From A you go down through water, then up through mercury.'}],
     hint:'Mercury: 13.6 × 1000 × 9.81 × 0.25. Water: 1000 × 9.81 × 0.4.'},
    {type:'num', key:'fm_manH', title:'As a head of water', unit:'m of water',
     prompt:'Express that pressure as an equivalent head of water.',
     eq:'h = p / (ρ<sub>w</sub>·g)', answer:MAN_H, rel:0.006,
     traps:[{id:'fm_manHHg', v:MAN_P * 1000 / (MAN.sg * RHO * G), lab:'Used mercury density to convert to water head', msg:'That is the head in mercury. For water head, use the density of water.'}],
     hint:'Divide pressure in Pa by 9810.'},
    {type:'choice', key:'fm_manwhy', title:'Why mercury?',
     prompt:'Why use mercury rather than water in this manometer?',
     options:[
      {t:'Its high density keeps the tube short for a large pressure', r:'ok', msg:'Right. A 3 m water column becomes about 22 cm of mercury.'},
      {t:'It evaporates faster, so readings settle quickly', r:'bad', lab:'Misunderstood why dense manometer fluids are used', msg:'Mercury barely evaporates. Density is what matters.'},
      {t:'It mixes with water so you can see the level', r:'bad', lab:'Thought manometer fluids should mix with the process fluid', msg:'A manometer fluid must not mix with the fluid it measures.'}]}],
   debrief:`The pipe sits at about ${f2(MAN_P)} kPa gauge, or ${f2(MAN_H)} m of water. Walk the tube: down adds ρgh, up subtracts it.`},

  {id:3, ch:'hyd', art:'gate', name:'The flood gate', tag:'Calculation',
   tagline:'Force and where it acts',
   brief:`When the wadi floods, a vertical gate ${GATE.b} m wide and ${GATE.h} m tall holds water back from the park. In the design flood the water reaches the top of the gate. The steel fabricator needs the total force and where it acts.`,
   facts:[[`${GATE.b} m`,'gate width'],[`${GATE.h} m`,'gate height'],['surface','at top of gate']],
   steps:[
    {type:'num', key:'fm_gateF', title:'Total water force', unit:'kN',
     prompt:'What is the resultant hydrostatic force on the gate?',
     eq:'F = ρ·g·h<sub>c</sub>·A', answer:GATE_F, rel:0.006,
     traps:[{id:'fm_gatefull', v:2 * GATE_F, lab:'Used full depth instead of centroid depth for a plane surface force', msg:'Use the depth of the centroid of the gate (1.5 m), not the bottom.'}],
     hint:'The centroid of the gate is 1.5 m below the surface. Area is 6 m².'},
    {type:'num', key:'fm_gateY', title:'Centre of pressure', unit:'m below the surface',
     prompt:'How deep below the surface does the resultant act?',
     eq:'y<sub>cp</sub> = y<sub>c</sub> + I<sub>c</sub> / (y<sub>c</sub>·A) &nbsp;&nbsp; I<sub>c</sub> = b·h³/12', answer:GATE_YCP, rel:0.006,
     traps:[{id:'fm_gatecent', v:GATE.h / 2, lab:'Placed the centre of pressure at the centroid', msg:'Pressure grows with depth, so the resultant acts below the centroid.'}],
     hint:'I<sub>c</sub> = 2 × 3³ / 12 = 4.5 m⁴.'},
    {type:'choice', key:'fm_gatehinge', title:'Where to put the hinge',
     prompt:'The gate should swing open on its own only if water rises above the design level. Where would you place a horizontal hinge?',
     options:[
      {t:'At the centre of pressure for the design flood, so a higher level moves the force above the hinge and tips it open', r:'ok', msg:'Right. As water rises, the centre of pressure moves up toward the centroid.'},
      {t:'At the top of the gate', r:'bad', lab:'Misplaced a self-opening gate hinge', msg:'With the hinge at the top, the water force always pushes it open.'},
      {t:'At the bottom of the gate', r:'bad', lab:'Misplaced a self-opening gate hinge', msg:'Then the force is always above the hinge and the gate tips at any level.'}]}],
   debrief:`The gate takes about ${f1(GATE_F)} kN, acting ${f2(GATE_YCP)} m down: two thirds of the depth for a gate that reaches the surface.`},

  // ===== 2. Buoyancy =====
  {id:4, ch:'buoy', art:'pontoon', name:'The floating stage', tag:'Calculation',
   tagline:'How deep does it sit, and how many people?',
   brief:`The lazy river ends at a lagoon with a floating stage for shows. The pontoon is ${PON.L} m × ${PON.B} m in plan and ${PON.H} m deep, with a mass of ${PON.m / 1000} t. Safety rules need at least ${PON.free} m of freeboard.`,
   facts:[[`${PON.L} × ${PON.B} m`,'plan'],[`${PON.H} m`,'depth'],[`${PON.m / 1000} t`,'empty mass']],
   steps:[
    {type:'num', key:'fm_ponD', title:'Empty draft', unit:'m',
     prompt:'How deep does the empty pontoon sit in fresh water?',
     eq:'ρ·g·(L·B·d) = m·g', answer:PON_D, rel:0.006,
     traps:[{id:'fm_ponnoA', v:PON.m / RHO, lab:'Forgot to divide displaced volume by plan area', msg:'8 m³ is the displaced volume. Divide by the 24 m² plan area to get the depth.'}],
     hint:'Displaced mass equals pontoon mass.'},
    {type:'num', key:'fm_ponX', title:'Extra load allowed', unit:'kg',
     prompt:'Keeping 0.2 m of freeboard, how much extra mass can the stage carry?',
     eq:'m<sub>extra</sub> = ρ·L·B·(H − freeboard) − m', answer:PON_EXTRA, rel:0.006,
     traps:[{id:'fm_ponnofree', v:RHO * PON.L * PON.B * PON.H - PON.m, lab:'Ignored the freeboard requirement', msg:'That sinks the deck to the waterline. Keep 0.2 m clear.'},
            {id:'fm_pontotal', v:RHO * PON.L * PON.B * (PON.H - PON.free), lab:'Forgot to subtract the pontoon’s own mass', msg:'The pontoon itself already uses 8000 kg of that buoyancy.'}],
     hint:'Maximum draft is 0.8 m.'},
    {type:'choice', key:'fm_ponsea', title:'Salt water lagoon',
     prompt:`The park considers filling the lagoon with seawater (1025 kg/m³). The empty draft would be ${f3(PON_SEA)} m. What happens to the people limit?`,
     options:[
      {t:'It goes up a little, because denser water gives more buoyancy for the same draft', r:'ok', msg:'Right. Each metre of draft now supports 2.5% more mass.'},
      {t:'It goes down, because seawater is heavier', r:'bad', lab:'Thought denser water reduces buoyancy', msg:'Denser water pushes up harder. The pontoon floats higher.'},
      {t:'No change, buoyancy doesn’t depend on the liquid', r:'bad', lab:'Ignored fluid density in Archimedes’ principle', msg:'Buoyant force is ρ·g·V, so it scales with the fluid’s density.'}]}],
   debrief:`Empty, the stage draws ${f3(PON_D)} m. It can take ${PON_EXTRA.toFixed(0)} kg more, about ${Math.floor(PON_EXTRA / PON.person)} people at ${PON.person} kg. Buoyancy equals the weight of the fluid displaced.`},

  {id:5, ch:'buoy', art:'block', name:'Weigh the anchor block', tag:'Calculation',
   tagline:'Apparent weight under water',
   brief:`Divers are placing concrete anchor blocks for the lagoon buoys. A crane load cell reads ${BLK.air} kN for a block in air and ${BLK.sub} kN when it hangs fully under water. Layla wants to check the concrete mix.`,
   facts:[[`${BLK.air} kN`,'in air'],[`${BLK.sub} kN`,'submerged'],['fresh','water']],
   steps:[
    {type:'num', key:'fm_blkFB', title:'Buoyant force', unit:'kN',
     prompt:'What buoyant force does the water exert on the block?',
     eq:'F<sub>B</sub> = W<sub>air</sub> − W<sub>sub</sub>', answer:BLK_FB, rel:0.006,
     traps:[{id:'fm_blksub', v:BLK.sub, lab:'Took apparent weight as the buoyant force', msg:'The submerged reading is what is left after buoyancy. The difference is the buoyant force.'}],
     hint:'The water carries part of the weight.'},
    {type:'num', key:'fm_blkV', title:'Block volume', unit:'m³',
     prompt:'What is the volume of the block?',
     eq:'V = F<sub>B</sub> / (ρ<sub>w</sub>·g)', answer:BLK_V, rel:0.006,
     traps:[{id:'fm_blkVnog', v:BLK_FB / RHO, lab:'Left g out when converting buoyant force to volume', msg:'Convert kN to N and divide by ρ·g, not just ρ.'}],
     hint:'2 kN = 2000 N.'},
    {type:'num', key:'fm_blkRho', title:'Concrete density', unit:'kg/m³',
     prompt:'What is the density of the concrete?',
     eq:'ρ = (W<sub>air</sub> / g) / V', answer:BLK_RHO, rel:0.006,
     traps:[{id:'fm_blkrhosub', v:BLK.sub * 1000 / G / BLK_V, lab:'Used submerged weight to find density', msg:'Use the true weight in air for the mass.'}],
     hint:'Equivalently, ρ = ρ<sub>w</sub> × W<sub>air</sub> / F<sub>B</sub>.'}],
   debrief:`The block displaces ${f3(BLK_V)} m³ and the concrete is about ${BLK_RHO.toFixed(0)} kg/m³, right for normal-weight concrete. Weighing in air and in water is Archimedes’ classic test.`},

  {id:6, ch:'buoy', art:'meta', name:'Will the boat capsize?', tag:'Concepts',
   tagline:'Stability of floating bodies',
   brief:'The park is buying pedal boats for the lagoon. Layla asks you to check the supplier’s stability claims before kids pile onto one side.',
   facts:[['G','centre of gravity'],['B','centre of buoyancy'],['M','metacentre']],
   steps:[
    {type:'match', key:'fm_metamatch', title:'Name the point',
     prompt:'Match each description to its point.',
     choices:['Centre of gravity G','Centre of buoyancy B','Metacentre M'],
     items:[
      {t:'Where the boat’s total weight acts', ans:'Centre of gravity G'},
      {t:'Centroid of the displaced volume of water', ans:'Centre of buoyancy B'},
      {t:'Where the buoyant force line crosses the centreline after a small tilt', ans:'Metacentre M'}],
     okMsg:'All matched.',
     lab:'Mixed up G, B and M'},
    {type:'choice', key:'fm_metarule', title:'The stability rule',
     prompt:'When is a floating boat stable against small tilts?',
     options:[
      {t:'When the metacentre M is above the centre of gravity G', r:'ok', msg:'Right. Then the weight and buoyancy form a righting couple.'},
      {t:'When B is above G', r:'mid', lab:'Thought a floating body needs B above G to be stable', msg:'That is the rule for a fully submerged body. A floating body only needs M above G.'},
      {t:'When G is above M', r:'bad', lab:'Reversed the metacentric stability rule', msg:'G above M gives an overturning couple: the boat capsizes.'}]},
    {type:'multi', key:'fm_metamore', title:'Make it more stable',
     prompt:'Which changes increase the metacentric height GM? Select all that apply.',
     options:[
      {t:'A wider hull', ok:true},
      {t:'Ballast low in the hull', ok:true},
      {t:'Seating passengers higher up', ok:false, lab:'Thought raising weight improves stability'},
      {t:'A narrower hull', ok:false, lab:'Thought a narrower hull improves stability'}],
     okMsg:'Right. A wider waterplane raises M, and low weight lowers G.',
     missLab:'Missed ways to improve floating stability',
     hint:'BM = I/V, where I is the second moment of the waterplane area.'}],
   debrief:'A floating body is stable when M sits above G. Widen the waterplane to raise M; keep weight low to lower G.'},

  // ===== 3. Bernoulli =====
  {id:7, ch:'bern', art:'jet', name:'The dancing fountain', tag:'Calculation',
   tagline:'How fast to shoot 8 m high?',
   brief:`The park entrance has a dancing fountain. The show designer wants the central jet to reach ${JET.h} m from a ${JET.d * 1000} mm nozzle. Ignore air resistance.`,
   facts:[[`${JET.h} m`,'jet height'],[`${JET.d * 1000} mm`,'nozzle'],['open','to air']],
   steps:[
    {type:'num', key:'fm_jetV', title:'Nozzle velocity', unit:'m/s',
     prompt:'What exit velocity is needed?',
     eq:'V = √(2·g·h)', answer:JET_V, rel:0.006,
     traps:[{id:'fm_jetnosqrt', v:2 * G * JET.h, lab:'Forgot the square root in V = √(2gh)', msg:'2gh gives V², in m²/s². Take the square root.'},
            {id:'fm_jetnog2', v:Math.sqrt(G * JET.h), lab:'Dropped the factor of 2 in V = √(2gh)', msg:'Velocity head is V²/2g, so V = √(2gh).'}],
     hint:'At the top of the jet, all the velocity head has turned into elevation.'},
    {type:'num', key:'fm_jetQ', title:'Flow rate', unit:'L/s',
     prompt:'What flow rate does the jet use?',
     eq:'Q = A·V &nbsp;&nbsp; A = π·d²/4', answer:JET_Q, rel:0.006,
     traps:[{id:'fm_jetrad', v:Math.PI * JET.d ** 2 * JET_V * 1000, lab:'Used diameter as radius in the area of a circle', msg:'A = π·r² with r = 25 mm, or π·d²/4.'}],
     hint:'A = π × 0.05² / 4 m². Multiply by 1000 for L/s.'},
    {type:'choice', key:'fm_jetreal', title:'In real life',
     prompt:'On test day the jet only reaches 7.2 m. What’s the most likely reason?',
     options:[
      {t:'Air drag and friction losses in the nozzle take some energy', r:'ok', msg:'Right. Bernoulli assumes no losses; real jets lose a few percent.'},
      {t:'Gravity is weaker at the fountain', r:'bad', lab:'Blamed gravity for a shortfall in jet height', msg:'g is the same across the site.'},
      {t:'The nozzle is too big', r:'mid', lab:'Thought nozzle size sets jet height', msg:'Size sets the flow rate. Height depends on exit velocity, which losses reduce.'}]}],
   debrief:`The nozzle must deliver about ${f2(JET_V)} m/s, using ${f1(JET_Q)} L/s. Bernoulli trades velocity head for height, minus real losses.`},

  {id:8, ch:'bern', art:'venturi', name:'Venturi on the supply line', tag:'Calculation',
   tagline:'Measure flow with a pressure drop',
   brief:`To bill the slides’ water use, a Venturi meter goes on the ${VEN.D1 * 1000} mm supply pipe with a ${VEN.D2 * 1000} mm throat. On the first test the pressure drop between inlet and throat reads ${VEN.dp} kPa.`,
   facts:[[`${VEN.D1 * 1000} mm`,'pipe'],[`${VEN.D2 * 1000} mm`,'throat'],[`${VEN.dp} kPa`,'pressure drop']],
   steps:[
    {type:'num', key:'fm_venV', title:'Throat velocity', unit:'m/s',
     prompt:'Combine Bernoulli and continuity. What is the velocity in the throat?',
     eq:'V<sub>2</sub> = √[ 2·Δp / (ρ·(1 − (D<sub>2</sub>/D<sub>1</sub>)⁴)) ]', answer:VEN_V2, rel:0.006,
     traps:[{id:'fm_vennoratio', v:Math.sqrt(2 * VEN.dp * 1000 / RHO), lab:'Ignored the approach velocity in a Venturi meter', msg:'The inlet water is moving too. Include the (D<sub>2</sub>/D<sub>1</sub>)⁴ term.'},
            {id:'fm_vensq', v:Math.sqrt(2 * VEN.dp * 1000 / RHO / (1 - (VEN.D2 / VEN.D1) ** 2)), lab:'Used the diameter ratio squared instead of to the fourth power', msg:'Area goes with D², and velocity head with V², so the ratio appears to the fourth power.'}],
     hint:'(100/200)⁴ = 0.0625.'},
    {type:'num', key:'fm_venQ', title:'Flow rate', unit:'L/s',
     prompt:'What is the flow rate through the meter?',
     eq:'Q = A<sub>2</sub>·V<sub>2</sub>', answer:VEN_Q, rel:0.006,
     traps:[{id:'fm_venA1', v:area(VEN.D1) * VEN_V2 * 1000, lab:'Multiplied throat velocity by pipe area', msg:'Use the throat area with the throat velocity.'}],
     hint:'Throat area is π × 0.1² / 4.'},
    {type:'choice', key:'fm_venCd', title:'Calibrate it',
     prompt:'The meter maker quotes a discharge coefficient of 0.98. What does that do?',
     options:[
      {t:'The real flow is about 2% less than the ideal value, because of small friction losses', r:'ok', msg:'Right. Q<sub>actual</sub> = C<sub>d</sub> × Q<sub>ideal</sub>.'},
      {t:'The real flow is 2% more', r:'bad', lab:'Applied a discharge coefficient the wrong way', msg:'Losses reduce flow. C<sub>d</sub> is less than 1.'},
      {t:'It corrects for the water’s temperature only', r:'bad', lab:'Misunderstood the discharge coefficient', msg:'C<sub>d</sub> accounts for losses and non-ideal flow.'}]}],
   debrief:`The throat runs at ${f2(VEN_V2)} m/s and the ideal flow is about ${f1(VEN_Q)} L/s. Continuity links the velocities; Bernoulli links velocity to pressure.`},

  {id:9, ch:'bern', art:'siphon', name:'Siphon the old pond', tag:'Calculation',
   tagline:'Watch the pressure at the crest',
   brief:`Before building the kids’ zone, the crew drains an old pond with a hose siphon over a wall. The hose outlet is ${SIP.drop} m below the pond surface and its crest is ${SIP.crest} m above it. Ignore losses.`,
   facts:[[`${SIP.drop} m`,'outlet below surface'],[`${SIP.crest} m`,'crest above surface'],['no','losses']],
   steps:[
    {type:'num', key:'fm_sipV', title:'Outlet velocity', unit:'m/s',
     prompt:'What is the velocity of water leaving the hose?',
     eq:'V = √(2·g·Δz)', answer:SIP_V, rel:0.006,
     traps:[{id:'fm_sipcrest', v:Math.sqrt(2 * G * (SIP.drop + SIP.crest)), lab:'Included the crest height in the siphon driving head', msg:'The driving head is from the pond surface to the outlet. The crest height doesn’t add to it.'}],
     hint:'Apply Bernoulli from the pond surface to the outlet.'},
    {type:'num', key:'fm_sipP', title:'Pressure at the crest', unit:'kPa (gauge)',
     prompt:'What is the gauge pressure inside the hose at the crest?',
     eq:'p<sub>crest</sub> = −ρ·g·z<sub>crest</sub> − ρ·V²/2', answer:SIP_P, rel:0.006,
     traps:[{id:'fm_sipnov', v:-RHO * G * SIP.crest / 1000, lab:'Left out the velocity head at a siphon crest', msg:'The water at the crest is moving at the same speed as at the outlet, so its velocity head lowers the pressure too.'},
            {id:'fm_sippos', v:-SIP_P, lab:'Got a positive pressure at a siphon crest', msg:'The crest is above the free surface and the water is moving, so the pressure there is below atmospheric.'}],
     hint:'Velocity is the same everywhere in a hose of constant diameter.'},
    {type:'choice', key:'fm_siplimit', title:'How high can it go?',
     prompt:'What limits how high the crest can be?',
     options:[
      {t:'The crest pressure can’t drop below the vapour pressure of water, or the water boils and the siphon breaks', r:'ok', msg:'Right. In practice, about 7–8 m with losses.'},
      {t:'Nothing, a siphon works at any height', r:'bad', lab:'Thought siphon crest height is unlimited', msg:'The pressure at the crest falls as it rises. Below vapour pressure the water boils.'},
      {t:'The hose diameter', r:'bad', lab:'Thought hose diameter sets siphon height', msg:'Diameter changes flow, not the crest pressure limit.'}]}],
   debrief:`Water leaves at ${f2(SIP_V)} m/s and the crest sits at ${f1(SIP_P)} kPa gauge. Siphons are limited by vapour pressure at the crest.`},

  // ===== 4. Momentum =====
  {id:10, ch:'mom', art:'nozzle', name:'Hold the fire hose', tag:'Calculation',
   tagline:'Why nozzles kick back',
   brief:`The park’s fire crew tests a hose: ${NOZ.Q * 1000} L/s through a ${NOZ.D1 * 1000} mm hose ending in a ${NOZ.D2 * 1000} mm nozzle, spraying to air. How hard must the firefighter hold on?`,
   facts:[[`${NOZ.Q * 1000} L/s`,'flow'],[`${NOZ.D1 * 1000} mm`,'hose'],[`${NOZ.D2 * 1000} mm`,'nozzle exit']],
   steps:[
    {type:'num', key:'fm_nozV2', title:'Jet velocity', unit:'m/s',
     prompt:'What is the velocity of the jet leaving the nozzle?',
     eq:'V = Q / A', answer:NOZ_V2, rel:0.006,
     traps:[{id:'fm_nozV1', v:NOZ_V1, lab:'Used the hose area for the jet velocity', msg:'That is the velocity in the hose. The jet leaves through the 25 mm exit.'}],
     hint:'A = π × 0.025² / 4.'},
    {type:'num', key:'fm_nozP', title:'Pressure at the nozzle inlet', unit:'kPa (gauge)',
     prompt:'Use Bernoulli between the nozzle inlet and the jet. What is the gauge pressure at the inlet?',
     eq:'p<sub>1</sub> = ρ·(V<sub>2</sub>² − V<sub>1</sub>²)/2', answer:NOZ_P1, rel:0.006,
     traps:[{id:'fm_noznoV1', v:RHO * NOZ_V2 ** 2 / 2 / 1000, lab:'Ignored the inlet velocity in Bernoulli', msg:'The water in the hose is moving at 4.5 m/s. Subtract its velocity head.'}],
     hint:'V<sub>1</sub> = Q / A<sub>hose</sub> ≈ 4.52 m/s.'},
    {type:'num', key:'fm_nozF', title:'Force on the nozzle', unit:'N',
     prompt:'Apply the momentum equation to the nozzle. What force must the coupling hold?',
     eq:'F = p<sub>1</sub>·A<sub>1</sub> − ρ·Q·(V<sub>2</sub> − V<sub>1</sub>)', answer:NOZ_F, rel:0.01,
     traps:[{id:'fm_noznop', v:RHO * NOZ.Q * (NOZ_V2 - NOZ_V1), lab:'Left the pressure force out of a nozzle momentum balance', msg:'The inlet pressure pushes on the control volume too. Include p<sub>1</sub>·A<sub>1</sub>.'},
            {id:'fm_nozplus', v:NOZ_P1 * 1000 * area(NOZ.D1) + RHO * NOZ.Q * (NOZ_V2 - NOZ_V1), lab:'Added the momentum change instead of subtracting it', msg:'Check the direction: the water speeds up, so the nozzle pushes it forward and the pressure force is partly used up doing that.'}],
     hint:'p<sub>1</sub>A<sub>1</sub> is about 1.5 kN; ρQΔV is about 0.39 kN.'}],
   debrief:`The jet leaves at ${f1(NOZ_V2)} m/s, the inlet is at ${NOZ_P1.toFixed(0)} kPa, and the coupling holds about ${NOZ_F.toFixed(0)} N. Momentum balances need every force: pressure as well as momentum flux.`},

  {id:11, ch:'mom', art:'plate', name:'Splash plate on the slide', tag:'Calculation',
   tagline:'Jet force on still and moving plates',
   brief:`A water slide feature fires a ${PLT.d * 1000} mm jet at ${PLT.V} m/s onto a flat splash plate square to the jet. In a second version, the plate rides away from the jet on a cart at ${PLT.u} m/s.`,
   facts:[[`${PLT.d * 1000} mm`,'jet'],[`${PLT.V} m/s`,'jet speed'],[`${PLT.u} m/s`,'moving plate']],
   steps:[
    {type:'num', key:'fm_pltF', title:'Force on the still plate', unit:'N',
     prompt:'What force does the jet exert on the stationary plate?',
     eq:'F = ρ·Q·V = ρ·A·V²', answer:PLT_F, rel:0.006,
     traps:[{id:'fm_plthalf', v:PLT_F / 2, lab:'Used half the momentum flux on a flat plate', msg:'The water leaves sideways, losing all its momentum in the jet direction: F = ρQV.'}],
     hint:'A = π × 0.04² / 4.'},
    {type:'num', key:'fm_pltFm', title:'Force on the moving plate', unit:'N',
     prompt:'What force acts on the plate moving away at 5 m/s?',
     eq:'F = ρ·A·(V − u)²', answer:PLT_FM, rel:0.006,
     traps:[{id:'fm_pltmix', v:RHO * area(PLT.d) * PLT.V * (PLT.V - PLT.u), lab:'Used absolute jet flow with relative velocity for a single moving plate', msg:'For one moving plate, only the water catching up with it is deflected: the mass flow is ρA(V − u).'}],
     hint:'Work in the plate’s frame: the jet arrives at V − u.'},
    {type:'choice', key:'fm_pltturn', title:'More push',
     prompt:'How could the designer get more force from the same jet on the stationary plate?',
     options:[
      {t:'Use a curved vane that turns the jet back on itself', r:'ok', msg:'Right. Reversing the jet doubles the momentum change, up to 2ρQV.'},
      {t:'Make the plate bigger', r:'bad', lab:'Thought plate size increases jet force', msg:'Once the plate catches the whole jet, a bigger plate changes nothing.'},
      {t:'Tilt the plate so the water glances off', r:'bad', lab:'Thought glancing deflection increases jet force', msg:'A glancing hit removes less momentum and gives less force.'}]}],
   debrief:`The still plate takes ${f1(PLT_F)} N and the moving plate ${f1(PLT_FM)} N. Force equals the rate of change of momentum; turning the jet further gives more force.`},

  {id:12, ch:'mom', art:'cv', name:'Control volume checks', tag:'Concepts',
   tagline:'Set up momentum problems right',
   brief:'Layla reviews a junior’s calculations and finds sign mistakes everywhere. She asks you to run a short refresher on control volumes.',
   facts:[['ΣF','= ρQ(V<sub>out</sub> − V<sub>in</sub>)'],['vector','equation'],['steady','flow']],
   steps:[
    {type:'multi', key:'fm_cvforces', title:'Forces on the control volume',
     prompt:'For a pipe bend, which forces belong in ΣF on a control volume of the water inside? Select all that apply.',
     options:[
      {t:'Pressure forces at the inlet and outlet sections', ok:true},
      {t:'The force from the pipe wall on the water', ok:true},
      {t:'The weight of the water, if the bend isn’t horizontal', ok:true},
      {t:'The momentum flux ρQV', ok:false, lab:'Counted momentum flux as an external force'}],
     okMsg:'Right. Momentum flux goes on the other side of the equation; ΣF lists only real forces.',
     missLab:'Missed forces on a control volume',
     hint:'What actually pushes or pulls on the water?'},
    {type:'choice', key:'fm_cvsign', title:'Direction',
     prompt:'You get a negative answer for the force of the wall on the water in the x-direction. What does it mean?',
     options:[
      {t:'It acts in the negative x-direction; the magnitude is fine', r:'ok', msg:'Right. Momentum is a vector equation, so a negative answer just gives the direction.'},
      {t:'The calculation is wrong and must be redone', r:'bad', lab:'Thought a negative vector component means an error', msg:'A negative component is normal. It tells you the direction.'},
      {t:'The flow must be reversed', r:'bad', lab:'Misread a negative force component', msg:'The flow direction is set by the problem; the sign is about the force.'}]},
    {type:'match', key:'fm_cvmatch', title:'Which equation?',
     prompt:'Match each question to the main tool.',
     choices:['Continuity','Bernoulli','Momentum'],
     items:[
      {t:'Velocity in a pipe after it narrows', ans:'Continuity'},
      {t:'Pressure drop as water speeds up, without losses', ans:'Bernoulli'},
      {t:'Force needed to anchor a pipe bend', ans:'Momentum'},
      {t:'Thrust from a jet', ans:'Momentum'}],
     okMsg:'All matched.',
     lab:'Picked the wrong conservation law'}],
   debrief:'ΣF lists real forces: pressure, wall and weight. Momentum flux is on the other side. Continuity gives velocities, Bernoulli gives pressures, momentum gives forces.'},

  // ===== 5. Pipe flow =====
  {id:13, ch:'pipe', art:'reynolds', name:'Laminar or turbulent?', tag:'Calculation',
   tagline:'Reynolds number in two pipes',
   brief:`Two pipes run through the plant room, both ${RE.D * 1000} mm at ${RE.V} m/s. One carries water (ν = 1.0×10⁻⁶ m²/s), the other hydraulic oil for the wave machine (ν = 1.0×10⁻⁴ m²/s).`,
   facts:[[`${RE.D * 1000} mm`,'both pipes'],[`${RE.V} m/s`,'both flows'],['×100','oil viscosity']],
   steps:[
    {type:'num', key:'fm_reW', title:'Reynolds number, water', unit:'–',
     prompt:'What is the Reynolds number in the water pipe?',
     eq:'Re = V·D / ν', answer:RE_W, rel:0.006,
     traps:[{id:'fm_remm', v:RE.V * RE.D * 1000 / NU_W, lab:'Used diameter in mm in the Reynolds number', msg:'Use metres: D = 0.1 m.'}],
     hint:'1.5 × 0.1 / 1.0×10⁻⁶.'},
    {type:'num', key:'fm_reO', title:'Reynolds number, oil', unit:'–',
     prompt:'And in the oil pipe?',
     eq:'Re = V·D / ν', answer:RE_OIL, rel:0.006,
     traps:[{id:'fm_reOw', v:RE_W, lab:'Ignored the change in viscosity', msg:'Oil is 100 times more viscous here, so Re is 100 times smaller.'}],
     hint:'Same V and D, ν = 1.0×10⁻⁴.'},
    {type:'match', key:'fm_reclass', title:'Classify the flows',
     prompt:'Classify each flow in a circular pipe.',
     choices:['Laminar','Transitional','Turbulent'],
     items:[
      {t:'Water pipe above', ans:'Turbulent'},
      {t:'Oil pipe above', ans:'Laminar'},
      {t:'Re = 3000', ans:'Transitional'},
      {t:'Re = 800', ans:'Laminar'}],
     okMsg:'Right. Below about 2000 laminar, above about 4000 turbulent.',
     lab:'Misclassified pipe flow regime'}],
   debrief:`Water runs at Re ≈ ${RE_W.toExponential(2)}, fully turbulent; oil at Re = ${RE_OIL.toFixed(0)}, laminar. Viscosity can change the regime completely.`},

  {id:14, ch:'pipe', art:'pump', name:'Pump for the slide tower', tag:'Calculation',
   tagline:'Friction loss plus lift',
   brief:`Water for the slide tower travels through a ${MAIN.L} m main, ${MAIN.D * 1000} mm diameter, at ${MAIN.V} m/s. The Darcy friction factor is ${MAIN.f}. The tower top is ${MAIN.lift} m above the reservoir, and the pump is ${MAIN.eta * 100}% efficient.`,
   facts:[[`${MAIN.L} m`,'pipe'],[`${MAIN.D * 1000} mm`,'diameter'],[`${MAIN.lift} m`,'lift']],
   steps:[
    {type:'num', key:'fm_mainHf', title:'Friction head loss', unit:'m',
     prompt:'What is the friction head loss in the main?',
     eq:'h<sub>f</sub> = f·(L/D)·V²/(2g)', answer:MAIN_HF, rel:0.006,
     traps:[{id:'fm_mainno2g', v:MAIN.f * MAIN.L / MAIN.D * MAIN.V ** 2 / G, lab:'Dropped the 2 in the velocity head', msg:'Velocity head is V²/2g.'},
            {id:'fm_mainnoD', v:MAIN.f * MAIN.L * MAIN.V ** 2 / (2 * G), lab:'Left the diameter out of the Darcy equation', msg:'Friction loss depends on L/D, the pipe length in diameters.'}],
     hint:'L/D = 2500; V²/2g = 0.165 m.'},
    {type:'num', key:'fm_mainP', title:'Pump power', unit:'kW',
     prompt:'What electrical power does the pump draw?',
     eq:'P = ρ·g·Q·(Δz + h<sub>f</sub>) / η', answer:MAIN_P, rel:0.01,
     traps:[{id:'fm_mainnoeta', v:MAIN_P * MAIN.eta, lab:'Forgot to divide by pump efficiency', msg:'That is the power given to the water. The motor must supply more: divide by η.'},
            {id:'fm_mainnohf', v:RHO * G * MAIN_Q * MAIN.lift / MAIN.eta / 1000, lab:'Left friction loss out of the pump head', msg:'The pump lifts the water and overcomes friction. Add h<sub>f</sub> to the lift.'}],
     hint:`Q = A·V ≈ ${f3(MAIN_Q)} m³/s.`},
    {type:'choice', key:'fm_maindia', title:'Save energy',
     prompt:'The same flow could go through a 250 mm main instead. What happens to the friction loss?',
     options:[
      {t:'It drops sharply, roughly with D⁵ for the same flow, because velocity falls with D²', r:'ok', msg:'Right. h<sub>f</sub> ∝ L·Q²/D⁵ at a fixed friction factor.'},
      {t:'It drops by 20%, in proportion to the diameter', r:'bad', lab:'Thought friction loss scales linearly with diameter', msg:'Velocity also falls, and it enters squared. The effect is much stronger.'},
      {t:'It rises, because there’s more pipe wall', r:'bad', lab:'Thought a bigger pipe increases friction loss', msg:'A bigger pipe slows the water and cuts the loss.'}]}],
   debrief:`Friction costs ${f2(MAIN_HF)} m of head, so the pump draws about ${f1(MAIN_P)} kW. Pump head is lift plus losses, divided by efficiency for the power.`},

  {id:15, ch:'pipe', art:'oil', name:'The wave machine’s oil line', tag:'Calculation',
   tagline:'Laminar friction factor',
   brief:`The wave machine’s hydraulic oil (ν = 1.0×10⁻⁴ m²/s, ρ ≈ water) flows at ${OIL.V} m/s through a ${OIL.L} m line of ${OIL.D * 1000} mm diameter.`,
   facts:[[`${OIL.D * 1000} mm`,'line'],[`${OIL.L} m`,'length'],[`${OIL.V} m/s`,'velocity']],
   steps:[
    {type:'num', key:'fm_oilRe', title:'Reynolds number', unit:'–',
     prompt:'What is the Reynolds number?',
     eq:'Re = V·D / ν', answer:OIL_RE, rel:0.006, traps:[],
     hint:'1 × 0.05 / 1.0×10⁻⁴.'},
    {type:'num', key:'fm_oilf', title:'Friction factor', unit:'–',
     prompt:'What is the Darcy friction factor?',
     eq:'f = 64 / Re (laminar)', answer:OIL_F, rel:0.006,
     traps:[{id:'fm_oil16', v:16 / OIL_RE, lab:'Used the Fanning laminar factor in the Darcy equation', msg:'16/Re is the Fanning factor. The Darcy factor is four times larger: 64/Re.'}],
     hint:'The flow is laminar.'},
    {type:'num', key:'fm_oilHf', title:'Head loss', unit:'m of oil',
     prompt:'What is the friction head loss along the line?',
     eq:'h<sub>f</sub> = f·(L/D)·V²/(2g)', answer:OIL_HF, rel:0.006,
     traps:[{id:'fm_oilturb', v:0.02 * OIL.L / OIL.D * OIL.V ** 2 / (2 * G), lab:'Used a typical turbulent friction factor for laminar flow', msg:'f = 0.02 is typical of turbulent flow. Here f = 64/Re.'}],
     hint:'L/D = 1000.'},
    {type:'choice', key:'fm_oil2V', title:'Double the speed',
     prompt:'If the oil speed doubles and the flow stays laminar, what happens to the head loss?',
     options:[
      {t:'It doubles, because in laminar flow h<sub>f</sub> is proportional to V', r:'ok', msg:'Right. f = 64/Re falls as V rises, cancelling one power of V.'},
      {t:'It quadruples, because h<sub>f</sub> goes with V²', r:'mid', lab:'Applied the turbulent velocity scaling to laminar flow', msg:'That is close to true for rough turbulent flow. In laminar flow f falls with V, so h<sub>f</sub> ∝ V.'},
      {t:'It stays the same', r:'bad', lab:'Thought laminar head loss is independent of velocity', msg:'Head loss still rises with speed, linearly in laminar flow.'}]}],
   debrief:`Re = ${OIL_RE}, f = ${f3(OIL_F)} and h<sub>f</sub> ≈ ${f2(OIL_HF)} m of oil. In laminar flow, f = 64/Re and head loss grows linearly with speed.`},

  // ===== 6. Open channels and models =====
  {id:16, ch:'open', art:'channel', name:'The wadi flood channel', tag:'Calculation',
   tagline:'Manning’s equation',
   brief:`A concrete channel carries flood water around the park. It is rectangular, ${CH.b} m wide, on a slope of ${CH.S}, with Manning’s n = ${CH.n}. At the design flood it runs ${CH.y} m deep.`,
   facts:[[`${CH.b} m`,'width'],[`${CH.y} m`,'flow depth'],[`n = ${CH.n}`,'concrete']],
   steps:[
    {type:'num', key:'fm_chR', title:'Hydraulic radius', unit:'m',
     prompt:'What is the hydraulic radius?',
     eq:'R = A / P &nbsp;&nbsp; P = b + 2y', answer:CH_R, rel:0.006,
     traps:[{id:'fm_chRtop', v:CH_A / (CH.b + 2 * CH.y + CH.b), lab:'Counted the free surface in the wetted perimeter', msg:'The water surface isn’t in contact with the channel. P = b + 2y.'},
            {id:'fm_chRy', v:CH.y, lab:'Used flow depth as hydraulic radius', msg:'R = A/P, which is less than the depth for this channel.'}],
     hint:'A = 6 m², P = 7 m.'},
    {type:'num', key:'fm_chV', title:'Velocity', unit:'m/s',
     prompt:'What is the mean velocity in the channel?',
     eq:'V = (1/n)·R<sup>2/3</sup>·S<sup>1/2</sup>', answer:CH_V, rel:0.01,
     traps:[{id:'fm_chVy', v:Math.pow(CH.y, 2 / 3) * Math.sqrt(CH.S) / CH.n, lab:'Used flow depth as hydraulic radius', msg:'Use R = A/P, not the depth.'}],
     hint:'Use your R from the last step.'},
    {type:'num', key:'fm_chQ', title:'Flood discharge', unit:'m³/s',
     prompt:'What flow does the channel carry?',
     eq:'Q = V·A', answer:CH_Q, rel:0.01,
     traps:[{id:'fm_chQb', v:CH_V * CH.b, lab:'Multiplied velocity by width instead of area', msg:'That is flow per metre of depth. Multiply by the full flow area.'}],
     hint:'A = 4 × 1.5.'}],
   debrief:`The channel runs at ${f2(CH_V)} m/s and carries about ${f1(CH_Q)} m³/s. Manning’s equation links depth, slope and roughness to velocity.`},

  {id:17, ch:'open', art:'jump', name:'Calm or rushing?', tag:'Calculation',
   tagline:'Froude number and critical depth',
   brief:'Layla worries about a hydraulic jump where the flood channel meets the old culvert. She asks whether the design flow is calm (subcritical) or rushing (supercritical).',
   facts:[[`${f2(CH_V)} m/s`,'velocity'],[`${CH.y} m`,'depth'],[`${f1(CH_Q)} m³/s`,'flow']],
   steps:[
    {type:'num', key:'fm_fr', title:'Froude number', unit:'–',
     prompt:'What is the Froude number of the design flow?',
     eq:'Fr = V / √(g·y)', answer:CH_FR, rel:0.01,
     traps:[{id:'fm_frnosqrt', v:CH_V / (G * CH.y), lab:'Forgot the square root in the Froude number', msg:'The wave speed is √(g·y).'}],
     hint:'√(9.81 × 1.5) ≈ 3.84 m/s.'},
    {type:'num', key:'fm_yc', title:'Critical depth', unit:'m',
     prompt:'What is the critical depth for this flow?',
     eq:'y<sub>c</sub> = (q²/g)<sup>1/3</sup> &nbsp;&nbsp; q = Q/b', answer:CH_YC, rel:0.01,
     traps:[{id:'fm_ycQ', v:Math.cbrt(CH_Q ** 2 / G), lab:'Used total discharge instead of discharge per unit width', msg:'Use q = Q/b, the flow per metre of width.'}],
     hint:`q = ${f2(CH_Q / CH.b)} m²/s.`},
    {type:'choice', key:'fm_frjump', title:'Where’s the jump?',
     prompt:'A steep chute upstream makes the flow supercritical before it enters this channel. What happens at the transition?',
     options:[
      {t:'A hydraulic jump forms, with turbulence and energy loss, so the channel needs scour protection there', r:'ok', msg:'Right. The flow jumps from shallow and fast to deep and slow.'},
      {t:'The flow slows gradually without any disturbance', r:'bad', lab:'Thought supercritical-to-subcritical change is smooth', msg:'Going from supercritical to subcritical needs a jump.'},
      {t:'The flow speeds up further', r:'bad', lab:'Misunderstood the hydraulic jump', msg:'At a jump the flow slows down and gets deeper.'}]}],
   debrief:`Fr ≈ ${f2(CH_FR)}, so the flow is subcritical, deeper than the critical ${f2(CH_YC)} m. Supercritical flow arriving from a steep chute will jump to meet it.`},

  {id:18, ch:'open', art:'model', name:'Test the spillway model', tag:'Calculation',
   tagline:'Final day: scale it up',
   brief:`Before opening, the overflow spillway is tested as a 1:${MOD.Lr} scale model in the university lab. In the model, water flows at ${MOD.Vm} m/s and ${MOD.Qm * 1000} L/s. Layla wants the full-size numbers for the opening-day report.`,
   facts:[[`1:${MOD.Lr}`,'length scale'],[`${MOD.Vm} m/s`,'model velocity'],[`${MOD.Qm * 1000} L/s`,'model flow']],
   steps:[
    {type:'match', key:'fm_dimmatch', title:'Which number matters?',
     prompt:'Match each dimensionless number to what it compares with inertia.',
     choices:['Reynolds','Froude','Weber','Mach'],
     items:[
      {t:'Viscous forces', ans:'Reynolds'},
      {t:'Gravity', ans:'Froude'},
      {t:'Surface tension', ans:'Weber'},
      {t:'Compressibility', ans:'Mach'}],
     okMsg:'Right. Open-channel models like spillways are scaled by Froude number.',
     lab:'Mixed up dimensionless numbers'},
    {type:'num', key:'fm_modV', title:'Prototype velocity', unit:'m/s',
     prompt:'With Froude similarity, what is the full-size velocity?',
     eq:'V<sub>p</sub> = V<sub>m</sub>·√(L<sub>r</sub>)', answer:MOD_VP, rel:0.006,
     traps:[{id:'fm_modVlin', v:MOD.Vm * MOD.Lr, lab:'Scaled velocity linearly with length in a Froude model', msg:'Equal Froude numbers give V ∝ √L.'}],
     hint:'√25 = 5.'},
    {type:'num', key:'fm_modQ', title:'Prototype discharge', unit:'m³/s',
     prompt:'What is the full-size discharge?',
     eq:'Q<sub>p</sub> = Q<sub>m</sub>·L<sub>r</sub><sup>5/2</sup>', answer:MOD_QP, rel:0.006,
     traps:[{id:'fm_modQ2', v:MOD.Qm * MOD.Lr ** 2, lab:'Scaled discharge with area only', msg:'Q = V·A, so it scales as L<sup>1/2</sup> × L² = L<sup>5/2</sup>.'},
            {id:'fm_modQ3', v:MOD.Qm * MOD.Lr ** 3, lab:'Scaled discharge with volume', msg:'Discharge is a flow rate, not a volume: L<sup>5/2</sup> in a Froude model.'}],
     hint:'25<sup>2.5</sup> = 3125.'}],
   debrief:`Full size, the spillway runs at ${f1(MOD_VP)} m/s and ${f1(MOD_QP)} m³/s. Froude scaling: V ∝ L<sup>1/2</sup>, Q ∝ L<sup>5/2</sup>. Oasis Water Park is ready to open. Great work.`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const water = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--cold-soft)"/><line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="var(--cold)" stroke-width="2"/>`;
const ART = {
  pool(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Wave pool with pressure increasing with depth">
    ${water(20, 30, 320, 100)}<path d="M20 30 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="var(--cold)" stroke-width="2"/>
    <polygon points="250,30 250,130 330,130" fill="var(--hot-soft)" stroke="var(--hot)"/>${arrow(250, 70, 280, 70, 'var(--hot)', 2)}${arrow(250, 110, 310, 110, 'var(--hot)', 2)}
    <line x1="20" y1="130" x2="340" y2="130" stroke="var(--ink)" stroke-width="3"/><text x="40" y="84" class="svgtext">4 m</text><text x="200" y="146" class="svgmuted">p = ρgh grows with depth</text></svg>`; },
  mano(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Mercury U-tube manometer on a pipe">
    <rect x="20" y="20" width="140" height="30" rx="6" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><text x="40" y="40" class="svgtext">A</text>
    <path d="M120 50 V130 H220 V30" fill="none" stroke="var(--ink)" stroke-width="10" stroke-linecap="round"/>
    <path d="M120 50 V112" stroke="var(--cold)" stroke-width="6"/><path d="M120 112 V130 H220 V86" fill="none" stroke="var(--muted)" stroke-width="6"/>
    <line x1="230" y1="112" x2="300" y2="112" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="230" y1="86" x2="300" y2="86" stroke="var(--line)" stroke-dasharray="4 3"/>
    <text x="250" y="104" class="svgmuted">0.25 m Hg</text><text x="40" y="90" class="svgmuted">0.4 m water</text><text x="228" y="24" class="svgmuted">open</text></svg>`; },
  gate(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Vertical flood gate with triangular pressure">
    ${water(20, 20, 160, 110)}<rect x="180" y="20" width="10" height="110" fill="var(--ink)"/>
    <polygon points="180,20 180,130 120,130" fill="var(--hot-soft)" stroke="var(--hot)"/>${arrow(140, 93, 178, 93, 'var(--good)', 3)}
    <text x="200" y="98" class="svgtext">F at 2/3 depth</text><text x="40" y="60" class="svgmuted">3 m deep</text><line x1="20" y1="130" x2="340" y2="130" stroke="var(--line)" stroke-width="3"/></svg>`; },
  pontoon(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Floating pontoon stage">
    ${water(10, 80, 340, 60)}<rect x="90" y="46" width="180" height="60" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    ${Array.from({length:7}, (_, k) => `<circle cx="${110 + k * 24}" cy="36" r="6" fill="var(--hot)"/><rect x="${106 + k * 24}" y="40" width="8" height="6" fill="var(--hot)"/>`).join('')}
    <line x1="280" y1="46" x2="280" y2="80" stroke="var(--muted)"/><text x="286" y="66" class="svgmuted">freeboard</text><text x="286" y="98" class="svgmuted">draft</text></svg>`; },
  block(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Concrete block hanging under water from a load cell">
    <line x1="180" y1="0" x2="180" y2="60" stroke="var(--ink)" stroke-width="2"/><rect x="166" y="14" width="28" height="16" fill="var(--bg)" stroke="var(--ink)"/><text x="200" y="26" class="svgmuted">load cell</text>
    ${water(20, 50, 320, 90)}<rect x="150" y="70" width="60" height="44" fill="var(--line)" stroke="var(--ink)" stroke-width="2"/>
    ${arrow(130, 120, 130, 80, 'var(--cold)', 3)}<text x="70" y="104" class="svgmuted">buoyancy</text>${arrow(230, 80, 230, 130)}<text x="236" y="110" class="svgmuted">weight</text></svg>`; },
  meta(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Tilted boat with metacentre above centre of gravity">
    ${water(10, 90, 340, 50)}<g transform="rotate(-12 180 90)"><path d="M100 70 H260 L240 110 H120 Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <line x1="180" y1="20" x2="180" y2="110" stroke="var(--line)" stroke-dasharray="4 3"/><circle cx="180" cy="80" r="4" fill="var(--hot)"/><text x="186" y="84" class="svgmuted">G</text></g>
    <circle cx="196" cy="98" r="4" fill="var(--cold)"/><text x="202" y="108" class="svgmuted">B</text><circle cx="176" cy="40" r="4" fill="var(--good)"/><text x="160" y="36" class="svgtext">M</text>
    <line x1="196" y1="98" x2="176" y2="30" stroke="var(--cold)" stroke-dasharray="3 3"/></svg>`; },
  jet(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Fountain jet rising from a nozzle">
    ${water(40, 120, 280, 25)}<rect x="172" y="108" width="16" height="14" fill="var(--ink)"/>
    <path d="M180 108 C178 60 176 30 180 14 C184 30 182 60 180 108" fill="var(--cold-soft)" stroke="var(--cold)"/>
    ${[[160, 30], [200, 26], [150, 50], [210, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--cold)"/>`).join('')}
    <line x1="230" y1="14" x2="230" y2="108" stroke="var(--line)"/><text x="236" y="64" class="svgtext">8 m</text></svg>`; },
  venturi(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Venturi meter">
    <path d="M10 50 H110 L160 70 H200 L260 50 H350 V110 H260 L200 90 H160 L110 110 H10 Z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>
    <line x1="60" y1="50" x2="60" y2="16" stroke="var(--ink)" stroke-width="3"/><line x1="180" y1="70" x2="180" y2="16" stroke="var(--ink)" stroke-width="3"/>
    <rect x="56" y="22" width="8" height="28" fill="var(--hot)"/><rect x="176" y="46" width="8" height="24" fill="var(--hot)"/>
    ${arrow(20, 80, 90, 80, 'var(--cold)', 3)}<text x="70" y="140" class="svgmuted">200 mm</text><text x="160" y="140" class="svgmuted">100 mm throat</text></svg>`; },
  siphon(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Siphon over a wall">
    ${water(10, 70, 140, 70)}<rect x="150" y="40" width="20" height="100" fill="var(--line)"/>
    <path d="M100 120 V30 Q100 16 120 16 H200 Q220 16 220 30 V130" fill="none" stroke="var(--ink)" stroke-width="6"/>
    <text x="120" y="12" class="svgmuted">crest +2 m</text><text x="228" y="134" class="svgmuted">outlet −3 m</text>${arrow(220, 120, 220, 146, 'var(--cold)', 2)}</svg>`; },
  nozzle(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Fire hose nozzle and jet">
    <rect x="10" y="60" width="160" height="30" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M170 60 L230 70 V80 L170 90 Z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M230 72 Q300 70 350 90" fill="none" stroke="var(--cold)" stroke-width="6"/>${arrow(170, 110, 110, 110, 'var(--hot)', 3)}
    <text x="80" y="130" class="svgmuted">force to hold</text><text x="30" y="52" class="svgmuted">65 mm, p₁</text><text x="240" y="60" class="svgmuted">25 mm jet</text></svg>`; },
  plate(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Jet hitting a flat plate">
    <rect x="20" y="66" width="40" height="18" fill="var(--ink)"/><line x1="60" y1="75" x2="230" y2="75" stroke="var(--cold)" stroke-width="8"/>
    <rect x="232" y="20" width="10" height="110" fill="var(--ink)"/><path d="M230 75 Q226 40 222 20 M230 75 Q226 110 222 130" stroke="var(--cold)" stroke-width="4" fill="none"/>
    ${arrow(250, 75, 320, 75, 'var(--hot)', 3)}<text x="260" y="66" class="svgmuted">F = ρQV</text></svg>`; },
  cv(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Control volume around a pipe bend">
    <path d="M20 100 H180 Q240 100 240 40 V10" fill="none" stroke="var(--cold)" stroke-width="16"/>
    <rect x="120" y="20" width="160" height="110" fill="none" stroke="var(--hot)" stroke-width="2" stroke-dasharray="6 4"/>
    ${arrow(60, 128, 116, 128, 'var(--muted)', 2)}<text x="40" y="146" class="svgmuted">p₁A₁, ρQV₁ in</text><text x="256" y="16" class="svgmuted">out</text><text x="130" y="36" class="svgtext">CV</text></svg>`; },
  reynolds(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Laminar and turbulent pipe flow">
    <rect x="20" y="20" width="320" height="44" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    ${[30, 38, 42, 46, 54].map((y, k) => `<line x1="30" y1="${y}" x2="330" y2="${y}" stroke="var(--cold)" stroke-width="2"/>`).join('')}
    <rect x="20" y="86" width="320" height="44" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M30 108 C60 90 80 128 110 104 S160 92 190 116 S240 92 270 110 S310 100 330 106" fill="none" stroke="var(--hot)" stroke-width="2"/>
    <text x="24" y="14" class="svgmuted">laminar: oil, Re = 1500</text><text x="24" y="146" class="svgmuted">turbulent: water, Re = 150 000</text></svg>`; },
  pump(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pump lifting water to a slide tower">
    ${water(10, 110, 90, 30)}<circle cx="120" cy="120" r="14" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="113" y="125" class="svgmuted">P</text>
    <path d="M134 120 H260 V30 H300" fill="none" stroke="var(--cold)" stroke-width="5"/><rect x="290" y="20" width="50" height="110" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <path d="M300 30 Q330 60 310 130" fill="none" stroke="var(--hot)" stroke-width="4"/><text x="170" y="112" class="svgmuted">500 m main</text><text x="264" y="78" class="svgmuted">15 m</text></svg>`; },
  oil(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Parabolic laminar velocity profile">
    <line x1="20" y1="30" x2="340" y2="30" stroke="var(--ink)" stroke-width="3"/><line x1="20" y1="120" x2="340" y2="120" stroke="var(--ink)" stroke-width="3"/>
    <path d="M140 30 Q260 75 140 120" fill="none" stroke="var(--hot)" stroke-width="2.5"/>
    ${[45, 60, 75, 90, 105].map(y => { const u = 120 * (1 - ((y - 75) / 45) ** 2); return arrow(140, y, 140 + u, y, 'var(--cold)', 2); }).join('')}
    <text x="24" y="146" class="svgmuted">laminar: parabolic profile, f = 64/Re</text></svg>`; },
  channel(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rectangular flood channel cross-section">
    <path d="M80 20 V120 H280 V20" fill="none" stroke="var(--ink)" stroke-width="4"/>${water(82, 60, 196, 58)}
    <path d="M80 60 V120 H280 V60" fill="none" stroke="var(--hot)" stroke-width="3" stroke-dasharray="6 3"/>
    <text x="150" y="140" class="svgmuted">b = 4 m</text><text x="286" y="94" class="svgmuted">y = 1.5 m</text><text x="90" y="40" class="svgmuted">wetted perimeter (dashed)</text></svg>`; },
  jump(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Hydraulic jump in a channel">
    <line x1="10" y1="130" x2="350" y2="130" stroke="var(--ink)" stroke-width="3"/>
    <path d="M10 112 H150 C170 110 180 70 200 66 H350 V130 H10 Z" fill="var(--cold-soft)" stroke="var(--cold)" stroke-width="2"/>
    ${[160, 172, 184].map(x => `<circle cx="${x}" cy="${96 - (x - 160) / 2}" r="4" fill="none" stroke="var(--cold)"/>`).join('')}
    <text x="20" y="104" class="svgmuted">fast, shallow</text><text x="240" y="58" class="svgmuted">slow, deep</text><text x="150" y="30" class="svgtext">jump</text></svg>`; },
  model(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Spillway model and prototype">
    <path d="M20 40 H70 Q90 40 110 100 H150" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M20 36 H70 Q92 36 112 96 H150" fill="none" stroke="var(--cold)" stroke-width="3"/>
    <text x="30" y="124" class="svgmuted">model 1:25</text>
    <path d="M170 20 H240 Q270 20 300 120 H350" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M170 14 H240 Q274 14 304 112 H350" fill="none" stroke="var(--cold)" stroke-width="6"/>
    <text x="200" y="144" class="svgmuted">prototype</text></svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (19–36): three more per chapter ----
const fx = (v, d = 2) => (+v).toFixed(d);
const TANK = {sgo:0.85, ho:2, hw:1.5};                                    // oil SG, m oil, m water
const TANK_P = G * RHO * (TANK.sgo * TANK.ho + TANK.hw) / 1000;          // kPa
const SG2 = {top:1, h:2, b:1.5};                                          // m below surface, m tall, m wide
const SG2_hc = SG2.top + SG2.h / 2, SG2_A = SG2.b * SG2.h;
const SG2_F = RHO * G * SG2_hc * SG2_A / 1000, SG2_ycp = SG2_hc + (SG2.b * SG2.h ** 3 / 12) / (SG2_hc * SG2_A);
const LIFT = {F:200, d1:0.05, d2:0.4, up:0.1};                            // N, m, m, m
const LIFT_R = (LIFT.d2 / LIFT.d1) ** 2;
const RAFT = {rho:600, t:0.5, Lx:2, Ly:3};                                // kg/m³, m thick, m, m
const RAFT_d = RAFT.rho / RHO * RAFT.t, RAFT_add = RHO * G * RAFT.Lx * RAFT.Ly * (RAFT.t - RAFT_d) / 1000;
const BUOY = {V:0.8, m:150};                                              // m³, kg
const BUOY_T = (RHO * BUOY.V - BUOY.m) * G;                               // N
const PIT = {dh:0.18, b:3, y:0.8};                                        // m, m, m
const PIT_V = Math.sqrt(2 * G * PIT.dh);
const ORI = {h:2.5, d:0.05, Cd:0.62};
const ORI_V = Math.sqrt(2 * G * ORI.h), ORI_Q = ORI.Cd * area(ORI.d) * ORI_V * 1000;   // m/s, L/s
const BEND = {D:0.3, Q:0.2, p:150};                                       // m, m³/s, kPa
const BEND_V = BEND.Q / area(BEND.D), BEND_Fx = (BEND.p * 1000 * area(BEND.D) + RHO * BEND.Q * BEND_V) / 1000;   // kN
const BEND_R = Math.SQRT2 * BEND_Fx;
const CART = {V:20, A:0.002, u:8};                                        // m/s, m², m/s
const CART_F = RHO * CART.A * (CART.V - CART.u) ** 2;
const MIN = {V:2, K:[0.5, 0.9, 0.9, 10, 1.0]};
const MIN_hv = MIN.V ** 2 / (2 * G), MIN_K = MIN.K.reduce((a, b) => a + b, 0), MIN_hm = MIN_K * MIN_hv;
const SER = {Q:0.04, A:{D:0.2, L:300, f:0.02}, B:{D:0.15, L:200, f:0.022}};
const hfOf = p => { const V = SER.Q / area(p.D); return p.f * p.L / p.D * V * V / (2 * G); };
const SER_hA = hfOf(SER.A), SER_hB = hfOf(SER.B);
const JMP = {y1:0.3, V1:8};
const JMP_Fr = JMP.V1 / Math.sqrt(G * JMP.y1), JMP_y2 = JMP.y1 / 2 * (Math.sqrt(1 + 8 * JMP_Fr ** 2) - 1);
const JMP_dE = (JMP_y2 - JMP.y1) ** 3 / (4 * JMP.y1 * JMP_y2);
const BHS = {A:2};
const BHS_y = Math.sqrt(BHS.A / 2);
const WEIR = {Cd:0.62, L:1.5, H:0.3};
const WEIR_Q = WEIR.Cd * 2 / 3 * Math.sqrt(2 * G) * WEIR.L * WEIR.H ** 1.5;

LEVELS.push(
  // ===== Hydrostatics =====
  {id:19, ch:'hyd', art:'x_tank', name:'Oil over water', tag:'Calculation',
   tagline:'Two fluids, one pressure gauge',
   brief:`The wave machine’s settling tank holds ${TANK.ho} m of hydraulic oil (SG ${TANK.sgo}) floating on ${TANK.hw} m of water. Layla wants the gauge pressure on the tank floor.`,
   facts:[[`${TANK.ho} m`,`oil, SG ${TANK.sgo}`],[`${TANK.hw} m`,'water']],
   steps:[
    {type:'num', key:'fx_tkP', title:'Floor pressure', unit:'kPa',
     prompt:'What is the gauge pressure at the floor?', eq:'p = Σ ρ<sub>i</sub> g h<sub>i</sub>', answer:TANK_P, rel:0.01,
     traps:[{id:'fx_tkwater', v:G * (TANK.ho + TANK.hw), lab:'Treated a layered tank as all water', msg:'The oil is lighter than water. Use its own density for its layer.'},
            {id:'fx_tkoil', v:G * TANK.sgo * (TANK.ho + TANK.hw), lab:'Used one density for every layer', msg:'Each layer adds ρgh with its own density.'}],
     hint:'9.81 × (0.85 × 2 + 1 × 1.5).'},
    {type:'num', key:'fx_tkh', title:'Equivalent water head', unit:'m',
     prompt:'How tall a column of water alone gives the same floor pressure?', eq:'h = p / (ρ<sub>w</sub> g)', answer:TANK_P / G, rel:0.01,
     traps:[{id:'fx_tktot', v:TANK.ho + TANK.hw, lab:'Added fluid depths without weighting by density', msg:'The oil layer counts as less water head than its depth.'}],
     hint:'Divide by 9.81.'},
    {type:'choice', key:'fx_tkwhy', title:'Why is the oil on top?',
     prompt:'Why does the oil sit above the water?',
     options:[{t:'It is less dense, so it floats', r:'ok', msg:'Right. Lighter immiscible fluids rise to the top.'},
      {t:'Oil is pumped in last', r:'bad', lab:'Thought filling order sets fluid layering', msg:'Order doesn’t matter. Density does.'},
      {t:'Oil has higher viscosity', r:'mid', lab:'Linked layering to viscosity', msg:'Viscosity sets how fast it separates, not which fluid ends on top.'}]}],
   debrief:`The floor sees ${fx(TANK_P, 1)} kPa, the same as ${fx(TANK_P / G)} m of water. Add ρgh layer by layer.`},

  {id:20, ch:'hyd', art:'x_gate2', name:'The submerged hatch', tag:'Calculation',
   tagline:'Centroid depth, then the centre of pressure',
   brief:`An inspection hatch in the lagoon wall is ${SG2.b} m wide and ${SG2.h} m tall. Its top edge is ${SG2.top} m below the water surface.`,
   facts:[[`${SG2.b} × ${SG2.h} m`,'hatch'],[`${SG2.top} m`,'top edge depth']],
   steps:[
    {type:'num', key:'fx_hgF', title:'Water force', unit:'kN',
     prompt:'What is the total water force on the hatch?', eq:'F = ρ g h<sub>c</sub> A', answer:SG2_F, rel:0.01,
     traps:[{id:'fx_hgtop', v:RHO * G * SG2.top * SG2_A / 1000, lab:'Used the depth of the top edge instead of the centroid', msg:'Use the centroid depth: 1 + 2/2 = 2 m.'},
            {id:'fx_hgbot', v:RHO * G * (SG2.top + SG2.h) * SG2_A / 1000, lab:'Used the depth of the bottom edge instead of the centroid', msg:'Pressure varies over the hatch. Average it at the centroid.'}],
     hint:'h<sub>c</sub> = 2 m, A = 3 m².'},
    {type:'num', key:'fx_hgY', title:'Centre of pressure', unit:'m',
     prompt:'At what depth does the resultant act?', eq:'y<sub>cp</sub> = h<sub>c</sub> + I<sub>c</sub> / (h<sub>c</sub> A)', answer:SG2_ycp, rel:0.005,
     traps:[{id:'fx_hgcent', v:SG2_hc, lab:'Placed the centre of pressure at the centroid', msg:'Pressure grows with depth, so the resultant sits below the centroid.'}],
     hint:'I<sub>c</sub> = b h³/12 = 1.0 m⁴.'},
    {type:'choice', key:'fx_hgdeep', title:'Deeper hatch',
     prompt:'If the same hatch were much deeper, what happens to the gap between centroid and centre of pressure?',
     options:[{t:'It shrinks, because I<sub>c</sub>/(h<sub>c</sub>A) gets smaller', r:'ok', msg:'Right. Deep down the pressure is nearly uniform over the hatch.'},
      {t:'It grows with depth', r:'bad', lab:'Thought the centre-of-pressure offset grows with depth', msg:'h<sub>c</sub> is in the denominator, so the offset shrinks.'},
      {t:'It stays the same', r:'bad', lab:'Thought the centre-of-pressure offset is fixed by shape alone', msg:'The offset depends on depth through h<sub>c</sub>.'}]}],
   debrief:`The hatch carries ${fx(SG2_F, 1)} kN acting ${fx(SG2_ycp, 3)} m deep. Use the centroid for the force and add I<sub>c</sub>/(h<sub>c</sub>A) for where it acts.`},

  {id:21, ch:'hyd', art:'x_lift', name:'Hydraulic boat lift', tag:'Calculation',
   tagline:'Pascal’s law at work',
   brief:`The boat workshop has a hydraulic lift. A ${LIFT.F} N push on a ${LIFT.d1 * 1000} mm piston drives a ${LIFT.d2 * 1000} mm piston under the boat. Ignore height differences.`,
   facts:[[`${LIFT.F} N`,'input'],[`${LIFT.d1 * 1000} mm`,'small piston'],[`${LIFT.d2 * 1000} mm`,'large piston']],
   steps:[
    {type:'num', key:'fx_lfF', title:'Lifting force', unit:'N',
     prompt:'What force does the large piston deliver?', eq:'F₂ = F₁ (D₂/D₁)²', answer:LIFT.F * LIFT_R, rel:0.01,
     traps:[{id:'fx_lfD', v:LIFT.F * LIFT.d2 / LIFT.d1, lab:'Scaled force by diameter ratio instead of area ratio', msg:'Pressure is equal, so force scales with area: diameter squared.'}],
     hint:'(400/50)² = 64.'},
    {type:'num', key:'fx_lfS', title:'Pump stroke', unit:'m',
     prompt:'How far must the small piston travel in total to raise the boat 0.1 m?', eq:'s₁ = s₂ (D₂/D₁)²', answer:LIFT.up * LIFT_R, rel:0.01,
     traps:[{id:'fx_lfSinv', v:LIFT.up / LIFT_R, lab:'Thought the small piston moves less than the large one', msg:'Volume is conserved, so the small piston moves 64 times further.'}],
     hint:'Same volume pushed from one cylinder to the other.'},
    {type:'choice', key:'fx_lfwhy', title:'Free energy?',
     prompt:'Is the lift creating energy?',
     options:[{t:'No. Force goes up 64 times, distance goes down 64 times', r:'ok', msg:'Right. Work in equals work out (less friction).'},
      {t:'Yes, that is why hydraulics are used', r:'bad', lab:'Thought hydraulic machines create energy', msg:'They multiply force, not energy.'},
      {t:'Only when the oil is hot', r:'bad', lab:'Linked energy gain to fluid temperature', msg:'No machine creates energy. It trades force for distance.'}]}],
   debrief:`A ${LIFT.F} N push lifts ${fx(LIFT.F * LIFT_R, 0)} N, but the small piston moves ${fx(LIFT.up * LIFT_R, 1)} m. Pressure is the same everywhere in a connected fluid at one level.`},

  // ===== Buoyancy =====
  {id:22, ch:'buoy', art:'pontoon', name:'Timber raft ride', tag:'Calculation',
   tagline:'How deep does it float?',
   brief:`The rapids ride uses solid timber rafts, ${RAFT.Lx} × ${RAFT.Ly} m and ${RAFT.t} m thick, density ${RAFT.rho} kg/m³.`,
   facts:[[`${RAFT.rho} kg/m³`,'timber'],[`${RAFT.t} m`,'thickness'],[`${RAFT.Lx} × ${RAFT.Ly} m`,'plan']],
   steps:[
    {type:'num', key:'fx_rfD', title:'Empty draft', unit:'m',
     prompt:'How deep does the empty raft float?', eq:'d = (ρ<sub>raft</sub>/ρ<sub>w</sub>) · t', answer:RAFT_d, rel:0.01,
     traps:[{id:'fx_rfinv', v:RAFT.t - RAFT_d, lab:'Gave the freeboard instead of the draft', msg:'That is the height above water. The draft is the part below.'}],
     hint:'Floating: weight = weight of displaced water.'},
    {type:'num', key:'fx_rfL', title:'Load to sink it flush', unit:'kN',
     prompt:'What extra load would push the raft down until its deck is level with the water?', eq:'ΔW = ρ<sub>w</sub> g A (t − d)', answer:RAFT_add, rel:0.01,
     traps:[{id:'fx_rffull', v:RHO * G * RAFT.Lx * RAFT.Ly * RAFT.t / 1000, lab:'Used the whole raft volume instead of the extra volume submerged', msg:'The raft’s own weight already uses part of the buoyancy.'}],
     hint:'Only the 0.2 m of freeboard adds buoyancy.'},
    {type:'choice', key:'fx_rfsea', title:'Seawater',
     prompt:'If the same raft floated in seawater (1025 kg/m³), its draft would…',
     options:[{t:'decrease slightly', r:'ok', msg:'Right. Denser water gives more buoyancy per metre of draft.'},
      {t:'increase slightly', r:'bad', lab:'Thought denser water makes things float lower', msg:'Denser water lifts more, so less draft is needed.'},
      {t:'stay the same', r:'bad', lab:'Ignored fluid density in floating draft', msg:'Draft depends on the density ratio.'}]}],
   debrief:`The raft floats ${fx(RAFT_d)} m deep and can take ${fx(RAFT_add, 1)} kN before the deck goes under.`},

  {id:23, ch:'buoy', art:'x_buoy', name:'Buoy on a chain', tag:'Calculation',
   tagline:'Held under by its anchor',
   brief:`A marker buoy with volume ${BUOY.V} m³ and mass ${BUOY.m} kg is held fully under water by a vertical anchor chain at high tide.`,
   facts:[[`${BUOY.V} m³`,'volume'],[`${BUOY.m} kg`,'mass']],
   steps:[
    {type:'num', key:'fx_byT', title:'Chain tension', unit:'N',
     prompt:'What is the tension in the chain?', eq:'T = ρ g V − m g', answer:BUOY_T, rel:0.01,
     traps:[{id:'fx_byFB', v:RHO * G * BUOY.V, lab:'Forgot to subtract the buoy’s own weight', msg:'The buoy’s weight helps hold it down. Subtract m g.'},
            {id:'fx_bykg', v:RHO * BUOY.V - BUOY.m, lab:'Gave the answer in kilograms instead of newtons', msg:'Multiply by g to get a force.'}],
     hint:'Buoyancy up, weight and chain down.'},
    {type:'num', key:'fx_byfrac', title:'If the chain snaps', unit:'%',
     prompt:'If the chain snaps, what percentage of the buoy’s volume stays under water?', eq:'V<sub>sub</sub>/V = m / (ρ V)', answer:BUOY.m / (RHO * BUOY.V) * 100, rel:0.01,
     traps:[{id:'fx_byabove', v:100 - BUOY.m / (RHO * BUOY.V) * 100, lab:'Gave the fraction above water instead of below', msg:'The question asks for the submerged part.'}],
     hint:'150 / 800.'},
    {type:'choice', key:'fx_bydeep', title:'Deeper at high tide',
     prompt:'At an even higher tide the buoy is pulled 1 m deeper. The chain tension…',
     options:[{t:'stays the same, since buoyancy doesn’t depend on depth once fully submerged', r:'ok', msg:'Right. Same displaced volume, same buoyancy.'},
      {t:'rises because pressure is higher deeper down', r:'bad', lab:'Thought buoyancy increases with depth for a submerged body', msg:'Pressure rises on top and bottom equally, so the net force doesn’t change.'},
      {t:'falls', r:'bad', lab:'Thought buoyancy falls with depth', msg:'For an incompressible buoy, buoyancy is constant once submerged.'}]}],
   debrief:`The chain holds ${fx(BUOY_T, 0)} N. Free, the buoy floats with ${fx(BUOY.m / (RHO * BUOY.V) * 100, 1)}% under water.`},

  {id:24, ch:'buoy', art:'block', name:'Sink or float?', tag:'Concepts',
   tagline:'Archimedes in one rule',
   brief:'A school group visits the park’s science corner. Layla asks you to run the floating quiz.',
   facts:[['1000 kg/m³','fresh water'],['F<sub>B</sub> = ρ g V<sub>disp</sub>','Archimedes']],
   steps:[
    {type:'match', key:'fx_sfmatch', title:'What does it do?',
     prompt:'Each object is dropped into fresh water. What happens?', choices:['Floats','Sinks','Hovers'],
     items:[{t:'Ice, 917 kg/m³', ans:'Floats'},{t:'Concrete, 2400 kg/m³', ans:'Sinks'},{t:'Sealed drum averaging 1000 kg/m³', ans:'Hovers'},{t:'Pine, 500 kg/m³', ans:'Floats'}],
     okMsg:'Right. Compare the object’s average density with the water’s.', lab:'Misjudged floating from density'},
    {type:'multi', key:'fx_sfrules', title:'Buoyancy facts',
     prompt:'Which statements are true?',
     options:[{t:'Buoyancy equals the weight of fluid displaced', ok:true},{t:'A steel ship floats because its average density is less than water', ok:true},{t:'Heavier objects always feel more buoyancy', ok:false, lab:'Linked buoyancy to the object’s weight rather than its displaced volume'},{t:'A floating body displaces its own weight of fluid', ok:true}],
     okMsg:'Right. Buoyancy depends on displaced volume, not on what the object is made of.', missLab:'Missed facts about buoyancy'},
    {type:'choice', key:'fx_sfice', title:'Melting ice',
     prompt:'An ice cube floats in a full glass of water. When it melts, the water level…',
     options:[{t:'stays the same', r:'ok', msg:'Right. The ice already displaced exactly its own weight of water.'},
      {t:'rises and spills over', r:'bad', lab:'Thought melting floating ice raises the water level', msg:'The meltwater fills exactly the volume the ice displaced.'},
      {t:'drops', r:'bad', lab:'Thought melting floating ice lowers the water level', msg:'The meltwater exactly fills the hole the ice made.'}]}],
   debrief:'Average density decides floating. Buoyancy equals the weight of displaced fluid, whatever the object is made of.'},

  // ===== Bernoulli =====
  {id:25, ch:'bern', art:'x_pitot', name:'Pitot tube on the lazy river', tag:'Calculation',
   tagline:'Turn a height into a speed',
   brief:`To check the lazy river’s current, you dip a Pitot tube facing upstream. The water in it rises ${PIT.dh * 100} cm above the river surface. The channel is ${PIT.b} m wide and ${PIT.y} m deep.`,
   facts:[[`${PIT.dh * 100} cm`,'Pitot rise'],[`${PIT.b} m`,'width'],[`${PIT.y} m`,'depth']],
   steps:[
    {type:'num', key:'fx_ptV', title:'Current speed', unit:'m/s',
     prompt:'What is the water speed at the tube?', eq:'V = √(2gΔh)', answer:PIT_V, rel:0.01,
     traps:[{id:'fx_ptno2', v:Math.sqrt(G * PIT.dh), lab:'Dropped the 2 in V = √(2gh)', msg:'Velocity head is V²/2g, so V = √(2gΔh).'},
            {id:'fx_ptcm', v:Math.sqrt(2 * G * PIT.dh * 100), lab:'Used centimetres in a formula expecting metres', msg:'Convert 18 cm to 0.18 m first.'}],
     hint:'2 × 9.81 × 0.18, then square root.'},
    {type:'num', key:'fx_ptQ', title:'Flow rate', unit:'m³/s',
     prompt:'Assume this speed is the mean speed. What is the flow?', eq:'Q = V · b · y', answer:PIT_V * PIT.b * PIT.y, rel:0.01,
     traps:[{id:'fx_ptQb', v:PIT_V * PIT.b, lab:'Multiplied speed by width only, not by area', msg:'Q = V × area = V × width × depth.'}],
     hint:'Area 2.4 m².'},
    {type:'choice', key:'fx_ptwhy', title:'Surface reading',
     prompt:'The Pitot reading is taken near the surface. Is the mean speed likely higher or lower?',
     options:[{t:'Lower, because friction slows the water near the bed and walls', r:'ok', msg:'Right. The mean is usually about 80–90% of the surface speed.'},
      {t:'Higher, because deeper water is under more pressure', r:'bad', lab:'Thought higher pressure means higher speed in a channel', msg:'Hydrostatic pressure doesn’t speed the water up. Bed friction slows it.'},
      {t:'Exactly the same everywhere', r:'mid', lab:'Assumed a uniform velocity profile', msg:'Real channels have slower water near the boundaries.'}]}],
   debrief:`The river runs at about ${fx(PIT_V)} m/s, roughly ${fx(PIT_V * PIT.b * PIT.y)} m³/s. A Pitot tube turns velocity head into a height you can see.`},

  {id:26, ch:'bern', art:'x_tank', name:'Drain the splash tank', tag:'Calculation',
   tagline:'Torricelli and the vena contracta',
   brief:`The splash tank has a ${ORI.d * 1000} mm sharp-edged orifice in its side, ${ORI.h} m below the water surface. Its discharge coefficient is ${ORI.Cd}.`,
   facts:[[`${ORI.h} m`,'head'],[`${ORI.d * 1000} mm`,'orifice'],[`${ORI.Cd}`,'C<sub>d</sub>']],
   steps:[
    {type:'num', key:'fx_orV', title:'Ideal jet speed', unit:'m/s',
     prompt:'What is the ideal jet speed?', eq:'V = √(2gh)', answer:ORI_V, rel:0.01,
     traps:[{id:'fx_orVg', v:Math.sqrt(G * ORI.h), lab:'Dropped the 2 in Torricelli’s formula', msg:'V = √(2gh).'}],
     hint:'√(2 × 9.81 × 2.5).'},
    {type:'num', key:'fx_orQ', title:'Actual flow', unit:'L/s',
     prompt:'What is the actual flow through the orifice?', eq:'Q = C<sub>d</sub> A √(2gh)', answer:ORI_Q, rel:0.01,
     traps:[{id:'fx_orQi', v:ORI_Q / ORI.Cd, lab:'Left out the discharge coefficient', msg:'A real orifice passes only about 62% of the ideal flow.'},
            {id:'fx_orQm3', v:ORI_Q / 1000, lab:'Gave m³/s when L/s was asked', msg:'Multiply m³/s by 1000 to get L/s.'}],
     hint:'A = π(0.05)²/4.'},
    {type:'choice', key:'fx_orvc', title:'Why C<sub>d</sub> < 1?',
     prompt:'Why is the discharge coefficient well below 1?',
     options:[{t:'The jet contracts just outside the orifice (vena contracta), and there is a little friction', r:'ok', msg:'Right. Contraction is the main effect; C<sub>c</sub> ≈ 0.62 for a sharp edge.'},
      {t:'Air bubbles block part of the hole', r:'bad', lab:'Blamed air for the orifice coefficient', msg:'It is mostly the jet contracting, not air.'},
      {t:'The water is slowed by gravity in the jet', r:'bad', lab:'Thought gravity slows a horizontal jet', msg:'Gravity bends the jet down; the coefficient is about contraction.'}]}],
   debrief:`The orifice passes about ${fx(ORI_Q, 1)} L/s. Real orifices need C<sub>d</sub>, mostly because the jet contracts.`},

  {id:27, ch:'bern', art:'x_egl', name:'Energy and hydraulic grade lines', tag:'Concepts',
   tagline:'Read the pipeline like a map',
   brief:'Layla pins the slide tower’s pipeline profile on the wall and asks you to explain the two lines drawn above it.',
   facts:[['EGL','z + p/ρg + V²/2g'],['HGL','z + p/ρg']],
   steps:[
    {type:'match', key:'fx_egmatch', title:'Gap between the lines',
     prompt:'Match each feature on the profile to what it means.', choices:['Velocity head','Pressure head','Head loss'],
     items:[{t:'Gap between EGL and HGL', ans:'Velocity head'},{t:'Gap between HGL and the pipe', ans:'Pressure head'},{t:'Drop in the EGL along the pipe', ans:'Head loss'}],
     okMsg:'Right. EGL − HGL = V²/2g, HGL − z = p/ρg, and the EGL falls with friction.', lab:'Misread the energy and hydraulic grade lines'},
    {type:'choice', key:'fx_egneg', title:'HGL below the pipe',
     prompt:'At one high point the HGL dips below the pipe. What does that mean?',
     options:[{t:'The pressure there is below atmospheric', r:'ok', msg:'Right. Negative gauge pressure, and a risk of air release or cavitation.'},
      {t:'The water flows backwards', r:'bad', lab:'Read a low HGL as reversed flow', msg:'Flow follows the falling EGL, not the HGL position.'},
      {t:'The pipe is empty', r:'bad', lab:'Read a low HGL as an empty pipe', msg:'The pipe is full; the pressure is just sub-atmospheric.'}]},
    {type:'multi', key:'fx_egpump', title:'Pumps and turbines',
     prompt:'Which statements are true?',
     options:[{t:'A pump makes the EGL jump up', ok:true},{t:'A turbine makes the EGL drop suddenly', ok:true},{t:'The EGL can rise along a plain pipe with no pump', ok:false, lab:'Thought energy can rise in a pipe without a pump'},{t:'Where the pipe narrows, the HGL drops closer to the pipe even with little loss', ok:true}],
     okMsg:'Right. Pumps add head, turbines take it, and faster flow trades pressure head for velocity head.', missLab:'Missed how pumps, turbines and contractions show on the grade lines'}],
   debrief:'The EGL only falls, except at pumps. The HGL sits one velocity head below it, and where it drops under the pipe the pressure is negative.'},

  // ===== Momentum =====
  {id:28, ch:'mom', art:'x_bend', name:'Thrust block at the bend', tag:'Calculation',
   tagline:'Pressure plus momentum',
   brief:`The main supply turns 90° in the horizontal plane. The pipe is ${BEND.D * 1000} mm, carrying ${BEND.Q} m³/s at ${BEND.p} kPa gauge. Ignore losses, so the pressure is the same at both ends.`,
   facts:[[`${BEND.D * 1000} mm`,'pipe'],[`${BEND.Q} m³/s`,'flow'],[`${BEND.p} kPa`,'pressure']],
   steps:[
    {type:'num', key:'fx_bdV', title:'Velocity', unit:'m/s',
     prompt:'What is the velocity in the pipe?', eq:'V = Q / A', answer:BEND_V, rel:0.01,
     traps:[{id:'fx_bdVd', v:BEND.Q / (Math.PI * BEND.D ** 2), lab:'Used πD² instead of πD²/4 for pipe area', msg:'A = πD²/4.'}],
     hint:'A = π × 0.3²/4.'},
    {type:'num', key:'fx_bdFx', title:'Force in one direction', unit:'kN',
     prompt:'What is the size of the force the bend needs in the x-direction (inlet direction)?', eq:'F<sub>x</sub> = pA + ρQV', answer:BEND_Fx, rel:0.01,
     traps:[{id:'fx_bdmom', v:RHO * BEND.Q * BEND_V / 1000, lab:'Ignored pressure forces at a pipe bend', msg:'At this pressure, the pA term is far larger than the momentum term.'},
            {id:'fx_bdpA', v:BEND.p * area(BEND.D), lab:'Ignored the momentum change at a pipe bend', msg:'Add ρQV for the change in momentum.'}],
     hint:'pA ≈ 10.6 kN; ρQV ≈ 0.57 kN.'},
    {type:'num', key:'fx_bdR', title:'Thrust block force', unit:'kN',
     prompt:'The y-force is the same size. What resultant must the thrust block resist?', eq:'R = √(F<sub>x</sub>² + F<sub>y</sub>²)', answer:BEND_R, rel:0.01,
     traps:[{id:'fx_bdR2', v:2 * BEND_Fx, lab:'Added perpendicular force components directly', msg:'Combine them with Pythagoras.'}],
     hint:'√2 × F<sub>x</sub>.'}],
   debrief:`The block must resist about ${fx(BEND_R, 1)} kN at 45°. In pressurised mains, the pA term usually dominates.`},

  {id:29, ch:'mom', art:'plate', name:'Water cannon cart', tag:'Calculation',
   tagline:'A jet on a moving plate',
   brief:`The splash zone has a cart pushed by a water jet. The jet leaves at ${CART.V} m/s with area ${CART.A * 1e4} cm² and hits a flat plate on the cart, which is moving away at ${CART.u} m/s.`,
   facts:[[`${CART.V} m/s`,'jet'],[`${CART.A * 1e4} cm²`,'jet area'],[`${CART.u} m/s`,'cart speed']],
   steps:[
    {type:'num', key:'fx_ctF2', title:'Force on the plate', unit:'N',
     prompt:'What force does the jet put on the moving plate?', eq:'F = ρ A (V − u)²', answer:CART_F, rel:0.01,
     traps:[{id:'fx_ctfix', v:RHO * CART.A * CART.V ** 2, lab:'Used the fixed-plate formula for a moving plate', msg:'The plate runs away from the jet, so use the relative speed V − u.'},
            {id:'fx_ctmix', v:RHO * CART.A * CART.V * (CART.V - CART.u), lab:'Mixed absolute and relative speeds in the jet momentum', msg:'Both the mass flow hitting the plate and the speed change use V − u.'}],
     hint:'Relative speed 12 m/s.'},
    {type:'num', key:'fx_ctP', title:'Power to the cart', unit:'W',
     prompt:'What power does the jet deliver to the cart?', eq:'P = F · u', answer:CART_F * CART.u, rel:0.01,
     traps:[{id:'fx_ctPV', v:CART_F * CART.V, lab:'Used jet speed instead of plate speed for power', msg:'Power is the force times the speed of the thing being pushed.'}],
     hint:'Multiply by 8 m/s.'},
    {type:'choice', key:'fx_ctbest', title:'Best plate speed',
     prompt:'For a single moving flat plate, power peaks when u is…',
     options:[{t:'one third of the jet speed', r:'ok', msg:'Right. P ∝ u(V − u)², which peaks at u = V/3.'},
      {t:'equal to the jet speed', r:'bad', lab:'Thought a plate matching the jet speed gets most power', msg:'At u = V the jet can’t catch the plate, so F = 0.'},
      {t:'zero', r:'bad', lab:'Thought a stationary plate gets most power', msg:'A still plate feels the most force but does no work.'}]}],
   debrief:`The cart feels ${fx(CART_F, 0)} N and gains ${fx(CART_F * CART.u, 0)} W. Always use the relative velocity for moving vanes.`},

  {id:30, ch:'mom', art:'cv', name:'Momentum puzzles', tag:'Concepts',
   tagline:'Sprinklers, rockets and fire hoses',
   brief:'During a staff barbecue, Layla throws momentum puzzles at the engineers. You’re up.',
   facts:[['ΣF = ρQ(V<sub>out</sub> − V<sub>in</sub>)','steady flow']],
   steps:[
    {type:'choice', key:'fx_mpspr', title:'Lawn sprinkler',
     prompt:'An S-shaped lawn sprinkler sprays water backwards from both arms. Which way does it spin?',
     options:[{t:'Opposite to the jets', r:'ok', msg:'Right. The jets push back on the arms, like a rocket.'},
      {t:'With the jets', r:'bad', lab:'Thought a reaction jet pushes its source along with it', msg:'The arm feels the reaction, opposite to the jet.'},
      {t:'It doesn’t spin', r:'bad', lab:'Ignored jet reaction forces', msg:'Each jet carries momentum away, so the arm feels a force.'}]},
    {type:'multi', key:'fx_mphose', title:'Fire hose',
     prompt:'Firefighters brace against a hose. Which statements are true?',
     options:[{t:'The nozzle pulls backwards on the hands', ok:true},{t:'A smaller nozzle at the same flow gives a bigger reaction', ok:true},{t:'There’s no force if the hose is straight', ok:false, lab:'Thought a straight nozzle has no reaction force'},{t:'Doubling flow at the same nozzle quadruples the jet’s momentum flux', ok:true}],
     okMsg:'Right. Momentum flux ρQV = ρQ²/A rises fast with flow.', missLab:'Missed facts about nozzle reactions'},
    {type:'match', key:'fx_mpterms', title:'Control volume terms',
     prompt:'Match each term in the momentum equation.', choices:['Surface force','Body force','Momentum flux'],
     items:[{t:'Pressure on the inlet face', ans:'Surface force'},{t:'Weight of water inside', ans:'Body force'},{t:'ρQV leaving the outlet', ans:'Momentum flux'},{t:'Wall reaction on the fluid', ans:'Surface force'}],
     okMsg:'Right. Surface forces act on the boundary, body forces on the mass, and momentum flux crosses the boundary.', lab:'Mixed up the terms in the momentum equation'}],
   debrief:'Jets push back on whatever launches them. In the momentum equation, sum surface and body forces and balance them against the momentum flux.'},

  // ===== Pipe flow =====
  {id:31, ch:'pipe', art:'x_valve', name:'Fittings add up', tag:'Calculation',
   tagline:'Minor losses are not always minor',
   brief:`A short pipe to the kids’ splash pad carries water at ${MIN.V} m/s through an entrance (K = 0.5), two elbows (K = 0.9 each), a globe valve (K = 10) and an exit (K = 1.0).`,
   facts:[[`${MIN.V} m/s`,'velocity'],[`${MIN_K}`,'total K']],
   steps:[
    {type:'num', key:'fx_mlhv', title:'Velocity head', unit:'m',
     prompt:'What is the velocity head?', eq:'h<sub>v</sub> = V²/2g', answer:MIN_hv, rel:0.01,
     traps:[{id:'fx_mlhvg', v:MIN.V ** 2 / G, lab:'Dropped the 2 in the velocity head', msg:'h<sub>v</sub> = V²/(2g).'}],
     hint:'4 / 19.62.'},
    {type:'num', key:'fx_mlhm', title:'Total minor loss', unit:'m',
     prompt:'What is the total minor head loss?', eq:'h<sub>m</sub> = ΣK · V²/2g', answer:MIN_hm, rel:0.01,
     traps:[{id:'fx_mlone', v:(MIN_K - 0.9) * MIN_hv, lab:'Counted a repeated fitting only once', msg:'There are two elbows.'},
            {id:'fx_mlnoV', v:MIN_K, lab:'Added K values without multiplying by the velocity head', msg:'K is dimensionless; multiply by V²/2g for metres.'}],
     hint:'ΣK = 13.3.'},
    {type:'choice', key:'fx_mlbig', title:'Biggest saving',
     prompt:'Which change would cut the loss the most?',
     options:[{t:'Swap the globe valve for a gate valve (K ≈ 0.2 open)', r:'ok', msg:'Right. The globe valve is three quarters of the total.'},
      {t:'Round the pipe entrance', r:'mid', lab:'Targeted a small loss instead of the dominant one', msg:'That saves about 0.4 of 13.3. The valve is the big one.'},
      {t:'Remove the exit loss', r:'bad', lab:'Thought the exit loss can be designed away', msg:'The exit always loses the velocity head into the receiving water.'}]}],
   debrief:`The fittings cost ${fx(MIN_hm)} m of head, mostly at the globe valve. On short pipes, minor losses can beat friction.`},

  {id:32, ch:'pipe', art:'x_valve', name:'Pipes in series', tag:'Calculation',
   tagline:'Same flow, different losses',
   brief:`Water for the wave pool runs ${SER.Q * 1000} L/s through ${SER.A.L} m of ${SER.A.D * 1000} mm pipe (f = ${SER.A.f}), then ${SER.B.L} m of ${SER.B.D * 1000} mm pipe (f = ${SER.B.f}).`,
   facts:[[`${SER.Q * 1000} L/s`,'flow'],[`${SER.A.D * 1000} mm × ${SER.A.L} m`,'pipe A'],[`${SER.B.D * 1000} mm × ${SER.B.L} m`,'pipe B']],
   steps:[
    {type:'num', key:'fx_srA', title:'Loss in pipe A', unit:'m',
     prompt:'What is the friction loss in pipe A?', eq:'h<sub>f</sub> = f (L/D) V²/2g', answer:SER_hA, rel:0.01,
     traps:[{id:'fx_srAD', v:SER.A.f * SER.A.L / (SER.A.D * 1000) * (SER.Q / area(SER.A.D)) ** 2 / (2 * G), lab:'Used the diameter in mm in Darcy–Weisbach', msg:'Keep L and D in the same units: metres.'}],
     hint:'V<sub>A</sub> = 0.04 / (π 0.2²/4).'},
    {type:'num', key:'fx_srB', title:'Loss in pipe B', unit:'m',
     prompt:'What is the friction loss in pipe B?', eq:'h<sub>f</sub> = f (L/D) V²/2g', answer:SER_hB, rel:0.01,
     traps:[{id:'fx_srBV', v:SER.B.f * SER.B.L / SER.B.D * (SER.Q / area(SER.A.D)) ** 2 / (2 * G), lab:'Kept the same velocity in a smaller pipe in series', msg:'Same flow in a smaller pipe means a higher velocity.'}],
     hint:'V<sub>B</sub> ≈ 2.26 m/s.'},
    {type:'num', key:'fx_srT', title:'Total loss', unit:'m',
     prompt:'What is the total friction loss?', eq:'h<sub>f</sub> = h<sub>A</sub> + h<sub>B</sub>', answer:SER_hA + SER_hB, rel:0.01,
     traps:[{id:'fx_sravg', v:(SER_hA + SER_hB) / 2, lab:'Averaged series head losses instead of adding them', msg:'In series, losses add.'}],
     hint:'Add them.'}],
   debrief:`Pipe A loses ${fx(SER_hA)} m and pipe B ${fx(SER_hB)} m. In series, the flow is shared and the losses add. The small pipe costs the most.`},

  {id:33, ch:'pipe', art:'x_valve', name:'Reading the Moody chart', tag:'Concepts',
   tagline:'Rough, smooth, laminar',
   brief:'A new graduate asks you how the Moody chart works. Layla suggests you teach it with a few questions.',
   facts:[['f = 64/Re','laminar'],['ε/D','relative roughness']],
   steps:[
    {type:'match', key:'fx_mdzone', title:'Which zone?',
     prompt:'Match each flow to its region of the Moody chart.', choices:['Laminar','Transition','Fully rough turbulent'],
     items:[{t:'Re = 1200', ans:'Laminar'},{t:'Re = 3000', ans:'Transition'},{t:'Re = 5 × 10⁶ in an old cast-iron main', ans:'Fully rough turbulent'}],
     okMsg:'Right. Below about 2000 is laminar; very high Re in rough pipe is fully rough.', lab:'Placed a flow in the wrong Moody region'},
    {type:'choice', key:'fx_mdrough', title:'Fully rough flow',
     prompt:'In fully rough turbulent flow, the friction factor depends on…',
     options:[{t:'relative roughness only', r:'ok', msg:'Right. The curves go flat; Re no longer matters.'},
      {t:'Reynolds number only', r:'bad', lab:'Thought fully rough f depends on Re', msg:'That is laminar (64/Re). Fully rough depends on ε/D.'},
      {t:'pipe length', r:'bad', lab:'Thought f depends on pipe length', msg:'Length enters h<sub>f</sub>, not f.'}]},
    {type:'multi', key:'fx_mdtrue', title:'True statements',
     prompt:'Which are true?',
     options:[{t:'Old pipes get rougher, raising f', ok:true},{t:'Laminar f does not depend on roughness', ok:true},{t:'Doubling velocity in laminar flow doubles the head loss', ok:true},{t:'Smooth pipes have f = 0', ok:false, lab:'Thought smooth pipes have zero friction'}],
     okMsg:'Right. Even smooth pipes have viscous friction.', missLab:'Missed facts about the friction factor'}],
   debrief:'Laminar f = 64/Re ignores roughness. Fully rough f ignores Re. In between, use Colebrook or Swamee–Jain.'},

  // ===== Open channels =====
  {id:34, ch:'open', art:'jump', name:'The stilling basin', tag:'Calculation',
   tagline:'How high does the jump stand?',
   brief:`Flood water enters the stilling basin below the wadi spillway at ${JMP.V1} m/s and ${JMP.y1} m deep. A hydraulic jump forms.`,
   facts:[[`${JMP.y1} m`,'y₁'],[`${JMP.V1} m/s`,'V₁']],
   steps:[
    {type:'num', key:'fx_jpFr', title:'Upstream Froude number', unit:'(no units)',
     prompt:'What is Fr₁?', eq:'Fr = V / √(g y)', answer:JMP_Fr, rel:0.01,
     traps:[{id:'fx_jpFr2', v:JMP.V1 ** 2 / (G * JMP.y1), lab:'Gave Fr² instead of Fr', msg:'Take the square root: Fr = V/√(gy).'}],
     hint:'8 / √(9.81 × 0.3).'},
    {type:'num', key:'fx_jpy2', title:'Depth after the jump', unit:'m',
     prompt:'What is the depth just after the jump?', eq:'y₂ = (y₁/2)(√(1 + 8Fr₁²) − 1)', answer:JMP_y2, rel:0.01,
     traps:[{id:'fx_jpy2n', v:JMP.y1 * (Math.sqrt(1 + 8 * JMP_Fr ** 2) - 1), lab:'Dropped the ½ in the conjugate depth equation', msg:'The formula has y₁/2 in front.'}],
     hint:'Use your Fr₁.'},
    {type:'num', key:'fx_jpdE', title:'Energy lost', unit:'m',
     prompt:'How much head does the jump dissipate?', eq:'ΔE = (y₂ − y₁)³ / (4 y₁ y₂)', answer:JMP_dE, rel:0.01,
     traps:[{id:'fx_jpdy', v:JMP_y2 - JMP.y1, lab:'Took the depth change as the energy loss', msg:'Use the jump energy-loss formula.'}],
     hint:'(y₂ − y₁)³ / (4 y₁ y₂).'}],
   debrief:`The jump stands ${fx(JMP_y2)} m deep and burns ${fx(JMP_dE)} m of head. That is why stilling basins protect the channel downstream.`},

  {id:35, ch:'open', art:'x_rect', name:'Cheapest lined channel', tag:'Calculation',
   tagline:'The best hydraulic section',
   brief:`The overflow channel needs a flow area of ${BHS.A} m². Concrete lining is expensive, so Layla wants the rectangular shape with the least wetted perimeter.`,
   facts:[[`${BHS.A} m²`,'area needed'],['b = 2y','best rectangle']],
   steps:[
    {type:'num', key:'fx_bhy', title:'Depth', unit:'m',
     prompt:'For the best rectangular section (b = 2y), what depth gives 2 m² of area?', eq:'A = 2y²', answer:BHS_y, rel:0.01,
     traps:[{id:'fx_bhsq', v:Math.sqrt(BHS.A), lab:'Used a square section instead of the best rectangle', msg:'For a rectangle, the best shape is twice as wide as deep, not square.'}],
     hint:'2y² = 2.'},
    {type:'num', key:'fx_bhR', title:'Hydraulic radius', unit:'m',
     prompt:'What is the hydraulic radius?', eq:'R = A / P = y/2', answer:BHS_y / 2, rel:0.01,
     traps:[{id:'fx_bhRy', v:BHS_y, lab:'Took the hydraulic radius as the flow depth', msg:'R = A/P. For the best rectangle that is y/2.'}],
     hint:'P = b + 2y = 4 m.'},
    {type:'choice', key:'fx_bhbest', title:'Even better?',
     prompt:'Which shape needs the least lining for a given area?',
     options:[{t:'A semicircle', r:'ok', msg:'Right. A half-hexagon is the best trapezoid, but a semicircle beats them all.'},
      {t:'A wide, shallow rectangle', r:'bad', lab:'Thought wide shallow channels minimise perimeter', msg:'Wide and shallow has a large perimeter for its area.'},
      {t:'A tall, narrow slot', r:'bad', lab:'Thought deep narrow channels minimise perimeter', msg:'Tall and narrow also has a large perimeter.'}]}],
   debrief:`A ${fx(2 * BHS_y)} m wide, ${fx(BHS_y)} m deep channel gives 2 m² with the least lining. Less perimeter means less friction and less concrete.`},

  {id:36, ch:'open', art:'x_weir', name:'Weir at the lagoon outlet', tag:'Calculation',
   tagline:'Measure flow with a notch',
   brief:`The lagoon spills over a sharp-crested rectangular weir ${WEIR.L} m long. The water stands ${WEIR.H} m above the crest. Use C<sub>d</sub> = ${WEIR.Cd}.`,
   facts:[[`${WEIR.L} m`,'crest length'],[`${WEIR.H} m`,'head'],[`${WEIR.Cd}`,'C<sub>d</sub>']],
   steps:[
    {type:'num', key:'fx_wrQ', title:'Flow over the weir', unit:'m³/s',
     prompt:'What is the flow?', eq:'Q = C<sub>d</sub> (2/3) √(2g) L H<sup>3/2</sup>', answer:WEIR_Q, rel:0.01,
     traps:[{id:'fx_wrH1', v:WEIR.Cd * 2 / 3 * Math.sqrt(2 * G) * WEIR.L * WEIR.H, lab:'Used H instead of H<sup>3/2</sup> in the weir equation', msg:'Weir flow goes with H<sup>1.5</sup>.'},
            {id:'fx_wr23', v:WEIR_Q * 1.5, lab:'Dropped the 2/3 in the weir equation', msg:'The 2/3 comes from integrating velocity over the head.'}],
     hint:'H<sup>1.5</sup> = 0.164.'},
    {type:'num', key:'fx_wrH2', title:'Head for double flow', unit:'m',
     prompt:'What head would pass twice this flow?', eq:'H₂ = H₁ · 2<sup>2/3</sup>', answer:WEIR.H * 2 ** (2 / 3), rel:0.01,
     traps:[{id:'fx_wr2H', v:2 * WEIR.H, lab:'Assumed weir flow is proportional to head', msg:'Q ∝ H<sup>1.5</sup>, so H ∝ Q<sup>2/3</sup>.'}],
     hint:'2<sup>2/3</sup> ≈ 1.587.'},
    {type:'choice', key:'fx_wrvent', title:'Ventilation',
     prompt:'Why must the space under the falling nappe be open to the air?',
     options:[{t:'Otherwise air is sucked out, the nappe clings and the calibration is wrong', r:'ok', msg:'Right. A clinging nappe passes more flow than the formula says.'},
      {t:'To keep the fish out', r:'bad', lab:'Gave a non-hydraulic reason for weir ventilation', msg:'It is about pressure under the nappe.'},
      {t:'It doesn’t matter', r:'bad', lab:'Ignored nappe ventilation on sharp-crested weirs', msg:'An unventilated nappe changes the flow for a given head.'}]}],
   debrief:`The weir passes ${fx(WEIR_Q, 3)} m³/s. Weir flow goes with H<sup>1.5</sup>, which makes weirs sensitive flow meters. That’s the park finished, engineer.`}
);

Object.assign(ART, {
  x_rect(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Best rectangular channel, twice as wide as deep">
    <path d="M100 20 v110 h160 v-110" fill="none" stroke="var(--ink)" stroke-width="4"/>${water(102, 50, 156, 78)}
    <text x="160" y="146" class="svgmuted">b = 2y</text><line x1="280" y1="50" x2="280" y2="128" stroke="var(--hot)"/><text x="286" y="94" class="svgmuted">y</text></svg>`; },
  x_tank(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Tank with oil over water and an orifice">
    <rect x="80" y="10" width="200" height="130" fill="none" stroke="var(--ink)" stroke-width="3"/>
    <rect x="82" y="30" width="196" height="50" fill="var(--hot-soft)"/><text x="160" y="60" class="svgmuted">oil</text>
    ${water(82, 80, 196, 58)}<text x="160" y="115" class="svgmuted">water</text>
    ${arrow(280, 126, 340, 126, 'var(--cold)', 2)}<text x="290" y="146" class="svgmuted">outlet</text></svg>`; },
  x_gate2(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Submerged rectangular hatch in a wall">
    ${water(20, 20, 220, 120)}<rect x="240" y="10" width="16" height="130" fill="var(--line)"/>
    <rect x="236" y="56" width="8" height="70" fill="var(--hot)"/>
    ${arrow(170, 96, 232, 96)}<text x="120" y="92" class="svgmuted">F at y_cp</text>
    <line x1="270" y1="20" x2="270" y2="56" stroke="var(--muted)"/><text x="276" y="42" class="svgmuted">top depth</text></svg>`; },
  x_lift(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Hydraulic lift with small and large pistons">
    <path d="M50 30 v100 h260 v-90" fill="none" stroke="var(--ink)" stroke-width="3"/>${water(52, 50, 256, 78)}
    <rect x="50" y="40" width="30" height="10" fill="var(--ink)"/>${arrow(65, 10, 65, 38)}
    <rect x="200" y="30" width="110" height="20" fill="var(--ink)"/><rect x="220" y="6" width="70" height="24" fill="var(--hot-soft)" stroke="var(--hot)"/>
    <text x="232" y="22" class="svgmuted">boat</text></svg>`; },
  x_buoy(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Buoy held under water by a chain">
    ${water(20, 20, 320, 120)}<circle cx="180" cy="60" r="24" fill="var(--hot-soft)" stroke="var(--hot)" stroke-width="2"/>
    <line x1="180" y1="84" x2="180" y2="136" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 3"/><rect x="164" y="134" width="32" height="10" fill="var(--ink)"/>
    ${arrow(230, 70, 230, 34, 'var(--good)', 2)}<text x="236" y="46" class="svgmuted">F_B</text></svg>`; },
  x_pitot(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pitot tube facing upstream in a channel">
    ${water(20, 60, 320, 80)}${arrow(40, 110, 120, 110, 'var(--cold)', 2)}<text x="40" y="100" class="svgmuted">V</text>
    <path d="M150 110 h40 v-90" fill="none" stroke="var(--ink)" stroke-width="3"/><rect x="186" y="34" width="8" height="26" fill="var(--cold-soft)"/>
    <line x1="200" y1="34" x2="200" y2="60" stroke="var(--hot)"/><text x="206" y="50" class="svgmuted">Δh</text></svg>`; },
  x_egl(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Energy and hydraulic grade lines over a pipe">
    <line x1="20" y1="20" x2="340" y2="44" stroke="var(--hot)" stroke-width="2"/><text x="300" y="34" class="svgmuted">EGL</text>
    <line x1="20" y1="40" x2="340" y2="64" stroke="var(--cold)" stroke-width="2"/><text x="300" y="80" class="svgmuted">HGL</text>
    <path d="M20 120 q80 -60 160 -20 t160 20" fill="none" stroke="var(--ink)" stroke-width="6"/><text x="30" y="140" class="svgmuted">pipe</text></svg>`; },
  x_bend(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Horizontal 90 degree pipe bend with a thrust block">
    <path d="M20 100 h140 a40 40 0 0 0 40 -40 v-50" fill="none" stroke="var(--ink)" stroke-width="16"/>
    <path d="M20 100 h140 a40 40 0 0 0 40 -40 v-50" fill="none" stroke="var(--cold-soft)" stroke-width="10"/>
    <rect x="196" y="96" width="60" height="40" fill="var(--line)"/>${arrow(200, 100, 250, 140, 'var(--hot)', 3)}<text x="262" y="132" class="svgmuted">thrust</text></svg>`; },
  x_valve(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pipe with elbows and a valve">
    <path d="M20 110 h90 v-60 h120 v60 h110" fill="none" stroke="var(--ink)" stroke-width="10"/>
    <path d="M20 110 h90 v-60 h120 v60 h110" fill="none" stroke="var(--cold-soft)" stroke-width="6"/>
    <polygon points="160,38 200,62 200,38 160,62" fill="var(--hot)"/><text x="160" y="30" class="svgmuted">valve</text></svg>`; },
  x_weir(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Sharp-crested weir with head H">
    ${water(20, 50, 180, 90)}<rect x="200" y="80" width="8" height="60" fill="var(--ink)"/>
    <path d="M200 50 q30 0 50 90" fill="none" stroke="var(--cold)" stroke-width="4"/>
    <line x1="150" y1="50" x2="150" y2="80" stroke="var(--hot)"/><text x="156" y="70" class="svgmuted">H</text></svg>`; }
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
window.COURSES['fluid-mechanics'] = {
  id:'fluid-mechanics', title:'Fluid Mechanics', field:'Water resources engineering',
  blurb:'Engineer a desert water park from the wave pool to the flood channel: hydrostatics, buoyancy, Bernoulli, momentum, pipe flow, open channels and scale models.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
