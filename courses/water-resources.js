// Course: Water Resources (built from the CIVL400 lecture slides) — water issues and review,
// pipelines, pumps, hydrology, groundwater and open-channel hydraulics.
// Story: you join Salma, a senior engineer at the regional water authority, on one big project:
// bringing water to Wadi Saif, a new desert farming community. Every chapter is one stage of it.
// Topic order, notation and example types follow the course slides (Darcy–Weisbach, Swamee–Jain,
// Hardy Cross, NPSH, specific speed, Thiessen, Horton, rational method, unit hydrograph,
// Darcy, Dupuit, Thiem, Manning, specific energy, GVF profiles and the hydraulic jump).
(function(){
const G = 9.81, f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const fmt = v => Math.round(v).toLocaleString('en');
const area = D => Math.PI * D * D / 4;

// ---- Numbers for each level ----
// Introduction and review
const WB = {A:1000, P:100, ET:85, R:5, pump:40};                 // km², mm/yr, Mm³/yr
const WB_PV = WB.P * WB.A / 1000, WB_DS = (WB.P - WB.ET - WB.R) * WB.A / 1000, WB_NET = WB_DS - WB.pump;
const EN = {D1:0.30, D2:0.15, Q:0.10};
const EN_V1 = EN.Q / area(EN.D1), EN_V2 = EN.Q / area(EN.D2), EN_DP = 1000 * (EN_V2 ** 2 - EN_V1 ** 2) / 2 / 1000;
const RE = {D:0.010, nu:0.658e-6, QA:3, Rc:2000};
const RE_QC = RE.Rc * RE.nu * Math.PI * RE.D / 4 * 1e6, RE_QB = RE_QC - RE.QA;   // mL/s

// Pipelines
const PF = {D:0.30, Q:0.20, L:1500, nu:1.0e-6, e:0.045e-3};
const PF_V = PF.Q / area(PF.D), PF_RE = PF_V * PF.D / PF.nu;
const PF_F = 0.25 / Math.log10(PF.e / (3.7 * PF.D) + 5.74 / PF_RE ** 0.9) ** 2, PF_HF = PF_F * PF.L / PF.D * PF_V ** 2 / (2 * G);
const ML = {L:200, D:0.20, f:0.02, Q:0.05, K:{ent:0.5, elb:0.9, nElb:2, valve:2.0, exit:1.0}};
const ML_V = ML.Q / area(ML.D), ML_VH = ML_V ** 2 / (2 * G), ML_HF = ML.f * ML.L / ML.D * ML_VH;
const ML_SK = ML.K.ent + ML.K.elb * ML.K.nElb + ML.K.valve + ML.K.exit, ML_DZ = ML_HF + ML_SK * ML_VH;
const PP = {L1:500, D1:0.30, L2:800, D2:0.25, f:0.02, Q:0.5};
const PP_C1 = PP.L1 / PP.D1 ** 5, PP_C2 = PP.L2 / PP.D2 ** 5, PP_R = Math.sqrt(PP_C2 / PP_C1);
const PP_Q1 = PP.Q * PP_R / (1 + PP_R), PP_Q2 = PP.Q - PP_Q1, PP_HL = 8 * PP.f * PP.L1 * PP_Q1 ** 2 / (Math.PI ** 2 * G * PP.D1 ** 5);
const HC = [{p:'AB', K:0.002, Q:60}, {p:'BC', K:0.004, Q:20}, {p:'CA', K:0.003, Q:-40}];
const HC_H = HC.map(r => r.K * r.Q * Math.abs(r.Q)), HC_SH = HC_H.reduce((a, b) => a + b, 0);
const HC_SHQ = HC.reduce((a, r, i) => a + Math.abs(HC_H[i] / r.Q), 0), HC_DQ = -HC_SH / (2 * HC_SHQ), HC_AB = HC[0].Q + HC_DQ;

// Pumps
const PE = {Q:0.15, H:40, Pin:75};
const PE_PW = 9.81 * PE.Q * PE.H, PE_ETA = PE_PW / PE.Pin * 100;
const SC = {Hs:20, Ks:500, H0:45, Kp:1500};
const SC_Q = Math.sqrt((SC.H0 - SC.Hs) / (SC.Ks + SC.Kp)), SC_H = SC.Hs + SC.Ks * SC_Q ** 2;
const NP = {patm:101.3, pv:4.24, gam:9.77, hl:1.2, req:4.5};
const NP_HA = NP.patm / NP.gam, NP_HV = NP.pv / NP.gam, NP_Z = NP_HA - NP_HV - NP.hl - NP.req;
const NS = {N:2000, Q:0.12, H:8};
const NS_NS = NS.N * Math.sqrt(NS.Q) / NS.H ** 0.75;

// Hydrology
const TH = [{s:'A', P:40, a:0.30}, {s:'B', P:60, a:0.45}, {s:'C', P:25, a:0.15}, {s:'D', P:120, a:0.10}];
const TH_AR = TH.reduce((s, x) => s + x.P, 0) / TH.length, TH_TP = TH.reduce((s, x) => s + x.P * x.a, 0);
const HO = {f0:150, fc:50, k:3, t:0.5, i:60};
const HO_F = HO.fc + (HO.f0 - HO.fc) * Math.exp(-HO.k * HO.t), HO_CUM = HO.fc * 1 + (HO.f0 - HO.fc) / HO.k * (1 - Math.exp(-HO.k * 1));
const HO_F1 = HO.fc + (HO.f0 - HO.fc) * Math.exp(-HO.k * 1);
const RM = {A:2.5, i:40, fu:0.6, Cu:0.8, Cd:0.3};
const RM_C = RM.fu * RM.Cu + (1 - RM.fu) * RM.Cd, RM_Q = 0.278 * RM_C * RM.i * RM.A;
const UH = {U:[0, 10, 40, 20, 10, 0], P:[2, 1], bf:5};
const UH_DR = Array.from({length:UH.U.length + UH.P.length - 1}, (_, n) => UH.P.reduce((s, p, m) => s + p * (UH.U[n - m] || 0), 0));
const UH_PK = Math.max(...UH_DR), UH_TPK = UH_DR.indexOf(UH_PK);

// Groundwater
const SY = {V:25, A:150, Sy:0.25, Vt:300, Md:425, Gs:2.65};
const SY_DD = SY.V * 1e6 / (SY.A * 1e6 * SY.Sy), SY_N = 1 - SY.Md / SY.Gs / SY.Vt;
const DK = {L:50, D:6, dh:16.3, vol:45, t:3, b:30};
const DK_Q = DK.vol / (DK.t * 60), DK_A = Math.PI * DK.D ** 2 / 4, DK_K = DK_Q * DK.L / (DK_A * DK.dh), DK_KMD = DK_K / 100 * 86400, DK_T = DK_KMD * DK.b;
const DU = {h1:13, h2:10.5, K:10, L:200, len:1000};
const DU_Q = DU.K * (DU.h1 ** 2 - DU.h2 ** 2) / (2 * DU.L), DU_QT = DU_Q * DU.len;
const TM = {Q:4000, r1:20, r2:100, s1:3.0, s2:1.2, b:25};
const TM_T = TM.Q * Math.log(TM.r2 / TM.r1) / (2 * Math.PI * (TM.s1 - TM.s2)), TM_K = TM_T / TM.b;

// Open channels
const MN = {b:2, y:1, z:2, n:0.015, S:0.001};
const MN_A = (MN.b + MN.z * MN.y) * MN.y, MN_P = MN.b + 2 * MN.y * Math.sqrt(1 + MN.z ** 2), MN_R = MN_A / MN_P;
const MN_Q = MN_A * MN_R ** (2 / 3) * Math.sqrt(MN.S) / MN.n;
const BS = {Q:3, n:0.013, S:0.0016};
const BS_Y = Math.pow(BS.Q * BS.n / (2 / Math.pow(2, 2 / 3) * Math.sqrt(BS.S)), 3 / 8), BS_B = 2 * BS_Y;
const SE = {b:4, Q:12, y:2.0, ys:0.6};
const SE_q = SE.Q / SE.b, SE_YC = Math.cbrt(SE_q ** 2 / G), SE_EC = 1.5 * SE_YC;
const SE_FR = SE_q / SE.ys / Math.sqrt(G * SE.ys), SE_E1 = SE.y + SE_q ** 2 / (2 * G * SE.y ** 2), SE_DZ = SE_E1 - SE_EC;
const GV = {q:2, yn:1.2, ydam:2.0};
const GV_YC = Math.cbrt(GV.q ** 2 / G);
const HJ = {q:12, V1:20};
const HJ_Y1 = HJ.q / HJ.V1, HJ_F1 = HJ.V1 / Math.sqrt(G * HJ_Y1), HJ_Y2 = HJ_Y1 / 2 * (Math.sqrt(1 + 8 * HJ_F1 ** 2) - 1);
const HJ_DE = (HJ_Y2 - HJ_Y1) ** 3 / (4 * HJ_Y1 * HJ_Y2);

// ---- Chapters ----
const CHAPTERS = [
  {id:'intro', title:'Water issues and review', lo:'Water balance, alternative supplies, energy equation and flow regime', icon:'intro'},
  {id:'pipe',  title:'Hydraulics of pipelines',  lo:'Friction and minor losses, pipes in series and parallel, Hardy Cross networks', icon:'pipe'},
  {id:'pump',  title:'Hydraulic machinery',      lo:'Pump power and efficiency, system curves, NPSH and cavitation, specific speed', icon:'pump'},
  {id:'hyd',   title:'Hydrology',                lo:'Average precipitation, infiltration, rational method and unit hydrographs', icon:'hyd'},
  {id:'gw',    title:'Groundwater hydraulics',   lo:'Specific yield, Darcy’s law, conductivity, Dupuit flow and well hydraulics', icon:'gw'},
  {id:'open',  title:'Open channel hydraulics',  lo:'Manning’s equation, best sections, specific energy, GVF profiles and hydraulic jumps', icon:'open'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Water issues and review =====
  {id:1, ch:'intro', art:'balance', name:'Is the aquifer emptying?', tag:'Warm-up',
   tagline:'Day 1: the regional water balance',
   brief:`Welcome to the water authority. Salma, the senior engineer, runs the Wadi Saif project: a new farming community in the desert. “Before we supply anyone,” she says, “find out whether the basin can afford it.” The basin covers ${fmt(WB.A)} km². Each year it gets ${WB.P} mm of rain, loses ${WB.ET} mm to evapotranspiration and ${WB.R} mm to runoff, and farms pump ${WB.pump} million m³ of groundwater.`,
   facts:[[`${fmt(WB.A)} km²`,'basin area'],[`${WB.P} / ${WB.ET} / ${WB.R} mm`,'P / ET / R per year'],[`${WB.pump} Mm³/yr`,'groundwater pumping']],
   steps:[
    {type:'num', key:'wr_wbP', title:'Rain volume', unit:'Mm³/yr',
     prompt:'What volume of rain falls on the basin each year?',
     eq:'V = P × A   (1 mm over 1 km² = 1000 m³)', answer:WB_PV, rel:0.01,
     traps:[{id:'wr_wbPu', v:WB.P * WB.A, lab:'Mixed mm and km² without converting units', msg:'1 mm × 1 km² = 0.001 m × 10⁶ m² = 1000 m³.'}],
     hint:'100 mm × 1000 km² = 100 × 1000 × 1000 m³.'},
    {type:'num', key:'wr_wbDS', title:'Natural recharge', unit:'Mm³/yr',
     prompt:'Before pumping, how much does storage change each year?',
     eq:'ΔS = (P − ET − R) × A', answer:WB_DS, abs:0.05,
     traps:[{id:'wr_wbDSet', v:(WB.P - WB.R) * WB.A / 1000, abs:0.05, lab:'Left evapotranspiration out of the water balance', msg:'In the desert, ET takes most of the rain. Subtract it.'}],
     hint:'100 − 85 − 5 = 10 mm.'},
    {type:'num', key:'wr_wbNet', title:'With pumping', unit:'Mm³/yr',
     prompt:'Including pumping, what is the net change in storage each year? (Negative means the aquifer is being depleted.)',
     eq:'ΔS<sub>net</sub> = ΔS − pumping', answer:WB_NET, abs:0.05,
     traps:[{id:'wr_wbNetS', v:-WB_NET, abs:0.05, lab:'Lost the sign of the storage change', msg:'Pumping more than recharge means storage falls: negative.'}],
     hint:'10 − 40.'}],
   debrief:`Recharge is only ${fmt(WB_DS)} Mm³/yr against ${WB.pump} pumped: the aquifer loses ${fmt(-WB_NET)} Mm³ a year. Salma: “So Wadi Saif can’t just drill more wells. We need other sources too.”`},

  {id:2, ch:'intro', art:'options', name:'Where else can water come from?', tag:'Concepts',
   tagline:'Weigh the alternatives',
   brief:'The project board asks for options. Salma wants you to sort them out and pick what fits a desert community best.',
   facts:[['Supply','add new water'],['Demand','use less'],['Reuse','use it twice']],
   steps:[
    {type:'match', key:'wr_optmatch', title:'Sort the options',
     prompt:'Is each option a new supply, a demand-side saving, or reuse?',
     choices:['New supply','Demand saving','Reuse'],
     items:[
      {t:'Reverse osmosis desalination', ans:'New supply'},
      {t:'Drip (micro) irrigation on the farms', ans:'Demand saving'},
      {t:'Treated wastewater for landscape irrigation', ans:'Reuse'},
      {t:'Low-flow household fixtures', ans:'Demand saving'},
      {t:'A recharge dam in the wadi', ans:'New supply'},
      {t:'Grey water to flush toilets', ans:'Reuse'}],
     okMsg:'All sorted.',
     lab:'Misclassified water management options'},
    {type:'choice', key:'wr_optfirst', title:'Biggest win first',
     prompt:'Agriculture uses most of the water in the region. Which single step saves the most?',
     options:[
      {t:'Switch farms from flood to drip irrigation', r:'ok', msg:'Right. Drip delivers water to the roots and can cut farm use dramatically.'},
      {t:'Low-flow taps in every home', r:'mid', lab:'Targeted a small water user first', msg:'Worth doing, but homes use far less water than farms here.'},
      {t:'Build a larger dam on the wadi', r:'bad', lab:'Relied on a dam in an arid basin', msg:'With 100 mm of rain a year, there is little runoff to store.'}]},
    {type:'multi', key:'wr_optdesal', title:'The catch with desalination',
     prompt:'What are the drawbacks of relying on desalination? Select all that apply.',
     options:[
      {t:'High energy use', ok:true},
      {t:'Brine to dispose of', ok:true},
      {t:'High cost per cubic metre', ok:true},
      {t:'It cannot produce drinking-quality water', ok:false, lab:'Thought desalinated water is not potable'}],
     okMsg:'Right. It’s reliable but expensive in energy, money and brine.',
     missLab:'Missed a drawback of desalination',
     hint:'Think about energy, waste and cost.'}],
   debrief:'The plan: desalinated water for drinking, drip irrigation on the farms, and treated wastewater for landscaping. Now it has to be piped, pumped and protected from floods.'},

  {id:3, ch:'intro', art:'reducer', name:'A quick review: the reducer', tag:'Review',
   tagline:'Continuity and energy',
   brief:`Salma checks that your fluid mechanics is sharp. A horizontal pipe narrows from ${EN.D1 * 1000} mm to ${EN.D2 * 1000} mm, carrying ${EN.Q} m³/s of water. Ignore losses.`,
   facts:[[`${EN.D1 * 1000} → ${EN.D2 * 1000} mm`,'diameters'],[`${EN.Q} m³/s`,'flow'],['horizontal','no elevation change']],
   steps:[
    {type:'num', key:'wr_enV2', title:'Velocity in the small pipe', unit:'m/s',
     prompt:'What is the velocity in the 150 mm section?',
     eq:'V = Q / A', answer:EN_V2, rel:0.01,
     traps:[{id:'wr_enV2r', v:EN.Q / (Math.PI * EN.D2 ** 2), lab:'Used the radius formula with the diameter', msg:'A = πD²/4.'}],
     hint:'A = π × 0.15² / 4.'},
    {type:'num', key:'wr_enDP', title:'Pressure drop', unit:'kPa',
     prompt:'How much does the pressure drop across the reducer?',
     eq:'p<sub>1</sub> − p<sub>2</sub> = ρ (V<sub>2</sub>² − V<sub>1</sub>²) / 2', answer:EN_DP, rel:0.01,
     traps:[{id:'wr_enDPv2', v:1000 * EN_V2 ** 2 / 2 / 1000, lab:'Ignored the upstream velocity in Bernoulli', msg:'Subtract V₁² too.'}],
     hint:'V₁ = 1.41 m/s.'},
    {type:'choice', key:'wr_enHGL', title:'Which line drops?',
     prompt:'For a horizontal pipe of constant diameter with friction, which energy component falls along the pipe?',
     options:[
      {t:'Pressure head: the HGL slopes down while velocity head stays the same', r:'ok', msg:'Right. Same diameter, same velocity; friction eats the pressure.'},
      {t:'Velocity head', r:'bad', lab:'Thought friction slows flow in a constant-diameter pipe', msg:'Continuity keeps V constant if the diameter is constant.'},
      {t:'Elevation head', r:'bad', lab:'Thought elevation head changes in a horizontal pipe', msg:'The pipe is horizontal.'}]}],
   debrief:`${f2(EN_V2)} m/s in the narrow section and a ${f1(EN_DP)} kPa drop. Your review is solid. On to the real pipes.`},

  {id:4, ch:'intro', art:'reynolds', name:'Laminar or turbulent?', tag:'Lab',
   tagline:'Reynolds in the hydraulics lab',
   brief:`In the lab, two capillary tubes A and B join into tube C (${RE.D * 1000} mm diameter). Water is at 40 °C (ν = 0.658 × 10⁻⁶ m²/s). Tube A carries ${RE.QA} mL/s. Take Re = ${RE.Rc} as the laminar limit.`,
   facts:[[`${RE.D * 1000} mm`,'tube C diameter'],[`${RE.QA} mL/s`,'Q in tube A'],['Re ≤ 2000','laminar']],
   steps:[
    {type:'num', key:'wr_reQc', title:'Largest laminar flow in C', unit:'mL/s',
     prompt:'What is the largest flow tube C can carry and stay laminar?',
     eq:'Re = VD/ν = 4Q/(πDν) → Q = Re π D ν / 4', answer:RE_QC, rel:0.01,
     traps:[{id:'wr_reQcm3', v:RE_QC / 1e6, abs:1e-8, lab:'Left the flow in m³/s when mL/s was asked', msg:'1 m³/s = 10⁶ mL/s.'}],
     hint:'2000 × π × 0.01 × 0.658×10⁻⁶ / 4 m³/s.'},
    {type:'num', key:'wr_reQb', title:'Largest flow in B', unit:'mL/s',
     prompt:'What is the largest flow allowed in tube B?',
     eq:'Q<sub>B</sub> = Q<sub>C</sub> − Q<sub>A</sub>', answer:RE_QB, rel:0.01,
     traps:[{id:'wr_reQbC', v:RE_QC, lab:'Forgot to subtract tube A’s flow', msg:'Continuity: Q_C = Q_A + Q_B.'}],
     hint:'10.3 − 3.'},
    {type:'match', key:'wr_rematch', title:'Name the regime',
     prompt:'Classify each Reynolds number in a pipe.',
     choices:['Laminar','Critical zone','Turbulent'],
     items:[{t:'Re = 1,200', ans:'Laminar'}, {t:'Re = 3,000', ans:'Critical zone'}, {t:'Re = 85,000', ans:'Turbulent'}, {t:'Re = 1,950', ans:'Laminar'}],
     okMsg:'All classified.',
     lab:'Misclassified flow regime from Reynolds number'}],
   debrief:`Tube C stays laminar up to ${f1(RE_QC)} mL/s, so B can take ${f1(RE_QB)} mL/s. Almost every real water main, though, is turbulent.`},

  // ===== 2. Pipelines =====
  {id:5, ch:'pipe', art:'pipeline', name:'The long pipe from the coast', tag:'Calculation',
   tagline:'Darcy–Weisbach with Swamee–Jain',
   brief:`Desalinated water reaches Wadi Saif through a new steel main: D = ${PF.D * 1000} mm, ε = ${PF.e * 1000} mm. Each ${fmt(PF.L)} m section carries ${PF.Q} m³/s. Water ν = ${PF.nu.toExponential(1)} m²/s.`,
   facts:[[`${PF.D * 1000} mm`,'diameter'],[`${PF.Q} m³/s`,'flow'],[`${PF.e * 1000} mm`,'roughness ε']],
   steps:[
    {type:'num', key:'wr_pfRe', title:'Reynolds number', unit:'(–)',
     prompt:'What is the Reynolds number?',
     eq:'Re = VD / ν', answer:PF_RE, rel:0.01,
     traps:[{id:'wr_pfReD', v:PF_V * PF.D / 2 / PF.nu, lab:'Used the radius instead of the diameter in Re', msg:'Re uses the full diameter.'}],
     hint:'V = 0.2 / (π × 0.3² / 4) = 2.83 m/s.'},
    {type:'num', key:'wr_pfF', title:'Friction factor', unit:'(–)',
     prompt:'What is the friction factor from the Swamee–Jain equation?',
     eq:'f = 0.25 / [log<sub>10</sub>(ε/3.7D + 5.74/Re<sup>0.9</sup>)]²', answer:PF_F, rel:0.01,
     traps:[{id:'wr_pfFlam', v:64 / PF_RE, abs:1e-5, lab:'Used the laminar friction formula for turbulent flow', msg:'64/Re only applies when Re < 2000.'}],
     hint:'ε/D = 0.00015.'},
    {type:'num', key:'wr_pfHf', title:'Friction loss', unit:'m',
     prompt:'What is the head loss over the section?',
     eq:'h<sub>f</sub> = f (L/D) V²/2g', answer:PF_HF, rel:0.01,
     traps:[{id:'wr_pfHf2g', v:PF_F * PF.L / PF.D * PF_V ** 2, lab:'Forgot to divide by 2g in Darcy–Weisbach', msg:'Velocity head is V²/2g.'}],
     hint:'0.0144 × 5000 × 2.83² / 19.62.'}],
   debrief:`f = ${f3(PF_F)} and ${f1(PF_HF)} m of head lost every ${fmt(PF.L)} m. Booster pumps will be needed along the route.`},

  {id:6, ch:'pipe', art:'reservoirs', name:'Tank to tank', tag:'Calculation',
   tagline:'Don’t forget the minor losses',
   brief:`At Wadi Saif, a pipe links the main tank to a farm tank: L = ${ML.L} m, D = ${ML.D * 1000} mm, f = ${ML.f}, Q = ${ML.Q} m³/s. Fittings: square entrance (K = ${ML.K.ent}), two elbows (K = ${ML.K.elb} each), a globe valve (K = ${ML.K.valve}) and the exit (K = ${ML.K.exit}).`,
   facts:[[`${ML.L} m, ${ML.D * 1000} mm`,'pipe'],[`f = ${ML.f}`,'friction factor'],[`ΣK = ?`,'four kinds of fitting']],
   steps:[
    {type:'num', key:'wr_mlK', title:'Sum of K', unit:'(–)',
     prompt:'What is the sum of all the minor loss coefficients?',
     eq:'ΣK = K<sub>ent</sub> + 2K<sub>elb</sub> + K<sub>valve</sub> + K<sub>exit</sub>', answer:ML_SK, abs:0.005,
     traps:[{id:'wr_mlKex', v:ML_SK - ML.K.exit, abs:0.005, lab:'Left out the exit loss', msg:'All velocity head is lost at the exit into the tank: K = 1.0.'},
            {id:'wr_mlKel', v:ML_SK - ML.K.elb, abs:0.005, lab:'Counted only one of the two elbows', msg:'There are two elbows.'}],
     hint:'0.5 + 1.8 + 2.0 + 1.0.'},
    {type:'num', key:'wr_mlDZ', title:'Level difference needed', unit:'m',
     prompt:'What difference in water level between the tanks drives this flow?',
     eq:'Δz = (f L/D + ΣK) V²/2g', answer:ML_DZ, rel:0.01,
     traps:[{id:'wr_mlDZmaj', v:ML_HF, lab:'Ignored minor losses in a short pipeline', msg:'In a 200 m pipe with fittings, minor losses are a fifth of the total. Keep them.'}],
     hint:'V = 1.59 m/s, V²/2g = 0.129 m.'},
    {type:'choice', key:'wr_mlWhen', title:'When can you ignore them?',
     prompt:'When is it reasonable to ignore minor losses?',
     options:[
      {t:'In long pipelines where friction loss dominates', r:'ok', msg:'Right. Over kilometres, fittings add little; in short pipes they matter.'},
      {t:'Whenever the flow is turbulent', r:'bad', lab:'Linked ignoring minor losses to turbulence', msg:'Minor losses are a turbulent-flow effect; it’s pipe length that matters.'},
      {t:'Never: they always dominate', r:'bad', lab:'Thought minor losses always dominate', msg:'On long mains they are often negligible.'}]}],
   debrief:`ΣK = ${f1(ML_SK)}; the tanks need ${f2(ML_DZ)} m of level difference. The farm tank goes ${Math.ceil(ML_DZ * 10) / 10} m lower.`},

  {id:7, ch:'pipe', art:'parallel', name:'Two pipes, one flow', tag:'Calculation',
   tagline:'Pipes in parallel',
   brief:`To add capacity, a second pipe is laid beside the old one. Pipe 1: ${PP.L1} m, ${PP.D1 * 1000} mm. Pipe 2: ${PP.L2} m, ${PP.D2 * 1000} mm. Both f = ${PP.f}. Total flow ${PP.Q} m³/s. Ignore minor losses.`,
   facts:[[`${PP.L1} m / ${PP.D1 * 1000} mm`,'pipe 1'],[`${PP.L2} m / ${PP.D2 * 1000} mm`,'pipe 2'],[`${PP.Q} m³/s`,'total flow']],
   steps:[
    {type:'num', key:'wr_ppQ1', title:'Flow in pipe 1', unit:'m³/s',
     prompt:'How much flow goes through pipe 1?',
     eq:'C<sub>1</sub>Q<sub>1</sub>² = C<sub>2</sub>Q<sub>2</sub>²,  C = L/D⁵', answer:PP_Q1, rel:0.01,
     traps:[{id:'wr_ppQ1L', v:PP.Q * PP.L2 / (PP.L1 + PP.L2), lab:'Split parallel flow by length only', msg:'Diameter matters most: C = L/D⁵, and Q goes as 1/√C.'},
            {id:'wr_ppQ1eq', v:PP.Q / 2, lab:'Split parallel flow equally', msg:'The bigger, shorter pipe takes more.'}],
     hint:'Q₁/Q₂ = √(C₂/C₁) ≈ 2.0.'},
    {type:'num', key:'wr_ppHL', title:'Head loss across the pair', unit:'m',
     prompt:'What is the head loss between the junctions?',
     eq:'h<sub>f</sub> = 8 f L Q² / (π² g D⁵)', answer:PP_HL, rel:0.01,
     traps:[{id:'wr_ppHLsum', v:2 * PP_HL, lab:'Added the head losses of parallel pipes', msg:'In parallel, each path has the same head loss. Don’t add them.'}],
     hint:'Use pipe 1 with Q₁. Pipe 2 gives the same answer.'},
    {type:'choice', key:'wr_ppRule', title:'The parallel rules',
     prompt:'Which pair of rules defines pipes in parallel?',
     options:[
      {t:'Flows add up; head losses are equal', r:'ok', msg:'Right. The opposite of pipes in series.'},
      {t:'Flows are equal; head losses add up', r:'bad', lab:'Swapped the series and parallel rules', msg:'That describes pipes in series.'},
      {t:'Velocities are equal in each pipe', r:'bad', lab:'Thought parallel pipes have equal velocities', msg:'Different diameters give different velocities.'}]}],
   debrief:`Pipe 1 takes ${f3(PP_Q1)} m³/s and pipe 2 takes ${f3(PP_Q2)} m³/s, each losing ${f1(PP_HL)} m. The new pipe gives the old one breathing room.`},

  {id:8, ch:'pipe', art:'loop', name:'The Hardy Cross loop', tag:'Network',
   tagline:'One correction around the loop',
   brief:`The village network has a loop A–B–C. With h = KQ|Q| (Q in L/s), your first guess is Q<sub>AB</sub> = +${HC[0].Q}, Q<sub>BC</sub> = +${HC[1].Q}, Q<sub>CA</sub> = ${HC[2].Q} L/s (clockwise positive), with K = ${HC.map(r => r.K).join(', ')}.`,
   facts:[[HC.map(r => r.p).join(' · '),'pipes'],[HC.map(r => r.Q).join(' · ') + ' L/s','first guess'],[HC.map(r => r.K).join(' · '),'K values']],
   steps:[
    {type:'num', key:'wr_hcSh', title:'Σh around the loop', unit:'m',
     prompt:'What is the algebraic sum of head losses around the loop?',
     eq:'Σh = Σ K Q|Q|', answer:HC_SH, abs:0.005,
     traps:[{id:'wr_hcShabs', v:HC_H.reduce((a, b) => a + Math.abs(b), 0), abs:0.005, lab:'Ignored signs when summing loop head losses', msg:'Counterclockwise flows give negative head loss.'}],
     hint:'7.2 + 1.6 − 4.8.'},
    {type:'num', key:'wr_hcDQ', title:'Loop correction', unit:'L/s',
     prompt:'What correction ΔQ applies to every pipe in the loop?',
     eq:'ΔQ = −Σh / (2 Σ|h/Q|)', answer:HC_DQ, abs:0.005,
     traps:[{id:'wr_hcDQs', v:-HC_DQ, abs:0.005, lab:'Lost the minus sign in the Hardy Cross correction', msg:'If Σh is positive, clockwise flows are too big: ΔQ is negative.'},
            {id:'wr_hcDQ2', v:-HC_SH / HC_SHQ, abs:0.005, lab:'Forgot the factor n = 2 in the Hardy Cross denominator', msg:'For h = KQ², the derivative brings a 2.'}],
     hint:'Σ|h/Q| = 0.12 + 0.08 + 0.12.'},
    {type:'num', key:'wr_hcAB', title:'New flow in AB', unit:'L/s',
     prompt:'What is the corrected flow in pipe AB?',
     eq:'Q′ = Q + ΔQ', answer:HC_AB, abs:0.005,
     traps:[{id:'wr_hcABm', v:HC[0].Q - HC_DQ, abs:0.005, lab:'Subtracted the correction instead of adding it', msg:'Add ΔQ (with its sign) to every pipe.'}],
     hint:'60 + (−6.25).'}],
   debrief:`ΔQ = ${f2(HC_DQ)} L/s, so AB drops to ${f2(HC_AB)} L/s. Repeat until ΔQ is tiny, or let EPANET do the repeating.`},

  // ===== 3. Pumps =====
  {id:9, ch:'pump', art:'pumpset', name:'How efficient is the pump?', tag:'Calculation',
   tagline:'Water power vs shaft power',
   brief:`The booster station pump lifts ${PE.Q} m³/s through a total head of ${PE.H} m. The motor delivers ${PE.Pin} kW to the shaft.`,
   facts:[[`${PE.Q} m³/s`,'flow'],[`${PE.H} m`,'pump head'],[`${PE.Pin} kW`,'shaft power']],
   steps:[
    {type:'num', key:'wr_pePw', title:'Power added to the water', unit:'kW',
     prompt:'How much power does the pump add to the water?',
     eq:'P<sub>w</sub> = γ Q h<sub>p</sub>', answer:PE_PW, rel:0.01,
     traps:[{id:'wr_pePwW', v:PE_PW * 1000, lab:'Gave power in watts when kW was asked', msg:'With γ in kN/m³, the answer is already in kW.'}],
     hint:'9.81 × 0.15 × 40.'},
    {type:'num', key:'wr_peEta', title:'Efficiency', unit:'%',
     prompt:'What is the pump efficiency?',
     eq:'η = P<sub>w</sub> / P<sub>in</sub>', answer:PE_ETA, abs:0.1,
     traps:[{id:'wr_peEtaInv', v:PE.Pin / PE_PW * 100, abs:0.1, lab:'Inverted the efficiency ratio', msg:'Efficiency is output over input, always below 100%.'}],
     hint:'58.9 / 75.'},
    {type:'choice', key:'wr_peLoss', title:'Where did the rest go?',
     prompt:'Where does the missing power go?',
     options:[
      {t:'Mechanical friction, fluid friction and turbulence inside the pump', r:'ok', msg:'Right. It ends up as heat and noise.'},
      {t:'It is stored in the water as pressure', r:'bad', lab:'Thought lost pump power becomes pressure', msg:'Pressure is the useful part, already counted in P_w.'},
      {t:'Nowhere: real pumps are 100% efficient', r:'bad', lab:'Thought pumps can be fully efficient', msg:'η is always below 1.'}]}],
   debrief:`${f1(PE_PW)} kW reaches the water: ${f1(PE_ETA)}% efficient. A good pump runs near its best-efficiency point.`},

  {id:10, ch:'pump', art:'curves', name:'Where the curves cross', tag:'Selection',
   tagline:'System curve meets pump curve',
   brief:`For the farm supply line, the system curve is H = ${SC.Hs} + ${SC.Ks}Q² and the candidate pump’s curve is H = ${SC.H0} − ${SC.Kp}Q² (H in m, Q in m³/s).`,
   facts:[[`${SC.Hs} m`,'static head'],[`H = ${SC.Hs} + ${SC.Ks}Q²`,'system curve'],[`H = ${SC.H0} − ${SC.Kp}Q²`,'pump curve']],
   steps:[
    {type:'num', key:'wr_scQ', title:'Operating flow', unit:'m³/s',
     prompt:'At what flow does the pump operate?',
     eq:'H<sub>s</sub> + K<sub>s</sub>Q² = H<sub>0</sub> − K<sub>p</sub>Q²', answer:SC_Q, rel:0.01,
     traps:[{id:'wr_scQs', v:Math.sqrt((SC.H0 - SC.Hs) / SC.Kp), lab:'Ignored the system losses when finding the operating point', msg:'Both curves have a Q² term. Set them equal.'}],
     hint:'25 = 2000 Q².'},
    {type:'num', key:'wr_scH', title:'Operating head', unit:'m',
     prompt:'What head does the pump deliver at that point?',
     eq:'H = H<sub>s</sub> + K<sub>s</sub>Q²', answer:SC_H, rel:0.01,
     traps:[{id:'wr_scHs', v:SC.Hs, abs:0.01, lab:'Took the static head as the operating head', msg:'The pump also overcomes friction at that flow.'}],
     hint:'20 + 500 × 0.0125.'},
    {type:'choice', key:'wr_scMore', title:'Need more flow',
     prompt:'Demand doubles but the head barely changes. What’s the usual fix?',
     options:[
      {t:'Add a second pump in parallel', r:'ok', msg:'Right. Parallel pumps add flow at the same head; series pumps add head.'},
      {t:'Add a second pump in series', r:'bad', lab:'Used series pumps to increase flow', msg:'Series adds head. For flow, go parallel.'},
      {t:'Close the discharge valve partly', r:'bad', lab:'Throttled a pump to raise flow', msg:'Throttling reduces flow.'}]}],
   debrief:`The pump runs at ${f3(SC_Q)} m³/s and ${f1(SC_H)} m. Check it’s near the best efficiency point before ordering.`},

  {id:11, ch:'pump', art:'npsh', name:'The gravel sound', tag:'Cavitation',
   tagline:'How high can the pump sit?',
   brief:`The well pump sits above the sump. On a 30 °C summer day: atmospheric pressure ${NP.patm} kPa, vapour pressure ${NP.pv} kPa, γ = ${NP.gam} kN/m³. Suction line losses are ${NP.hl} m and the pump’s NPSH required is ${NP.req} m.`,
   facts:[[`${NP.patm} kPa`,'atmospheric'],[`${NP.pv} kPa`,'vapour pressure (30 °C)'],[`${NP.req} m`,'NPSH required']],
   steps:[
    {type:'num', key:'wr_npHa', title:'Atmospheric head', unit:'m',
     prompt:'What is the atmospheric pressure as a head of water?',
     eq:'h<sub>atm</sub> = p<sub>atm</sub> / γ', answer:NP_HA, rel:0.01,
     traps:[{id:'wr_npHakpa', v:NP.patm, abs:0.05, lab:'Treated kPa as metres of head', msg:'Divide the pressure by γ = 9.77 kN/m³ to get metres of water.'}],
     hint:'101.3 / 9.77.'},
    {type:'num', key:'wr_npZ', title:'Highest pump position', unit:'m',
     prompt:'How high above the water surface can the pump be placed without cavitation?',
     eq:'z<sub>max</sub> = p<sub>atm</sub>/γ − p<sub>v</sub>/γ − h<sub>L</sub> − NPSH<sub>R</sub>', answer:NP_Z, abs:0.01,
     traps:[{id:'wr_npZpv', v:NP_HA - NP.hl - NP.req, abs:0.01, lab:'Forgot vapour pressure in the NPSH check', msg:'Water boils at low pressure, and in the summer heat p_v isn’t small. Subtract it.'},
            {id:'wr_npZhl', v:NP_HA - NP_HV - NP.req, abs:0.01, lab:'Forgot suction line losses in the NPSH check', msg:'Losses in the suction pipe lower the pressure at the pump.'}],
     hint:'10.37 − 0.43 − 1.2 − 4.5.'},
    {type:'multi', key:'wr_npFix', title:'Stop the cavitation',
     prompt:'An existing pump is cavitating. Which changes help? Select all that apply.',
     options:[
      {t:'Lower the pump or raise the sump level', ok:true},
      {t:'Use a larger, shorter suction pipe', ok:true},
      {t:'Remove unneeded fittings on the suction side', ok:true},
      {t:'Add a throttling valve on the suction line', ok:false, lab:'Throttled the suction side of a pump'}],
     okMsg:'Right. Anything that raises the pressure at the pump inlet helps; throttling the suction makes it worse.',
     missLab:'Missed a way to raise NPSH available',
     hint:'NPSH available goes up when suction pressure goes up.'}],
   debrief:`The pump can sit at most ${f2(NP_Z)} m above the water. In summer, vapour pressure eats almost half a metre of that.`},

  {id:12, ch:'pump', art:'impellers', name:'Which kind of pump?', tag:'Selection',
   tagline:'Specific speed',
   brief:`For the irrigation canal intake, the pump must deliver ${NS.Q} m³/s at ${NS.H} m head, running at ${NS.N} rpm. Using N<sub>s</sub> = N√Q / H<sup>3/4</sup> (rpm, m³/s, m): radial below about 80, mixed flow about 80–200, axial above about 200.`,
   facts:[[`${NS.N} rpm`,'speed'],[`${NS.Q} m³/s`,'flow'],[`${NS.H} m`,'head']],
   steps:[
    {type:'num', key:'wr_nsNs', title:'Specific speed', unit:'(SI)',
     prompt:'What is the specific speed?',
     eq:'N<sub>s</sub> = N √Q / H<sup>0.75</sup>', answer:NS_NS, rel:0.01,
     traps:[{id:'wr_nsNsH', v:NS.N * Math.sqrt(NS.Q) / NS.H, lab:'Used H instead of H^0.75 in specific speed', msg:'The head is raised to the 3/4 power.'}],
     hint:'√0.12 = 0.346; 8^0.75 = 4.76.'},
    {type:'choice', key:'wr_nsType', title:'Pick the pump',
     prompt:'Which type of pump suits this duty?',
     options:[
      {t:'Mixed flow', r:'ok', msg:'Right. Moderate head and fairly large flow.'},
      {t:'Radial (centrifugal)', r:'bad', lab:'Chose a radial pump for a high specific speed', msg:'Radial pumps suit high heads and small flows: low N_s.'},
      {t:'Axial (propeller)', r:'mid', lab:'Chose an axial pump for a mixed-flow duty', msg:'Close, but axial pumps suit even lower heads and bigger flows.'}]},
    {type:'match', key:'wr_nsMatch', title:'Match the duty',
     prompt:'Match each duty to the best pump type.',
     choices:['Radial','Mixed flow','Axial'],
     items:[
      {t:'High-rise building booster: high head, small flow', ans:'Radial'},
      {t:'Irrigation lift: moderate head, moderate flow', ans:'Mixed flow'},
      {t:'Storm drainage station: very low head, huge flow', ans:'Axial'}],
     okMsg:'All matched.',
     lab:'Mismatched pump type to duty'}],
   debrief:`N<sub>s</sub> ≈ ${fmt(NS_NS)}: a mixed-flow pump. The order goes to the supplier.`},

  // ===== 4. Hydrology =====
  {id:13, ch:'hyd', art:'thiessen', name:'Four rain gauges', tag:'Calculation',
   tagline:'Arithmetic mean vs Thiessen',
   brief:`A winter storm hits the Wadi Saif catchment. Four gauges record: ${TH.map(x => `${x.s} = ${x.P} mm`).join(', ')}. Their Thiessen polygons cover ${TH.map(x => `${x.a * 100}%`).join(', ')} of the catchment.`,
   facts:[[TH.map(x => x.P).join(' · ') + ' mm','gauge readings'],[TH.map(x => x.a * 100 + '%').join(' · '),'Thiessen areas'],['ARP','average rainfall']],
   steps:[
    {type:'num', key:'wr_thAr', title:'Arithmetic mean', unit:'mm',
     prompt:'What is the simple arithmetic average rainfall?',
     eq:'P = ΣP<sub>i</sub> / n', answer:TH_AR, rel:0.005,
     traps:[{id:'wr_thArT', v:TH_TP, abs:0.05, lab:'Weighted by area when the arithmetic mean was asked', msg:'The arithmetic mean treats each gauge equally.'}],
     hint:'(40 + 60 + 25 + 120) / 4.'},
    {type:'num', key:'wr_thTp', title:'Thiessen average', unit:'mm',
     prompt:'What is the Thiessen-weighted average rainfall?',
     eq:'P = Σ P<sub>i</sub> A<sub>i</sub> / A', answer:TH_TP, rel:0.005,
     traps:[{id:'wr_thTpA', v:TH_AR, abs:0.05, lab:'Used the arithmetic mean instead of area weighting', msg:'Weight each gauge by its polygon area.'}],
     hint:'0.30×40 + 0.45×60 + 0.15×25 + 0.10×120.'},
    {type:'choice', key:'wr_thWhy', title:'Why are they different?',
     prompt:'Why is the arithmetic mean higher here?',
     options:[
      {t:'Gauge D recorded the most rain but represents only 10% of the area', r:'ok', msg:'Right. The arithmetic mean over-weights it.'},
      {t:'Thiessen ignores the largest reading', r:'bad', lab:'Thought Thiessen drops gauges', msg:'Every gauge is used, just weighted by area.'},
      {t:'Arithmetic averages are always higher', r:'bad', lab:'Thought arithmetic mean is always higher', msg:'It depends on where the big readings fall.'}]}],
   debrief:`${f2(TH_AR)} mm by simple average but ${f2(TH_TP)} mm by Thiessen. For flood design, Salma uses Thiessen or isohyets.`},

  {id:14, ch:'hyd', art:'horton', name:'How much soaks in?', tag:'Calculation',
   tagline:'Horton’s infiltration curve',
   brief:`The sandy wadi bed follows Horton’s equation with f₀ = ${HO.f0} mm/h, f<sub>c</sub> = ${HO.fc} mm/h and k = ${HO.k} h⁻¹. Assume it is ponded from the start.`,
   facts:[[`${HO.f0} mm/h`,'f₀'],[`${HO.fc} mm/h`,'f_c'],[`${HO.k} h⁻¹`,'k']],
   steps:[
    {type:'num', key:'wr_hoF', title:'Rate after 30 min', unit:'mm/h',
     prompt:'What is the infiltration capacity after 30 minutes?',
     eq:'f = f<sub>c</sub> + (f<sub>0</sub> − f<sub>c</sub>) e<sup>−kt</sup>', answer:HO_F, rel:0.01,
     traps:[{id:'wr_hoFmin', v:HO.fc + (HO.f0 - HO.fc) * Math.exp(-HO.k * 30), abs:0.01, lab:'Used minutes with a per-hour decay constant', msg:'k is per hour, so t = 0.5 h.'}],
     hint:'e^(−1.5) = 0.223.'},
    {type:'num', key:'wr_hoCum', title:'Total in the first hour', unit:'mm',
     prompt:'How much water infiltrates in the first hour?',
     eq:'F = f<sub>c</sub>t + (f<sub>0</sub> − f<sub>c</sub>)(1 − e<sup>−kt</sup>)/k', answer:HO_CUM, rel:0.01,
     traps:[{id:'wr_hoCumF', v:HO_F1, abs:0.01, lab:'Gave the infiltration rate instead of the cumulative depth', msg:'Integrate the rate over the hour.'}],
     hint:'50 + 33.3 × (1 − e^(−3)).'},
    {type:'choice', key:'wr_hoRun', title:'Will the wadi flow?',
     prompt:'After an hour, rain is still falling at 60 mm/h. Does runoff occur?',
     options:[
      {t:'Yes: capacity has dropped to about 55 mm/h, below the rain rate', r:'ok', msg:'Right. The excess, about 5 mm/h, runs off.'},
      {t:'No: sand absorbs everything', r:'bad', lab:'Thought sandy soil absorbs any rainfall', msg:'Capacity decays toward f_c = 50 mm/h.'},
      {t:'No: the initial rate was 150 mm/h', r:'bad', lab:'Used the initial infiltration rate late in a storm', msg:'Capacity falls with time.'}]}],
   debrief:`After 30 min the soil takes ${f1(HO_F)} mm/h, and ${f1(HO_CUM)} mm in the first hour. Once rain outpaces infiltration, the wadi starts to run.`},

  {id:15, ch:'hyd', art:'rational', name:'Flash flood in the new town', tag:'Design',
   tagline:'The rational method',
   brief:`Storm drains are needed for the town’s ${RM.A} km² catchment: ${RM.fu * 100}% built-up (C = ${RM.Cu}) and the rest open desert (C = ${RM.Cd}). The design rainfall intensity for the time of concentration is ${RM.i} mm/h.`,
   facts:[[`${RM.A} km²`,'catchment'],[`${RM.Cu} / ${RM.Cd}`,'C urban / desert'],[`${RM.i} mm/h`,'design intensity']],
   steps:[
    {type:'num', key:'wr_rmC', title:'Composite C', unit:'(–)',
     prompt:'What is the area-weighted runoff coefficient?',
     eq:'C = Σ C<sub>i</sub>A<sub>i</sub> / A', answer:RM_C, abs:0.002,
     traps:[{id:'wr_rmCavg', v:(RM.Cu + RM.Cd) / 2, abs:0.002, lab:'Averaged runoff coefficients without area weighting', msg:'Weight by area: 60% urban, 40% desert.'}],
     hint:'0.6 × 0.8 + 0.4 × 0.3.'},
    {type:'num', key:'wr_rmQ', title:'Peak runoff', unit:'m³/s',
     prompt:'What is the peak runoff?',
     eq:'Q = 0.278 C i A   (i in mm/h, A in km²)', answer:RM_Q, rel:0.01,
     traps:[{id:'wr_rmQnoc', v:RM_C * RM.i * RM.A, lab:'Forgot the 0.278 unit factor in the rational formula', msg:'With mm/h and km², multiply by 0.278 to get m³/s.'}],
     hint:'0.278 × 0.6 × 40 × 2.5.'},
    {type:'choice', key:'wr_rmLim', title:'Know the limits',
     prompt:'Why is the rational method used only for small catchments?',
     options:[
      {t:'It assumes uniform rain lasting at least the time of concentration', r:'ok', msg:'Right. Large basins rarely get uniform rain over the whole area.'},
      {t:'It only works in metric units', r:'bad', lab:'Thought the rational method is unit-limited', msg:'It works in any units with the right factor.'},
      {t:'It ignores the catchment area', r:'bad', lab:'Thought the rational method ignores area', msg:'Area is right there in Q = CiA.'}]}],
   debrief:`C = ${f2(RM_C)} and a ${f1(RM_Q)} m³/s peak. Building the town raised C from 0.3 to 0.6, doubling the flood. The drains are sized to match.`},

  {id:16, ch:'hyd', art:'unithydro', name:'Building the flood hydrograph', tag:'Convolution',
   tagline:'Apply the unit hydrograph',
   brief:`The wadi’s 1-hour unit hydrograph is U = ${UH.U.join(', ')} m³/s per cm at hourly steps. A storm gives ${UH.P[0]} cm of excess rain in hour 1 and ${UH.P[1]} cm in hour 2. Baseflow is ${UH.bf} m³/s.`,
   facts:[[UH.U.join(' · '),'UH (m³/s per cm)'],[UH.P.join(' · ') + ' cm','excess rain'],[`${UH.bf} m³/s`,'baseflow']],
   steps:[
    {type:'num', key:'wr_uhQ2', title:'Direct runoff at hour 2', unit:'m³/s',
     prompt:'What is the direct runoff at t = 2 h?',
     eq:'Q<sub>n</sub> = Σ P<sub>m</sub> U<sub>n−m+1</sub>', answer:UH_DR[2], rel:0.01,
     traps:[{id:'wr_uhQ2one', v:UH.P[0] * UH.U[2], lab:'Forgot to add the second pulse in the convolution', msg:'The second hour’s rain adds its own lagged response: 1 × U₁.'}],
     hint:'2 × 40 + 1 × 10.'},
    {type:'num', key:'wr_uhPk', title:'Peak streamflow', unit:'m³/s',
     prompt:'What is the peak streamflow, including baseflow?',
     eq:'Q<sub>peak</sub> = max(DR) + baseflow', answer:UH_PK + UH.bf, rel:0.01,
     traps:[{id:'wr_uhPknb', v:UH_PK, lab:'Left baseflow out of the streamflow hydrograph', msg:'Streamflow = direct runoff + baseflow.'}],
     hint:'Check t = 2 and t = 3.'},
    {type:'choice', key:'wr_uhLin', title:'The key assumption',
     prompt:'Why can you scale and add unit hydrographs like this?',
     options:[
      {t:'The UH method assumes the catchment responds linearly and time-invariantly', r:'ok', msg:'Right. Double the excess rain, double the runoff; same shape every time.'},
      {t:'Because baseflow is constant', r:'bad', lab:'Confused baseflow with UH linearity', msg:'Baseflow is added separately.'},
      {t:'Because infiltration is zero', r:'bad', lab:'Thought the UH assumes no infiltration', msg:'The UH works with excess rain, after losses.'}]}],
   debrief:`Direct runoff peaks at ${fmt(UH_PK)} m³/s at hour ${UH_TPK}, so the stream peaks at ${fmt(UH_PK + UH.bf)} m³/s. The new culverts are sized for it.`},

  // ===== 5. Groundwater =====
  {id:17, ch:'gw', art:'aquifer', name:'How far will the water table fall?', tag:'Calculation',
   tagline:'Porosity and specific yield',
   brief:`Back to the aquifer. The authority plans to pump ${SY.V} million m³ over ${SY.A} km² of unconfined aquifer with specific yield ${SY.Sy}. In the lab, a ${SY.Vt} cm³ core of the sand dries to ${SY.Md} g (solids density ${SY.Gs} g/cm³).`,
   facts:[[`${SY.V} Mm³`,'pumped'],[`${SY.A} km²`,'area'],[`S_y = ${SY.Sy}`,'specific yield']],
   steps:[
    {type:'num', key:'wr_syN', title:'Porosity', unit:'(–)',
     prompt:'What is the porosity of the sand?',
     eq:'n = 1 − V<sub>s</sub>/V = 1 − (M<sub>d</sub>/ρ<sub>s</sub>)/V', answer:SY_N, abs:0.002,
     traps:[{id:'wr_syNs', v:1 - SY_N, abs:0.002, lab:'Gave the solids fraction instead of porosity', msg:'Porosity is the voids fraction: 1 − V_s/V.'}],
     hint:'V_s = 425 / 2.65 = 160 cm³.'},
    {type:'num', key:'wr_syDD', title:'Average drawdown', unit:'m',
     prompt:'What is the average drop in the water table?',
     eq:'Δh = V / (A S<sub>y</sub>)', answer:SY_DD, rel:0.01,
     traps:[{id:'wr_syDDn', v:SY.V * 1e6 / (SY.A * 1e6 * SY_N), abs:0.005, lab:'Used porosity instead of specific yield for drawdown', msg:'Not all pore water drains. Use S_y.'},
            {id:'wr_syDDx', v:SY.V * 1e6 * SY.Sy / (SY.A * 1e6), abs:0.005, lab:'Multiplied by specific yield instead of dividing', msg:'Each metre of drawdown releases S_y m³ per m², so divide.'}],
     hint:'25 × 10⁶ / (150 × 10⁶ × 0.25).'},
    {type:'choice', key:'wr_syWhy', title:'Why not porosity?',
     prompt:'Why is specific yield less than porosity?',
     options:[
      {t:'Some water is held on grains by surface tension (specific retention)', r:'ok', msg:'Right. n = S_y + S_r.'},
      {t:'Specific yield includes the solids', r:'bad', lab:'Thought specific yield includes solids', msg:'Both are fractions of total volume taken by water.'},
      {t:'They are always equal in sand', r:'bad', lab:'Thought specific yield equals porosity', msg:'Even sand retains some water.'}]}],
   debrief:`n = ${f2(SY_N)}, but only S<sub>y</sub> = ${SY.Sy} drains. The water table would fall about ${f2(SY_DD)} m on average.`},

  {id:18, ch:'gw', art:'permeameter', name:'The permeameter test', tag:'Lab',
   tagline:'Darcy’s law and transmissivity',
   brief:`A constant-head permeameter test on the aquifer sand: length ${DK.L} cm, diameter ${DK.D} cm, head difference ${DK.dh} cm. In ${DK.t} minutes it collects ${DK.vol} mL. The aquifer is ${DK.b} m thick.`,
   facts:[[`${DK.L} × ${DK.D} cm`,'sample L × D'],[`${DK.dh} cm`,'head difference'],[`${DK.vol} mL / ${DK.t} min`,'collected']],
   steps:[
    {type:'num', key:'wr_dkK', title:'Hydraulic conductivity', unit:'cm/s',
     prompt:'What is the hydraulic conductivity?',
     eq:'K = Q L / (A Δh)', answer:DK_K, rel:0.01,
     traps:[{id:'wr_dkKmin', v:DK.vol / DK.t * DK.L / (DK_A * DK.dh), abs:1e-5, lab:'Used minutes instead of seconds for flow rate', msg:'Q = 45 mL / 180 s.'},
            {id:'wr_dkKinv', v:DK_Q * DK.dh / (DK_A * DK.L), abs:1e-5, lab:'Swapped L and Δh in Darcy’s law', msg:'The gradient is Δh / L.'}],
     hint:'Q = 0.25 mL/s; A = 28.3 cm².'},
    {type:'num', key:'wr_dkT', title:'Transmissivity', unit:'m²/d',
     prompt:'What is the aquifer transmissivity?',
     eq:'T = K b  (K in m/d)', answer:DK_T, rel:0.01,
     traps:[{id:'wr_dkTu', v:DK_K * DK.b, abs:0.01, lab:'Skipped the K unit conversion for transmissivity', msg:'Convert cm/s to m/d first (× 864).'}],
     hint:'K = 0.0271 cm/s ≈ 23.4 m/d.'},
    {type:'choice', key:'wr_dkV', title:'How fast does it really move?',
     prompt:'Darcy flux q = K i. How does the actual speed of water through the pores compare?',
     options:[
      {t:'It’s faster: v = q / n, because water only flows through the pores', r:'ok', msg:'Right. The seepage velocity matters for contaminant travel times.'},
      {t:'It’s the same as q', r:'bad', lab:'Confused Darcy flux with seepage velocity', msg:'q is per total area; water only moves through the pore area.'},
      {t:'It’s slower: v = q × n', r:'bad', lab:'Multiplied Darcy flux by porosity', msg:'Divide by n.'}]}],
   debrief:`K ≈ ${(DK_K).toFixed(4)} cm/s (${f1(DK_KMD)} m/d) and T ≈ ${fmt(DK_T)} m²/d: a productive sand aquifer.`},

  {id:19, ch:'gw', art:'dupuit', name:'Canal to wadi seepage', tag:'Calculation',
   tagline:'Dupuit unconfined flow',
   brief:`An irrigation canal runs parallel to a wadi ${DU.L} m away. Water levels above the bedrock are ${DU.h1} m in the canal and ${DU.h2} m in the wadi. K = ${DU.K} m/d. The canal is ${fmt(DU.len)} m long.`,
   facts:[[`${DU.h1} / ${DU.h2} m`,'heads above bedrock'],[`${DU.L} m`,'distance'],[`K = ${DU.K} m/d`,'conductivity']],
   steps:[
    {type:'num', key:'wr_duQ', title:'Seepage per metre', unit:'m²/d',
     prompt:'How much water seeps per metre length of canal?',
     eq:'q = K (h<sub>1</sub>² − h<sub>2</sub>²) / (2L)', answer:DU_Q, rel:0.01,
     traps:[{id:'wr_duQ2', v:DU.K * (DU.h1 ** 2 - DU.h2 ** 2) / DU.L, lab:'Forgot the 2 in the Dupuit equation', msg:'q = K(h₁² − h₂²) / 2L.'},
            {id:'wr_duQlin', v:DU.K * (DU.h1 - DU.h2) / DU.L, lab:'Used a linear head difference in unconfined flow', msg:'For an unconfined aquifer, the saturated thickness changes: use h².'}],
     hint:'169 − 110.25 = 58.75.'},
    {type:'num', key:'wr_duQT', title:'Total loss', unit:'m³/d',
     prompt:'What is the total seepage along the canal?',
     eq:'Q = q × length', answer:DU_QT, rel:0.01,
     traps:[{id:'wr_duQTkm', v:DU_Q, abs:0.01, lab:'Forgot to multiply by canal length', msg:'q is per metre. Multiply by 1000 m.'}],
     hint:'1.47 × 1000.'}],
   debrief:`About ${fmt(DU_QT)} m³/d leaks from the canal toward the wadi. Lining it would save water for the farms.`},

  {id:20, ch:'gw', art:'well', name:'The pumping test', tag:'Field test',
   tagline:'Thiem’s equation',
   brief:`A test well in the confined aquifer pumps ${fmt(TM.Q)} m³/d until steady. Observation wells at ${TM.r1} m and ${TM.r2} m show drawdowns of ${TM.s1} m and ${TM.s2} m. The aquifer is ${TM.b} m thick.`,
   facts:[[`${fmt(TM.Q)} m³/d`,'pumping rate'],[`${TM.r1} / ${TM.r2} m`,'observation wells'],[`${TM.s1} / ${TM.s2} m`,'drawdowns']],
   steps:[
    {type:'num', key:'wr_tmT', title:'Transmissivity', unit:'m²/d',
     prompt:'What transmissivity does the test give?',
     eq:'T = Q ln(r<sub>2</sub>/r<sub>1</sub>) / (2π (s<sub>1</sub> − s<sub>2</sub>))', answer:TM_T, rel:0.01,
     traps:[{id:'wr_tmTlog', v:TM.Q * Math.log10(TM.r2 / TM.r1) / (2 * Math.PI * (TM.s1 - TM.s2)), lab:'Used log10 instead of ln in Thiem’s equation', msg:'Thiem uses the natural log.'},
            {id:'wr_tmTs', v:TM.Q * Math.log(TM.r2 / TM.r1) / (2 * Math.PI * TM.s1), lab:'Used one drawdown instead of the difference', msg:'Use s₁ − s₂ between the two observation wells.'}],
     hint:'ln(5) = 1.609; Δs = 1.8 m.'},
    {type:'num', key:'wr_tmK', title:'Hydraulic conductivity', unit:'m/d',
     prompt:'What is the hydraulic conductivity?',
     eq:'K = T / b', answer:TM_K, rel:0.01,
     traps:[{id:'wr_tmKx', v:TM_T * TM.b, lab:'Multiplied transmissivity by thickness', msg:'T = Kb, so K = T / b.'}],
     hint:'569 / 25.'},
    {type:'choice', key:'wr_tmAss', title:'Thiem’s assumptions',
     prompt:'Which condition must hold for Thiem’s equation?',
     options:[
      {t:'Steady state: drawdown no longer changing with time', r:'ok', msg:'Right. Before equilibrium, use an unsteady method such as Theis.'},
      {t:'The well must be pumped intermittently', r:'bad', lab:'Thought Thiem needs intermittent pumping', msg:'Constant pumping until steady.'},
      {t:'The aquifer must be layered and anisotropic', r:'bad', lab:'Reversed Thiem’s homogeneity assumption', msg:'It assumes a homogeneous, isotropic aquifer.'}]}],
   debrief:`T ≈ ${fmt(TM_T)} m²/d and K ≈ ${f1(TM_K)} m/d, consistent with the lab test. The wellfield design can go ahead.`},

  // ===== 6. Open channels =====
  {id:21, ch:'open', art:'trapezoid', name:'The main irrigation canal', tag:'Calculation',
   tagline:'Manning’s equation',
   brief:`The main canal is a concrete trapezoid: bottom width ${MN.b} m, depth ${MN.y} m, side slopes ${MN.z}H:1V, n = ${MN.n}, bed slope ${MN.S}.`,
   facts:[[`b = ${MN.b} m, y = ${MN.y} m`,'section'],[`${MN.z}:1`,'side slopes'],[`n = ${MN.n}, S = ${MN.S}`,'Manning']],
   steps:[
    {type:'num', key:'wr_mnA', title:'Flow area', unit:'m²',
     prompt:'What is the flow area?',
     eq:'A = (b + zy) y', answer:MN_A, rel:0.01,
     traps:[{id:'wr_mnArect', v:MN.b * MN.y, lab:'Ignored the side slopes in trapezoid area', msg:'Add the two triangles: zy².'}],
     hint:'(2 + 2 × 1) × 1.'},
    {type:'num', key:'wr_mnR', title:'Hydraulic radius', unit:'m',
     prompt:'What is the hydraulic radius?',
     eq:'R = A / P,  P = b + 2y√(1+z²)', answer:MN_R, rel:0.01,
     traps:[{id:'wr_mnRtop', v:MN_A / (MN.b + 2 * MN.z * MN.y + 2 * MN.y * Math.sqrt(1 + MN.z ** 2)), lab:'Included the free surface in the wetted perimeter', msg:'The water surface isn’t wetted. P = bottom + two sloping sides.'}],
     hint:'P = 2 + 2√5 = 6.47 m.'},
    {type:'num', key:'wr_mnQ', title:'Discharge', unit:'m³/s',
     prompt:'What discharge does the canal carry at normal depth?',
     eq:'Q = (1/n) A R<sup>2/3</sup> S<sup>1/2</sup>', answer:MN_Q, rel:0.01,
     traps:[{id:'wr_mnQus', v:1.49 * MN_Q, lab:'Used the US 1.49 factor in SI Manning', msg:'In SI units the factor is 1.0.'}],
     hint:'R^(2/3) = 0.726.'}],
   debrief:`A = ${f1(MN_A)} m², R = ${f3(MN_R)} m and Q ≈ ${f2(MN_Q)} m³/s: enough for the first farms.`},

  {id:22, ch:'open', art:'bestsection', name:'The most economical channel', tag:'Design',
   tagline:'Best hydraulic rectangle',
   brief:`A branch canal must carry ${BS.Q} m³/s on a slope of ${BS.S} with n = ${BS.n}. Salma wants the cheapest rectangular section: the one with the smallest wetted perimeter for its area.`,
   facts:[[`${BS.Q} m³/s`,'design flow'],[`S = ${BS.S}`,'slope'],['b = 2y','best rectangle']],
   steps:[
    {type:'num', key:'wr_bsY', title:'Depth', unit:'m',
     prompt:'What depth does the best rectangular section need?',
     eq:'Q = (1/n)(2y²)(y/2)<sup>2/3</sup> S<sup>1/2</sup>', answer:BS_Y, rel:0.01,
     traps:[{id:'wr_bsYR', v:Math.pow(BS.Q * BS.n / (2 * Math.sqrt(BS.S)), 3 / 8), lab:'Took R = y instead of y/2 for the best rectangle', msg:'For b = 2y: A = 2y², P = 4y, R = y/2.'}],
     hint:'y^(8/3) = Q n / (2 × 0.63 × 0.04).'},
    {type:'num', key:'wr_bsB', title:'Width', unit:'m',
     prompt:'What width should the channel be?',
     eq:'b = 2y', answer:BS_B, rel:0.01,
     traps:[{id:'wr_bsBy', v:BS_Y, abs:0.005, lab:'Set width equal to depth for best rectangle', msg:'The best rectangle is twice as wide as it is deep.'}],
     hint:'2 × 0.908.'},
    {type:'choice', key:'wr_bsWhy', title:'Why “best”?',
     prompt:'What makes this section the best hydraulic section?',
     options:[
      {t:'Least wetted perimeter for the area, so least lining and least friction', r:'ok', msg:'Right. For any shape, the best section is half a hexagon or, for rectangles, b = 2y.'},
      {t:'It has the deepest flow', r:'bad', lab:'Thought deepest is best hydraulically', msg:'It’s about perimeter, not depth.'},
      {t:'It always gives critical flow', r:'bad', lab:'Linked best section to critical flow', msg:'The best section says nothing about Froude number.'}]}],
   debrief:`${f2(BS_B)} m wide and ${f2(BS_Y)} m deep. Add freeboard and it’s ready for the contractor.`},

  {id:23, ch:'open', art:'specenergy', name:'Over the hump', tag:'Calculation',
   tagline:'Specific energy and critical depth',
   brief:`A ${SE.b} m wide rectangular channel carries ${SE.Q} m³/s at a depth of ${SE.y} m. A road crossing will raise the bed. How high can it go before the flow chokes?`,
   facts:[[`b = ${SE.b} m`,'width'],[`Q = ${SE.Q} m³/s`,'flow'],[`y = ${SE.y} m`,'upstream depth']],
   steps:[
    {type:'num', key:'wr_seYc', title:'Critical depth', unit:'m',
     prompt:'What is the critical depth?',
     eq:'y<sub>c</sub> = (q²/g)<sup>1/3</sup>', answer:SE_YC, rel:0.01,
     traps:[{id:'wr_seYcQ', v:Math.cbrt(SE.Q ** 2 / G), lab:'Used Q instead of q per unit width for critical depth', msg:'Use q = Q/b = 3 m²/s.'}],
     hint:'q = 12 / 4 = 3 m²/s.'},
    {type:'num', key:'wr_seFr', title:'Froude number downstream', unit:'(–)',
     prompt:'Downstream of a gate, the depth is 0.6 m. What is the Froude number there?',
     eq:'Fr = V / √(gy)', answer:SE_FR, rel:0.01,
     traps:[{id:'wr_seFrsq', v:SE_FR ** 2, lab:'Gave Fr² instead of Fr', msg:'Take the square root of gy, not just gy.'}],
     hint:'V = 3 / 0.6 = 5 m/s.'},
    {type:'num', key:'wr_seDz', title:'Largest bed rise', unit:'m',
     prompt:'Back upstream (y = 2 m), what is the largest bed rise without choking?',
     eq:'Δz<sub>max</sub> = E<sub>1</sub> − E<sub>c</sub>,  E<sub>c</sub> = 1.5 y<sub>c</sub>', answer:SE_DZ, rel:0.01,
     traps:[{id:'wr_seDzy', v:SE.y - SE_YC, lab:'Subtracted depths instead of specific energies', msg:'Compare energies: E₁ = y + V²/2g and E_c = 1.5 y_c.'}],
     hint:'E₁ = 2 + 0.75²/19.62 = 2.115 m.'}],
   debrief:`y<sub>c</sub> = ${f2(SE_YC)} m. The bed can rise up to ${f2(SE_DZ)} m; any higher and the water backs up upstream.`},

  {id:24, ch:'open', art:'profiles', name:'Reading the water surface', tag:'Concepts',
   tagline:'Gradually varied flow profiles',
   brief:`A long canal carries q = ${GV.q} m²/s with a normal depth of ${GV.yn} m. A check structure holds the water at ${GV.ydam} m upstream of it.`,
   facts:[[`${GV.q} m²/s`,'unit discharge'],[`y_n = ${GV.yn} m`,'normal depth'],[`${GV.ydam} m`,'depth at the check']],
   steps:[
    {type:'num', key:'wr_gvYc', title:'Critical depth', unit:'m',
     prompt:'What is the critical depth?',
     eq:'y<sub>c</sub> = (q²/g)<sup>1/3</sup>', answer:GV_YC, rel:0.01,
     traps:[{id:'wr_gvYcsq', v:Math.sqrt(GV.q ** 2 / G), lab:'Used a square root instead of a cube root for critical depth', msg:'y_c = (q²/g)^(1/3).'}],
     hint:'(4 / 9.81)^(1/3).'},
    {type:'choice', key:'wr_gvSlope', title:'Mild or steep?',
     prompt:'Is the canal slope mild or steep?',
     options:[
      {t:'Mild: y_n > y_c', r:'ok', msg:'Right. Normal flow is subcritical.'},
      {t:'Steep: y_n > y_c', r:'bad', lab:'Reversed the mild and steep slope criteria', msg:'Steep means y_n < y_c.'},
      {t:'Critical: y_n = y_c', r:'bad', lab:'Misclassified the slope as critical', msg:'1.2 m is clearly above 0.74 m.'}]},
    {type:'match', key:'wr_gvMatch', title:'Name the profile',
     prompt:'Match each situation to its water surface profile.',
     choices:['M1','M2','S3','H2'],
     items:[
      {t:'Backwater behind a check structure on a mild slope', ans:'M1'},
      {t:'Drawdown approaching a free overfall on a mild slope', ans:'M2'},
      {t:'Below a sluice gate on a steep slope, depth under y_n', ans:'S3'},
      {t:'Drawdown to a free fall in a horizontal channel', ans:'H2'}],
     okMsg:'All matched.',
     lab:'Misclassified gradually varied flow profiles'}],
   debrief:`y<sub>c</sub> = ${f2(GV_YC)} m, so the slope is mild, and the 2 m depth at the check makes an M1 backwater curve. The direct step method gives how far upstream it reaches.`},

  {id:25, ch:'open', art:'jump', name:'The spillway at Wadi Saif dam', tag:'Finale',
   tagline:'Tame the jet with a hydraulic jump',
   brief:`The last piece: a small recharge dam in the wadi. In a flood, ${HJ.q} m³/s per metre of width rushes down the spillway and enters the horizontal stilling basin at ${HJ.V1} m/s. The basin must force a hydraulic jump.`,
   facts:[[`${HJ.q} m²/s`,'unit discharge'],[`${HJ.V1} m/s`,'entry velocity'],['jump','energy dissipator']],
   steps:[
    {type:'num', key:'wr_hjY1', title:'Entry depth', unit:'m',
     prompt:'What is the depth entering the basin?',
     eq:'y<sub>1</sub> = q / V<sub>1</sub>', answer:HJ_Y1, abs:0.001,
     traps:[{id:'wr_hjY1x', v:HJ.q * HJ.V1, abs:0.01, lab:'Multiplied q by velocity to get depth', msg:'q = V y, so y = q / V.'}],
     hint:'12 / 20.'},
    {type:'num', key:'wr_hjF1', title:'Froude number', unit:'(–)',
     prompt:'What is the Froude number entering the basin?',
     eq:'Fr<sub>1</sub> = V<sub>1</sub> / √(g y<sub>1</sub>)', answer:HJ_F1, rel:0.01,
     traps:[{id:'wr_hjF1g', v:HJ.V1 / Math.sqrt(HJ_Y1), lab:'Left g out of the Froude number', msg:'Fr = V / √(gy).'}],
     hint:'√(9.81 × 0.6) = 2.43.'},
    {type:'num', key:'wr_hjY2', title:'Sequent depth', unit:'m',
     prompt:'What tailwater depth is needed for the jump to form at the toe?',
     eq:'y<sub>2</sub> = (y<sub>1</sub>/2)(√(1 + 8Fr<sub>1</sub>²) − 1)', answer:HJ_Y2, rel:0.01,
     traps:[{id:'wr_hjY2nh', v:HJ_Y1 * (Math.sqrt(1 + 8 * HJ_F1 ** 2) - 1), lab:'Forgot the ½ in the sequent depth equation', msg:'y₂ = (y₁/2)(√(1 + 8Fr²) − 1).'}],
     hint:'√(1 + 8 × 68) = 23.3.'},
    {type:'num', key:'wr_hjDE', title:'Energy dissipated', unit:'m',
     prompt:'How much head does the jump dissipate?',
     eq:'ΔE = (y<sub>2</sub> − y<sub>1</sub>)³ / (4 y<sub>1</sub> y<sub>2</sub>)', answer:HJ_DE, rel:0.01,
     traps:[{id:'wr_hjDEd', v:HJ_Y2 - HJ_Y1, abs:0.01, lab:'Took the depth change as the jump head loss', msg:'Use ΔE = (y₂ − y₁)³ / 4y₁y₂.'}],
     hint:'6.1³ / (4 × 0.6 × 6.7).'}],
   debrief:`Fr₁ = ${f1(HJ_F1)}: a strong jump. The basin needs about ${f1(HJ_Y2)} m of tailwater and takes out ${f1(HJ_DE)} m of head, so the wadi bed downstream is safe. Water now reaches Wadi Saif from pipes, wells and the wadi itself. Salma: “That’s the whole system. Well done, engineer.”`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const water = (x, y, w, h, o = 0.35) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--cold)" opacity="${o}"/>`;
const ground = (y = 130) => `<rect x="0" y="${y}" width="360" height="${150 - y}" fill="var(--hot-soft)"/>`;
const axes = (x0, y0, w, h, xl, yl) => `<line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}" stroke="var(--ink)"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h}" stroke="var(--ink)"/><text x="${x0 + w - 50}" y="${y0 + 14}" class="svgmuted">${xl}</text><text x="${x0 + 4}" y="${y0 - h + 4}" class="svgmuted">${yl}</text>`;
const tank = (x, y, w, h, lvl) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--ink)" stroke-width="2"/>${water(x + 2, y + h - lvl, w - 4, lvl - 2)}`;

const ART = {
  balance(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Basin water balance">
    ${ground(100)}<rect x="0" y="118" width="360" height="32" fill="var(--cold)" opacity="0.3"/><text x="270" y="140" class="svgmuted">aquifer</text>
    ${arrow(60, 10, 60, 92, 'var(--cold)', 3)}<text x="68" y="40" class="svgtext">P</text>${arrow(140, 92, 140, 14, 'var(--hot)', 3)}<text x="148" y="40" class="svgtext">ET</text>
    ${arrow(200, 96, 260, 96, 'var(--cold)', 2)}<text x="210" y="90" class="svgmuted">runoff</text><rect x="300" y="60" width="8" height="70" fill="var(--ink)"/>${arrow(304, 120, 304, 52, 'var(--hot)', 2)}<text x="280" y="50" class="svgmuted">pumping</text></svg>`; },
  options(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Desalination plant, drip line and reuse">
    <rect x="20" y="60" width="90" height="60" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="28" y="56" class="svgtext">desal</text>${water(0, 120, 120, 20)}
    <line x1="140" y1="110" x2="240" y2="110" stroke="var(--ink)" stroke-width="3"/>${[155, 180, 205, 230].map(x => `<circle cx="${x}" cy="116" r="3" fill="var(--cold)"/><path d="M${x} 108 q-6 -16 0 -26 q6 10 0 26" fill="var(--hot)" opacity="0.6"/>`).join('')}<text x="160" y="140" class="svgmuted">drip</text>
    <path d="M300 60 a20 20 0 1 1 -1 0" fill="none" stroke="var(--cold)" stroke-width="3"/>${arrow(318, 68, 312, 60, 'var(--cold)', 2)}<text x="284" y="110" class="svgmuted">reuse</text></svg>`; },
  reducer(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pipe reducer">
    <path d="M20 40 H150 L200 60 H340 V90 H200 L150 110 H20 Z" fill="var(--cold)" opacity="0.3" stroke="var(--ink)" stroke-width="2"/>
    ${arrow(40, 75, 110, 75, 'var(--cold)', 3)}${arrow(220, 75, 330, 75, 'var(--cold)', 3)}<text x="50" y="30" class="svgtext">300 mm</text><text x="230" y="50" class="svgtext">150 mm</text>
    <text x="80" y="134" class="svgmuted">V₁ small, p₁ high</text><text x="220" y="134" class="svgmuted">V₂ big, p₂ low</text></svg>`; },
  reynolds(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two tubes joining into one">
    <path d="M20 40 L150 70 M20 110 L150 80" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><path d="M150 75 H340" stroke="var(--ink)" stroke-width="10"/>
    <path d="M160 75 H330" stroke="var(--cold)" stroke-width="2"/><text x="20" y="30" class="svgtext">A: 3 mL/s</text><text x="20" y="134" class="svgtext">B: ?</text><text x="240" y="60" class="svgtext">C: Re ≤ 2000</text></svg>`; },
  pipeline(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Long pipeline with sloping energy line">
    ${ground(110)}<rect x="10" y="94" width="340" height="12" fill="var(--muted)" opacity="0.6"/>
    <line x1="10" y1="24" x2="350" y2="70" stroke="var(--hot)" stroke-width="2"/><text x="250" y="50" class="svgmuted">EGL</text><line x1="10" y1="34" x2="350" y2="80" stroke="var(--cold)" stroke-width="2" stroke-dasharray="5 4"/><text x="250" y="90" class="svgmuted">HGL</text>
    <text x="30" y="140" class="svgmuted">h_f = f (L/D) V²/2g</text></svg>`; },
  reservoirs(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two tanks connected by a pipe with fittings">
    ${tank(10, 20, 80, 70, 60)}${tank(270, 50, 80, 80, 44)}<path d="M90 80 H150 V110 H230 V100 H270" fill="none" stroke="var(--ink)" stroke-width="5"/>
    <circle cx="190" cy="110" r="7" fill="var(--hot)"/><text x="176" y="134" class="svgmuted">valve</text><line x1="90" y1="32" x2="270" y2="32" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="90" y1="88" x2="270" y2="88" stroke="var(--line)" stroke-dasharray="4 3"/>
    ${arrow(240, 34, 240, 86, 'var(--hot)', 2)}<text x="200" y="64" class="svgtext">Δz</text></svg>`; },
  parallel(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Two pipes in parallel">
    <path d="M10 75 H80 M280 75 H350" stroke="var(--ink)" stroke-width="6"/><path d="M80 75 Q180 10 280 75" fill="none" stroke="var(--ink)" stroke-width="7"/><path d="M80 75 Q180 140 280 75" fill="none" stroke="var(--ink)" stroke-width="4"/>
    <text x="150" y="30" class="svgtext">1: 500 m, 300 mm</text><text x="150" y="132" class="svgtext">2: 800 m, 250 mm</text><circle cx="80" cy="75" r="5" fill="var(--hot)"/><circle cx="280" cy="75" r="5" fill="var(--hot)"/></svg>`; },
  loop(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Three-pipe loop">
    <path d="M90 120 L180 25 L270 120 Z" fill="none" stroke="var(--ink)" stroke-width="4"/>${[[90, 120, 'A'], [180, 25, 'B'], [270, 120, 'C']].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="7" fill="var(--hot)"/><text x="${x - 20}" y="${y + 4}" class="svgtext">${t}</text>`).join('')}
    <path d="M160 90 a22 22 0 1 1 30 0" fill="none" stroke="var(--cold)" stroke-width="2"/>${arrow(186, 92, 192, 88, 'var(--cold)', 2)}<text x="300" y="60" class="svgmuted">clockwise +</text></svg>`; },
  pumpset(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pump and motor">
    <circle cx="140" cy="90" r="34" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/><rect x="190" y="74" width="80" height="34" rx="4" fill="var(--muted)" opacity="0.6" stroke="var(--ink)"/><text x="206" y="96" class="svgtext">motor</text>
    <path d="M20 100 H106 M140 56 V20 H340" stroke="var(--ink)" stroke-width="6" fill="none"/>${arrow(30, 112, 90, 112, 'var(--cold)', 2)}${arrow(200, 34, 320, 34, 'var(--cold)', 2)}<text x="220" y="140" class="svgmuted">η = P_w / P_in</text></svg>`; },
  curves(){ const X = q => 40 + q * 2000, Y = h => 130 - h * 2.4;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Pump and system curves crossing">
    ${axes(40, 130, 300, 120, 'Q (m³/s)', 'H (m)')}
    <path d="M${Array.from({length:31}, (_, i) => { const q = i * 0.005; return `${X(q)} ${Y(SC.Hs + SC.Ks * q * q)}`; }).join(' L')}" fill="none" stroke="var(--cold)" stroke-width="3"/>
    <path d="M${Array.from({length:31}, (_, i) => { const q = i * 0.005; return `${X(q)} ${Y(Math.max(0, SC.H0 - SC.Kp * q * q))}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <circle cx="${X(SC_Q)}" cy="${Y(SC_H)}" r="5" fill="var(--ink)"/><text x="${X(SC_Q) - 60}" y="${Y(SC_H) + 22}" class="svgtext">operating point</text><text x="${X(0.07)}" y="${Y(SC.H0 - SC.Kp * 0.0049) - 8}" class="svgmuted">pump</text><text x="${X(0.04)}" y="${Y(SC.Hs + SC.Ks * 0.0016) + 16}" class="svgmuted">system</text></svg>`; },
  npsh(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pump above a sump">
    ${water(20, 110, 200, 30, 0.45)}<path d="M120 130 V50 H180" stroke="var(--ink)" stroke-width="6" fill="none"/><circle cx="200" cy="50" r="20" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    ${arrow(250, 108, 250, 52, 'var(--hot)', 2)}<text x="258" y="84" class="svgtext">z_max?</text>${[0, 1, 2].map(i => `<circle cx="${130 + i * 12}" cy="${56 + i * 4}" r="3" fill="none" stroke="var(--cold)"/>`).join('')}<text x="30" y="30" class="svgmuted">30 °C: p_v = 4.24 kPa</text></svg>`; },
  impellers(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Radial, mixed and axial impellers">
    ${['radial', 'mixed', 'axial'].map((t, i) => { const x = 60 + i * 120; return `<circle cx="${x}" cy="70" r="34" fill="none" stroke="var(--ink)" stroke-width="2"/>${i === 0 ? arrow(x, 70, x + 40, 70, 'var(--cold)', 2) : i === 1 ? arrow(x, 70, x + 30, 40, 'var(--cold)', 2) : arrow(x, 70, x, 24, 'var(--cold)', 2)}<text x="${x - 20}" y="130" class="svgtext">${t}</text>`; }).join('')}
    <text x="40" y="146" class="svgmuted">low Ns → high Ns</text></svg>`; },
  thiessen(){ const pts = [[80, 50, 'A'], [190, 80, 'B'], [110, 120, 'C'], [300, 40, 'D']];
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Thiessen polygons over a catchment">
    <path d="M30 20 L330 14 L340 140 L20 140 Z" fill="var(--cold)" opacity="0.15" stroke="var(--ink)" stroke-width="2"/>
    <path d="M30 88 L150 92 L250 14 M150 92 L150 140 M250 14 L270 140" fill="none" stroke="var(--hot)" stroke-dasharray="5 4"/>
    ${pts.map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--ink)"/><text x="${x + 8}" y="${y + 4}" class="svgtext">${t}</text>`).join('')}</svg>`; },
  horton(){ const X = t => 40 + t * 150, Y = f => 130 - f * 0.75;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Horton infiltration decay curve">
    ${axes(40, 130, 300, 120, 't (h)', 'f (mm/h)')}<path d="M${Array.from({length:41}, (_, i) => { const t = i * 0.05; return `${X(t)} ${Y(HO.fc + (HO.f0 - HO.fc) * Math.exp(-HO.k * t))}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="40" y1="${Y(HO.i)}" x2="340" y2="${Y(HO.i)}" stroke="var(--cold)" stroke-dasharray="5 4"/><text x="250" y="${Y(HO.i) - 4}" class="svgmuted">rain 60 mm/h</text><line x1="40" y1="${Y(HO.fc)}" x2="340" y2="${Y(HO.fc)}" stroke="var(--line)"/><text x="300" y="${Y(HO.fc) + 12}" class="svgmuted">f_c</text></svg>`; },
  rational(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Town in a desert catchment draining to an outlet">
    <path d="M20 20 Q180 -10 340 20 L200 140 L160 140 Z" fill="var(--hot-soft)" stroke="var(--ink)"/>${[[120, 40], [150, 60], [180, 44], [210, 64], [170, 84]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="14" fill="var(--muted)"/>`).join('')}
    ${arrow(180, 100, 180, 138, 'var(--cold)', 3)}<text x="190" y="130" class="svgtext">Q = 0.278 CiA</text>${[60, 90, 260, 290].map(x => `<line x1="${x}" y1="4" x2="${x - 6}" y2="16" stroke="var(--cold)" stroke-width="2"/>`).join('')}</svg>`; },
  unithydro(){ const X = t => 50 + t * 40, Y = q => 130 - q;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Unit hydrograph and storm hydrograph">
    ${axes(50, 130, 290, 120, 't (h)', 'Q')}<path d="M${UH.U.map((u, t) => `${X(t)} ${Y(u)}`).join(' L')}" fill="none" stroke="var(--cold)" stroke-width="2" stroke-dasharray="5 3"/>
    <path d="M${UH_DR.map((q, t) => `${X(t)} ${Y(q + UH.bf)}`).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>${UH.P.map((p, i) => `<rect x="${X(i) + 4}" y="20" width="32" height="${p * 10}" fill="var(--cold)" opacity="0.6"/>`).join('')}
    <text x="230" y="60" class="svgmuted">storm hydrograph</text></svg>`; },
  aquifer(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Water table falling in an unconfined aquifer">
    ${ground(30)}<rect x="0" y="70" width="360" height="80" fill="var(--cold)" opacity="0.3"/><line x1="0" y1="70" x2="360" y2="70" stroke="var(--cold)" stroke-width="2"/><line x1="0" y1="90" x2="360" y2="90" stroke="var(--cold)" stroke-width="2" stroke-dasharray="6 4"/>
    ${arrow(320, 72, 320, 88, 'var(--hot)', 2)}<text x="250" y="84" class="svgtext">Δh</text>${[60, 140, 220].map(x => `<rect x="${x}" y="20" width="6" height="100" fill="var(--ink)"/>`).join('')}<text x="20" y="140" class="svgmuted">S_y = 0.25</text></svg>`; },
  permeameter(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Constant head permeameter">
    ${tank(30, 10, 60, 40, 30)}<path d="M60 50 V60 H150" stroke="var(--ink)" stroke-width="3" fill="none"/><rect x="150" y="50" width="100" height="24" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M250 62 H290 V100" stroke="var(--ink)" stroke-width="3" fill="none"/>${tank(270, 100, 40, 40, 16)}<line x1="90" y1="24" x2="330" y2="24" stroke="var(--line)" stroke-dasharray="4 3"/><line x1="250" y1="62" x2="330" y2="62" stroke="var(--line)" stroke-dasharray="4 3"/>
    ${arrow(324, 26, 324, 60, 'var(--hot)', 2)}<text x="300" y="46" class="svgtext">Δh</text><text x="170" y="92" class="svgmuted">L = 50 cm</text></svg>`; },
  dupuit(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Dupuit seepage between canal and wadi">
    <rect x="0" y="130" width="360" height="20" fill="var(--muted)" opacity="0.6"/><rect x="40" y="30" width="280" height="100" fill="var(--hot-soft)"/>${water(0, 30, 40, 100, 0.5)}${water(320, 50, 40, 80, 0.5)}
    <path d="M40 30 Q200 36 320 50" fill="none" stroke="var(--cold)" stroke-width="2"/><text x="4" y="24" class="svgtext">canal 13 m</text><text x="280" y="44" class="svgtext">wadi 10.5 m</text>${arrow(120, 90, 240, 96, 'var(--cold)', 2)}</svg>`; },
  well(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Pumping well with cone of depression">
    ${ground(20)}<rect x="0" y="100" width="360" height="30" fill="var(--cold)" opacity="0.3"/><rect x="0" y="90" width="360" height="10" fill="var(--muted)"/><rect x="0" y="130" width="360" height="20" fill="var(--muted)"/>
    <path d="M10 40 Q140 44 172 80 M188 80 Q220 44 350 40" fill="none" stroke="var(--cold)" stroke-width="2"/><rect x="174" y="10" width="12" height="120" fill="var(--ink)"/>
    <rect x="236" y="20" width="4" height="80" fill="var(--ink)"/><rect x="306" y="20" width="4" height="80" fill="var(--ink)"/><text x="226" y="16" class="svgmuted">20 m</text><text x="296" y="16" class="svgmuted">100 m</text></svg>`; },
  trapezoid(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Trapezoidal canal section">
    <path d="M40 30 L130 120 H230 L320 30" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M85 75 L130 120 H230 L275 75 Z" fill="var(--cold)" opacity="0.4"/>
    <text x="160" y="140" class="svgtext">b = 2 m</text>${arrow(300, 75, 300, 118, 'var(--hot)', 2)}<text x="306" y="100" class="svgtext">y</text><text x="60" y="110" class="svgmuted">2:1</text></svg>`; },
  bestsection(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Best rectangular section with b equal to 2y">
    <path d="M100 30 V120 H260 V30" fill="none" stroke="var(--ink)" stroke-width="3"/>${water(102, 76, 156, 43, 0.45)}
    ${arrow(102, 136, 258, 136, 'var(--ink)', 2)}<text x="160" y="148" class="svgmuted">b = 2y</text>${arrow(280, 76, 280, 118, 'var(--hot)', 2)}<text x="288" y="102" class="svgtext">y</text><text x="120" y="60" class="svgmuted">R = y/2</text></svg>`; },
  specenergy(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Flow over a raised bed">
    <path d="M10 130 H130 Q170 100 210 100 Q250 100 280 130 H350" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M10 60 H120 Q170 70 210 72 Q250 70 290 64 H350" fill="none" stroke="var(--cold)" stroke-width="3"/><line x1="10" y1="52" x2="350" y2="52" stroke="var(--hot)" stroke-dasharray="5 4"/><text x="280" y="46" class="svgmuted">energy line</text>
    ${arrow(210, 128, 210, 102, 'var(--hot)', 2)}<text x="216" y="122" class="svgtext">Δz</text></svg>`; },
  profiles(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="M1 backwater profile behind a check structure">
    <line x1="10" y1="80" x2="300" y2="130" stroke="var(--ink)" stroke-width="3"/><rect x="296" y="70" width="10" height="62" fill="var(--ink)"/>
    <line x1="10" y1="54" x2="300" y2="104" stroke="var(--cold)" stroke-dasharray="6 4"/><text x="40" y="52" class="svgmuted">normal depth</text><line x1="10" y1="66" x2="300" y2="116" stroke="var(--hot)" stroke-dasharray="3 3"/><text x="40" y="78" class="svgmuted">critical depth</text>
    <path d="M10 54 Q200 82 296 74" fill="none" stroke="var(--cold)" stroke-width="3"/><text x="200" y="66" class="svgtext">M1</text></svg>`; },
  jump(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Hydraulic jump below a spillway">
    <path d="M10 20 Q60 20 100 120 H350 V140 H10 Z" fill="var(--hot-soft)" stroke="var(--ink)"/>
    <path d="M10 14 Q60 14 98 112 H140 Q170 112 190 72 H350" fill="none" stroke="var(--cold)" stroke-width="3"/>${[150, 165, 180].map(x => `<path d="M${x} 104 q6 -14 12 0" fill="none" stroke="var(--cold)" stroke-width="2"/>`).join('')}
    <text x="104" y="106" class="svgmuted">y₁</text>${arrow(300, 118, 300, 74, 'var(--hot)', 2)}<text x="306" y="100" class="svgtext">y₂</text><text x="200" y="40" class="svgtext">Fr₁ ≈ 8</text></svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (26–36): bring every chapter to six levels ----
const fx = (v, d = 2) => (+v).toFixed(d);
const DEM = {pop:12000, lcd:250, mdf:1.8};
const DEM_avg = DEM.pop * DEM.lcd / 1000, DEM_md = DEM_avg * DEM.mdf;
const EN = {z1:20, p1:150, V1:2, z2:5, V2:3, hL:4};
const EN_H1 = EN.p1 / G + EN.z1 + EN.V1 ** 2 / (2 * G), EN_p2 = (EN_H1 - EN.z2 - EN.V2 ** 2 / (2 * G) - EN.hL) * G;
const EQ = {De:0.20, D:0.15, L:200};
const EQ_r = (EQ.De / EQ.D) ** 5, EQ_Le = EQ.L * EQ_r;
const WH = {a:1200, dV:1.5, L:1500};
const WH_dp = 1000 * WH.a * WH.dV / 1000, WH_dh = WH.a * WH.dV / G, WH_tc = 2 * WH.L / WH.a;
const PP = {H0:50, a:2000, Hs:20, b:1000};
const PP_Q1 = Math.sqrt((PP.H0 - PP.Hs) / (PP.a + PP.b)), PP_Q2 = Math.sqrt((PP.H0 - PP.Hs) / (PP.a / 4 + PP.b));
const AF = {N1:1450, N2:1750, Q:0.1, H:40, P:50};
const AF_r = AF.N2 / AF.N1;
const CN = {P:80, CN:75};
const CN_S = 25400 / CN.CN - 254, CN_Ia = 0.2 * CN_S, CN_Q = (CN.P - CN_Ia) ** 2 / (CN.P + 0.8 * CN_S);
const RP = {T:50, n:25};
const RP_R = 1 - (1 - 1 / RP.T) ** RP.n;
const UW = {K:5e-4, r1:20, h1:18, r2:100, h2:20};
const UW_dh2 = UW.h2 ** 2 - UW.h1 ** 2, UW_Q = Math.PI * UW.K * UW_dh2 / Math.log(UW.r2 / UW.r1) * 1000;   // L/s
const SY = {A:50, Sy:0.15, dd:10, R:3, P:8};                               // km², -, m, Mm³/yr, Mm³/yr
const SY_V = SY.A * 1e6 * SY.Sy * SY.dd / 1e6, SY_yr = SY_V / (SY.P - SY.R);
const BW = {b:3, H:0.5};
const BW_Q = 1.705 * BW.b * BW.H ** 1.5, BW_yc = Math.cbrt((BW_Q / BW.b) ** 2 / G);

LEVELS.push(
  // ===== Water issues and review =====
  {id:26, ch:'intro', art:'balance', name:'How much water does the town need?', tag:'Planning',
   tagline:'Demand and the maximum day',
   brief:`Wadi Saif will grow to ${fmt(DEM.pop)} people using about ${DEM.lcd} L per person per day. Salma wants the desalination plant sized for the maximum day, with a factor of ${DEM.mdf}.`,
   facts:[[`${fmt(DEM.pop)}`,'population'],[`${DEM.lcd} L/c/d`,'demand'],[`${DEM.mdf}`,'max-day factor']],
   steps:[
    {type:'num', key:'wr2_dmA', title:'Average day demand', unit:'m³/d',
     prompt:'What is the average daily demand?', eq:'Q = P × q / 1000', answer:DEM_avg, rel:0.01,
     traps:[{id:'wr2_dmL', v:DEM.pop * DEM.lcd, lab:'Left the demand in litres instead of m³', msg:'Divide litres by 1000 for m³.'}],
     hint:'12 000 × 250 L.'},
    {type:'num', key:'wr2_dmM', title:'Maximum day demand', unit:'m³/d',
     prompt:'What is the maximum day demand?', eq:'Q<sub>md</sub> = 1.8 Q<sub>avg</sub>', answer:DEM_md, rel:0.01,
     traps:[{id:'wr2_dmMd', v:DEM_avg / DEM.mdf, lab:'Divided by the peaking factor instead of multiplying', msg:'Peak demand is higher than average.'}],
     hint:'× 1.8.'},
    {type:'choice', key:'wr2_dmPH', title:'Peak hour',
     prompt:'What usually covers the peak hour, which is higher still?',
     options:[{t:'Storage tanks, refilled overnight', r:'ok', msg:'Right. The plant runs at max-day rate; tanks cover hourly peaks.'},
      {t:'A bigger desalination plant', r:'bad', lab:'Sized treatment for peak hour instead of using storage', msg:'That would leave expensive plant idle most of the day.'},
      {t:'Lower pressure at peak times', r:'bad', lab:'Planned to let pressure drop to meet peaks', msg:'Pressure must stay up for firefighting and service.'}]}],
   debrief:`Average ${fmt(DEM_avg)} m³/d, maximum day ${fmt(DEM_md)} m³/d. Plants follow the maximum day; tanks handle the peak hour.`},

  {id:27, ch:'intro', art:'pipeline', name:'Review: pressure down the hill', tag:'Review',
   tagline:'Energy equation with losses',
   brief:`Water flows from point 1 (elevation ${EN.z1} m, pressure ${EN.p1} kPa, velocity ${EN.V1} m/s) down to point 2 (elevation ${EN.z2} m, velocity ${EN.V2} m/s). The head loss between them is ${EN.hL} m.`,
   facts:[[`${EN.z1} m, ${EN.p1} kPa, ${EN.V1} m/s`,'point 1'],[`${EN.z2} m, ${EN.V2} m/s`,'point 2'],[`${EN.hL} m`,'head loss']],
   steps:[
    {type:'num', key:'wr2_enH', title:'Total head at 1', unit:'m',
     prompt:'What is the total head at point 1?', eq:'H = p/γ + z + V²/2g', answer:EN_H1, rel:0.005,
     traps:[{id:'wr2_enHnoV', v:EN.p1 / G + EN.z1, lab:'Left out the velocity head', msg:'Add V²/2g.'}],
     hint:'150/9.81 + 20 + 4/19.62.'},
    {type:'num', key:'wr2_enP', title:'Pressure at 2', unit:'kPa',
     prompt:'What is the pressure at point 2?', eq:'p₂/γ = H₁ − z₂ − V₂²/2g − h<sub>L</sub>', answer:EN_p2, rel:0.01,
     traps:[{id:'wr2_enPnoL', v:(EN_H1 - EN.z2 - EN.V2 ** 2 / (2 * G)) * G, lab:'Ignored head loss in the energy equation', msg:'Subtract the 4 m of loss.'},
            {id:'wr2_enPm', v:EN_p2 / G, lab:'Gave pressure head in metres instead of kPa', msg:'Multiply by γ = 9.81 kN/m³.'}],
     hint:'Pressure head × 9.81.'},
    {type:'choice', key:'wr2_enwhy', title:'Why higher?',
     prompt:'Why is the pressure at 2 higher than at 1?',
     options:[{t:'The 15 m drop in elevation outweighs the friction loss and velocity gain', r:'ok', msg:'Right. Elevation head turns into pressure head going downhill.'},
      {t:'Faster water has higher pressure', r:'bad', lab:'Thought faster flow raises pressure', msg:'Faster flow lowers pressure, all else equal.'},
      {t:'Friction adds pressure', r:'bad', lab:'Thought friction raises pressure', msg:'Friction always removes energy.'}]}],
   debrief:`p₂ ≈ ${fx(EN_p2, 0)} kPa. Downhill pipes gain pressure from elevation even as friction takes some away.`},

  // ===== Pipelines =====
  {id:28, ch:'pipe', art:'pipeline', name:'Equivalent pipe', tag:'Calculation',
   tagline:'Swap one pipe for another',
   brief:`Part of the distribution system has ${EQ.L} m of ${EQ.D * 1000} mm pipe. To analyse it with the rest of the ${EQ.De * 1000} mm network, Salma wants its equivalent length in ${EQ.De * 1000} mm pipe (same friction factor).`,
   facts:[[`${EQ.D * 1000} mm × ${EQ.L} m`,'actual pipe'],[`${EQ.De * 1000} mm`,'equivalent diameter']],
   steps:[
    {type:'num', key:'wr2_eqr', title:'Diameter ratio to the fifth', unit:'(no units)',
     prompt:'What is (D<sub>e</sub>/D)⁵?', eq:'h<sub>f</sub> ∝ L / D⁵ at fixed Q', answer:EQ_r, rel:0.01,
     traps:[{id:'wr2_eqr2', v:(EQ.De / EQ.D) ** 2, lab:'Used D² instead of D⁵ for head loss at fixed flow', msg:'At fixed Q, V ∝ 1/D², so h<sub>f</sub> ∝ L V²/D ∝ L/D⁵.'}],
     hint:'(200/150)⁵.'},
    {type:'num', key:'wr2_eqL', title:'Equivalent length', unit:'m',
     prompt:'What length of 200 mm pipe gives the same head loss?', eq:'L<sub>e</sub> = L (D<sub>e</sub>/D)⁵', answer:EQ_Le, rel:0.01,
     traps:[{id:'wr2_eqLinv', v:EQ.L / EQ_r, lab:'Divided by the diameter ratio instead of multiplying', msg:'The bigger pipe loses less per metre, so you need more of it.'}],
     hint:'200 × ratio.'},
    {type:'choice', key:'wr2_equse', title:'Why bother?',
     prompt:'Why are equivalent pipes useful?',
     options:[{t:'They reduce series or parallel pipes to one pipe for quick network analysis', r:'ok', msg:'Right. A classic hand-calculation shortcut.'},
      {t:'They are cheaper to build', r:'bad', lab:'Confused an analysis tool with a construction choice', msg:'Equivalent pipes are a calculation device.'},
      {t:'They remove friction', r:'bad', lab:'Thought equivalent pipes remove friction', msg:'They have the same friction loss as the original.'}]}],
   debrief:`${EQ.L} m of ${EQ.D * 1000} mm pipe acts like ${fx(EQ_Le, 0)} m of ${EQ.De * 1000} mm pipe. Head loss goes with L/D⁵.`},

  {id:29, ch:'pipe', art:'reservoirs', name:'Slam the valve', tag:'Calculation',
   tagline:'Water hammer',
   brief:`A valve at the end of the ${WH.L} m supply main is closed suddenly, stopping water moving at ${WH.dV} m/s. The pressure wave speed is ${WH.a} m/s.`,
   facts:[[`${WH.a} m/s`,'wave speed'],[`${WH.dV} m/s`,'velocity change'],[`${WH.L} m`,'main length']],
   steps:[
    {type:'num', key:'wr2_whp', title:'Pressure rise', unit:'kPa',
     prompt:'What is the pressure rise from instant closure?', eq:'Δp = ρ a ΔV', answer:WH_dp, rel:0.01,
     traps:[{id:'wr2_whhalf', v:WH_dp / 2, lab:'Halved the Joukowsky pressure rise', msg:'Δp = ρaΔV, no factor of ½.'}],
     hint:'1000 × 1200 × 1.5 Pa.'},
    {type:'num', key:'wr2_whh', title:'Head rise', unit:'m',
     prompt:'What is that as a head rise?', eq:'Δh = a ΔV / g', answer:WH_dh, rel:0.01,
     traps:[{id:'wr2_whhV', v:WH.dV ** 2 / (2 * G), lab:'Used the velocity head for water hammer', msg:'Water hammer is far bigger than V²/2g: Δh = aΔV/g.'}],
     hint:'1200 × 1.5 / 9.81.'},
    {type:'num', key:'wr2_whtc', title:'Critical closure time', unit:'s',
     prompt:'Closing faster than what time counts as “instant”?', eq:'t<sub>c</sub> = 2L / a', answer:WH_tc, rel:0.01,
     traps:[{id:'wr2_whtcL', v:WH.L / WH.a, lab:'Used one-way travel time instead of the round trip', msg:'The wave must travel to the reservoir and back: 2L/a.'}],
     hint:'2 × 1500 / 1200.'}],
   debrief:`Instant closure adds ${fmt(WH_dp)} kPa (${fx(WH_dh, 0)} m of head). Close valves slower than ${fx(WH_tc, 1)} s, or add surge protection.`},

  // ===== Pumps =====
  {id:30, ch:'pump', art:'curves', name:'Add a second pump', tag:'Selection',
   tagline:'Pumps in parallel',
   brief:`Each pump at the booster station follows H = ${PP.H0} − ${PP.a}Q². The system curve is H = ${PP.Hs} + ${PP.b}Q² (H in m, Q in m³/s). Salma wonders whether a second identical pump in parallel doubles the flow.`,
   facts:[[`H = ${PP.H0} − ${PP.a}Q²`,'one pump'],[`H = ${PP.Hs} + ${PP.b}Q²`,'system']],
   steps:[
    {type:'num', key:'wr2_ppQ1', title:'One pump', unit:'m³/s',
     prompt:'What flow does one pump deliver?', eq:'50 − 2000Q² = 20 + 1000Q²', answer:PP_Q1, rel:0.01,
     traps:[{id:'wr2_ppQ1s', v:Math.sqrt((PP.H0 - PP.Hs) / PP.a), lab:'Ignored the system friction term', msg:'Set the pump curve equal to the full system curve.'}],
     hint:'3000Q² = 30.'},
    {type:'num', key:'wr2_ppQ2', title:'Two pumps in parallel', unit:'m³/s',
     prompt:'What flow do two identical pumps in parallel deliver?', eq:'Parallel: H = 50 − 2000(Q/2)²', answer:PP_Q2, rel:0.01,
     traps:[{id:'wr2_ppQ2d', v:2 * PP_Q1, lab:'Assumed parallel pumps double the system flow', msg:'More flow means more friction, so the operating point slides up the system curve.'}],
     hint:'50 − 500Q² = 20 + 1000Q².'},
    {type:'choice', key:'wr2_ppwhen', title:'When does parallel help most?',
     prompt:'Parallel pumps give the biggest gain when the system curve is…',
     options:[{t:'flat (mostly static lift, little friction)', r:'ok', msg:'Right. Then extra flow costs little extra head.'},
      {t:'steep (mostly friction)', r:'bad', lab:'Thought parallel pumps suit friction-dominated systems', msg:'A steep curve eats the extra flow in friction; series suits that better.'},
      {t:'it makes no difference', r:'bad', lab:'Ignored the system curve in pump selection', msg:'The system curve decides the gain.'}]}],
   debrief:`One pump gives ${fx(PP_Q1, 3)} m³/s; two give ${fx(PP_Q2, 3)}, not double. Always plot the combined curve against the system.`},

  {id:31, ch:'pump', art:'pumpset', name:'Turn up the speed', tag:'Calculation',
   tagline:'Affinity laws',
   brief:`A variable-speed drive lets the well pump run faster. At ${AF.N1} rpm it gives ${AF.Q} m³/s at ${AF.H} m head and draws ${AF.P} kW. Salma wants the figures at ${AF.N2} rpm.`,
   facts:[[`${AF.N1} → ${AF.N2} rpm`,'speed'],[`${AF.Q} m³/s, ${AF.H} m, ${AF.P} kW`,'at 1450 rpm']],
   steps:[
    {type:'num', key:'wr2_afQ', title:'New flow', unit:'m³/s',
     prompt:'What is the new flow?', eq:'Q ∝ N', answer:AF.Q * AF_r, rel:0.01,
     traps:[{id:'wr2_afQ2', v:AF.Q * AF_r ** 2, lab:'Scaled flow with speed squared', msg:'Flow goes with N; head with N².'}],
     hint:'× 1750/1450.'},
    {type:'num', key:'wr2_afH', title:'New head', unit:'m',
     prompt:'What is the new head?', eq:'H ∝ N²', answer:AF.H * AF_r ** 2, rel:0.01,
     traps:[{id:'wr2_afH1', v:AF.H * AF_r, lab:'Scaled head linearly with speed', msg:'Head goes with N².'}],
     hint:'× (1750/1450)².'},
    {type:'num', key:'wr2_afP', title:'New power', unit:'kW',
     prompt:'What is the new power draw?', eq:'P ∝ N³', answer:AF.P * AF_r ** 3, rel:0.01,
     traps:[{id:'wr2_afP2', v:AF.P * AF_r ** 2, lab:'Scaled power with speed squared', msg:'Power goes with N³.'}],
     hint:'× (1750/1450)³.'}],
   debrief:`At ${AF.N2} rpm: ${fx(AF.Q * AF_r, 3)} m³/s, ${fx(AF.H * AF_r ** 2, 1)} m and ${fx(AF.P * AF_r ** 3, 1)} kW. A 21% speed rise costs 76% more power.`},

  // ===== Hydrology =====
  {id:32, ch:'hyd', art:'rational', name:'Runoff by curve number', tag:'Calculation',
   tagline:'The SCS method',
   brief:`A ${CN.P} mm storm falls on the new town’s mixed catchment, with a curve number of ${CN.CN}.`,
   facts:[[`${CN.P} mm`,'rainfall'],[`${CN.CN}`,'CN']],
   steps:[
    {type:'num', key:'wr2_cnS', title:'Potential retention', unit:'mm',
     prompt:'What is the potential maximum retention S?', eq:'S = 25400/CN − 254', answer:CN_S, rel:0.01,
     traps:[{id:'wr2_cnSin', v:1000 / CN.CN - 10, lab:'Used the inch form of the curve number equation with mm', msg:'In millimetres, S = 25400/CN − 254.'}],
     hint:'25400/75 − 254.'},
    {type:'num', key:'wr2_cnIa', title:'Initial abstraction', unit:'mm',
     prompt:'What is the initial abstraction?', eq:'I<sub>a</sub> = 0.2 S', answer:CN_Ia, rel:0.01,
     traps:[{id:'wr2_cnIaS', v:CN_S, lab:'Used S as the initial abstraction', msg:'I<sub>a</sub> is 20% of S.'}],
     hint:'0.2 × S.'},
    {type:'num', key:'wr2_cnQ', title:'Runoff depth', unit:'mm',
     prompt:'What depth of runoff results?', eq:'Q = (P − I<sub>a</sub>)² / (P + 0.8S)', answer:CN_Q, rel:0.01,
     traps:[{id:'wr2_cnQlin', v:CN.P - CN_Ia, lab:'Took rainfall minus initial abstraction as the runoff', msg:'Infiltration continues after I<sub>a</sub>; use the full formula.'}],
     hint:'(80 − 16.9)² / (80 + 67.7).'}],
   debrief:`About ${fx(CN_Q, 0)} mm of the ${CN.P} mm runs off. Higher CN (more paving) means more runoff.`},

  {id:33, ch:'hyd', art:'rational', name:'The 50-year flood', tag:'Risk',
   tagline:'Return period is not a schedule',
   brief:`The town’s main storm channel is designed for the ${RP.T}-year flood. It should last ${RP.n} years.`,
   facts:[[`${RP.T} yr`,'return period'],[`${RP.n} yr`,'design life']],
   steps:[
    {type:'num', key:'wr2_rpP', title:'Chance in any year', unit:'%',
     prompt:'What is the chance of the design flood being exceeded in any one year?', eq:'p = 1/T', answer:100 / RP.T, rel:0.01,
     traps:[{id:'wr2_rpT', v:RP.T, lab:'Gave the return period as a probability', msg:'p = 1/T = 2%.'}],
     hint:'1/50.'},
    {type:'num', key:'wr2_rpR', title:'Risk over the design life', unit:'%',
     prompt:'What is the chance it is exceeded at least once in 25 years?', eq:'R = 1 − (1 − 1/T)ⁿ', answer:RP_R * 100, rel:0.01,
     traps:[{id:'wr2_rplin', v:RP.n / RP.T * 100, lab:'Multiplied annual probability by years', msg:'Probabilities don’t simply add; use 1 − (1 − p)ⁿ.'}],
     hint:'1 − 0.98²⁵.'},
    {type:'choice', key:'wr2_rpmyth', title:'Just had one',
     prompt:'A 50-year flood happened last year. The council says the town is safe for 49 years. Is that right?',
     options:[{t:'No. The chance is still 2% every year', r:'ok', msg:'Right. Floods have no memory.'},
      {t:'Yes, that is what “50-year” means', r:'bad', lab:'Read return period as a schedule', msg:'It is an average interval, not a timetable.'},
      {t:'The chance is now lower', r:'bad', lab:'Thought a recent flood lowers next year’s risk', msg:'Each year is independent.'}]}],
   debrief:`A 50-year flood has a ${fx(RP_R * 100, 0)}% chance of happening in 25 years. Return periods are probabilities, not schedules.`},

  // ===== Groundwater =====
  {id:34, ch:'gw', art:'well', name:'Farm well in the unconfined aquifer', tag:'Calculation',
   tagline:'Dupuit–Thiem',
   brief:`A farm well pumps from an unconfined aquifer with K = ${UW.K.toExponential(0)} m/s. Observation wells show a saturated thickness of ${UW.h1} m at ${UW.r1} m and ${UW.h2} m at ${UW.r2} m from the well.`,
   facts:[[`${UW.K.toExponential(0)} m/s`,'K'],[`${UW.h1} m at ${UW.r1} m`,'near well'],[`${UW.h2} m at ${UW.r2} m`,'far well']],
   steps:[
    {type:'num', key:'wr2_uwdh', title:'Difference of squares', unit:'m²',
     prompt:'What is h₂² − h₁²?', eq:'h₂² − h₁²', answer:UW_dh2, rel:0.01,
     traps:[{id:'wr2_uwdhs', v:(UW.h2 - UW.h1) ** 2, lab:'Squared the difference instead of taking the difference of squares', msg:'Unconfined flow uses h₂² − h₁².'}],
     hint:'400 − 324.'},
    {type:'num', key:'wr2_uwQ', title:'Pumping rate', unit:'L/s',
     prompt:'What is the steady pumping rate?', eq:'Q = πK(h₂² − h₁²) / ln(r₂/r₁)', answer:UW_Q, rel:0.01,
     traps:[{id:'wr2_uwlog', v:UW_Q * Math.log(10) / Math.log10(10), lab:'Used log₁₀ instead of ln in the well equation', msg:'The Thiem equations use natural logs.'},
            {id:'wr2_uw2pi', v:2 * UW_Q, lab:'Used 2π for an unconfined aquifer', msg:'Unconfined: π K (h₂² − h₁²)/ln(r₂/r₁).'}],
     hint:'ln 5 = 1.609.'},
    {type:'choice', key:'wr2_uwcone', title:'Pump harder',
     prompt:'If the farmer doubles the pumping rate, the drawdown near the well…',
     options:[{t:'more than doubles, because the saturated thickness shrinks', r:'ok', msg:'Right. In unconfined aquifers the flow area falls as the water table drops.'},
      {t:'exactly doubles', r:'mid', lab:'Assumed linear drawdown in an unconfined aquifer', msg:'That holds for confined aquifers, not unconfined ones.'},
      {t:'stays the same', r:'bad', lab:'Ignored the effect of pumping rate on drawdown', msg:'More pumping always deepens the cone.'}]}],
   debrief:`The well yields about ${fx(UW_Q, 0)} L/s. Unconfined aquifers lose flow area as they’re drawn down.`},

  {id:35, ch:'gw', art:'balance', name:'How long will the aquifer last?', tag:'Planning',
   tagline:'Storage, recharge and pumping',
   brief:`The basin aquifer covers ${SY.A} km² with specific yield ${SY.Sy}. Salma will allow at most ${SY.dd} m of average water table decline. Recharge is ${SY.R} million m³ a year; pumping is ${SY.P} million m³ a year.`,
   facts:[[`${SY.A} km²`,'area'],[`${SY.Sy}`,'S<sub>y</sub>'],[`${SY.dd} m`,'allowed decline'],[`${SY.R} / ${SY.P} Mm³/yr`,'recharge / pumping']],
   steps:[
    {type:'num', key:'wr2_syV', title:'Usable storage', unit:'million m³',
     prompt:'How much water can be taken from storage?', eq:'V = A S<sub>y</sub> Δh', answer:SY_V, rel:0.01,
     traps:[{id:'wr2_syVn', v:SY.A * SY.dd, lab:'Left out specific yield', msg:'Only the drainable fraction S<sub>y</sub> of the aquifer volume can be pumped.'}],
     hint:'50 × 10⁶ m² × 0.15 × 10 m.'},
    {type:'num', key:'wr2_syT', title:'Years until the limit', unit:'years',
     prompt:'How many years until the decline limit is reached?', eq:'t = V / (P − R)', answer:SY_yr, rel:0.01,
     traps:[{id:'wr2_syTP', v:SY_V / SY.P, lab:'Ignored recharge in aquifer lifetime', msg:'Recharge offsets part of the pumping.'}],
     hint:'Net loss 5 Mm³/yr.'},
    {type:'choice', key:'wr2_sysafe', title:'Sustainable pumping',
     prompt:'What pumping rate could continue indefinitely (roughly)?',
     options:[{t:'Up to the recharge, about 3 million m³ a year', r:'ok', msg:'Right, and less if springs and wadis need some of it.'},
      {t:'Any rate, if the wells are deep enough', r:'bad', lab:'Thought deeper wells make pumping sustainable', msg:'Deeper wells just mine the storage faster.'},
      {t:'Twice the recharge', r:'bad', lab:'Thought pumping can exceed recharge indefinitely', msg:'Pumping above recharge always drains storage.'}]}],
   debrief:`${SY_V} million m³ of storage lasts about ${fx(SY_yr, 0)} years at current pumping. Long term, pumping must match recharge.`},

  // ===== Open channels =====
  {id:36, ch:'open', art:'specenergy', name:'Measure the canal flow', tag:'Calculation',
   tagline:'Broad-crested weir',
   brief:`To measure deliveries, Salma installs a broad-crested weir across the ${BW.b} m wide canal. The upstream head over the crest is ${BW.H} m.`,
   facts:[[`${BW.b} m`,'width'],[`${BW.H} m`,'head']],
   steps:[
    {type:'num', key:'wr2_bwQ', title:'Flow', unit:'m³/s',
     prompt:'What is the flow (use Q ≈ 1.705 b H<sup>1.5</sup>)?', eq:'Q = 1.705 b H<sup>3/2</sup>', answer:BW_Q, rel:0.01,
     traps:[{id:'wr2_bwH', v:1.705 * BW.b * BW.H, lab:'Used H instead of H<sup>1.5</sup>', msg:'Weir flow goes with H<sup>1.5</sup>.'}],
     hint:'0.5<sup>1.5</sup> = 0.354.'},
    {type:'num', key:'wr2_bwyc', title:'Depth on the crest', unit:'m',
     prompt:'What is the critical depth on the crest?', eq:'y<sub>c</sub> = (q²/g)<sup>1/3</sup>', answer:BW_yc, rel:0.01,
     traps:[{id:'wr2_bwycq', v:Math.cbrt(BW_Q ** 2 / G), lab:'Used total flow instead of flow per metre width', msg:'Use q = Q/b.'}],
     hint:'q = Q/3.'},
    {type:'choice', key:'wr2_bwwhy', title:'Why it works',
     prompt:'Why can a broad-crested weir measure flow from one head reading?',
     options:[{t:'Flow passes through critical depth on the crest, which fixes Q for a given head', r:'ok', msg:'Right. y<sub>c</sub> = ⅔ H on the crest.'},
      {t:'The crest is calibrated by the manufacturer', r:'mid', lab:'Missed the critical-flow principle of weirs', msg:'Calibration helps, but the physics is critical flow.'},
      {t:'Water always flows at 1 m/s over weirs', r:'bad', lab:'Assumed a fixed weir velocity', msg:'Velocity depends on head.'}]}],
   debrief:`About ${fx(BW_Q)} m³/s, with critical depth ${fx(BW_yc, 3)} m (⅔ of the head) on the crest.`}
);
// Keep each chapter’s levels together, with the Wadi Saif finale last.
{ const order = CHAPTERS.map(c => c.id); LEVELS.sort((a, b) => order.indexOf(a.ch) - order.indexOf(b.ch) || (a.id === 25) - (b.id === 25)); }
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
window.COURSES['water-resources'] = {
  id:'water-resources', title:'Water Resources', field:'Water resources engineering',
  blurb:'Bring water to a new desert community: the basin water balance, pipelines and networks, pumps and cavitation, rainfall and floods, aquifers and wells, and canals, spillways and hydraulic jumps.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
