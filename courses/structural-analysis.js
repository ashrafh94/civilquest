// Course: Structural Analysis — loads and determinacy, shear and moment diagrams, influence lines,
// deflections, indeterminate beams and approximate frame analysis.
// Story: you join a design office working on a harbour-front project: a multi-storey car park
// next to an old pier that must carry delivery trucks. Sami, the senior engineer, checks your work.
// Content is generic and can be used in any first course on structural analysis.
(function(){
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);

// ---- Numbers for each level ----
// Loads and determinacy
const SLAB = {D:5, Lv:2.5, s:3, L:8};                                   // kPa, kPa, m spacing, m span
const SLAB_WS = (SLAB.D + SLAB.Lv) * SLAB.s, SLAB_WU = (1.2 * SLAB.D + 1.6 * SLAB.Lv) * SLAB.s;
const WIND = {V:40, Cp:0.8, H:12, B:30};
const WIND_Q = 0.613 * WIND.V ** 2 / 1000, WIND_F = WIND_Q * WIND.Cp * WIND.H * WIND.B;

// Shear and moment
const UDL = {w:SLAB_WU, L:SLAB.L};
const UDL_V = UDL.w * UDL.L / 2, UDL_M = UDL.w * UDL.L ** 2 / 8;
const PT = {L:10, P1:50, a1:3, P2:30, a2:7};
const PT_RA = (PT.P1 * (PT.L - PT.a1) + PT.P2 * (PT.L - PT.a2)) / PT.L, PT_RB = PT.P1 + PT.P2 - PT_RA;
const PT_M1 = PT_RA * PT.a1, PT_M2 = PT_RB * (PT.L - PT.a2), PT_MMAX = Math.max(PT_M1, PT_M2);
const OH = {L:6, a:2, w:20};
const OH_RB = OH.w * (OH.L + OH.a) * (OH.L + OH.a) / 2 / OH.L, OH_RA = OH.w * (OH.L + OH.a) - OH_RB;
const OH_MB = -OH.w * OH.a ** 2 / 2, OH_X0 = OH_RA / OH.w, OH_MP = OH_RA * OH_X0 - OH.w * OH_X0 ** 2 / 2;

// Influence lines
const IL = {L:20, x:5, P:100};
const IL_Y = (IL.L - IL.x) / IL.L, IL_R = IL.P * IL_Y, IL_M = IL.P * IL.L / 4;
const TRK = {P1:120, P2:80, s:4, L:20};
const ilMid = a => (a <= TRK.L / 2 ? a : TRK.L - a) / 2;               // IL ordinate for midspan moment
const TRK_M1 = TRK.P1 * ilMid(TRK.L / 2) + TRK.P2 * ilMid(TRK.L / 2 - TRK.s);
const TRK_M2 = TRK.P2 * ilMid(TRK.L / 2) + TRK.P1 * ilMid(TRK.L / 2 - TRK.s);

// Deflections
const DEF = {w:SLAB_WU, L:SLAB.L, EI:6.0e4};                             // kN/m, m, kN·m²
const DEF_D = 5 * DEF.w * DEF.L ** 4 / (384 * DEF.EI) * 1000, DEF_LIM = DEF.L * 1000 / 360;
const CB = {P:10, w:2, L:3, EI:2.0e4};
const CB_DP = CB.P * CB.L ** 3 / (3 * CB.EI) * 1000, CB_DW = CB.w * CB.L ** 4 / (8 * CB.EI) * 1000;
const BR = {P:60, tie:3, strut:5, rise:4, AE:2.0e5};                    // kN, m, m, m, kN
const BR_NS = BR.P * BR.strut / BR.rise, BR_NT = BR.P * BR.tie / BR.rise;
const BR_D = (BR_NT * (BR_NT / BR.P) * BR.tie + BR_NS * (BR_NS / BR.P) * BR.strut) / BR.AE * 1000;   // mm

// Indeterminate beams
const PC = {w:20, L:6};
const PC_R = 3 * PC.w * PC.L / 8, PC_M = PC.w * PC.L ** 2 / 8;
const FE = {w:20, L:6, P:80};
const FE_M = FE.w * FE.L ** 2 / 12, FE_MID = FE.w * FE.L ** 2 / 24, FE_P = FE.P * FE.L / 8;
const CONT = {w:20, L:6};
const CONT_MB = CONT.w * CONT.L ** 2 / 8, CONT_RB = 1.25 * CONT.w * CONT.L, CONT_RA = 0.375 * CONT.w * CONT.L;

// Frames
const POR = {H:60, h:4};
const POR_VI = POR.H / 2, POR_VE = POR.H / 4, POR_MI = POR_VI * POR.h / 2;
const INF = {w:SLAB_WU, L:8, f:0.1};
const INF_LS = INF.L * (1 - 2 * INF.f), INF_MP = INF.w * INF_LS ** 2 / 8;
const INF_MN = INF.w * (INF.f * INF.L) ** 2 / 2 + INF.w * INF_LS / 2 * INF.f * INF.L;
const SW = {H:60, h:4, EI:2.0e4, n:3};
const SW_K = SW.n * 12 * SW.EI / SW.h ** 3, SW_D = SW.H / SW_K * 1000, SW_LIM = SW.h * 1000 / 400;

// ---- Chapters ----
const CHAPTERS = [
  {id:'det',    title:'Loads and determinacy',        lo:'Load paths, load factors, wind pressure, stability and determinacy', icon:'det'},
  {id:'sfd',    title:'Shear and moment diagrams',    lo:'Reactions, shear force and bending moment in beams', icon:'sfd'},
  {id:'il',     title:'Influence lines',              lo:'Moving loads, influence lines and the worst truck position', icon:'il'},
  {id:'defl',   title:'Deflections',                  lo:'Beam deflection formulas, serviceability limits and virtual work', icon:'defl'},
  {id:'indet',  title:'Indeterminate beams',          lo:'Propped cantilevers, fixed-end moments and continuous beams', icon:'indet'},
  {id:'frames', title:'Frames and approximate methods', lo:'Portal method, inflection points and storey drift', icon:'frames'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Loads and determinacy =====
  {id:1, ch:'det', art:'trib', name:'Load the car park beams', tag:'Warm-up',
   tagline:'Day 1: from slab to beam',
   brief:`Welcome to the office. Sami, the senior engineer, starts you on the harbour car park. The floor slab carries ${SLAB.D} kPa dead load and ${SLAB.Lv} kPa live load from cars, and spans onto beams ${SLAB.s} m apart. Each beam spans ${SLAB.L} m.`,
   facts:[[`${SLAB.D} kPa`,'dead'],[`${SLAB.Lv} kPa`,'live'],[`${SLAB.s} m`,'beam spacing']],
   steps:[
    {type:'num', key:'sa_ws', title:'Service line load', unit:'kN/m',
     prompt:'What line load does each interior beam carry at service (unfactored)?',
     eq:'w = (D + L) × tributary width', answer:SLAB_WS, rel:0.006,
     traps:[{id:'sa_wshalf', v:(SLAB.D + SLAB.Lv) * SLAB.s / 2, lab:'Took half the spacing as the tributary width of an interior beam', msg:'An interior beam collects half a bay from each side: the full 3 m.'}],
     hint:'Tributary width of an interior beam equals the beam spacing.'},
    {type:'num', key:'sa_wu', title:'Factored line load', unit:'kN/m',
     prompt:'Using 1.2D + 1.6L, what is the factored line load?',
     eq:'w<sub>u</sub> = (1.2D + 1.6L) × tributary width', answer:SLAB_WU, rel:0.006,
     traps:[{id:'sa_wusum', v:1.4 * (SLAB.D + SLAB.Lv) * SLAB.s, lab:'Applied one average factor to dead and live loads', msg:'Dead and live loads get different factors: 1.2 and 1.6.'}],
     hint:'1.2 × 5 + 1.6 × 2.5 = 10 kPa.'},
    {type:'choice', key:'sa_whyLF', title:'Why the bigger factor?',
     prompt:'Why does live load get a bigger factor than dead load?',
     options:[
      {t:'Live load is far more uncertain than the self-weight of the structure', r:'ok', msg:'Right. We know concrete’s weight well; how many cars park is much less certain.'},
      {t:'Live load is always heavier', r:'bad', lab:'Thought load factors reflect magnitude rather than uncertainty', msg:'Here dead load is bigger. Factors reflect uncertainty, not size.'},
      {t:'Dead load doesn’t cause failures', r:'bad', lab:'Thought dead load is irrelevant to safety', msg:'Dead load is always there and is factored too, just by less.'}]}],
   debrief:`Each beam carries ${SLAB_WS} kN/m at service and ${SLAB_WU} kN/m factored. Loads flow slab → beam → girder → column → foundation.`},

  {id:2, ch:'det', art:'determ', name:'Stable, determinate or not?', tag:'Concepts',
   tagline:'Count before you calculate',
   brief:'Before running any numbers, Sami asks you to classify the structural schemes the architect has sketched for the pier and the car park ramps.',
   facts:[['3','equations per 2D body'],['r','reactions'],['b + r vs 2j','trusses']],
   steps:[
    {type:'match', key:'sa_detmatch', title:'Classify the beams',
     prompt:'Classify each beam.',
     choices:['Statically determinate','Indeterminate','Unstable'],
     items:[
      {t:'Pin at one end, roller at the other', ans:'Statically determinate'},
      {t:'Fixed at both ends', ans:'Indeterminate'},
      {t:'Rollers at both ends, horizontal surface', ans:'Unstable'},
      {t:'Cantilever fixed at one end', ans:'Statically determinate'}],
     okMsg:'Right. Three independent reactions in a stable arrangement is determinate; more is indeterminate; parallel or concurrent reactions are unstable.',
     lab:'Misclassified beam determinacy'},
    {type:'num', key:'sa_detdeg', title:'Degree of indeterminacy', unit:'–',
     prompt:'The pier deck is a continuous beam over three supports: a pin and two rollers. What is its degree of indeterminacy?',
     eq:'degree = r − 3', answer:1, abs:0.1,
     traps:[{id:'sa_detdeg0', v:0, abs:0.1, lab:'Missed the redundant support in a continuous beam', msg:'Count reactions: pin 2, rollers 1 each, total 4. One more than 3 equations.'}],
     hint:'A pin gives 2 reactions, a roller gives 1.'},
    {type:'choice', key:'sa_dettruss', title:'Truss check',
     prompt:'A ramp truss has 9 members, 3 support reactions and 6 joints. What is it?',
     options:[
      {t:'Statically determinate, if the geometry is stable: b + r = 12 = 2j', r:'ok', msg:'Right. Counting is necessary but you must still check the geometry.'},
      {t:'Indeterminate to the first degree', r:'bad', lab:'Miscounted truss determinacy', msg:'b + r = 12 and 2j = 12, so it isn’t indeterminate.'},
      {t:'Unstable', r:'bad', lab:'Miscounted truss determinacy', msg:'b + r is not less than 2j, so counting alone doesn’t show instability.'}]}],
   debrief:'Count reactions against equations first: r = 3 is determinate (if stable), r > 3 indeterminate. For trusses compare b + r with 2j, then check the geometry.'},

  {id:3, ch:'det', art:'wind', name:'Wind on the harbour façade', tag:'Calculation',
   tagline:'Sea breeze, big force',
   brief:`The car park façade faces the sea: ${WIND.B} m long and ${WIND.H} m high. The design wind speed is ${WIND.V} m/s, and the external pressure coefficient on the windward face is ${WIND.Cp}.`,
   facts:[[`${WIND.V} m/s`,'design wind'],[`${WIND.Cp}`,'C<sub>p</sub>'],[`${WIND.B} × ${WIND.H} m`,'façade']],
   steps:[
    {type:'num', key:'sa_windq', title:'Velocity pressure', unit:'kPa',
     prompt:'What is the velocity pressure?',
     eq:'q = 0.613·V² (Pa, V in m/s)', answer:WIND_Q, rel:0.006,
     traps:[{id:'sa_windPa', v:0.613 * WIND.V ** 2, lab:'Gave wind pressure in Pa when kPa was asked', msg:'That is in pascals. Divide by 1000.'},
            {id:'sa_windlin', v:0.613 * WIND.V / 1000, lab:'Forgot to square the wind speed', msg:'Pressure goes with V².'}],
     hint:'0.613 × 40² Pa.'},
    {type:'num', key:'sa_windF', title:'Total force on the façade', unit:'kN',
     prompt:'What is the total wind force on the windward face?',
     eq:'F = q·C<sub>p</sub>·A', answer:WIND_F, rel:0.006,
     traps:[{id:'sa_windnoCp', v:WIND_Q * WIND.H * WIND.B, lab:'Left out the pressure coefficient', msg:'The windward face sees only 0.8 of the velocity pressure.'}],
     hint:'Area is 30 × 12 m².'},
    {type:'choice', key:'sa_wind2V', title:'A stronger storm',
     prompt:'If the design wind speed went up by 10%, how much would the force rise?',
     options:[
      {t:'About 21%, because force goes with V²', r:'ok', msg:'Right. 1.1² = 1.21.'},
      {t:'10%', r:'bad', lab:'Scaled wind force linearly with speed', msg:'Wind pressure goes with the square of the speed.'},
      {t:'It wouldn’t change', r:'bad', lab:'Ignored the effect of wind speed', msg:'Higher speed always means higher pressure.'}]}],
   debrief:`q ≈ ${f2(WIND_Q)} kPa, giving about ${WIND_F.toFixed(0)} kN on the façade. Wind force grows with the square of speed.`},

  // ===== 2. Shear and moment =====
  {id:4, ch:'sfd', art:'udl', name:'The car park beam', tag:'Calculation',
   tagline:'Uniform load, simple span',
   brief:`Back to the car park beam: ${UDL.L} m simple span carrying the factored load of ${UDL.w} kN/m. Sami needs the design shear and moment.`,
   facts:[[`${UDL.L} m`,'span'],[`${UDL.w} kN/m`,'factored load'],['simple','supports']],
   steps:[
    {type:'num', key:'sa_udlV', title:'Maximum shear', unit:'kN',
     prompt:'What is the maximum shear force?',
     eq:'V<sub>max</sub> = w·L/2', answer:UDL_V, rel:0.006,
     traps:[{id:'sa_udlVfull', v:UDL.w * UDL.L, lab:'Put the whole beam load into one end shear', msg:'Each support takes half the total load.'}],
     hint:'Total load is 30 × 8 = 240 kN.'},
    {type:'num', key:'sa_udlM', title:'Maximum moment', unit:'kN·m',
     prompt:'What is the maximum bending moment?',
     eq:'M<sub>max</sub> = w·L²/8', answer:UDL_M, rel:0.006,
     traps:[{id:'sa_udl4', v:UDL.w * UDL.L ** 2 / 4, lab:'Used wL²/4 for the moment of a uniformly loaded beam', msg:'wL²/4 doesn’t apply here. For a UDL on a simple span, M = wL²/8.'},
            {id:'sa_udl2', v:UDL.w * UDL.L ** 2 / 2, lab:'Used the cantilever formula for a simple span', msg:'wL²/2 is a cantilever. A simple span is wL²/8.'}],
     hint:'At midspan: R × 4 − 30 × 4 × 2.'},
    {type:'choice', key:'sa_udlshape', title:'Diagram shapes',
     prompt:'For a uniform load, what shapes are the shear and moment diagrams?',
     options:[
      {t:'Shear is a straight sloping line; moment is a parabola', r:'ok', msg:'Right. dV/dx = −w and dM/dx = V.'},
      {t:'Shear is constant; moment is a straight line', r:'bad', lab:'Gave point-load diagram shapes for a uniform load', msg:'That is the shape between point loads, where w = 0.'},
      {t:'Both are parabolas', r:'bad', lab:'Misjudged the shape of the shear diagram', msg:'Shear changes at the constant rate w, so it is linear.'}]}],
   debrief:`V = ${UDL_V} kN at the supports and M = ${UDL_M} kN·m at midspan. Load, shear and moment are linked: dV/dx = −w, dM/dx = V.`},

  {id:5, ch:'sfd', art:'points', name:'Crane rail beam', tag:'Calculation',
   tagline:'Two point loads',
   brief:`On the pier, a ${PT.L} m crane rail beam is simply supported. In the critical position the crane wheels put ${PT.P1} kN at ${PT.a1} m and ${PT.P2} kN at ${PT.a2} m from support A.`,
   facts:[[`${PT.L} m`,'span'],[`${PT.P1} kN`,`at ${PT.a1} m`],[`${PT.P2} kN`,`at ${PT.a2} m`]],
   steps:[
    {type:'num', key:'sa_ptRA', title:'Reaction at A', unit:'kN',
     prompt:'What is the reaction at A?',
     eq:'ΣM<sub>B</sub> = 0', answer:PT_RA, rel:0.006,
     traps:[{id:'sa_ptRB', v:PT_RB, lab:'Measured load distances from the wrong support', msg:'That is R<sub>B</sub>. Taking moments about B, use distances from B.'}],
     hint:'50 × 7 + 30 × 3, divided by 10.'},
    {type:'num', key:'sa_ptM', title:'Maximum moment', unit:'kN·m',
     prompt:'What is the maximum bending moment in the beam?',
     eq:'M = R·x at each load point', answer:PT_MMAX, rel:0.006,
     traps:[{id:'sa_ptM2', v:PT_M2, lab:'Picked the smaller of two peak moments', msg:'Check both load points. The bigger moment is under the 50 kN wheel.'},
            {id:'sa_ptPL4', v:(PT.P1 + PT.P2) * PT.L / 4, lab:'Used PL/4 for loads not at midspan', msg:'PL/4 is for one load at midspan. Compute moments at each load.'}],
     hint:'Moments peak under point loads.'},
    {type:'choice', key:'sa_ptwhere', title:'Where is the maximum?',
     prompt:'Where does the bending moment reach its maximum?',
     options:[
      {t:'Where the shear force crosses zero, here under the 50 kN load', r:'ok', msg:'Right. dM/dx = V, so M peaks where V changes sign.'},
      {t:'Always at midspan', r:'bad', lab:'Assumed maximum moment is always at midspan', msg:'Only for symmetric loading. In general, look for where shear crosses zero.'},
      {t:'At the supports', r:'bad', lab:'Placed the maximum moment of a simple span at a support', msg:'A simple support has zero moment.'}]}],
   debrief:`R<sub>A</sub> = ${PT_RA} kN and M<sub>max</sub> = ${PT_MMAX} kN·m under the heavier wheel, where the shear changes sign.`},

  {id:6, ch:'sfd', art:'overhang', name:'The loading bay overhang', tag:'Calculation',
   tagline:'Negative moments appear',
   brief:`The loading bay canopy beam spans ${OH.L} m between supports A and B and overhangs ${OH.a} m past B. It carries ${OH.w} kN/m along its full length.`,
   facts:[[`${OH.L} m`,'back span'],[`${OH.a} m`,'overhang'],[`${OH.w} kN/m`,'uniform load']],
   steps:[
    {type:'num', key:'sa_ohRB', title:'Reaction at B', unit:'kN',
     prompt:'What is the reaction at B?',
     eq:'ΣM<sub>A</sub> = 0: R<sub>B</sub>·L = w·(L + a)²/2', answer:OH_RB, rel:0.006,
     traps:[{id:'sa_ohhalf', v:OH.w * (OH.L + OH.a) / 2, lab:'Split the load equally on an overhanging beam', msg:'The overhang loads B more heavily. Take moments about A.'}],
     hint:'Total load 160 kN acts at 4 m from A.'},
    {type:'num', key:'sa_ohMB', title:'Moment at B', unit:'kN·m',
     prompt:'What is the bending moment over support B? (Hogging is negative.)',
     eq:'M<sub>B</sub> = −w·a²/2', answer:OH_MB, rel:0.006,
     traps:[{id:'sa_ohMBpos', v:-OH_MB, lab:'Gave a positive (sagging) moment over an overhang support', msg:'The overhang bends the beam over B the other way: hogging, so negative.'}],
     hint:'Look at the overhang as a cantilever from B.'},
    {type:'num', key:'sa_ohMp', title:'Maximum sagging moment', unit:'kN·m',
     prompt:'What is the largest positive moment in span AB?',
     eq:'at V = 0: x = R<sub>A</sub>/w, M = R<sub>A</sub>·x − w·x²/2', answer:OH_MP, rel:0.006,
     traps:[{id:'sa_ohMpSS', v:OH.w * OH.L ** 2 / 8, lab:'Ignored the overhang’s relieving moment', msg:'The overhang lifts the span. Without it you’d get 90 kN·m; with it the peak is lower.'}],
     hint:`R<sub>A</sub> = ${f2(OH_RA)} kN.`}],
   debrief:`R<sub>B</sub> ≈ ${f2(OH_RB)} kN, M<sub>B</sub> = ${OH_MB} kN·m (hogging), and the span peaks at ${f1(OH_MP)} kN·m. Overhangs relieve the span but put tension in the top over the support.`},

  // ===== 3. Influence lines =====
  {id:7, ch:'il', art:'ilr', name:'A truck rolls onto the pier', tag:'Calculation',
   tagline:'Influence line for a reaction',
   brief:`A ${IL.L} m simple-span pier girder carries delivery trucks. Start with a single ${IL.P} kN wheel load rolling across.`,
   facts:[[`${IL.L} m`,'span'],[`${IL.P} kN`,'wheel'],['moving','load']],
   steps:[
    {type:'num', key:'sa_ily', title:'Influence ordinate', unit:'–',
     prompt:`What is the influence line ordinate for the reaction at A when the unit load is ${IL.x} m from A?`,
     eq:'IL(R<sub>A</sub>) = (L − x)/L', answer:IL_Y, rel:0.006,
     traps:[{id:'sa_ilyinv', v:IL.x / IL.L, lab:'Used the influence line for the far reaction', msg:'That is the ordinate for R<sub>B</sub>. R<sub>A</sub> is largest when the load is at A.'}],
     hint:'The ordinate is 1 at A and 0 at B.'},
    {type:'num', key:'sa_ilR', title:'Reaction from the wheel', unit:'kN',
     prompt:'What is R<sub>A</sub> when the 100 kN wheel is at that point?',
     eq:'R<sub>A</sub> = P × ordinate', answer:IL_R, rel:0.006, traps:[],
     hint:'Multiply the load by the ordinate.'},
    {type:'num', key:'sa_ilM', title:'Worst midspan moment', unit:'kN·m',
     prompt:'Where should the single wheel be for the largest midspan moment, and what is it?',
     eq:'M<sub>max</sub> = P × peak ordinate = P·L/4', answer:IL_M, rel:0.006,
     traps:[{id:'sa_ilM8', v:IL.P * IL.L / 8, lab:'Used PL/8 for a single load at midspan', msg:'PL/8 is a fixed-end case. A simply supported span with the load at midspan gives PL/4.'}],
     hint:'The influence line for midspan moment peaks at midspan with ordinate L/4.'}],
   debrief:`The ordinate is ${IL_Y}, so the wheel gives R<sub>A</sub> = ${IL_R} kN; at midspan it gives ${IL_M} kN·m. Influence lines show where to put moving loads.`},

  {id:8, ch:'il', art:'truck', name:'Two-axle delivery truck', tag:'Calculation',
   tagline:'Find the worst position',
   brief:`The real delivery truck has two axles: ${TRK.P1} kN and ${TRK.P2} kN, ${TRK.s} m apart. Find the largest midspan moment in the ${TRK.L} m girder.`,
   facts:[[`${TRK.P1} kN`,'heavy axle'],[`${TRK.P2} kN`,'light axle'],[`${TRK.s} m`,'spacing']],
   steps:[
    {type:'choice', key:'sa_trkpos', title:'Which axle at midspan?',
     prompt:'For the largest midspan moment, where do you place the truck?',
     options:[
      {t:'Heavy axle at midspan, light axle 4 m away on the span', r:'ok', msg:'Right. Put the biggest load on the peak of the influence line.'},
      {t:'Light axle at midspan', r:'mid', lab:'Put the lighter axle on the influence line peak', msg:'That works out smaller. Check: 80 × 5 + 120 × 3 = 760 kN·m.'},
      {t:'Both axles off the span', r:'bad', lab:'Misread how to use an influence line', msg:'Loads off the span cause no moment at all.'}]},
    {type:'num', key:'sa_trkM', title:'Maximum midspan moment', unit:'kN·m',
     prompt:'What is that maximum midspan moment?',
     eq:'M = Σ P<sub>i</sub>·y<sub>i</sub> &nbsp;&nbsp; y = a/2 for a ≤ L/2', answer:TRK_M1, rel:0.006,
     traps:[{id:'sa_trkM2', v:TRK_M2, lab:'Put the lighter axle on the influence line peak', msg:'That is with the light axle at midspan. Swap them.'},
            {id:'sa_trkpeak', v:(TRK.P1 + TRK.P2) * TRK.L / 4, lab:'Put both axles at the influence line peak', msg:'The axles are 4 m apart, so only one can sit on the peak.'}],
     hint:'Ordinates: 5 at midspan, 3 at 4 m away.'},
    {type:'choice', key:'sa_trkimp', title:'Bumpy deck',
     prompt:'The old pier deck has potholes. How do codes account for the truck bouncing?',
     options:[
      {t:'With a dynamic allowance (impact factor) that increases the static truck load', r:'ok', msg:'Right. Typically 15–33% depending on the code and element.'},
      {t:'They don’t, trucks are static loads', r:'bad', lab:'Ignored dynamic effects of moving vehicles', msg:'Moving vehicles bounce and amplify forces.'},
      {t:'By reducing the truck load', r:'bad', lab:'Reduced loads for dynamic effects', msg:'Bouncing increases force, so the allowance adds load.'}]}],
   debrief:`The heavy axle at midspan gives ${TRK_M1} kN·m. Put the biggest load on the peak of the influence line, then add the dynamic allowance.`},

  {id:9, ch:'il', art:'muller', name:'Shape of an influence line', tag:'Concepts',
   tagline:'Müller-Breslau',
   brief:'Sami wants you to sketch influence lines for the continuous pier deck quickly, without solving the whole structure every time.',
   facts:[['unit','moving load'],['shape','= deflected shape'],['qualitative','first']],
   steps:[
    {type:'choice', key:'sa_mbprinciple', title:'The principle',
     prompt:'What does the Müller-Breslau principle say?',
     options:[
      {t:'The influence line for a force has the shape of the structure deflected by releasing that force and applying a unit displacement', r:'ok', msg:'Right. Release the restraint, give it a unit movement, and the deflected shape is the influence line.'},
      {t:'Influence lines are always straight', r:'bad', lab:'Thought influence lines are always straight', msg:'For determinate structures they are straight segments; for indeterminate ones they curve.'},
      {t:'The influence line equals the bending moment diagram', r:'bad', lab:'Confused influence lines with moment diagrams', msg:'A moment diagram is for a fixed load; an influence line is for a moving load at one section.'}]},
    {type:'multi', key:'sa_mbcont', title:'Pattern loading',
     prompt:'For the largest positive moment in the middle span of a three-span continuous beam, which spans carry live load? Select all that apply.',
     options:[
      {t:'The middle span', ok:true},
      {t:'The two outer spans', ok:false, lab:'Loaded adjacent spans for maximum span moment'},
      {t:'Every other span, starting with the middle one', ok:true},
      {t:'All spans at once, always', ok:false, lab:'Assumed full loading always governs'}],
     okMsg:'Right. Load the span itself and alternate spans; the influence line is negative on adjacent spans.',
     missLab:'Missed the pattern loading rule',
     hint:'Sketch the deflected shape after releasing moment at midspan of the middle span.'},
    {type:'match', key:'sa_ilmatch', title:'IL versus diagram',
     prompt:'Match each description to what it is.',
     choices:['Influence line','Moment diagram'],
     items:[
      {t:'Moment at every section for one fixed load case', ans:'Moment diagram'},
      {t:'Moment at one section as a unit load moves across', ans:'Influence line'},
      {t:'Tells you where to park the truck for the worst effect', ans:'Influence line'}],
     okMsg:'All matched.',
     lab:'Confused influence lines with moment diagrams'}],
   debrief:'An influence line shows one effect at one point as a load moves. Müller-Breslau gives its shape from a released, displaced structure, and that tells you which spans to load.'},

  // ===== 4. Deflections =====
  {id:10, ch:'defl', art:'sag', name:'Does the car park beam sag too much?', tag:'Calculation',
   tagline:'Serviceability check',
   brief:`The ${DEF.L} m car park beam carries ${DEF.w} kN/m. Its EI is ${DEF.EI.toExponential(1)} kN·m². The deflection limit is span/360. (For this check, Sami says to use the factored load to stay conservative.)`,
   facts:[[`${DEF.L} m`,'span'],[`${DEF.w} kN/m`,'load'],[`${(DEF.EI / 1e4).toFixed(0)}×10⁴ kN·m²`,'EI']],
   steps:[
    {type:'num', key:'sa_defD', title:'Midspan deflection', unit:'mm',
     prompt:'What is the midspan deflection?',
     eq:'δ = 5·w·L⁴ / (384·E·I)', answer:DEF_D, rel:0.006,
     traps:[{id:'sa_defL3', v:5 * DEF.w * DEF.L ** 3 / (384 * DEF.EI) * 1000, lab:'Used L³ instead of L⁴ in the UDL deflection', msg:'For a uniform load the span appears to the fourth power.'},
            {id:'sa_defm', v:DEF_D / 1000, lab:'Gave deflection in metres when mm was asked', msg:'That is in metres. Multiply by 1000.'}],
     hint:'L⁴ = 4096 m⁴.'},
    {type:'choice', key:'sa_defchk', title:'Pass or fail?',
     prompt:`The limit is L/360 = ${f1(DEF_LIM)} mm. Does the beam pass?`,
     options:[
      {t:'No, it deflects more than the limit', r:'ok', msg:'Right. Stiffen the beam.'},
      {t:'Yes, it’s within the limit', r:'bad', lab:'Misjudged a deflection check', msg:'Compare your δ with 22.2 mm.'}]},
    {type:'choice', key:'sa_deffix', title:'Fix it cheaply',
     prompt:'Which change reduces deflection most for the least extra steel?',
     options:[
      {t:'Use a deeper section, since I grows with depth cubed', r:'ok', msg:'Right. Depth is the most efficient way to raise I.'},
      {t:'Use higher-strength steel', r:'bad', lab:'Thought higher strength reduces deflection', msg:'All structural steels have about the same E, so stiffness doesn’t change.'},
      {t:'Make the flanges thinner', r:'bad', lab:'Reduced I to control deflection', msg:'That lowers I and increases deflection.'}]}],
   debrief:`The beam sags ${f1(DEF_D)} mm, over the ${f1(DEF_LIM)} mm limit. Deflection goes with L⁴/EI: span matters most, and depth is the cheapest fix.`},

  {id:11, ch:'defl', art:'canti', name:'Balcony tip deflection', tag:'Calculation',
   tagline:'Superposition on a cantilever',
   brief:`A ${CB.L} m steel cantilever balcony overlooks the harbour. It carries a ${CB.w} kN/m planter load plus a ${CB.P} kN point load at the tip. EI = ${CB.EI.toExponential(1)} kN·m².`,
   facts:[[`${CB.L} m`,'cantilever'],[`${CB.P} kN`,'tip load'],[`${CB.w} kN/m`,'uniform']],
   steps:[
    {type:'num', key:'sa_cbP', title:'Deflection from the tip load', unit:'mm',
     prompt:'What tip deflection does the point load cause?',
     eq:'δ = P·L³ / (3·E·I)', answer:CB_DP, rel:0.006,
     traps:[{id:'sa_cb48', v:CB.P * CB.L ** 3 / (48 * CB.EI) * 1000, lab:'Used the simply supported formula for a cantilever', msg:'PL³/48EI is a simple span with a central load. A cantilever is PL³/3EI.'}],
     hint:'27 m³ × 10 kN / (3 × 2×10⁴).'},
    {type:'num', key:'sa_cbW', title:'Deflection from the uniform load', unit:'mm',
     prompt:'What tip deflection does the uniform load cause?',
     eq:'δ = w·L⁴ / (8·E·I)', answer:CB_DW, rel:0.006,
     traps:[{id:'sa_cb384', v:5 * CB.w * CB.L ** 4 / (384 * CB.EI) * 1000, lab:'Used the simply supported UDL formula for a cantilever', msg:'5wL⁴/384EI is for a simple span. A cantilever is wL⁴/8EI.'}],
     hint:'L⁴ = 81 m⁴.'},
    {type:'num', key:'sa_cbT', title:'Total tip deflection', unit:'mm',
     prompt:'What is the total tip deflection?',
     eq:'δ = δ<sub>P</sub> + δ<sub>w</sub> (superposition)', answer:CB_DP + CB_DW, rel:0.006, traps:[],
     hint:'Linear elastic: add them.'}],
   debrief:`${f2(CB_DP)} mm + ${f2(CB_DW)} mm = ${f2(CB_DP + CB_DW)} mm. In linear elastic structures, deflections from separate loads simply add.`},

  {id:12, ch:'defl', art:'bracket', name:'Sign bracket by virtual work', tag:'Calculation',
   tagline:'Truss deflection with a unit load',
   brief:`A two-member bracket holds a ${BR.P} kN sign at joint B: a horizontal tie AB (${BR.tie} m) and a diagonal strut CB (${BR.strut} m) meeting a wall ${BR.rise} m below A. Both members have AE = ${BR.AE.toExponential(1)} kN.`,
   facts:[[`${BR.P} kN`,'sign'],[`${BR.tie} m / ${BR.strut} m`,'tie / strut'],[`${(BR.AE / 1e5).toFixed(0)}×10⁵ kN`,'AE']],
   steps:[
    {type:'num', key:'sa_brNS', title:'Force in the strut', unit:'kN',
     prompt:'What is the magnitude of the force in strut CB?',
     eq:'N<sub>CB</sub>·(4/5) = P', answer:BR_NS, rel:0.006,
     traps:[{id:'sa_brNSP', v:BR.P, lab:'Took the strut force equal to the vertical load', msg:'Only the vertical component of the strut balances P. Divide by 4/5.'}],
     hint:'It is a 3-4-5 triangle.'},
    {type:'num', key:'sa_brD', title:'Vertical deflection at B', unit:'mm',
     prompt:'Apply a unit vertical load at B. What is the vertical deflection at B?',
     eq:'δ = Σ N·n·L / (A·E) &nbsp;&nbsp; n = N/P', answer:BR_D, rel:0.006,
     traps:[{id:'sa_brone', v:BR_NS * (BR_NS / BR.P) * BR.strut / BR.AE * 1000, lab:'Left a member out of the virtual work sum', msg:'Both members strain. Add the tie’s contribution too.'}],
     hint:'Tie: N = 45 kN, n = 0.75. Strut: N = 75 kN, n = 1.25 (both compression signs cancel).'},
    {type:'choice', key:'sa_brvw', title:'Why a unit load?',
     prompt:'Why apply a unit load at B in virtual work?',
     options:[
      {t:'Its internal forces n, times the real member deformations, add up to the displacement in the unit load’s direction', r:'ok', msg:'Right. 1·δ = Σ n·(NL/AE).'},
      {t:'Because the real load is too big to analyse', r:'bad', lab:'Misunderstood the unit load method', msg:'The unit load is a measuring tool, not a simplification of the real load.'},
      {t:'To make the structure determinate', r:'bad', lab:'Misunderstood the unit load method', msg:'The unit load doesn’t change determinacy.'}]}],
   debrief:`The strut carries ${BR_NS} kN and B drops about ${f2(BR_D)} mm. Virtual work: 1·δ = Σ n·N·L/AE over every member.`},

  // ===== 5. Indeterminate beams =====
  {id:13, ch:'indet', art:'propped', name:'Propped cantilever', tag:'Calculation',
   tagline:'One redundant',
   brief:`A ${PC.L} m beam is built into the pier wall at A and propped on a column at B. It carries ${PC.w} kN/m.`,
   facts:[[`${PC.L} m`,'span'],[`${PC.w} kN/m`,'uniform'],['1','redundant']],
   steps:[
    {type:'num', key:'sa_pcR', title:'Prop reaction', unit:'kN',
     prompt:'Use compatibility (zero deflection at B). What is the prop reaction?',
     eq:'R<sub>B</sub> = 3·w·L / 8', answer:PC_R, rel:0.006,
     traps:[{id:'sa_pchalf', v:PC.w * PC.L / 2, lab:'Split the load equally between a fixed end and a prop', msg:'The fixed end is stiffer and attracts more load. R<sub>B</sub> = 3wL/8.'}],
     hint:'Cantilever tip deflection wL⁴/8EI equals the prop’s upward R·L³/3EI.'},
    {type:'num', key:'sa_pcM', title:'Fixed-end moment', unit:'kN·m',
     prompt:'What is the moment at the fixed end A?',
     eq:'M<sub>A</sub> = w·L²/8', answer:PC_M, rel:0.006,
     traps:[{id:'sa_pcM12', v:PC.w * PC.L ** 2 / 12, lab:'Used the fixed-fixed moment for a propped cantilever', msg:'wL²/12 is for a beam fixed at both ends.'}],
     hint:'Take moments about A with R<sub>B</sub> known.'},
    {type:'choice', key:'sa_pcwhy', title:'Why bother?',
     prompt:'Compared with a simple span, what does fixing one end do?',
     options:[
      {t:'Reduces the maximum sagging moment and deflection, but adds a hogging moment at the wall', r:'ok', msg:'Right. Continuity spreads moment between span and support.'},
      {t:'Removes all bending', r:'bad', lab:'Thought fixity removes bending', msg:'Bending is redistributed, not removed.'},
      {t:'Increases deflection', r:'bad', lab:'Thought fixity increases deflection', msg:'Restraint makes the beam stiffer and reduces deflection.'}]}],
   debrief:`R<sub>B</sub> = ${PC_R} kN and M<sub>A</sub> = ${PC_M} kN·m. Indeterminate problems need compatibility as well as equilibrium.`},

  {id:14, ch:'indet', art:'fixed', name:'Fixed-end moments', tag:'Calculation',
   tagline:'The building blocks of moment distribution',
   brief:`The car park deck beams are cast into stiff walls at both ends. Span ${FE.L} m, uniform load ${FE.w} kN/m. A second beam carries a ${FE.P} kN point load at midspan.`,
   facts:[[`${FE.L} m`,'span'],[`${FE.w} kN/m`,'beam 1'],[`${FE.P} kN`,'beam 2, midspan']],
   steps:[
    {type:'num', key:'sa_feM', title:'End moment, UDL', unit:'kN·m',
     prompt:'What is the fixed-end moment for the uniformly loaded beam?',
     eq:'FEM = w·L² / 12', answer:FE_M, rel:0.006,
     traps:[{id:'sa_feM8', v:FE.w * FE.L ** 2 / 8, lab:'Used wL²/8 for a fixed-fixed end moment', msg:'wL²/8 is the simple-span midspan moment. Fixed ends give wL²/12.'}],
     hint:'20 × 36 / 12.'},
    {type:'num', key:'sa_feMid', title:'Midspan moment, UDL', unit:'kN·m',
     prompt:'What is the midspan moment for that beam?',
     eq:'M<sub>mid</sub> = w·L²/8 − FEM = w·L²/24', answer:FE_MID, rel:0.006,
     traps:[{id:'sa_feMidSS', v:FE.w * FE.L ** 2 / 8, lab:'Ignored end moments when finding midspan moment', msg:'The end moments lift the whole diagram: subtract wL²/12.'}],
     hint:'Free moment minus end moment.'},
    {type:'num', key:'sa_feP', title:'End moment, point load', unit:'kN·m',
     prompt:'What is the fixed-end moment for the beam with the central point load?',
     eq:'FEM = P·L / 8', answer:FE_P, rel:0.006,
     traps:[{id:'sa_feP4', v:FE.P * FE.L / 4, lab:'Used PL/4 for a fixed-end moment', msg:'PL/4 is the simple-span midspan moment. Fixed ends give PL/8.'}],
     hint:'80 × 6 / 8.'}],
   debrief:`UDL: FEM = ${FE_M} kN·m, midspan ${FE_MID} kN·m. Point load: FEM = ${FE_P} kN·m. Memorise these: moment distribution starts from them.`},

  {id:15, ch:'indet', art:'cont', name:'The continuous pier deck', tag:'Calculation',
   tagline:'Moment distribution on two spans',
   brief:`The pier deck runs continuously over two equal ${CONT.L} m spans A–B–C, pinned at A and C, with constant EI. It carries ${CONT.w} kN/m on both spans.`,
   facts:[[`2 × ${CONT.L} m`,'spans'],[`${CONT.w} kN/m`,'both spans'],['constant','EI']],
   steps:[
    {type:'choice', key:'sa_cdf', title:'Distribution factors at B',
     prompt:'What are the distribution factors for the two members at B?',
     options:[
      {t:'0.5 and 0.5, because both spans have the same stiffness 3EI/L (pinned far ends)', r:'ok', msg:'Right. Equal stiffness, equal share.'},
      {t:'1.0 and 0', r:'bad', lab:'Gave all the moment to one member at a joint', msg:'Both spans are identical, so they share equally.'},
      {t:'0.75 and 0.25', r:'bad', lab:'Miscalculated distribution factors', msg:'That would need unequal stiffness. These spans are the same.'}]},
    {type:'num', key:'sa_cMB', title:'Moment over B', unit:'kN·m',
     prompt:'What is the hogging moment over the middle support?',
     eq:'M<sub>B</sub> = w·L²/8 (two equal spans, pinned ends)', answer:CONT_MB, rel:0.006,
     traps:[{id:'sa_cMB12', v:CONT.w * CONT.L ** 2 / 12, lab:'Used the fixed-end moment as the final moment at a continuous support', msg:'wL²/12 is only the starting fixed-end moment. With pinned far ends, it grows to wL²/8 after distribution.'}],
     hint:'Modified FEM for a span pinned at the far end is wL²/8.'},
    {type:'num', key:'sa_cRB', title:'Reaction at B', unit:'kN',
     prompt:'What is the reaction at the middle support?',
     eq:'R<sub>B</sub> = 1.25·w·L', answer:CONT_RB, rel:0.006,
     traps:[{id:'sa_cRBss', v:CONT.w * CONT.L, lab:'Ignored continuity when finding the middle reaction', msg:'Treating each span as simple gives wL = 120 kN, but continuity pulls more load to B.'}],
     hint:'End reactions are 3wL/8 each.'}],
   debrief:`M<sub>B</sub> = ${CONT_MB} kN·m and R<sub>B</sub> = ${CONT_RB} kN, with ${CONT_RA} kN at each end. Continuity draws load to interior supports.`},

  // ===== 6. Frames =====
  {id:16, ch:'frames', art:'portal', name:'Wind on the frame', tag:'Calculation',
   tagline:'The portal method',
   brief:`A single-storey, two-bay frame on the pier takes ${POR.H} kN of wind at roof level. Columns are ${POR.h} m tall. Use the portal method.`,
   facts:[[`${POR.H} kN`,'lateral load'],['3','columns'],[`${POR.h} m`,'storey height']],
   steps:[
    {type:'num', key:'sa_porVi', title:'Interior column shear', unit:'kN',
     prompt:'How much shear does the interior column take?',
     eq:'interior columns carry twice the exterior shear', answer:POR_VI, rel:0.006,
     traps:[{id:'sa_porthird', v:POR.H / 3, lab:'Shared lateral load equally among all columns in the portal method', msg:'The portal method treats each bay as a portal: interior columns belong to two bays.'}],
     hint:'Shares 1 : 2 : 1, total 60 kN.'},
    {type:'num', key:'sa_porMi', title:'Interior column moment', unit:'kN·m',
     prompt:'Assume inflection at mid-height. What is the moment at the top of the interior column?',
     eq:'M = V·h/2', answer:POR_MI, rel:0.006,
     traps:[{id:'sa_porMfull', v:POR_VI * POR.h, lab:'Used full column height with a mid-height inflection point', msg:'With zero moment at mid-height, the lever arm is h/2.'}],
     hint:'Lever arm 2 m.'},
    {type:'choice', key:'sa_porwhy', title:'Why approximate?',
     prompt:'Why use the portal method when software can solve the frame exactly?',
     options:[
      {t:'For a quick hand check of computer output and early sizing', r:'ok', msg:'Right. Engineers check software with simple methods.'},
      {t:'It is more accurate than software', r:'bad', lab:'Thought approximate methods beat exact analysis', msg:'It is an approximation, useful as a check.'},
      {t:'Codes require it instead of software', r:'bad', lab:'Thought codes mandate approximate methods', msg:'Codes allow software; approximate methods are a sanity check.'}]}],
   debrief:`The interior column takes ${POR_VI} kN and ${POR_MI} kN·m; exterior ones ${POR_VE} kN each. Quick methods catch software input errors.`},

  {id:17, ch:'frames', art:'infl', name:'Gravity load on a frame beam', tag:'Calculation',
   tagline:'Inflection points at 0.1L',
   brief:`A car park frame beam spans ${INF.L} m between columns and carries ${INF.w} kN/m. For a quick estimate, assume inflection points at ${INF.f}L from each end.`,
   facts:[[`${INF.L} m`,'span'],[`${INF.w} kN/m`,'load'],[`${INF.f}L`,'inflection points']],
   steps:[
    {type:'num', key:'sa_infMp', title:'Positive moment', unit:'kN·m',
     prompt:'Treat the middle part as a simple span. What is the positive moment?',
     eq:'L<sub>s</sub> = 0.8L &nbsp;&nbsp; M<sup>+</sup> = w·L<sub>s</sub>²/8', answer:INF_MP, rel:0.006,
     traps:[{id:'sa_infMpL', v:INF.w * INF.L ** 2 / 8, lab:'Used the full span between inflection points', msg:'Between inflection points the span is only 0.8L = 6.4 m.'}],
     hint:'6.4² × 30 / 8.'},
    {type:'num', key:'sa_infMn', title:'Negative moment at the column', unit:'kN·m',
     prompt:'What is the negative moment at the column face?',
     eq:'M<sup>−</sup> = w·a²/2 + (w·L<sub>s</sub>/2)·a &nbsp;&nbsp; a = 0.1L', answer:INF_MN, rel:0.006,
     traps:[{id:'sa_infMnno', v:INF.w * (INF.f * INF.L) ** 2 / 2, lab:'Left out the shear from the middle span in the end cantilever', msg:'The end cantilever also carries the reaction of the middle span at its tip.'}],
     hint:'End piece is 0.8 m long, carrying 96 kN at its tip plus its own load.'},
    {type:'choice', key:'sa_infchk', title:'Sanity check',
     prompt:'What should M<sup>+</sup> + M<sup>−</sup> add up to?',
     options:[
      {t:'The simple-span moment wL²/8 = 240 kN·m', r:'ok', msg:'Right. 153.6 + 86.4 = 240. End moments only shift the diagram.'},
      {t:'Zero', r:'bad', lab:'Thought positive and negative moments cancel', msg:'They add to the free moment wL²/8.'},
      {t:'wL²/12', r:'bad', lab:'Misremembered the free moment check', msg:'The free (simple-span) moment is wL²/8.'}]}],
   debrief:`M<sup>+</sup> ≈ ${f1(INF_MP)} kN·m and M<sup>−</sup> ≈ ${f1(INF_MN)} kN·m, adding to wL²/8. End moments shift the free moment diagram, they don’t change its depth.`},

  {id:18, ch:'frames', art:'drift', name:'Storey drift check', tag:'Calculation',
   tagline:'Final day: will it sway too much?',
   brief:`Last check before the drawings go out. The pier frame has ${SW.n} columns, each fixed at base and top (rigid roof beam), ${SW.h} m tall with EI = ${SW.EI.toExponential(1)} kN·m². The wind load is ${SW.H} kN. The drift limit is h/400.`,
   facts:[[`${SW.n}`,'columns'],[`${SW.h} m`,'height'],[`${SW.H} kN`,'wind']],
   steps:[
    {type:'num', key:'sa_swK', title:'Storey stiffness', unit:'kN/m',
     prompt:'What is the lateral stiffness of the storey?',
     eq:'k = Σ 12·E·I / h³ (fixed–fixed columns)', answer:SW_K, rel:0.006,
     traps:[{id:'sa_swK3', v:SW.n * 3 * SW.EI / SW.h ** 3, lab:'Used the cantilever column stiffness for a fixed–fixed column', msg:'3EI/h³ is a cantilever. With the top fixed against rotation, it’s 12EI/h³.'},
            {id:'sa_swKone', v:12 * SW.EI / SW.h ** 3, lab:'Counted only one column', msg:'Three columns act in parallel: add their stiffnesses.'}],
     hint:'h³ = 64 m³.'},
    {type:'num', key:'sa_swD', title:'Storey drift', unit:'mm',
     prompt:'What is the drift under the wind load?',
     eq:'Δ = H / k', answer:SW_D, rel:0.006,
     traps:[{id:'sa_swDm', v:SW_D / 1000, lab:'Gave drift in metres when mm was asked', msg:'Convert to millimetres.'}],
     hint:'60 kN / your stiffness, in m, then mm.'},
    {type:'choice', key:'sa_swok', title:'Pass or fail?',
     prompt:`The limit is h/400 = ${SW_LIM} mm. Does the frame pass?`,
     options:[
      {t:'Yes, the drift is below 10 mm', r:'ok', msg:'Right. The frame is stiff enough. Drawings can go out.'},
      {t:'No, it sways too much', r:'bad', lab:'Misjudged a drift check', msg:'Compare your drift with 10 mm.'}]}],
   debrief:`The storey stiffness is ${SW_K.toLocaleString('en')} kN/m and drift is ${f2(SW_D)} mm, inside the ${SW_LIM} mm limit. Parallel columns add stiffness. The harbour project is signed off. Great work.`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const pin = (x, y) => `<path d="M${x} ${y} l-10 16 h20 z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
const roller = (x, y) => `<circle cx="${x}" cy="${y + 7}" r="7" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>`;
const wall = (x, y1, y2) => `<rect x="${x - 12}" y="${y1}" width="12" height="${y2 - y1}" fill="var(--line)"/>`;
const udl = (x1, x2, y, n = 9) => Array.from({length:n}, (_, k) => arrow(x1 + k * (x2 - x1) / (n - 1), y - 26, x1 + k * (x2 - x1) / (n - 1), y - 2, 'var(--cold)', 1.6)).join('');
const beam = (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="10" fill="var(--ink)"/>`;
const ART = {
  trib(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Slab bays and tributary width of a beam">
    <rect x="20" y="20" width="320" height="110" fill="var(--bg)" stroke="var(--line)"/>${[20, 100, 180, 260, 340].map(x => `<line x1="${x}" y1="20" x2="${x}" y2="130" stroke="var(--ink)" stroke-width="${x === 180 ? 5 : 2}"/>`).join('')}
    <rect x="140" y="20" width="80" height="110" fill="var(--hot-soft)" opacity="0.7"/><line x1="180" y1="20" x2="180" y2="130" stroke="var(--ink)" stroke-width="5"/>
    <text x="146" y="146" class="svgmuted">tributary 3 m</text><text x="24" y="14" class="svgmuted">beams at 3 m</text></svg>`; },
  determ(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Beams with different supports">
    ${beam(30, 150, 40)}${pin(30, 50)}${roller(150, 50)}<text x="60" y="30" class="svgmuted">pin + roller</text>
    ${wall(210, 26, 66)}${beam(210, 330, 40)}${wall(342, 26, 66)}<text x="240" y="30" class="svgmuted">fixed–fixed</text>
    ${beam(30, 330, 110)}${pin(30, 120)}${roller(180, 120)}${roller(330, 120)}<text x="110" y="100" class="svgmuted">continuous: r = 4</text></svg>`; },
  wind(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Wind on a building façade">
    <rect x="180" y="30" width="140" height="100" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${192 + c * 32}" y="${42 + r * 30}" width="20" height="18" fill="var(--cold-soft)"/>`).join('')).join('')}
    ${[50, 80, 110].map(y => arrow(40, y, 172, y, 'var(--cold)', 2.5)).join('')}<path d="M10 140 q20 -8 40 0 t40 0 t40 0" fill="none" stroke="var(--cold)"/><text x="20" y="22" class="svgmuted">sea breeze, 40 m/s</text></svg>`; },
  udl(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Simply supported beam with uniform load and moment diagram">
    ${udl(30, 330, 40)}${beam(30, 330, 40)}${pin(30, 50)}${roller(330, 50)}
    <path d="M30 80 Q180 150 330 80" fill="var(--hot-soft)" stroke="var(--hot)"/><text x="160" y="104" class="svgmuted">M = wL²/8</text></svg>`; },
  points(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Beam with two point loads and moment diagram">
    ${beam(30, 330, 40)}${pin(30, 50)}${roller(330, 50)}${arrow(120, 4, 120, 38)}${arrow(240, 14, 240, 38)}
    <text x="96" y="12" class="svgmuted">50 kN</text><text x="246" y="20" class="svgmuted">30 kN</text>
    <polyline points="30,80 120,140 240,128 330,80" fill="var(--hot-soft)" stroke="var(--hot)"/></svg>`; },
  overhang(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Beam with overhang">
    ${udl(30, 330, 50, 11)}${beam(30, 330, 50)}${pin(30, 60)}${roller(255, 60)}<text x="24" y="96" class="svgtext">A</text><text x="249" y="96" class="svgtext">B</text>
    <path d="M30 120 Q100 150 200 120 Q240 104 255 104 Q300 112 330 120" fill="none" stroke="var(--hot)" stroke-width="2"/><text x="270" y="140" class="svgmuted">hogging at B</text></svg>`; },
  ilr(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Influence line for a support reaction">
    ${beam(30, 330, 30)}${pin(30, 40)}${roller(330, 40)}${arrow(105, 0, 105, 28)}<text x="112" y="14" class="svgmuted">unit load</text>
    <polygon points="30,80 30,130 330,130" fill="var(--cold-soft)" stroke="var(--cold)"/><line x1="105" y1="80" x2="105" y2="130" stroke="var(--hot)" stroke-dasharray="3 3"/>
    <text x="36" y="76" class="svgmuted">1</text><text x="110" y="100" class="svgmuted">0.75</text><text x="200" y="146" class="svgmuted">IL for R_A</text></svg>`; },
  truck(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two-axle truck on a girder with influence line">
    <rect x="150" y="6" width="80" height="22" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><circle cx="180" cy="32" r="6" fill="var(--ink)"/><circle cx="222" cy="32" r="6" fill="var(--ink)"/>
    ${beam(30, 330, 38)}${pin(30, 48)}${roller(330, 48)}<polygon points="30,90 180,140 330,90" fill="var(--cold-soft)" stroke="var(--cold)"/>
    <line x1="180" y1="90" x2="180" y2="140" stroke="var(--hot)" stroke-dasharray="3 3"/><line x1="222" y1="90" x2="222" y2="126" stroke="var(--hot)" stroke-dasharray="3 3"/><text x="186" y="146" class="svgmuted">5</text><text x="226" y="132" class="svgmuted">3</text></svg>`; },
  muller(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Influence line shape for a continuous beam">
    ${beam(20, 340, 40)}${pin(20, 50)}${roller(127, 50)}${roller(233, 50)}${roller(340, 50)}
    <path d="M20 110 Q73 90 127 110 Q180 150 233 110 Q287 90 340 110" fill="none" stroke="var(--hot)" stroke-width="2.5"/><line x1="20" y1="110" x2="340" y2="110" stroke="var(--line)"/>
    <text x="150" y="146" class="svgmuted">load here</text><text x="40" y="88" class="svgmuted">negative</text><text x="260" y="88" class="svgmuted">negative</text></svg>`; },
  sag(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Deflected simply supported beam">
    <line x1="30" y1="50" x2="330" y2="50" stroke="var(--line)" stroke-dasharray="4 3"/>${udl(30, 330, 50)}
    <path d="M30 50 Q180 110 330 50" fill="none" stroke="var(--ink)" stroke-width="6"/>${pin(30, 54)}${roller(330, 54)}
    <line x1="180" y1="50" x2="180" y2="80" stroke="var(--hot)"/><text x="186" y="70" class="svgmuted">δ</text><text x="230" y="130" class="svgmuted">limit L/360</text></svg>`; },
  canti(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Cantilever balcony deflection">
    ${wall(40, 20, 130)}<line x1="40" y1="60" x2="320" y2="60" stroke="var(--line)" stroke-dasharray="4 3"/>${udl(50, 300, 60, 8)}
    <path d="M40 60 Q200 66 320 96" fill="none" stroke="var(--ink)" stroke-width="6"/>${arrow(320, 24, 320, 90)}<text x="290" y="18" class="svgmuted">10 kN</text>
    <line x1="330" y1="60" x2="330" y2="96" stroke="var(--hot)"/><text x="334" y="84" class="svgmuted">δ</text></svg>`; },
  bracket(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two-member sign bracket">
    ${wall(60, 10, 140)}<line x1="60" y1="30" x2="240" y2="30" stroke="var(--cold)" stroke-width="5"/><line x1="60" y1="130" x2="240" y2="30" stroke="var(--hot)" stroke-width="5"/>
    <circle cx="240" cy="30" r="5" fill="var(--ink)"/>${arrow(240, 36, 240, 90, 'var(--ink)', 2)}<rect x="226" y="92" width="60" height="30" fill="var(--bg)" stroke="var(--ink)"/>
    <text x="120" y="22" class="svgmuted">tie 3 m</text><text x="100" y="100" class="svgmuted">strut 5 m</text><text x="246" y="26" class="svgtext">B</text></svg>`; },
  propped(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Propped cantilever">
    ${wall(40, 20, 90)}${udl(40, 320, 50)}${beam(40, 320, 50)}${roller(320, 60)}
    <path d="M40 120 Q60 96 100 110 Q200 150 320 110" fill="none" stroke="var(--hot)" stroke-width="2"/><text x="44" y="146" class="svgmuted">−wL²/8 at wall</text></svg>`; },
  fixed(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Fixed-ended beam moments">
    ${wall(40, 20, 90)}${udl(40, 320, 50)}${beam(40, 320, 50)}${wall(332, 20, 90)}
    <path d="M40 96 Q180 156 320 96" fill="none" stroke="var(--hot)" stroke-width="2"/><line x1="40" y1="116" x2="320" y2="116" stroke="var(--line)"/>
    <text x="44" y="92" class="svgmuted">wL²/12</text><text x="150" y="144" class="svgmuted">wL²/24</text></svg>`; },
  cont(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two-span continuous beam">
    ${udl(30, 330, 50, 13)}${beam(30, 330, 50)}${pin(30, 60)}${roller(180, 60)}${roller(330, 60)}
    <path d="M30 110 Q90 140 150 112 Q180 94 210 112 Q270 140 330 110" fill="none" stroke="var(--hot)" stroke-width="2"/>
    <text x="24" y="96" class="svgtext">A</text><text x="174" y="96" class="svgtext">B</text><text x="324" y="96" class="svgtext">C</text></svg>`; },
  portal(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two-bay portal frame under wind">
    <line x1="60" y1="40" x2="300" y2="40" stroke="var(--ink)" stroke-width="5"/>${[60, 180, 300].map(x => `<line x1="${x}" y1="40" x2="${x}" y2="130" stroke="var(--ink)" stroke-width="5"/><circle cx="${x}" cy="85" r="4" fill="var(--hot)"/>`).join('')}
    ${arrow(10, 40, 54, 40, 'var(--cold)', 3)}<text x="10" y="30" class="svgmuted">60 kN</text><text x="200" y="90" class="svgmuted">inflection at h/2</text>
    <line x1="30" y1="132" x2="330" y2="132" stroke="var(--line)" stroke-width="3"/></svg>`; },
  infl(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Frame beam with inflection points">
    ${udl(40, 320, 50)}${beam(40, 320, 50)}<rect x="28" y="40" width="12" height="100" fill="var(--line)"/><rect x="320" y="40" width="12" height="100" fill="var(--line)"/>
    <circle cx="68" cy="55" r="4" fill="var(--hot)"/><circle cx="292" cy="55" r="4" fill="var(--hot)"/>
    <path d="M40 96 Q54 110 68 112 Q180 150 292 112 Q306 110 320 96" fill="none" stroke="var(--hot)" stroke-width="2"/><text x="64" y="82" class="svgmuted">0.1L</text></svg>`; },
  drift(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Frame swaying under wind">
    ${[80, 180, 280].map(x => `<line x1="${x}" y1="130" x2="${x}" y2="40" stroke="var(--line)" stroke-width="3" stroke-dasharray="4 3"/><path d="M${x} 130 C${x} 100 ${x + 16} 70 ${x + 16} 40" fill="none" stroke="var(--ink)" stroke-width="4"/>`).join('')}
    <line x1="96" y1="40" x2="296" y2="40" stroke="var(--ink)" stroke-width="6"/>${arrow(20, 40, 90, 40, 'var(--cold)', 3)}
    <line x1="280" y1="30" x2="296" y2="30" stroke="var(--hot)" stroke-width="2"/><text x="300" y="34" class="svgmuted">Δ</text><line x1="40" y1="132" x2="320" y2="132" stroke="var(--line)" stroke-width="3"/></svg>`; },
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
window.COURSES['structural-analysis'] = {
  id:'structural-analysis', title:'Structural Analysis', field:'Structural engineering',
  blurb:'Design a harbour-front car park and the pier beside it: load paths and determinacy, shear and moment diagrams, influence lines for trucks, deflections, indeterminate beams and frame checks.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
