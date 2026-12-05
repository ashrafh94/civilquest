// Course: Soil Mechanics — phase relations, classification and compaction, seepage,
// effective stress, consolidation, shear strength and bearing capacity.
// Story: you are the geotechnical engineer for a new stadium built on reclaimed coastal land.
// Karim, the project's geotechnical lead, brings you each problem from site investigation to foundations.
// Content is generic and can be used in any first course on soil mechanics.
(function(){
const GW = 9.81, RW = 1000;                                             // kN/m³, kg/m³
const D2R = Math.PI / 180, deg = r => r / D2R, tand = d => Math.tan(d * D2R);
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);

// ---- Numbers for each level ----
// Phase relations
const LAB = {mw:1.85, md:1.62, V:1e-3, Gs:2.70};                         // kg, kg, m³
const LAB_W = (LAB.mw - LAB.md) / LAB.md, LAB_RD = LAB.md / LAB.V, LAB_E = LAB.Gs * RW / LAB_RD - 1, LAB_S = LAB_W * LAB.Gs / LAB_E;
const FILL = {eb:0.9, ec:0.55, el:1.2, V:20000, truck:12};
const FILL_B = FILL.V * (1 + FILL.eb) / (1 + FILL.ec), FILL_LOOSE = FILL.V * (1 + FILL.el) / (1 + FILL.ec);
const FILL_N = Math.ceil(FILL_LOOSE / FILL.truck);

// Classification and compaction
const ATT = {LL:45, PL:22, w:30};
const ATT_PI = ATT.LL - ATT.PL, ATT_A = 0.73 * (ATT.LL - 20), ATT_LI = (ATT.w - ATT.PL) / ATT_PI;
const PRO = {rho:2.10, w:0.12, field:1.80, spec:95};                    // Mg/m³
const PRO_RD = PRO.rho / (1 + PRO.w), PRO_RC = PRO.field / PRO_RD * 100;

// Seepage
const PERM = {V:500e-6, t:120, L:0.25, h:0.6, D:0.1};
const PERM_A = Math.PI * PERM.D ** 2 / 4, PERM_K = PERM.V * PERM.L / (PERM_A * PERM.h * PERM.t);
const NET = {k:5e-5, H:6, Nf:4, Nd:12, len:50};
const NET_Q = NET.k * NET.H * NET.Nf / NET.Nd, NET_QT = NET_Q * NET.len * 3600;   // m³/s per m, m³/h
const QS = {Gs:2.65, e:0.65, iexit:0.4};
const QS_IC = (QS.Gs - 1) / (1 + QS.e), QS_FS = QS_IC / QS.iexit;

// Effective stress
const PROF = {g:17, gsat:20, wt:3, z:8, wt2:6};
const PROF_S = PROF.wt * PROF.g + (PROF.z - PROF.wt) * PROF.gsat, PROF_U = (PROF.z - PROF.wt) * GW, PROF_E = PROF_S - PROF_U;
const PROF_S2 = PROF.wt2 * PROF.g + (PROF.z - PROF.wt2) * PROF.gsat, PROF_E2 = PROF_S2 - (PROF.z - PROF.wt2) * GW;
const FOOT = {P:400, B:2, z:3};
const FOOT_Q = FOOT.P / FOOT.B ** 2, FOOT_DS = FOOT.P / (FOOT.B + FOOT.z) ** 2;

// Consolidation
const CL = {H:4, Cc:0.35, Cr:0.05, e0:1.0, s0:80, ds:40, cv:2, pc:150};
const CL_S = CL.Cc * CL.H / (1 + CL.e0) * Math.log10((CL.s0 + CL.ds) / CL.s0) * 1000;   // mm
const CL_T90 = 0.848 * (CL.H / 2) ** 2 / CL.cv, CL_T50 = 0.197 * (CL.H / 2) ** 2 / CL.cv;
const CL_OCR = CL.pc / CL.s0, CL_SOC = CL.Cr * CL.H / (1 + CL.e0) * Math.log10((CL.s0 + CL.ds) / CL.s0) * 1000;

// Shear strength and bearing
const DS = [[100, 70], [200, 128]];
const DS_PHI = deg(Math.atan((DS[1][1] - DS[0][1]) / (DS[1][0] - DS[0][0]))), DS_C = DS[0][1] - DS[0][0] * tand(DS_PHI);
const TX = {s3:100, dev:200, s3b:150};
const TX_PHI = deg(Math.asin(TX.dev / (2 * TX.s3 + TX.dev))), TX_S1B = TX.s3b * tand(45 + TX_PHI / 2) ** 2;
const BC = {B:2, Df:1.5, g:18, Nq:18.4, Ng:22.4, FS:3};                 // Terzaghi factors for φ = 30°
const BC_QU = BC.g * BC.Df * BC.Nq + 0.4 * BC.g * BC.B * BC.Ng, BC_P = BC_QU / BC.FS * BC.B ** 2;

// ---- Chapters ----
const CHAPTERS = [
  {id:'phase', title:'Phase relations',             lo:'Water content, void ratio, saturation and earthwork volumes', icon:'phase'},
  {id:'class', title:'Classification and compaction', lo:'Atterberg limits, the plasticity chart and Proctor compaction', icon:'class'},
  {id:'flow',  title:'Water flow in soil',          lo:'Darcy’s law, permeability tests, flow nets and quick conditions', icon:'flow'},
  {id:'stress',title:'Effective stress',            lo:'Total stress, pore pressure, dewatering and stress under footings', icon:'stress'},
  {id:'cons',  title:'Consolidation',               lo:'Settlement of clay, time rate and overconsolidation', icon:'cons'},
  {id:'shear', title:'Shear strength and bearing',  lo:'Mohr–Coulomb, direct shear, triaxial tests and bearing capacity', icon:'shear'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Phase relations =====
  {id:1, ch:'phase', art:'sample', name:'The first sample', tag:'Warm-up',
   tagline:'Day 1: what’s in the jar?',
   brief:`Welcome to the stadium project. The site is reclaimed land by the sea, and nothing gets built until we understand the ground. Karim, the geotechnical lead, hands you the first tube sample: ${LAB.mw} kg wet, ${LAB.md} kg after oven drying, volume ${LAB.V * 1000} litre, G<sub>s</sub> = ${LAB.Gs}.`,
   facts:[[`${LAB.mw} kg`,'wet mass'],[`${LAB.md} kg`,'dry mass'],[`G<sub>s</sub> ${LAB.Gs}`,'specific gravity']],
   steps:[
    {type:'num', key:'sm_labW', title:'Water content', unit:'%',
     prompt:'What is the water content of the sample?',
     eq:'w = M<sub>w</sub> / M<sub>s</sub>', answer:LAB_W * 100, rel:0.006,
     traps:[{id:'sm_labwet', v:(LAB.mw - LAB.md) / LAB.mw * 100, lab:'Divided water mass by total mass for water content', msg:'Water content in geotechnics is relative to the dry solids, not the total mass.'}],
     hint:'Water mass is 1.85 − 1.62 kg.'},
    {type:'num', key:'sm_labE', title:'Void ratio', unit:'–',
     prompt:'What is the void ratio?',
     eq:'e = G<sub>s</sub>·ρ<sub>w</sub> / ρ<sub>d</sub> − 1', answer:LAB_E, rel:0.006,
     traps:[{id:'sm_labbulk', v:LAB.Gs * RW / (LAB.mw / LAB.V) - 1, lab:'Used bulk density instead of dry density for void ratio', msg:'Use the dry density, 1620 kg/m³: the water isn’t part of the solids.'},
            {id:'sm_labn', v:LAB_E / (1 + LAB_E), lab:'Gave porosity when void ratio was asked', msg:'That is porosity n = V<sub>v</sub>/V. Void ratio is V<sub>v</sub>/V<sub>s</sub>.'}],
     hint:'ρ<sub>d</sub> = 1.62 kg / 0.001 m³.'},
    {type:'num', key:'sm_labS', title:'Degree of saturation', unit:'%',
     prompt:'What is the degree of saturation?',
     eq:'S·e = w·G<sub>s</sub>', answer:LAB_S * 100, rel:0.01,
     traps:[{id:'sm_labS1', v:LAB_W * LAB.Gs * 100, lab:'Forgot to divide by void ratio in S·e = w·G<sub>s</sub>', msg:'S = w·G<sub>s</sub> / e.'}],
     hint:'Use w as a decimal.'}],
   debrief:`w ≈ ${f1(LAB_W * 100)}%, e ≈ ${f3(LAB_E)} and S ≈ ${f1(LAB_S * 100)}%. Draw the phase diagram and everything follows from S·e = w·G<sub>s</sub>.`},

  {id:2, ch:'phase', art:'trucks', name:'How many trucks?', tag:'Calculation',
   tagline:'Borrow pit to compacted fill',
   brief:`The stadium platform needs ${FILL.V.toLocaleString('en')} m³ of compacted fill at e = ${FILL.ec}. The borrow pit soil has e = ${FILL.eb} in the ground and e = ${FILL.el} loose in a ${FILL.truck} m³ truck. The haulage contractor wants a number.`,
   facts:[[`e = ${FILL.eb}`,'in the pit'],[`e = ${FILL.el}`,'loose in truck'],[`e = ${FILL.ec}`,'compacted']],
   steps:[
    {type:'num', key:'sm_fillB', title:'Volume to dig', unit:'m³',
     prompt:'What volume must be excavated from the borrow pit?',
     eq:'V<sub>1</sub> / V<sub>2</sub> = (1 + e<sub>1</sub>) / (1 + e<sub>2</sub>)', answer:FILL_B, rel:0.006,
     traps:[{id:'sm_fillratio', v:FILL.V * FILL.eb / FILL.ec, lab:'Scaled volumes by the ratio of void ratios', msg:'The solids don’t change. Total volume goes with (1 + e), not e.'}],
     hint:'Volume of solids is the same in the pit and in the fill.'},
    {type:'num', key:'sm_fillN', title:'Truck loads', unit:'trucks',
     prompt:'How many truck loads does the job need (round up)?',
     eq:'N = V<sub>loose</sub> / truck volume', answer:FILL_N, abs:1,
     traps:[{id:'sm_fillNb', v:Math.ceil(FILL_B / FILL.truck), abs:1, lab:'Used in-place volume instead of loose volume for truck loads', msg:'Soil bulks up when dug. Use the loose void ratio of 1.2.'}],
     hint:'Find the loose volume with e = 1.2, then divide by 12 m³.'},
    {type:'choice', key:'sm_fillwhy', title:'Cheaper fill',
     prompt:'The contractor offers a second pit with e = 0.70 in place. Same price per m³ dug. Is it better?',
     options:[
      {t:'Yes. Denser soil in the ground means less digging for the same compacted volume', r:'ok', msg:'Right. 20 000 × 1.70/1.55 ≈ 21 900 m³ instead of 24 500 m³.'},
      {t:'No. Denser soil is harder to compact', r:'mid', lab:'Overlooked the volume saving from a denser borrow source', msg:'It may need more effort, but you dig about 10% less volume.'},
      {t:'It makes no difference, the fill volume is fixed', r:'bad', lab:'Ignored in-place void ratio in borrow volume', msg:'The fill volume is fixed, but the volume you dig depends on the pit’s void ratio.'}]}],
   debrief:`Dig about ${FILL_B.toFixed(0)} m³ and haul ${FILL_N} loads. Solids are conserved, so volumes scale with (1 + e).`},

  {id:3, ch:'phase', art:'phase', name:'Phase diagram drill', tag:'Concepts',
   tagline:'Get the definitions right',
   brief:'The new lab technician mixes up the soil definitions. Karim asks you to sort them out before the next batch of tests.',
   facts:[['V<sub>v</sub>/V<sub>s</sub>','void ratio'],['V<sub>v</sub>/V','porosity'],['V<sub>w</sub>/V<sub>v</sub>','saturation']],
   steps:[
    {type:'match', key:'sm_phmatch', title:'Match the definitions',
     prompt:'Match each ratio to its name.',
     choices:['Void ratio e','Porosity n','Degree of saturation S','Water content w'],
     items:[
      {t:'Volume of voids / volume of solids', ans:'Void ratio e'},
      {t:'Volume of voids / total volume', ans:'Porosity n'},
      {t:'Volume of water / volume of voids', ans:'Degree of saturation S'},
      {t:'Mass of water / mass of solids', ans:'Water content w'}],
     okMsg:'All matched.',
     lab:'Mixed up phase relation definitions'},
    {type:'choice', key:'sm_phn', title:'Porosity from void ratio',
     prompt:'A sand has e = 0.60. What is its porosity?',
     options:[
      {t:'0.375, from n = e / (1 + e)', r:'ok', msg:'Right. 0.6 / 1.6 = 0.375.'},
      {t:'0.60, the same as e', r:'bad', lab:'Treated porosity and void ratio as equal', msg:'They are different ratios. n = e/(1 + e) is always smaller.'},
      {t:'1.5, from n = 1 / e + 1', r:'bad', lab:'Used a wrong relation between n and e', msg:'Porosity can’t exceed 1. Use n = e/(1 + e).'}]},
    {type:'multi', key:'sm_phwc', title:'Water content above 100%?',
     prompt:'Which statements about water content are true? Select all that apply.',
     options:[
      {t:'It can be more than 100% for soft clays and peats', ok:true},
      {t:'It is found by oven drying at about 105–110 °C', ok:true},
      {t:'It can never be more than 100%', ok:false, lab:'Thought water content is capped at 100%'},
      {t:'A fully saturated soil always has w = 100%', ok:false, lab:'Confused full saturation with 100% water content'}],
     okMsg:'Right. w compares water to solids, so it can exceed 100% in very loose, wet soils.',
     missLab:'Missed facts about water content',
     hint:'w = M<sub>w</sub>/M<sub>s</sub>. What if there is more water than solids by mass?'}],
   debrief:'e = V<sub>v</sub>/V<sub>s</sub>, n = V<sub>v</sub>/V = e/(1 + e), S = V<sub>w</sub>/V<sub>v</sub> and w = M<sub>w</sub>/M<sub>s</sub>, which can top 100%.'},

  // ===== 2. Classification and compaction =====
  {id:4, ch:'class', art:'chart', name:'Classify the borrow clay', tag:'Calculation',
   tagline:'Atterberg limits and the plasticity chart',
   brief:`The lab sends Atterberg limits for the fine-grained borrow soil: liquid limit ${ATT.LL}%, plastic limit ${ATT.PL}%. Its natural water content is ${ATT.w}%.`,
   facts:[[`LL ${ATT.LL}%`,'liquid limit'],[`PL ${ATT.PL}%`,'plastic limit'],[`w ${ATT.w}%`,'natural']],
   steps:[
    {type:'num', key:'sm_attPI', title:'Plasticity index', unit:'%',
     prompt:'What is the plasticity index?',
     eq:'PI = LL − PL', answer:ATT_PI, abs:0.1,
     traps:[{id:'sm_attPIsum', v:ATT.LL + ATT.PL, abs:0.1, lab:'Added the limits instead of subtracting', msg:'PI is the range of water contents over which the soil is plastic: LL − PL.'}],
     hint:'Subtract the plastic limit from the liquid limit.'},
    {type:'choice', key:'sm_attUSCS', title:'Plasticity chart',
     prompt:`On the plasticity chart, the A-line at LL = ${ATT.LL} is at PI = ${f2(ATT_A)}. How does the soil classify?`,
     options:[
      {t:'CL: lean clay. Above the A-line, with LL below 50', r:'ok', msg:'Right. PI = 23 is above 18.25, and LL < 50 means low plasticity.'},
      {t:'CH: fat clay', r:'bad', lab:'Misread the LL = 50 boundary on the plasticity chart', msg:'H means LL ≥ 50. This LL is 45.'},
      {t:'ML: silt', r:'bad', lab:'Placed a soil above the A-line in the silt zone', msg:'Silts plot below the A-line. This soil plots above it.'}]},
    {type:'num', key:'sm_attLI', title:'Liquidity index', unit:'–',
     prompt:'What is the liquidity index at the natural water content?',
     eq:'LI = (w − PL) / PI', answer:ATT_LI, rel:0.01,
     traps:[{id:'sm_attLIll', v:(ATT.w - ATT.PL) / ATT.LL, lab:'Divided by LL instead of PI in the liquidity index', msg:'Divide by the plasticity index, not the liquid limit.'}],
     hint:'(30 − 22) / 23.'}],
   debrief:`PI = ${ATT_PI}, the soil is CL, and LI ≈ ${f2(ATT_LI)}: plastic and fairly stiff in the ground. The plasticity chart sorts fines by LL and PI.`},

  {id:5, ch:'class', art:'proctor', name:'Check the compaction', tag:'Calculation',
   tagline:'Proctor peak and field density',
   brief:`At the peak of the standard Proctor curve the lab measured a bulk density of ${PRO.rho} Mg/m³ at w = ${PRO.w * 100}%. On site, the sand cone test on the first fill layer gives a dry density of ${PRO.field} Mg/m³. The spec asks for ${PRO.spec}% relative compaction.`,
   facts:[[`${PRO.rho} Mg/m³`,'bulk at peak'],[`${PRO.w * 100}%`,'optimum w'],[`${PRO.field} Mg/m³`,'field dry density']],
   steps:[
    {type:'num', key:'sm_proRd', title:'Maximum dry density', unit:'Mg/m³',
     prompt:'What is the maximum dry density?',
     eq:'ρ<sub>d</sub> = ρ / (1 + w)', answer:PRO_RD, rel:0.005,
     traps:[{id:'sm_promul', v:PRO.rho * (1 - PRO.w), lab:'Subtracted water content instead of dividing by (1 + w)', msg:'ρ<sub>d</sub> = ρ/(1 + w), not ρ(1 − w).'}],
     hint:'2.10 / 1.12.'},
    {type:'num', key:'sm_proRC', title:'Relative compaction', unit:'%',
     prompt:'What is the relative compaction of the field layer?',
     eq:'RC = ρ<sub>d,field</sub> / ρ<sub>d,max</sub> × 100', answer:PRO_RC, rel:0.004,
     traps:[{id:'sm_probulk', v:PRO.field / PRO.rho * 100, lab:'Compared field dry density with bulk density', msg:'Compare dry with dry: use the maximum dry density.'}],
     hint:'Use your maximum dry density.'},
    {type:'choice', key:'sm_propass', title:'Pass or fail?',
     prompt:'Does the layer meet the 95% spec?',
     options:[
      {t:'Yes, it is just above 95%', r:'ok', msg:'Right. Approve the layer and place the next one.'},
      {t:'No, it needs more rolling', r:'bad', lab:'Misjudged a relative compaction result', msg:'Check your number: it is above 95%.'}]}],
   debrief:`Maximum dry density is ${f3(PRO_RD)} Mg/m³ and the layer reaches ${f1(PRO_RC)}%. Always compare dry density with dry density.`},

  {id:6, ch:'class', art:'curve', name:'Wet or dry of optimum?', tag:'Concepts',
   tagline:'What compaction does to soil',
   brief:'The contractor asks whether to water the clay fill more or less. Karim wants you to explain the compaction curve to the site team.',
   facts:[['OMC','optimum water content'],['ZAV','zero air voids line'],['95%','typical spec']],
   steps:[
    {type:'multi', key:'sm_cpmore', title:'More compaction energy',
     prompt:'What happens when you use a heavier roller (modified instead of standard Proctor energy)? Select all that apply.',
     options:[
      {t:'Maximum dry density goes up', ok:true},
      {t:'Optimum water content goes down', ok:true},
      {t:'The curve can cross the zero air voids line', ok:false, lab:'Thought compaction can exceed zero air voids'},
      {t:'Optimum water content goes up', ok:false, lab:'Reversed the effect of energy on optimum water content'}],
     okMsg:'Right. More energy shifts the peak up and to the left, but never past zero air voids.',
     missLab:'Missed effects of compaction energy',
     hint:'Think about the standard and modified Proctor curves.'},
    {type:'match', key:'sm_cpside', title:'Dry or wet side?',
     prompt:'For a compacted clay, which side of optimum gives each property?',
     choices:['Dry of optimum','Wet of optimum'],
     items:[
      {t:'Lower permeability, good for a pond liner', ans:'Wet of optimum'},
      {t:'Higher strength right after compaction', ans:'Dry of optimum'},
      {t:'More flexible, less cracking under movement', ans:'Wet of optimum'},
      {t:'More swelling when it later gets wet', ans:'Dry of optimum'}],
     okMsg:'Right. Wet side: dispersed structure, low k, flexible. Dry side: flocculated, strong, more swell.',
     lab:'Mixed up wet-side and dry-side compaction properties'},
    {type:'choice', key:'sm_cpzav', title:'Too good to be true',
     prompt:'A field test reports a dry density above the zero air voids line. What do you do?',
     options:[
      {t:'Reject the result and retest. It is physically impossible', r:'ok', msg:'Right. At zero air voids, all voids are full of water: it can’t get denser at that water content.'},
      {t:'Accept it, the contractor did a great job', r:'bad', lab:'Accepted a density above zero air voids', msg:'No compaction can push soil past zero air voids. Something is wrong with the test.'},
      {t:'Add more water and roll again', r:'bad', lab:'Misread a density above zero air voids', msg:'The test result itself is impossible. Check the test first.'}]}],
   debrief:'More energy raises the peak and lowers optimum water content. Wet of optimum gives low permeability; dry of optimum gives strength. Nothing plots above zero air voids.'},

  // ===== 3. Water flow =====
  {id:7, ch:'flow', art:'perm', name:'Constant-head permeameter', tag:'Calculation',
   tagline:'How fast does water get through?',
   brief:`A sand sample from under the pitch goes into a constant-head permeameter: ${PERM.D * 1000} mm diameter, ${PERM.L} m long, head difference ${PERM.h} m. ${PERM.V * 1e6} mL passes through in ${PERM.t} s.`,
   facts:[[`${PERM.L} m`,'sample length'],[`${PERM.h} m`,'head'],[`${PERM.V * 1e6} mL`,`in ${PERM.t} s`]],
   steps:[
    {type:'num', key:'sm_permK', title:'Coefficient of permeability', unit:'m/s',
     prompt:'What is the hydraulic conductivity k?',
     eq:'k = Q·L / (A·h·t)', answer:PERM_K, rel:0.01,
     traps:[{id:'sm_permmL', v:PERM_K * 1e6, lab:'Used millilitres instead of cubic metres in Darcy’s law', msg:'Convert 500 mL to 5×10⁻⁴ m³.'},
            {id:'sm_permrad', v:PERM_K / 4, lab:'Used diameter as radius in the sample area', msg:'A = π·d²/4 with d = 0.1 m.'}],
     hint:'A = π × 0.1² / 4 = 7.85×10⁻³ m².'},
    {type:'choice', key:'sm_permsoil', title:'What soil is it?',
     prompt:'Which soil type fits a k of this size?',
     options:[
      {t:'Clean sand', r:'ok', msg:'Right. Clean sands are typically 10⁻⁵ to 10⁻³ m/s.'},
      {t:'Clay', r:'bad', lab:'Misjudged the permeability range of clay', msg:'Clays are around 10⁻⁹ m/s or lower.'},
      {t:'Clean gravel', r:'mid', lab:'Misjudged the permeability range of gravel', msg:'Gravel is usually faster, around 10⁻² m/s or more.'}]},
    {type:'choice', key:'sm_permtest', title:'Testing the clay',
     prompt:'Which test would you use for the clay layer?',
     options:[
      {t:'Falling-head test, because flow through clay is too slow to measure at constant head', r:'ok', msg:'Right. A falling head lets you measure tiny flows over time.'},
      {t:'Constant-head test, same as the sand', r:'bad', lab:'Chose a constant-head test for a clay', msg:'Clay passes so little water that the outflow is hard to measure at constant head.'}]}],
   debrief:`k ≈ ${PERM_K.toExponential(2)} m/s, typical of clean sand. Use constant head for coarse soils and falling head for fine ones.`},

  {id:8, ch:'flow', art:'flownet', name:'Seepage under the cofferdam', tag:'Calculation',
   tagline:'Read the flow net',
   brief:`The underground car park needs a sheet-pile cofferdam ${NET.len} m long. The water outside is ${NET.H} m higher than inside. The flow net has ${NET.Nf} flow channels and ${NET.Nd} equipotential drops, and k = ${NET.k.toExponential(0)} m/s.`,
   facts:[[`${NET.H} m`,'head difference'],[`${NET.Nf} / ${NET.Nd}`,'N<sub>f</sub> / N<sub>d</sub>'],[`${NET.len} m`,'wall length']],
   steps:[
    {type:'num', key:'sm_netq', title:'Seepage per metre', unit:'m³/s per m',
     prompt:'What is the seepage rate per metre length of wall?',
     eq:'q = k·H·N<sub>f</sub> / N<sub>d</sub>', answer:NET_Q, rel:0.006,
     traps:[{id:'sm_netinv', v:NET.k * NET.H * NET.Nd / NET.Nf, lab:'Inverted the shape factor in a flow net', msg:'Use N<sub>f</sub>/N<sub>d</sub>, flow channels over drops.'}],
     hint:'N<sub>f</sub>/N<sub>d</sub> = 1/3.'},
    {type:'num', key:'sm_netQ', title:'Pumping rate', unit:'m³/h',
     prompt:'What pump capacity is needed for the whole wall?',
     eq:'Q = q × length × 3600', answer:NET_QT, rel:0.006,
     traps:[{id:'sm_netsec', v:NET_Q * NET.len, lab:'Gave the pumping rate per second when per hour was asked', msg:'That is per second. Multiply by 3600 for m³/h.'}],
     hint:'50 m of wall, 3600 s in an hour.'},
    {type:'multi', key:'sm_netrules', title:'Flow net rules',
     prompt:'Which are true for a correctly drawn flow net in isotropic soil? Select all that apply.',
     options:[
      {t:'Flow lines and equipotentials cross at right angles', ok:true},
      {t:'Each cell is roughly square', ok:true},
      {t:'The same flow passes through every flow channel', ok:true},
      {t:'Flow lines can cross each other', ok:false, lab:'Thought flow lines can cross'}],
     okMsg:'Right. Square cells and right angles make every channel carry the same flow.',
     missLab:'Missed flow net rules',
     hint:'Think about what makes q = k·H·N<sub>f</sub>/N<sub>d</sub> work.'}],
   debrief:`Each metre leaks ${NET_Q.toExponential(1)} m³/s, so the pumps must handle about ${f1(NET_QT)} m³/h. The flow net reduces seepage to N<sub>f</sub>/N<sub>d</sub>.`},

  {id:9, ch:'flow', art:'boil', name:'Boiling at the excavation', tag:'Calculation',
   tagline:'Quick sand and the critical gradient',
   brief:`Inside the cofferdam the sand starts to bubble. The sand has G<sub>s</sub> = ${QS.Gs} and e = ${QS.e}, and the flow net shows an exit gradient of ${QS.iexit}. Karim needs to know how close it is to a quick condition.`,
   facts:[[`G<sub>s</sub> ${QS.Gs}`,'specific gravity'],[`e ${QS.e}`,'void ratio'],[`i = ${QS.iexit}`,'exit gradient']],
   steps:[
    {type:'num', key:'sm_qsIc', title:'Critical gradient', unit:'–',
     prompt:'At what upward gradient does the effective stress drop to zero?',
     eq:'i<sub>c</sub> = (G<sub>s</sub> − 1) / (1 + e)', answer:QS_IC, rel:0.006,
     traps:[{id:'sm_qsnoe', v:QS.Gs - 1, lab:'Left void ratio out of the critical gradient', msg:'The submerged unit weight includes the voids: divide by (1 + e).'}],
     hint:'i<sub>c</sub> = γ′/γ<sub>w</sub>.'},
    {type:'num', key:'sm_qsFS', title:'Factor of safety', unit:'–',
     prompt:'What is the factor of safety against piping?',
     eq:'FS = i<sub>c</sub> / i<sub>exit</sub>', answer:QS_FS, rel:0.01,
     traps:[{id:'sm_qsinv', v:QS.iexit / QS_IC, lab:'Inverted the factor of safety', msg:'FS is capacity over demand: i<sub>c</sub>/i<sub>exit</sub>.'}],
     hint:'Divide the critical gradient by the exit gradient.'},
    {type:'choice', key:'sm_qsfix', title:'Stop the boiling',
     prompt:'The client wants FS above 3. Which fix works best?',
     options:[
      {t:'Drive the sheet piles deeper to lengthen the seepage path, or add a weighted filter at the base', r:'ok', msg:'Right. Both cut the exit gradient or add weight to resist uplift.'},
      {t:'Pump faster inside the cofferdam', r:'bad', lab:'Thought faster pumping reduces piping risk', msg:'Lowering the inside water raises the head difference and the gradient.'},
      {t:'Wait for the sand to settle', r:'bad', lab:'Ignored a developing piping failure', msg:'Piping gets worse as it erodes a path. Act now.'}]}],
   debrief:`i<sub>c</sub> ≈ ${f2(QS_IC)}, so FS ≈ ${f2(QS_FS)}. Longer seepage paths and weighted filters protect against piping.`},

  // ===== 4. Effective stress =====
  {id:10, ch:'stress', art:'profile', name:'The stress profile', tag:'Calculation',
   tagline:'Total, pore and effective',
   brief:`The borehole log under the main stand shows sand all the way down. Above the water table at ${PROF.wt} m, γ = ${PROF.g} kN/m³; below it, γ<sub>sat</sub> = ${PROF.gsat} kN/m³. Karim needs the stresses at ${PROF.z} m depth.`,
   facts:[[`${PROF.wt} m`,'water table'],[`${PROF.g} kN/m³`,'above'],[`${PROF.gsat} kN/m³`,'below']],
   steps:[
    {type:'num', key:'sm_prS', title:'Total vertical stress', unit:'kPa',
     prompt:'What is the total vertical stress at 8 m?',
     eq:'σ = Σ γ<sub>i</sub>·h<sub>i</sub>', answer:PROF_S, rel:0.006,
     traps:[{id:'sm_prSone', v:PROF.z * PROF.gsat, lab:'Used saturated unit weight for the whole depth', msg:'Above the water table the sand isn’t saturated: use 17 kN/m³ for the top 3 m.'}],
     hint:'3 × 17 + 5 × 20.'},
    {type:'num', key:'sm_prU', title:'Pore water pressure', unit:'kPa',
     prompt:'What is the pore water pressure at 8 m?',
     eq:'u = γ<sub>w</sub>·h<sub>w</sub>', answer:PROF_U, rel:0.006,
     traps:[{id:'sm_prUall', v:PROF.z * GW, lab:'Measured pore pressure from the ground surface instead of the water table', msg:'Pore pressure starts at the water table, 3 m down. h<sub>w</sub> = 5 m.'}],
     hint:'The point is 5 m below the water table.'},
    {type:'num', key:'sm_prE', title:'Effective stress', unit:'kPa',
     prompt:'What is the vertical effective stress at 8 m?',
     eq:'σ′ = σ − u', answer:PROF_E, rel:0.006,
     traps:[{id:'sm_prEplus', v:PROF_S + PROF_U, lab:'Added pore pressure to total stress', msg:'Water pressure pushes the grains apart. Subtract it.'}],
     hint:'Terzaghi’s principle.'}],
   debrief:`σ = ${PROF_S} kPa, u = ${f2(PROF_U)} kPa, σ′ = ${f2(PROF_E)} kPa. Effective stress, not total stress, controls soil strength and settlement.`},

  {id:11, ch:'stress', art:'dewater', name:'Lower the water table', tag:'Calculation',
   tagline:'Dewatering and its side effects',
   brief:`To build the basement dry, the contractor will pump the water table down from ${PROF.wt} m to ${PROF.wt2} m. Assume γ = ${PROF.g} kN/m³ above the new water table and ${PROF.gsat} kN/m³ below. What happens at 8 m?`,
   facts:[[`${PROF.wt} → ${PROF.wt2} m`,'water table'],[`${PROF.z} m`,'depth checked'],[`${f2(PROF_E)} kPa`,'σ′ before']],
   steps:[
    {type:'num', key:'sm_dwE', title:'New effective stress', unit:'kPa',
     prompt:'What is the effective stress at 8 m after dewatering?',
     eq:'σ′ = σ − u', answer:PROF_E2, rel:0.006,
     traps:[{id:'sm_dwsameS', v:PROF_S - (PROF.z - PROF.wt2) * GW, lab:'Kept the old total stress after lowering the water table', msg:'The drained sand between 3 and 6 m is now lighter (17 instead of 20 kN/m³), so σ drops a little too.'}],
     hint:'σ = 6 × 17 + 2 × 20; u = 2 × 9.81.'},
    {type:'num', key:'sm_dwInc', title:'Change in effective stress', unit:'kPa',
     prompt:'By how much has the effective stress increased?',
     eq:'Δσ′ = σ′<sub>after</sub> − σ′<sub>before</sub>', answer:PROF_E2 - PROF_E, rel:0.01,
     traps:[{id:'sm_dwu', v:(PROF.wt2 - PROF.wt) * GW, lab:'Equated the effective stress change to the pore pressure drop', msg:'The pore pressure fell by 29.4 kPa, but the total stress also fell by 9 kPa.'}],
     hint:'Subtract the value from Level 1 of this chapter.'},
    {type:'choice', key:'sm_dwnext', title:'The neighbours',
     prompt:'An old warehouse next door sits on soft clay below the sand. What risk does the dewatering create?',
     options:[
      {t:'The higher effective stress can consolidate the clay and settle the warehouse', r:'ok', msg:'Right. Monitor neighbours and consider recharge wells or a cut-off wall.'},
      {t:'None. The water is only removed on our site', r:'bad', lab:'Ignored settlement from dewatering', msg:'The drawdown spreads beyond the site and raises effective stress under neighbours too.'},
      {t:'The warehouse will heave upward', r:'bad', lab:'Thought dewatering causes heave', msg:'Lower pore pressure means higher effective stress, which compresses soil.'}]}],
   debrief:`σ′ rises to ${f2(PROF_E2)} kPa, an increase of ${f2(PROF_E2 - PROF_E)} kPa. Dewatering loads the soil without adding a single brick, and can settle neighbours.`},

  {id:12, ch:'stress', art:'spread', name:'Stress under a column footing', tag:'Calculation',
   tagline:'How load spreads with depth',
   brief:`A floodlight mast sits on a ${FOOT.B} m × ${FOOT.B} m pad carrying ${FOOT.P} kN. A soft clay layer lies ${FOOT.z} m below the pad. Use the 2:1 load-spread method.`,
   facts:[[`${FOOT.P} kN`,'column load'],[`${FOOT.B} × ${FOOT.B} m`,'pad'],[`${FOOT.z} m`,'depth to clay']],
   steps:[
    {type:'num', key:'sm_ftq', title:'Contact pressure', unit:'kPa',
     prompt:'What is the pressure under the pad?',
     eq:'q = P / (B·L)', answer:FOOT_Q, rel:0.006,
     traps:[{id:'sm_ftqB', v:FOOT.P / FOOT.B, lab:'Divided load by width instead of area', msg:'Divide by the area, 2 × 2 m.'}],
     hint:'400 / 4.'},
    {type:'num', key:'sm_ftds', title:'Stress increase at the clay', unit:'kPa',
     prompt:'What is the vertical stress increase at the top of the clay?',
     eq:'Δσ = P / [(B + z)·(L + z)]', answer:FOOT_DS, rel:0.006,
     traps:[{id:'sm_fthalf', v:FOOT.P / ((FOOT.B + FOOT.z / 2) ** 2), lab:'Used a 1:4 spread instead of 2:1', msg:'With a 2:1 spread each side widens by z/2, so the total width grows by z.'},
            {id:'sm_ftnospread', v:FOOT_Q, lab:'Assumed no load spread with depth', msg:'The load spreads over a larger area with depth, so the stress falls.'}],
     hint:'At 3 m depth the loaded area is 5 m × 5 m.'},
    {type:'choice', key:'sm_ftbous', title:'A better method',
     prompt:'For a more accurate stress at a point under a corner of the pad, which approach would you use?',
     options:[
      {t:'Boussinesq elastic theory, for example with influence factors for a rectangular load', r:'ok', msg:'Right. The 2:1 method is a quick average; elastic theory gives point values.'},
      {t:'Terzaghi’s bearing capacity equation', r:'bad', lab:'Confused stress distribution with bearing capacity', msg:'That gives the failure load, not the stress at depth.'},
      {t:'Darcy’s law', r:'bad', lab:'Confused stress distribution with seepage', msg:'Darcy’s law is about water flow, not stress.'}]}],
   debrief:`The pad presses ${FOOT_Q} kPa at the surface, falling to ${FOOT_DS} kPa at the clay. Load spreads with depth; Boussinesq gives point values.`},

  // ===== 5. Consolidation =====
  {id:13, ch:'cons', art:'oedo', name:'Settlement of the clay layer', tag:'Calculation',
   tagline:'Normally consolidated clay',
   brief:`Under the east stand there is a ${CL.H} m layer of soft, normally consolidated clay. At mid-depth σ′<sub>0</sub> = ${CL.s0} kPa, and the stand adds ${CL.ds} kPa. Oedometer tests give C<sub>c</sub> = ${CL.Cc} and e<sub>0</sub> = ${CL.e0}.`,
   facts:[[`${CL.H} m`,'clay layer'],[`C<sub>c</sub> ${CL.Cc}`,'compression index'],[`+${CL.ds} kPa`,'stand load']],
   steps:[
    {type:'num', key:'sm_clS', title:'Consolidation settlement', unit:'mm',
     prompt:'What is the final consolidation settlement?',
     eq:'S = C<sub>c</sub>·H / (1 + e<sub>0</sub>) · log<sub>10</sub>[(σ′<sub>0</sub> + Δσ) / σ′<sub>0</sub>]', answer:CL_S, rel:0.01,
     traps:[{id:'sm_clln', v:CL_S * Math.LN10, lab:'Used ln instead of log10 in the settlement equation', msg:'C<sub>c</sub> is defined per log cycle (base 10).'},
            {id:'sm_clnoe', v:CL_S * (1 + CL.e0), lab:'Forgot to divide by (1 + e₀)', msg:'Settlement is H·Δe/(1 + e<sub>0</sub>).'}],
     hint:'log<sub>10</sub>(120/80) = 0.176.'},
    {type:'choice', key:'sm_clwhy', title:'Why the clay, not the sand?',
     prompt:'Why does the settlement calculation focus on the clay rather than the sand above it?',
     options:[
      {t:'Sand settles little and almost immediately; clay compresses a lot and slowly as water squeezes out', r:'ok', msg:'Right. Low permeability makes clay settlement slow, and soft clay is very compressible.'},
      {t:'Sand doesn’t settle at all', r:'mid', lab:'Thought sand has zero settlement', msg:'Sand does settle, just less and quickly, during construction.'},
      {t:'Clay is heavier', r:'bad', lab:'Linked consolidation to unit weight', msg:'It is about compressibility and permeability, not weight.'}]}],
   debrief:`The clay settles about ${f1(CL_S)} mm. Settlement comes from void ratio change per log cycle of stress.`},

  {id:14, ch:'cons', art:'time', name:'How long will it take?', tag:'Calculation',
   tagline:'Time rate of consolidation',
   brief:`The same ${CL.H} m clay layer has sand above and below, so it drains both ways. c<sub>v</sub> = ${CL.cv} m²/year. The club wants to know when the stand stops moving.`,
   facts:[[`${CL.H} m`,'layer'],['double','drainage'],[`c<sub>v</sub> ${CL.cv} m²/yr`,'coefficient']],
   steps:[
    {type:'num', key:'sm_t90', title:'Time to 90% consolidation', unit:'years',
     prompt:'How long until 90% of the settlement has happened?',
     eq:'t = T<sub>v</sub>·H<sub>dr</sub>² / c<sub>v</sub> &nbsp;&nbsp; T<sub>v,90</sub> = 0.848', answer:CL_T90, rel:0.01,
     traps:[{id:'sm_t90single', v:0.848 * CL.H ** 2 / CL.cv, lab:'Used the full layer thickness as drainage path for double drainage', msg:'With drainage at top and bottom, water travels at most half the layer: H<sub>dr</sub> = 2 m.'}],
     hint:'H<sub>dr</sub> = 4/2 = 2 m.'},
    {type:'num', key:'sm_t50', title:'Time to 50%', unit:'years',
     prompt:'How long until half the settlement has happened (T<sub>v</sub> = 0.197)?',
     eq:'t = T<sub>v</sub>·H<sub>dr</sub>² / c<sub>v</sub>', answer:CL_T50, rel:0.01,
     traps:[{id:'sm_t50half', v:CL_T90 / 2, lab:'Assumed consolidation progresses linearly in time', msg:'Consolidation is fast at first then slows. 50% comes much earlier than half of t<sub>90</sub>.'}],
     hint:'Same H<sub>dr</sub>.'},
    {type:'choice', key:'sm_tfast', title:'Speed it up',
     prompt:'The stadium must open in 6 months. What would speed up consolidation the most?',
     options:[
      {t:'Install prefabricated vertical (wick) drains to shorten the drainage path, with a surcharge', r:'ok', msg:'Right. Time goes with H<sub>dr</sub>², so drains at 1–2 m spacing cut years to months.'},
      {t:'Make the stand lighter', r:'mid', lab:'Thought reducing load speeds consolidation', msg:'Less load means less settlement, but the time to reach a given percentage stays the same.'},
      {t:'Pour the foundations faster', r:'bad', lab:'Thought construction speed changes consolidation time', msg:'Consolidation is governed by drainage, not construction speed.'}]}],
   debrief:`90% takes about ${f2(CL_T90)} years and 50% about ${f2(CL_T50)} years. Time scales with the square of the drainage path, so drains work wonders.`},

  {id:15, ch:'cons', art:'elog', name:'Overconsolidated after all', tag:'Calculation',
   tagline:'Read the e–log σ′ curve',
   brief:`New oedometer tests show the clay under the west stand has a preconsolidation pressure of ${CL.pc} kPa. Same layer otherwise: σ′<sub>0</sub> = ${CL.s0} kPa, Δσ = ${CL.ds} kPa, recompression index C<sub>r</sub> = ${CL.Cr}.`,
   facts:[[`${CL.pc} kPa`,'σ′<sub>p</sub>'],[`${CL.s0} kPa`,'σ′<sub>0</sub>'],[`C<sub>r</sub> ${CL.Cr}`,'recompression']],
   steps:[
    {type:'num', key:'sm_ocr', title:'Overconsolidation ratio', unit:'–',
     prompt:'What is the OCR?',
     eq:'OCR = σ′<sub>p</sub> / σ′<sub>0</sub>', answer:CL_OCR, rel:0.006,
     traps:[{id:'sm_ocrinv', v:CL.s0 / CL.pc, lab:'Inverted the overconsolidation ratio', msg:'OCR = past maximum / present, so it is at least 1.'}],
     hint:'150 / 80.'},
    {type:'choice', key:'sm_ocridx', title:'Which index?',
     prompt:'The final stress is 120 kPa, below σ′<sub>p</sub>. Which index do you use?',
     options:[
      {t:'C<sub>r</sub>, because the clay stays on the recompression line', r:'ok', msg:'Right. It never reaches the virgin compression line.'},
      {t:'C<sub>c</sub>, as for any clay', r:'bad', lab:'Used Cc for loading below preconsolidation pressure', msg:'C<sub>c</sub> applies only beyond σ′<sub>p</sub>.'},
      {t:'Both added together', r:'mid', lab:'Combined Cr and Cc when stress stays below σ′p', msg:'You split into C<sub>r</sub> and C<sub>c</sub> parts only when the stress passes σ′<sub>p</sub>.'}]},
    {type:'num', key:'sm_ocS', title:'Settlement', unit:'mm',
     prompt:'What is the consolidation settlement now?',
     eq:'S = C<sub>r</sub>·H / (1 + e<sub>0</sub>) · log<sub>10</sub>[(σ′<sub>0</sub> + Δσ) / σ′<sub>0</sub>]', answer:CL_SOC, rel:0.01,
     traps:[{id:'sm_ocSCc', v:CL_S, lab:'Used Cc for an overconsolidated clay that stays below σ′p', msg:'That uses C<sub>c</sub>. The clay stays below σ′<sub>p</sub>, so use C<sub>r</sub>.'}],
     hint:'Same as before, with C<sub>r</sub> = 0.05.'}],
   debrief:`OCR ≈ ${f2(CL_OCR)} and settlement is only ${f1(CL_SOC)} mm. Overconsolidated clay is much stiffer until loading passes σ′<sub>p</sub>.`},

  // ===== 6. Shear strength and bearing =====
  {id:16, ch:'shear', art:'mohr', name:'Direct shear results', tag:'Calculation',
   tagline:'Find c and φ',
   brief:`Two direct shear tests on the compacted fill: at normal stress ${DS[0][0]} kPa it fails at ${DS[0][1]} kPa shear; at ${DS[1][0]} kPa it fails at ${DS[1][1]} kPa.`,
   facts:DS.map(([s, t]) => [`${t} kPa`, `at σ = ${s} kPa`]),
   steps:[
    {type:'num', key:'sm_dsPhi', title:'Friction angle', unit:'°',
     prompt:'What is the friction angle φ?',
     eq:'tan φ = Δτ / Δσ', answer:DS_PHI, abs:0.3,
     traps:[{id:'sm_dsonept', v:deg(Math.atan(DS[0][1] / DS[0][0])), abs:0.3, lab:'Found φ from one test through the origin', msg:'That assumes c = 0. Use the slope between the two test points.'}],
     hint:'Slope = (128 − 70) / (200 − 100).'},
    {type:'num', key:'sm_dsC', title:'Cohesion intercept', unit:'kPa',
     prompt:'What is the cohesion intercept c?',
     eq:'c = τ − σ·tan φ', answer:DS_C, abs:0.6,
     traps:[{id:'sm_dsc0', v:0, abs:0.6, lab:'Assumed zero cohesion despite a nonzero intercept', msg:'The line through the two points doesn’t pass through the origin.'}],
     hint:'Use either test point and your tan φ.'},
    {type:'choice', key:'sm_dsmc', title:'Use the envelope',
     prompt:'What does the Mohr–Coulomb envelope tell you?',
     options:[
      {t:'The shear stress at which the soil fails, for any normal effective stress', r:'ok', msg:'Right. τ<sub>f</sub> = c + σ′·tan φ.'},
      {t:'The settlement of the soil', r:'bad', lab:'Confused shear strength with settlement', msg:'That comes from consolidation, not shear strength.'},
      {t:'The permeability of the soil', r:'bad', lab:'Confused shear strength with permeability', msg:'Permeability is a separate property.'}]}],
   debrief:`φ ≈ ${f1(DS_PHI)}° and c ≈ ${f1(DS_C)} kPa. Two or more tests at different normal stresses define the Mohr–Coulomb envelope.`},

  {id:17, ch:'shear', art:'triax', name:'Triaxial on the sand', tag:'Calculation',
   tagline:'Drained test, Mohr circles',
   brief:`A drained triaxial test on clean sand from the foundation level: cell pressure σ<sub>3</sub> = ${TX.s3} kPa, deviator stress at failure ${TX.dev} kPa. Sand has c = 0.`,
   facts:[[`σ<sub>3</sub> ${TX.s3} kPa`,'cell pressure'],[`${TX.dev} kPa`,'deviator at failure'],['c = 0','clean sand']],
   steps:[
    {type:'num', key:'sm_txPhi', title:'Friction angle', unit:'°',
     prompt:'What is φ′ for the sand?',
     eq:'sin φ′ = (σ<sub>1</sub> − σ<sub>3</sub>) / (σ<sub>1</sub> + σ<sub>3</sub>)', answer:TX_PHI, abs:0.3,
     traps:[{id:'sm_txtan', v:deg(Math.atan(TX.dev / (2 * TX.s3 + TX.dev))), abs:0.3, lab:'Used tan instead of sin for φ from a Mohr circle', msg:'For a circle tangent to a line through the origin, sin φ = radius / centre.'},
            {id:'sm_txS1', v:deg(Math.asin(TX.dev / TX.s3 / 2)), abs:0.3, lab:'Used σ₃ as the circle centre', msg:'The centre is (σ<sub>1</sub> + σ<sub>3</sub>)/2 = 200 kPa.'}],
     hint:'σ<sub>1</sub> = 100 + 200 = 300 kPa.'},
    {type:'num', key:'sm_txS1b', title:'Predict another test', unit:'kPa',
     prompt:`What major principal stress σ<sub>1</sub> would cause failure at σ<sub>3</sub> = ${TX.s3b} kPa?`,
     eq:'σ<sub>1</sub> = σ<sub>3</sub>·tan²(45° + φ′/2)', answer:TX_S1B, rel:0.01,
     traps:[{id:'sm_txadd', v:TX.s3b + TX.dev, lab:'Assumed the same deviator stress at a higher confining pressure', msg:'Sand gets stronger with confinement: the deviator stress at failure grows in proportion.'}],
     hint:'tan²(60°) = 3.'},
    {type:'match', key:'sm_txtype', title:'Which test for which job?',
     prompt:'Match each design case to the triaxial test that models it best.',
     choices:['Consolidated drained (CD)','Unconsolidated undrained (UU)','Consolidated undrained (CU)'],
     items:[
      {t:'Long-term stability of a slope in sand', ans:'Consolidated drained (CD)'},
      {t:'A footing loaded quickly on saturated clay, end of construction', ans:'Unconsolidated undrained (UU)'},
      {t:'Effective strength of clay with pore pressures measured, in less time than drained', ans:'Consolidated undrained (CU)'}],
     okMsg:'Right. Match the drainage in the test to the drainage on site.',
     lab:'Picked the wrong triaxial test type'}],
   debrief:`φ′ = ${f1(TX_PHI)}° and failure at σ<sub>3</sub> = ${TX.s3b} kPa needs σ<sub>1</sub> ≈ ${TX_S1B.toFixed(0)} kPa. Match test drainage to site conditions.`},

  {id:18, ch:'shear', art:'footing', name:'The stadium footings', tag:'Calculation',
   tagline:'Final day: bearing capacity',
   brief:`Last step before the foundations are poured. The main columns sit on ${BC.B} m × ${BC.B} m square footings at ${BC.Df} m depth in sand with γ = ${BC.g} kN/m³, c = 0 and φ = 30°. Terzaghi’s factors: N<sub>q</sub> = ${BC.Nq}, N<sub>γ</sub> = ${BC.Ng}. Use a factor of safety of ${BC.FS}.`,
   facts:[[`${BC.B} × ${BC.B} m`,'square footing'],[`${BC.Df} m`,'depth'],['φ = 30°','sand']],
   steps:[
    {type:'num', key:'sm_bcQu', title:'Ultimate bearing capacity', unit:'kPa',
     prompt:'What is the ultimate bearing capacity?',
     eq:'q<sub>u</sub> = γ·D<sub>f</sub>·N<sub>q</sub> + 0.4·γ·B·N<sub>γ</sub> (square, c = 0)', answer:BC_QU, rel:0.01,
     traps:[{id:'sm_bcstrip', v:BC.g * BC.Df * BC.Nq + 0.5 * BC.g * BC.B * BC.Ng, lab:'Used the strip footing shape factor for a square footing', msg:'For a square footing Terzaghi uses 0.4 on the N<sub>γ</sub> term, not 0.5.'},
            {id:'sm_bcnoDf', v:0.4 * BC.g * BC.B * BC.Ng, lab:'Left out the surcharge term in bearing capacity', msg:'The soil above the footing base (1.5 m) adds the γ·D<sub>f</sub>·N<sub>q</sub> term.'}],
     hint:'18 × 1.5 × 18.4 + 0.4 × 18 × 2 × 22.4.'},
    {type:'num', key:'sm_bcP', title:'Allowable column load', unit:'kN',
     prompt:'What column load can each footing safely carry?',
     eq:'P<sub>allow</sub> = (q<sub>u</sub> / FS)·B²', answer:BC_P, rel:0.01,
     traps:[{id:'sm_bcnoFS', v:BC_QU * BC.B ** 2, lab:'Forgot the factor of safety on bearing capacity', msg:'That is the failure load. Divide by FS = 3.'},
            {id:'sm_bcnoA', v:BC_QU / BC.FS, lab:'Gave allowable pressure when load was asked', msg:'That is a pressure in kPa. Multiply by the 4 m² footing area.'}],
     hint:'Allowable pressure times footing area.'},
    {type:'choice', key:'sm_bcwt', title:'Then the sea rises',
     prompt:'Reclaimed land: in a storm surge the water table could rise to the footing base. What happens to the capacity?',
     options:[
      {t:'It drops, because submerged soil below the base has roughly half its unit weight', r:'ok', msg:'Right. Use γ′ in the N<sub>γ</sub> term; the N<sub>γ</sub> part roughly halves.'},
      {t:'It goes up, because water stiffens the sand', r:'bad', lab:'Thought a rising water table increases bearing capacity', msg:'Water reduces effective stress, so it lowers capacity.'},
      {t:'No change, φ stays the same', r:'bad', lab:'Ignored the water table in bearing capacity', msg:'φ may not change, but the effective unit weight does.'}]}],
   debrief:`q<sub>u</sub> ≈ ${BC_QU.toFixed(0)} kPa, so each footing can take about ${BC_P.toFixed(0)} kN. Check the water table: it can cut capacity a lot. The stadium is ready to build. Great work.`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const dots = (x, y, w, h, n, col = 'var(--muted)') => Array.from({length:n}, (_, k) => `<circle cx="${x + ((k * 37) % w)}" cy="${y + ((k * 53) % h)}" r="2.2" fill="${col}"/>`).join('');
const ART = {
  sample(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Soil sample tube and oven">
    <rect x="40" y="30" width="60" height="100" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><rect x="44" y="60" width="52" height="66" fill="var(--hot-soft)"/>${dots(48, 64, 44, 58, 30, 'var(--hot)')}
    <text x="40" y="22" class="svgmuted">tube sample</text>${arrow(120, 80, 190, 80, 'var(--muted)', 2)}
    <rect x="200" y="40" width="120" height="80" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="214" y="66" class="svgtext">oven 105 °C</text><text x="214" y="100" class="svgmuted">24 h → dry mass</text></svg>`; },
  trucks(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Borrow pit, trucks and compacted fill">
    <path d="M10 110 Q60 140 110 110" fill="var(--hot-soft)" stroke="var(--hot)"/><text x="30" y="100" class="svgmuted">pit e = 0.9</text>
    <rect x="130" y="70" width="60" height="26" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><rect x="190" y="78" width="20" height="18" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="146" cy="100" r="6" fill="var(--ink)"/><circle cx="196" cy="100" r="6" fill="var(--ink)"/><text x="132" y="62" class="svgmuted">loose e = 1.2</text>
    <rect x="240" y="80" width="110" height="30" fill="var(--line)"/><text x="244" y="128" class="svgmuted">fill e = 0.55</text></svg>`; },
  phase(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Three-phase soil diagram">
    <rect x="130" y="16" width="100" height="30" fill="var(--bg)" stroke="var(--ink)"/><rect x="130" y="46" width="100" height="34" fill="var(--cold-soft)" stroke="var(--ink)"/><rect x="130" y="80" width="100" height="56" fill="var(--hot-soft)" stroke="var(--ink)"/>
    <text x="180" y="36" text-anchor="middle" class="svgmuted">air</text><text x="180" y="68" text-anchor="middle" class="svgmuted">water</text><text x="180" y="112" text-anchor="middle" class="svgmuted">solids</text>
    <text x="240" y="50" class="svgtext">V<tspan font-size="9">v</tspan></text><text x="240" y="112" class="svgtext">V<tspan font-size="9">s</tspan></text><text x="70" y="70" class="svgmuted">volumes</text></svg>`; },
  chart(){ const X = ll => 40 + ll * 3.2, Y = pi => 130 - pi * 2;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Plasticity chart with A-line">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--line)"/><line x1="40" y1="130" x2="40" y2="10" stroke="var(--line)"/>
    <line x1="${X(20)}" y1="${Y(0)}" x2="${X(90)}" y2="${Y(0.73 * 70)}" stroke="var(--ink)" stroke-width="2"/><text x="${X(80)}" y="${Y(0.73 * 60) + 14}" class="svgmuted">A-line</text>
    <line x1="${X(50)}" y1="130" x2="${X(50)}" y2="10" stroke="var(--line)" stroke-dasharray="4 3"/>
    <circle cx="${X(45)}" cy="${Y(23)}" r="5" fill="var(--hot)"/><text x="${X(45) - 30}" y="${Y(23) - 8}" class="svgtext">?</text>
    <text x="300" y="146" class="svgmuted">LL</text><text x="10" y="16" class="svgmuted">PI</text><text x="${X(30)}" y="30" class="svgmuted">CL</text><text x="${X(62)}" y="30" class="svgmuted">CH</text></svg>`; },
  proctor(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Proctor compaction curve">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--line)"/><line x1="40" y1="130" x2="40" y2="10" stroke="var(--line)"/>
    <path d="M60 110 Q150 20 300 100" fill="none" stroke="var(--hot)" stroke-width="3"/><path d="M80 20 Q200 60 330 110" fill="none" stroke="var(--cold)" stroke-dasharray="5 4"/>
    <line x1="168" y1="62" x2="168" y2="130" stroke="var(--line)" stroke-dasharray="3 3"/><text x="150" y="146" class="svgmuted">OMC</text><text x="270" y="60" class="svgmuted">zero air voids</text><text x="6" y="16" class="svgmuted">ρd</text></svg>`; },
  curve(){ return ART.proctor().replace('Proctor compaction curve', 'Compaction curves: standard and modified').replace('</svg>', `<path d="M60 90 Q130 0 260 80" fill="none" stroke="var(--good)" stroke-width="2.5"/><text x="70" y="40" class="svgmuted">modified</text></svg>`); },
  perm(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Constant-head permeameter">
    <rect x="40" y="10" width="60" height="30" fill="var(--cold-soft)" stroke="var(--ink)"/><line x1="70" y1="40" x2="70" y2="50" stroke="var(--cold)" stroke-width="4"/>
    <rect x="140" y="50" width="60" height="70" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>${dots(144, 54, 52, 62, 30, 'var(--hot)')}
    <path d="M70 50 H170" stroke="var(--cold)" stroke-width="4" fill="none"/><path d="M170 120 V136 H260" stroke="var(--cold)" stroke-width="4" fill="none"/>
    <rect x="262" y="110" width="40" height="34" fill="none" stroke="var(--ink)"/><text x="250" y="104" class="svgmuted">measure Q</text><text x="206" y="90" class="svgmuted">L</text>
    <line x1="120" y1="25" x2="120" y2="136" stroke="var(--line)"/><text x="104" y="84" class="svgmuted">h</text></svg>`; },
  flownet(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Flow net under a sheet pile wall">
    <rect x="176" y="10" width="8" height="80" fill="var(--ink)"/>
    <rect x="10" y="20" width="166" height="20" fill="var(--cold-soft)"/><rect x="184" y="50" width="166" height="10" fill="var(--cold-soft)"/>
    <line x1="10" y1="40" x2="350" y2="40" stroke="var(--line)" stroke-width="0"/>
    ${[20, 40, 60, 80].map(r => `<path d="M${180 - r - 20} 40 A${r + 20} ${r + 20} 0 0 0 ${180 + r + 20} 60" fill="none" stroke="var(--cold)" stroke-width="1.8"/>`).join('')}
    ${[30, 60, 90, 120, 150].map(a => `<line x1="180" y1="90" x2="${180 + 90 * Math.cos(a * D2R)}" y2="${90 + 60 * Math.sin(a * D2R)}" stroke="var(--hot)" stroke-dasharray="3 3"/>`).join('')}
    <text x="20" y="16" class="svgmuted">water outside, +6 m</text><text x="250" y="46" class="svgmuted">inside</text></svg>`; },
  boil(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Sand boiling inside a cofferdam">
    <rect x="60" y="10" width="8" height="110" fill="var(--ink)"/><rect x="292" y="10" width="8" height="110" fill="var(--ink)"/>
    <rect x="68" y="80" width="224" height="60" fill="var(--hot-soft)"/>${[120, 180, 240].map(x => `<path d="M${x - 12} 80 q12 -18 24 0" fill="var(--cold-soft)" stroke="var(--cold)"/>${arrow(x, 130, x, 90, 'var(--cold)', 2)}`).join('')}
    <text x="100" y="40" class="svgtext">upward seepage</text><text x="100" y="58" class="svgmuted">σ′ → 0 when i = i<tspan font-size="9">c</tspan></text></svg>`; },
  profile(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Soil profile with water table">
    <rect x="30" y="10" width="120" height="36" fill="var(--hot-soft)"/><rect x="30" y="46" width="120" height="94" fill="var(--cold-soft)"/>
    <path d="M150 46 l-8 -8 h16 z" fill="var(--cold)"/><text x="160" y="50" class="svgmuted">water table 3 m</text>
    <text x="40" y="32" class="svgmuted">γ = 17</text><text x="40" y="96" class="svgmuted">γsat = 20</text>
    <line x1="200" y1="10" x2="200" y2="140" stroke="var(--line)"/><line x1="200" y1="10" x2="260" y2="46" stroke="var(--hot)" stroke-width="2"/><line x1="260" y1="46" x2="330" y2="140" stroke="var(--hot)" stroke-width="2"/>
    <line x1="200" y1="46" x2="240" y2="140" stroke="var(--cold)" stroke-width="2"/><text x="300" y="124" class="svgmuted">σ</text><text x="220" y="134" class="svgmuted">u</text><circle cx="90" cy="134" r="4" fill="var(--ink)"/><text x="98" y="138" class="svgtext">8 m</text></svg>`; },
  dewater(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Dewatering cone around a basement">
    <rect x="10" y="10" width="340" height="130" fill="var(--hot-soft)"/><path d="M10 46 Q120 46 160 90 H200 Q240 46 350 46 V140 H10 Z" fill="var(--cold-soft)"/>
    <rect x="150" y="10" width="60" height="70" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="156" y="40" class="svgmuted">basement</text>
    <rect x="270" y="18" width="60" height="22" fill="var(--bg)" stroke="var(--ink)"/><text x="268" y="14" class="svgmuted">neighbour</text><text x="20" y="40" class="svgmuted">old WT</text></svg>`; },
  spread(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="2 to 1 load spread under a footing">
    <rect x="150" y="20" width="60" height="16" fill="var(--ink)"/>${arrow(180, 0, 180, 18)}
    <path d="M150 36 L90 130 H270 L210 36" fill="var(--hot-soft)" stroke="var(--hot)" stroke-dasharray="5 3"/>
    <rect x="10" y="130" width="340" height="16" fill="var(--cold-soft)"/><text x="20" y="126" class="svgmuted">soft clay at 3 m</text><text x="236" y="70" class="svgmuted">2:1</text></svg>`; },
  oedo(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Clay layer between sand under a stand">
    <path d="M100 20 L260 20 L260 50 L100 50 Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="150" y="40" class="svgmuted">east stand</text>
    <rect x="10" y="50" width="340" height="24" fill="var(--hot-soft)"/><rect x="10" y="74" width="340" height="46" fill="var(--cold-soft)"/><rect x="10" y="120" width="340" height="24" fill="var(--hot-soft)"/>
    <text x="20" y="66" class="svgmuted">sand</text><text x="20" y="102" class="svgtext">clay, 4 m</text><text x="20" y="138" class="svgmuted">sand</text></svg>`; },
  time(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Settlement against time">
    <line x1="40" y1="20" x2="340" y2="20" stroke="var(--line)"/><line x1="40" y1="20" x2="40" y2="140" stroke="var(--line)"/>
    <path d="M40 20 C70 90 120 118 340 128" fill="none" stroke="var(--hot)" stroke-width="3"/><text x="300" y="14" class="svgmuted">time →</text><text x="4" y="140" class="svgmuted">S ↓</text>
    <line x1="40" y1="122" x2="340" y2="122" stroke="var(--line)" stroke-dasharray="4 3"/><text x="230" y="116" class="svgmuted">90%</text></svg>`; },
  elog(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Void ratio against log effective stress">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--line)"/><line x1="40" y1="130" x2="40" y2="10" stroke="var(--line)"/>
    <path d="M50 30 L180 46" stroke="var(--cold)" stroke-width="3"/><path d="M180 46 L330 120" stroke="var(--hot)" stroke-width="3"/>
    <line x1="180" y1="46" x2="180" y2="130" stroke="var(--line)" stroke-dasharray="4 3"/><text x="160" y="146" class="svgmuted">σ′p</text>
    <text x="70" y="24" class="svgmuted">Cr</text><text x="260" y="80" class="svgmuted">Cc</text><text x="270" y="146" class="svgmuted">log σ′</text><text x="10" y="16" class="svgmuted">e</text></svg>`; },
  mohr(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Mohr–Coulomb failure envelope">
    <line x1="30" y1="130" x2="340" y2="130" stroke="var(--line)"/><line x1="30" y1="130" x2="30" y2="10" stroke="var(--line)"/>
    <line x1="30" y1="118" x2="340" y2="${118 - 310 * 0.58 * 0.8}" stroke="var(--hot)" stroke-width="2.5"/>
    <circle cx="${30 + 100 * 1.2}" cy="${130 - 70 * 0.8}" r="5" fill="var(--cold)"/><circle cx="${30 + 200 * 1.2}" cy="${130 - 128 * 0.8}" r="5" fill="var(--cold)"/>
    <text x="300" y="146" class="svgmuted">σ</text><text x="8" y="16" class="svgmuted">τ</text><text x="36" y="112" class="svgmuted">c</text></svg>`; },
  triax(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Mohr circle from a triaxial test">
    <line x1="20" y1="130" x2="340" y2="130" stroke="var(--line)"/>
    <path d="M${20 + 100 * 0.9} 130 A${100 * 0.9} ${100 * 0.9} 0 0 1 ${20 + 300 * 0.9} 130" fill="none" stroke="var(--cold)" stroke-width="2.5"/>
    <line x1="20" y1="130" x2="340" y2="${130 - 320 * Math.tan(30 * D2R)}" stroke="var(--hot)" stroke-width="2"/>
    <text x="${20 + 100 * 0.9 - 8}" y="146" class="svgmuted">σ3</text><text x="${20 + 300 * 0.9 - 8}" y="146" class="svgmuted">σ1</text><text x="290" y="20" class="svgmuted">φ′</text></svg>`; },
  footing(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Square footing with failure wedges">
    <rect x="10" y="40" width="340" height="104" fill="var(--hot-soft)"/><rect x="150" y="40" width="60" height="44" fill="var(--bg)"/>
    <rect x="150" y="70" width="60" height="14" fill="var(--ink)"/><rect x="174" y="10" width="12" height="60" fill="var(--line)"/>${arrow(180, 0, 180, 16)}
    <path d="M150 84 L180 112 L210 84 M180 112 Q120 130 80 84 H40 M180 112 Q240 130 280 84 H320" fill="none" stroke="var(--hot)" stroke-dasharray="5 3" stroke-width="2"/>
    <text x="220" y="62" class="svgmuted">Df = 1.5 m</text><text x="150" y="140" class="svgmuted">failure surface</text></svg>`; },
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
window.COURSES['soil-mechanics'] = {
  id:'soil-mechanics', title:'Soil Mechanics', field:'Geotechnical engineering',
  blurb:'Take a stadium on reclaimed land from the first borehole to the footings: phase relations, classification and compaction, seepage, effective stress, consolidation, shear strength and bearing capacity.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
