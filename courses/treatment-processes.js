// Course: Water & Wastewater Treatment Processes (built from the CIVL270 lecture slides) —
// units and water quality, mass balance and reactors, settling and filtration, coagulation,
// softening and sorption, desalination and disinfection, and biological treatment.
// Story: you join Khalid, process engineer at the Ras Noor utility, which runs a seawater
// desalination plant, a groundwater treatment plant and a wastewater plant on one coastal site.
// Topic order, equations and example types follow the course slides; the numbers are new.
(function(){
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const fmt = v => Math.round(v).toLocaleString('en');

// ---- Numbers for each level ----
// Units and water quality
const UN = {pct:4, Ca:80, ewCa:20};
const UN_TDS = UN.pct * 10000, UN_MEQ = UN.Ca / UN.ewCa, UN_CACO3 = UN_MEQ * 50;
const DF = {P0:100000, P1:150000, q:525, e1:0.40, e2:0.50};
const DF_INC = (DF.P1 - DF.P0) / DF.P0 * 100, DF_Q = DF.P1 * DF.q / 1000, DF_E = (1 - (1 - DF.e1) * (1 - DF.e2)) * 100;
const CO = {n:40, sum:38, over:1};
const CO_AVG = CO.sum / CO.n, CO_MAX = Math.floor(0.05 * CO.n);
const SO = {V:100, ts:0.0450, tss:0.0120, vss:0.0090};
const SO_TS = SO.ts * 1000 / (SO.V / 1000), SO_TSS = SO.tss * 1000 / (SO.V / 1000), SO_TDS = SO_TS - SO_TSS, SO_VSS = SO.vss * 1000 / (SO.V / 1000);

// Mass balance and reactors
const BR = {C0:25, C:0.5, k:0.434, Q:0.05};
const BR_T = Math.log(BR.C0 / BR.C) / BR.k, BR_KH = BR.k / 24;
const BR_VC = BR.Q * (BR.C0 - BR.C) / (BR_KH * BR.C), BR_VP = BR.Q * Math.log(BR.C0 / BR.C) / BR_KH;
const RV = {Qr:10, Cr:2, Qe:1, Ce:50, k:0.2, u:0.3, x:30};
const RV_C0 = (RV.Qr * RV.Cr + RV.Qe * RV.Ce) / (RV.Qr + RV.Qe), RV_T = RV.x * 1000 / RV.u / 86400, RV_C = RV_C0 * Math.exp(-RV.k * RV_T);
const EQ = {q:[400, 300, 900, 1200, 1000, 800], h:4};
const EQ_V = EQ.q.map(q => q * EQ.h), EQ_AVGQ = EQ.q.reduce((a, b) => a + b, 0) / EQ.q.length, EQ_AVGV = EQ_AVGQ * EQ.h;
const EQ_CUM = EQ_V.reduce((acc, v) => { acc.push((acc.length ? acc[acc.length - 1] : 0) + EQ_AVGV - v); return acc; }, []);
const EQ_VOL = Math.max(0, ...EQ_CUM) - Math.min(0, ...EQ_CUM), EQ_BIG = Math.max(...EQ_V.map(v => v - EQ_AVGV));

// Settling and filtration
const GR = {d:0.2e-3, rs:2650, rw:1000, mu:1.01e-3, Q:0.15, w:0.56, vx:0.25, L:13.5};
const GR_VS = 9.81 * (GR.rs - GR.rw) * GR.d ** 2 / (18 * GR.mu), GR_H = GR.Q / (GR.w * GR.vx), GR_TS = GR_H / GR_VS, GR_TH = GR.L / GR.vx;
const CL = {L:27, W:5, H:3.8, Q:3000, weir:50};
const CL_T = CL.L * CL.W * CL.H / CL.Q * 24, CL_VO = CL.Q / (CL.L * CL.W), CL_WL = CL.Q / CL.weir;
const SF = {vs:0.5, vo:0.9};
const SF_R = SF.vs / SF.vo * 100;
const FI = {a:4.5, b:9, Q:9500, bw:0.61, t:12};
const FI_A = FI.a * FI.b, FI_R = FI.Q / FI_A / 24, FI_W = FI.bw * FI_A * FI.t, FI_P = FI_W / FI.Q * 100;

// Coagulation, softening, sorption
const CG = {dose:40, alk:15, res:10};
const CG_USE = CG.dose * 300 / 600, CG_LIME = (CG_USE + CG.res - CG.alk) * 74 / 100;
const HD = {Ca:40, Mg:14.7, HCO3:164.7, ewCa:20, ewMg:12.2, ewH:61};
const HD_CA = HD.Ca * 50 / HD.ewCa, HD_MG = HD.Mg * 50 / HD.ewMg, HD_TH = HD_CA + HD_MG, HD_ALK = HD.HCO3 * 50 / HD.ewH;
const HD_CH = Math.min(HD_TH, HD_ALK), HD_NCH = HD_TH - HD_CH;
const LS = {CO2:0.4, CaB:2.0, MgB:0.7, MgS:0.5};
const LS_L = LS.CO2 + LS.CaB + 2 * LS.MgB + LS.MgS, LS_S = LS.MgS, LS_LMG = LS_L * 37, LS_SMG = LS_S * 53;
const SB = {C0:50, Ce:13, M:0.1, V:1, k:Math.pow(10, 1.8582), n:0.5968, Vt:1000, Ct:1};
const SB_S = (SB.C0 - SB.Ce) * SB.V / SB.M, SB_ST = SB.k * Math.pow(SB.Ct, SB.n), SB_KG = SB.Vt * (SB.C0 - SB.Ct) / SB_ST;

// Desalination and disinfection
const DS = {Qf:10000, Cf:40000, Qp:8000, Cp:50};
const DS_QB = DS.Qf - DS.Qp, DS_CB = (DS.Qf * DS.Cf - DS.Qp * DS.Cp) / DS_QB, DS_REC = DS.Qp / DS.Qf * 100;
const RO = {K:0.015, dp:60, dpi:30, Q:10000, cf:1.25};
const RO_F = RO.K * (RO.dp - RO.dpi), RO_A = RO.Q / RO_F, RO_AT = RO_A * RO.cf;
const LG = {N0:10000, N:10, C1:3.6, t1:10, C2:2};
const LG_L = Math.log10(LG.N0 / LG.N), LG_T2 = LG.C1 * LG.t1 / LG.C2;
const CD = {dose:5, res:1.5, Q:20000};
const CD_DEM = CD.dose - CD.res, CD_KG = CD.dose * CD.Q / 1000;

// Biological treatment
const AS = {Q:8100, QR:3200, V:2800, S0:185, Se:15, X:2600, Qw:148, Xw:8600, SSe:15};
const AS_T = AS.V / (AS.Q + AS.QR) * 24, AS_FM = AS.Q * AS.S0 / (AS.V * AS.X), AS_E = (AS.S0 - AS.Se) / AS.S0 * 100;
const AS_R = AS.QR / AS.Q, AS_SRT = AS.V * AS.X / (AS.Qw * AS.Xw + (AS.Q - AS.Qw) * AS.SSe), AS_SRTn = AS.V * AS.X / (AS.Qw * AS.Xw);
const TF = {Q:5220, R:0.5, D:26, H:2.1, bod:180, prim:0.35, E20:0.78, T:16};
const TF_A = Math.PI * TF.D ** 2 / 4, TF_HL = TF.Q * (1 + TF.R) / TF_A, TF_S = TF.bod * (1 - TF.prim);
const TF_BL = TF.Q * TF_S / 1000 / (TF_A * TF.H), TF_ET = TF.E20 * Math.pow(1.035, TF.T - 20), TF_EFF = TF_S * (1 - TF_ET);

// ---- Chapters ----
const CHAPTERS = [
  {id:'basics', title:'Units and water quality',       lo:'Concentration units, design flow, coliform rules, solids and removal efficiency', icon:'basics'},
  {id:'react',  title:'Mass balance and reactors',     lo:'Batch, CSTR and plug-flow reactors, mixing and decay, and flow equalization', icon:'react'},
  {id:'phys',   title:'Settling and filtration',       lo:'Grit chambers, clarifier loading, settling types and filter backwash', icon:'phys'},
  {id:'chem',   title:'Coagulation, softening and sorption', lo:'Alkalinity and lime for alum, hardness, lime–soda dose and activated carbon', icon:'chem'},
  {id:'desdis', title:'Desalination and disinfection', lo:'Brine mass balance, RO membrane area, log inactivation, CT and chlorine demand', icon:'desdis'},
  {id:'bio',    title:'Biological treatment',          lo:'Activated sludge F/M and sludge age, trickling filter loading and temperature', icon:'bio'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Units and water quality =====
  {id:1, ch:'basics', art:'beaker', name:'Speaking the language of mg/L', tag:'Warm-up',
   tagline:'Day 1: concentration units',
   brief:`Welcome to Ras Noor. Khalid, the process engineer, hands you two lab sheets. “Before you touch a valve, you need to read these fluently.” Gulf seawater is about ${UN.pct}% TDS, and the groundwater has ${UN.Ca} mg/L of calcium (Ca: 40 g/mol, charge 2+).`,
   facts:[[`${UN.pct}%`,'seawater TDS'],[`${UN.Ca} mg/L`,'calcium'],[`${UN.ewCa} mg/meq`,'equivalent weight of Ca']],
   steps:[
    {type:'num', key:'tp_unTds', title:'TDS in mg/L', unit:'mg/L',
     prompt:'What is 4% TDS in mg/L?',
     eq:'1% = 10,000 mg/L (for water, 1 L ≈ 1 kg)', answer:UN_TDS, rel:0.005,
     traps:[{id:'tp_unTdsx', v:UN.pct * 1000, lab:'Took 1% as 1,000 mg/L', msg:'1% of 1,000,000 mg per litre is 10,000 mg/L.'}],
     hint:'4 g in 100 g of water, and 100 g ≈ 0.1 L.'},
    {type:'num', key:'tp_unMeq', title:'Calcium in meq/L', unit:'meq/L',
     prompt:'What is the calcium concentration in meq/L?',
     eq:'meq/L = (mg/L) / EW,  EW = 40/2', answer:UN_MEQ, abs:0.005,
     traps:[{id:'tp_unMeqMW', v:UN.Ca / 40, abs:0.005, lab:'Divided by molar mass instead of equivalent weight', msg:'That gives mmol/L. Ca²⁺ carries two charges, so divide by 20.'}],
     hint:'80 / 20.'},
    {type:'num', key:'tp_unCaco3', title:'As CaCO₃', unit:'mg/L as CaCO₃',
     prompt:'Express the calcium as mg/L as CaCO₃.',
     eq:'mg/L as CaCO₃ = meq/L × 50', answer:UN_CACO3, rel:0.005,
     traps:[{id:'tp_unCaco3m', v:UN_MEQ * 100, lab:'Used 100 instead of 50 mg/meq for CaCO3', msg:'CaCO₃ is 100 g/mol but carries 2 equivalents: 50 mg/meq.'}],
     hint:'4 meq/L × 50.'}],
   debrief:`${fmt(UN_TDS)} mg/L of salt in the sea, and ${fmt(UN_CACO3)} mg/L as CaCO₃ of calcium in the groundwater. Khalid: “Good. Now every number on site will make sense.”`},

  {id:2, ch:'basics', art:'town', name:'Sizing for ten years', tag:'Design',
   tagline:'Design flow and overall removal',
   brief:`The utility is planning a new treatment train. Today’s town is ${fmt(DF.P0)} people; in ten years it will be ${fmt(DF.P1)}, and the design per-capita consumption will be ${DF.q} L/d. Two units in series will remove ${DF.e1 * 100}% and ${DF.e2 * 100}% of a pollutant.`,
   facts:[[`${fmt(DF.P0)} → ${fmt(DF.P1)}`,'population'],[`${DF.q} L/c·d`,'design consumption'],[`${DF.e1 * 100}% + ${DF.e2 * 100}%`,'two units in series']],
   steps:[
    {type:'num', key:'tp_dfQ', title:'Design flow', unit:'m³/d',
     prompt:'What design flow should the plant be built for?',
     eq:'Q = P<sub>design</sub> × q', answer:DF_Q, rel:0.005,
     traps:[{id:'tp_dfQnow', v:DF.P0 * DF.q / 1000, lab:'Designed for today’s population', msg:'The plant must serve the population at the end of the design period.'}],
     hint:'150,000 × 525 L/d, then m³.'},
    {type:'num', key:'tp_dfE', title:'Overall removal', unit:'%',
     prompt:'What is the overall removal of the two units in series?',
     eq:'E = 1 − (1 − E<sub>1</sub>)(1 − E<sub>2</sub>)', answer:DF_E, abs:0.05,
     traps:[{id:'tp_dfEadd', v:(DF.e1 + DF.e2) * 100, abs:0.05, lab:'Added removal efficiencies of units in series', msg:'The second unit only sees what the first one left: 60% × 50% remains.'}],
     hint:'Remaining: 0.6 × 0.5 = 0.3.'},
    {type:'choice', key:'tp_dfWhy', title:'Why plan ahead?',
     prompt:'Why size the plant for the future population rather than today’s?',
     options:[
      {t:'Plants take years to build and should serve the whole design period', r:'ok', msg:'Right. Building too small means expanding again almost at once.'},
      {t:'Larger plants always treat water better', r:'bad', lab:'Thought bigger plants treat better', msg:'Oversizing can hurt some processes. It’s about capacity over time.'},
      {t:'Regulators require doubling the current flow', r:'bad', lab:'Invented a doubling rule for design flow', msg:'There’s no such rule. Use the projected population.'}]}],
   debrief:`Design for ${fmt(DF_Q)} m³/d. Two units in series remove ${f1(DF_E)}%, not ${(DF.e1 + DF.e2) * 100}%.`},

  {id:3, ch:'basics', art:'petri', name:'The coliform report', tag:'Compliance',
   tagline:'Does the town’s water pass?',
   brief:`This month the lab took ${CO.n} distribution samples (the minimum for a town of 39,000). Total coliform counts add up to ${CO.sum} per 100 mL across all samples, and ${CO.over} sample had more than 4 per 100 mL. Rules: average ≤ 1 per 100 mL, and with more than 20 samples no more than 5% may exceed 4 per 100 mL.`,
   facts:[[`${CO.n}`,'samples'],[`${CO.sum}`,'total coliforms counted'],[`${CO.over}`,'samples above 4/100 mL']],
   steps:[
    {type:'num', key:'tp_coAvg', title:'Average count', unit:'per 100 mL',
     prompt:'What is the average coliform count?',
     eq:'average = Σ counts / n', answer:CO_AVG, abs:0.005,
     traps:[{id:'tp_coAvgS', v:CO.sum, abs:0.005, lab:'Reported the total instead of the average', msg:'Divide by the number of samples.'}],
     hint:'38 / 40.'},
    {type:'num', key:'tp_coMax', title:'Samples allowed above 4', unit:'samples',
     prompt:'How many samples may exceed 4 per 100 mL?',
     eq:'5% × n', answer:CO_MAX, abs:0.01,
     traps:[{id:'tp_coMax10', v:Math.floor(0.10 * CO.n), abs:0.01, lab:'Used 10% instead of 5% for the coliform rule', msg:'With more than 20 samples, the limit is 5%.'}],
     hint:'0.05 × 40.'},
    {type:'choice', key:'tp_coPass', title:'Verdict',
     prompt:'Does the water comply this month?',
     options:[
      {t:'Yes: average 0.95 ≤ 1, and 1 sample over 4 is within the limit of 2', r:'ok', msg:'Right. Both conditions are met, though the average is close to the limit.'},
      {t:'No: any coliform at all is a failure', r:'bad', lab:'Applied a zero-coliform rule to this standard', msg:'This standard allows a small average and a few positive samples.'},
      {t:'No: one sample exceeded 4', r:'bad', lab:'Ignored the allowed percentage of positive samples', msg:'Up to 5% (2 samples) may exceed 4.'}]}],
   debrief:`Average ${f2(CO_AVG)} per 100 mL and ${CO.over} high sample out of ${CO_MAX} allowed: it passes. Khalid still asks for the chlorine residual to be checked in that zone.`},

  {id:4, ch:'basics', art:'dish', name:'Weighing the solids', tag:'Lab',
   tagline:'TS, TSS and TDS',
   brief:`A ${SO.V} mL wastewater sample is tested. Evaporated in a dish, it leaves ${(SO.ts * 1000).toFixed(1)} mg of residue. A second ${SO.V} mL portion through a filter leaves ${(SO.tss * 1000).toFixed(1)} mg on the filter. Ignited at 550 °C, that filter residue loses ${(SO.vss * 1000).toFixed(1)} mg.`,
   facts:[[`${SO.V} mL`,'sample'],[`${(SO.ts * 1000).toFixed(1)} mg`,'dish residue'],[`${(SO.tss * 1000).toFixed(1)} mg`,'filter residue']],
   steps:[
    {type:'num', key:'tp_soTs', title:'Total solids', unit:'mg/L',
     prompt:'What is the total solids concentration?',
     eq:'TS = mass / volume', answer:SO_TS, rel:0.005,
     traps:[{id:'tp_soTsmL', v:SO.ts * 1000, abs:0.05, lab:'Forgot to scale the sample volume to one litre', msg:'45 mg in 0.1 L is 450 mg/L.'}],
     hint:'45 mg / 0.1 L.'},
    {type:'num', key:'tp_soTds', title:'Dissolved solids', unit:'mg/L',
     prompt:'What is the total dissolved solids concentration?',
     eq:'TDS = TS − TSS', answer:SO_TDS, rel:0.005,
     traps:[{id:'tp_soTdsV', v:SO_TS - SO_VSS, abs:0.05, lab:'Subtracted volatile solids instead of suspended solids', msg:'TDS = TS − TSS. VSS is part of TSS.'}],
     hint:'TSS = 12 mg / 0.1 L = 120 mg/L.'},
    {type:'num', key:'tp_soVss', title:'Volatile suspended solids', unit:'mg/L',
     prompt:'What is the VSS concentration (a rough measure of the organic, mostly biological, solids)?',
     eq:'VSS = mass lost on ignition / volume', answer:SO_VSS, rel:0.005,
     traps:[{id:'tp_soVssF', v:SO_TSS - SO_VSS, abs:0.05, lab:'Gave fixed solids instead of volatile solids', msg:'What burns off is volatile; what remains is fixed.'}],
     hint:'9 mg / 0.1 L.'}],
   debrief:`TS ${fmt(SO_TS)}, TSS ${fmt(SO_TSS)}, TDS ${fmt(SO_TDS)} and VSS ${fmt(SO_VSS)} mg/L. Three quarters of the suspended solids are organic: food for the biological plant later.`},

  // ===== 2. Mass balance and reactors =====
  {id:5, ch:'react', art:'batch', name:'The batch tank deadline', tag:'Calculation',
   tagline:'First-order decay in a batch reactor',
   brief:`A factory next door must cut a chemical from ${BR.C0} mg/L to ${BR.C} mg/L before discharge. It decays by first-order reaction with k = ${BR.k} d⁻¹. The factory hopes to treat each batch in 7 days.`,
   facts:[[`${BR.C0} → ${BR.C} mg/L`,'target'],[`k = ${BR.k} d⁻¹`,'first order'],['7 days','hoped-for time']],
   steps:[
    {type:'num', key:'tp_brT', title:'Time needed', unit:'d',
     prompt:'How long must each batch be held?',
     eq:'C/C<sub>0</sub> = e<sup>−kt</sup>', answer:BR_T, rel:0.01,
     traps:[{id:'tp_brTlog', v:Math.log10(BR.C0 / BR.C) / BR.k, lab:'Used log10 instead of ln for first-order decay', msg:'First-order decay uses e: take the natural log.'}],
     hint:'ln(50) = 3.91.'},
    {type:'choice', key:'tp_brOK', title:'Is 7 days enough?',
     prompt:'Will 7 days meet the limit?',
     options:[
      {t:'No: about 9 days are needed', r:'ok', msg:'Right. After 7 days about 1.2 mg/L would still remain.'},
      {t:'Yes: most of it is gone after 7 days', r:'bad', lab:'Accepted a batch time shorter than required', msg:'“Most” isn’t enough. The limit is 0.5 mg/L.'},
      {t:'Yes, if the tank is stirred faster', r:'bad', lab:'Thought mixing speeds up first-order decay in a batch', msg:'In a batch reactor, the reaction rate sets the time.'}]},
    {type:'choice', key:'tp_brMany', title:'Continuous waste',
     prompt:'The factory produces one batch per day. How many batch tanks does it need?',
     options:[
      {t:'About 9, so one is always ready to fill', r:'ok', msg:'Right. Each tank is busy for 9 days.'},
      {t:'One large tank', r:'bad', lab:'Ignored batch occupancy time', msg:'A tank holding a batch for 9 days can’t take new waste.'},
      {t:'Two, alternating', r:'bad', lab:'Underestimated the number of batch tanks', msg:'Each tank is busy for 9 days; you need about 9.'}]}],
   debrief:`${f1(BR_T)} days per batch, so about ${Math.ceil(BR_T)} tanks. Khalid suggests a continuous reactor instead. Which kind?`},

  {id:6, ch:'react', art:'cstrpfr', name:'Stirred tank or long channel?', tag:'Design',
   tagline:'CSTR vs plug-flow reactor',
   brief:`Instead of batches, the factory will treat a continuous ${BR.Q} m³/h. Same chemical: ${BR.C0} → ${BR.C} mg/L, k = ${BR.k} d⁻¹. Compare a completely stirred tank (CSTR) with a plug-flow reactor (PFR).`,
   facts:[[`${BR.Q} m³/h`,'flow'],[`${BR.C0} → ${BR.C} mg/L`,'target'],[`${BR.k} d⁻¹`,'k (convert to h⁻¹)']],
   steps:[
    {type:'num', key:'tp_brVc', title:'CSTR volume', unit:'m³',
     prompt:'What volume of CSTR is needed?',
     eq:'QC<sub>0</sub> = QC + kCV → V = Q(C<sub>0</sub> − C)/(kC)', answer:BR_VC, rel:0.01,
     traps:[{id:'tp_brVcd', v:BR.Q * (BR.C0 - BR.C) / (BR.k * BR.C), lab:'Mixed per-day k with per-hour flow', msg:'Use consistent time units: k = 0.434/24 h⁻¹.'},
            {id:'tp_brVcC0', v:BR.Q * (BR.C0 - BR.C) / (BR_KH * BR.C0), lab:'Used the inlet concentration in the CSTR decay term', msg:'A CSTR is mixed to the outlet concentration everywhere: use C.'}],
     hint:'k = 0.0181 h⁻¹.'},
    {type:'num', key:'tp_brVp', title:'PFR volume', unit:'m³',
     prompt:'What volume of PFR is needed?',
     eq:'C/C<sub>0</sub> = e<sup>−k V/Q</sup>', answer:BR_VP, rel:0.01,
     traps:[{id:'tp_brVpd', v:BR.Q * Math.log(BR.C0 / BR.C) / BR.k, lab:'Mixed per-day k with per-hour flow', msg:'Convert k to h⁻¹ first.'}],
     hint:'V = Q ln(50) / k.'},
    {type:'choice', key:'tp_brWhy', title:'Why so different?',
     prompt:'Why is the CSTR about 12 times bigger?',
     options:[
      {t:'The whole CSTR sits at the low outlet concentration, so the reaction runs slowly everywhere', r:'ok', msg:'Right. In a PFR, the concentration (and the rate) is high at the start.'},
      {t:'CSTRs have more short-circuiting losses', r:'bad', lab:'Blamed short-circuiting for CSTR size', msg:'Ideal reactors have none. It’s about where the reaction happens.'},
      {t:'The PFR has a higher k', r:'bad', lab:'Thought reactor type changes k', msg:'k is a property of the reaction, not the tank.'}]}],
   debrief:`CSTR ${fmt(BR_VC)} m³ against PFR ${f1(BR_VP)} m³. For first-order decay, plug flow wins by a wide margin.`},

  {id:7, ch:'react', art:'river', name:'Downstream of the outfall', tag:'Mass balance',
   tagline:'Mixing, then decay',
   brief:`The wastewater plant discharges ${RV.Qe} m³/s at ${RV.Ce} mg/L of a pollutant into a creek carrying ${RV.Qr} m³/s at ${RV.Cr} mg/L. Downstream the creek acts like a plug-flow reactor: velocity ${RV.u} m/s, decay k = ${RV.k} d⁻¹. A farm intake is ${RV.x} km downstream.`,
   facts:[[`${RV.Qr} m³/s @ ${RV.Cr}`,'creek'],[`${RV.Qe} m³/s @ ${RV.Ce}`,'effluent'],[`${RV.x} km, ${RV.u} m/s`,'to the intake']],
   steps:[
    {type:'num', key:'tp_rvC0', title:'Mixed concentration', unit:'mg/L',
     prompt:'What is the concentration just after mixing?',
     eq:'C = (Q<sub>r</sub>C<sub>r</sub> + Q<sub>e</sub>C<sub>e</sub>) / (Q<sub>r</sub> + Q<sub>e</sub>)', answer:RV_C0, rel:0.01,
     traps:[{id:'tp_rvC0avg', v:(RV.Cr + RV.Ce) / 2, lab:'Averaged concentrations without weighting by flow', msg:'Weight each stream by its flow.'}],
     hint:'(20 + 50) / 11.'},
    {type:'num', key:'tp_rvT', title:'Travel time', unit:'d',
     prompt:'How long does the water take to reach the intake?',
     eq:'t = x / u', answer:RV_T, rel:0.01,
     traps:[{id:'tp_rvTh', v:RV.x * 1000 / RV.u / 3600, lab:'Gave travel time in hours when days were needed', msg:'k is per day, so express t in days.'}],
     hint:'30,000 m / 0.3 m/s, then seconds to days.'},
    {type:'num', key:'tp_rvC', title:'At the intake', unit:'mg/L',
     prompt:'What concentration reaches the farm intake?',
     eq:'C = C<sub>0</sub> e<sup>−kt</sup>', answer:RV_C, rel:0.01,
     traps:[{id:'tp_rvCnd', v:RV.Ce * Math.exp(-RV.k * RV_T), lab:'Decayed the effluent concentration without mixing first', msg:'Mix first, then decay.'}],
     hint:'6.36 × e^(−0.2 × 1.157).'}],
   debrief:`${f2(RV_C0)} mg/L after mixing, ${f2(RV_C)} mg/L at the intake after ${f2(RV_T)} days. Good to know before the farm asks.`},

  {id:8, ch:'react', art:'eqtank', name:'Smoothing the day', tag:'Design',
   tagline:'Equalization tank by the spreadsheet method',
   brief:`The groundwater plant runs at a constant rate, but the town’s demand changes over the day. In 4-hour blocks from midnight, demand averages ${EQ.q.join(', ')} m³/h. Size the equalization (storage) tank.`,
   facts:[[EQ.q.join(' · '),'demand, m³/h'],[`${EQ.h} h`,'per block'],['constant','plant output']],
   steps:[
    {type:'num', key:'tp_eqAvg', title:'Plant output', unit:'m³/h',
     prompt:'At what constant rate must the plant run to meet the day’s demand?',
     eq:'Q<sub>avg</sub> = Σ Q<sub>i</sub> / n', answer:EQ_AVGQ, rel:0.005,
     traps:[{id:'tp_eqAvgMax', v:Math.max(...EQ.q), lab:'Sized the plant for peak demand instead of the average', msg:'With storage, the plant only needs the average.'}],
     hint:'4600 / 6.'},
    {type:'num', key:'tp_eqV', title:'Storage volume', unit:'m³',
     prompt:'What volume of storage is needed?',
     eq:'V = max(cumulative surplus) − min(cumulative surplus)', answer:EQ_VOL, rel:0.01,
     traps:[{id:'tp_eqVone', v:EQ_BIG, lab:'Sized storage for the largest single deficit only', msg:'Deficits run back-to-back. Track the cumulative surplus over the day.'}],
     hint:'Each block: 3,067 − demand × 4. Running total peaks at 3,333 and ends at 0.'},
    {type:'choice', key:'tp_eqWhy', title:'What does equalization buy you?',
     prompt:'Why do treatment plants equalize flow?',
     options:[
      {t:'Processes run at a steady rate, so units can be smaller and perform better', r:'ok', msg:'Right. Steady flow and load mean smaller, more stable processes.'},
      {t:'It removes pollutants by itself', r:'bad', lab:'Thought equalization treats water', msg:'It smooths flow and load; it doesn’t treat.'},
      {t:'It increases the total daily volume treated', r:'bad', lab:'Thought equalization increases daily volume', msg:'The daily total is unchanged; only its timing changes.'}]}],
   debrief:`Run the plant at ${fmt(EQ_AVGQ)} m³/h and build ${fmt(EQ_VOL)} m³ of storage. The tank fills overnight and empties in the busy afternoon.`},

  // ===== 3. Settling and filtration =====
  {id:9, ch:'phys', art:'grit', name:'Catching the grit', tag:'Calculation',
   tagline:'Type I settling in a grit chamber',
   brief:`Sand is wearing out the wastewater pumps. Will the grit chamber catch ${GR.d * 1000} mm sand grains? Chamber: ${GR.L} m long, ${GR.w} m wide, flow ${GR.Q} m³/s at a horizontal velocity of ${GR.vx} m/s. Sand ρ = ${GR.rs} kg/m³, water μ = ${GR.mu} Pa·s.`,
   facts:[[`${GR.d * 1000} mm`,'grain size'],[`${GR.L} × ${GR.w} m`,'chamber'],[`${GR.vx} m/s`,'horizontal velocity']],
   steps:[
    {type:'num', key:'tp_grVs', title:'Settling velocity', unit:'m/s',
     prompt:'What is the settling velocity of the grain (Stokes’ law)?',
     eq:'v<sub>s</sub> = g (ρ<sub>s</sub> − ρ) d² / (18 μ)', answer:GR_VS, rel:0.01,
     traps:[{id:'tp_grVsr', v:9.81 * GR.rs * GR.d ** 2 / (18 * GR.mu), lab:'Used particle density instead of the density difference', msg:'Buoyancy matters: use ρs − ρ.'}],
     hint:'d = 2 × 10⁻⁴ m.'},
    {type:'num', key:'tp_grTs', title:'Time to reach the floor', unit:'s',
     prompt:'The water depth is Q/(w·v<sub>x</sub>). How long does a grain take to fall from the surface to the floor?',
     eq:'t<sub>s</sub> = h / v<sub>s</sub>,  h = Q / (w v<sub>x</sub>)', answer:GR_TS, rel:0.01,
     traps:[{id:'tp_grTsL', v:GR.L / GR_VS, lab:'Divided chamber length by settling velocity', msg:'The grain falls through the depth, not the length.'}],
     hint:'h = 0.15 / (0.56 × 0.25) = 1.07 m.'},
    {type:'num', key:'tp_grTh', title:'Time in the chamber', unit:'s',
     prompt:'How long does the water stay in the chamber?',
     eq:'t<sub>h</sub> = L / v<sub>x</sub>', answer:GR_TH, rel:0.01,
     traps:[{id:'tp_grThQ', v:GR.L / GR.Q, lab:'Divided length by flow rate instead of velocity', msg:'Use the horizontal velocity: 13.5 / 0.25.'}],
     hint:'13.5 / 0.25.'},
    {type:'choice', key:'tp_grOK', title:'Caught or not?',
     prompt:'Is the grain removed?',
     options:[
      {t:'Yes: it reaches the floor in 30 s, before the water leaves at 54 s', r:'ok', msg:'Right. t_s < t_h, so it settles.'},
      {t:'No: 30 s is too short', r:'bad', lab:'Reversed the settling comparison', msg:'Shorter settling time than detention time means it’s caught.'},
      {t:'Only if the velocity is increased', r:'bad', lab:'Thought faster flow helps grit settle', msg:'Faster flow shortens t_h and would let more grit escape.'}]}],
   debrief:`The ${GR.d * 1000} mm grains settle in ${fmt(GR_TS)} s and the water stays ${fmt(GR_TH)} s: caught. The pump wear must be from finer sand, so the chamber gets a slower velocity setting.`},

  {id:10, ch:'phys', art:'clarifier', name:'Checking the clarifier', tag:'Calculation',
   tagline:'Detention, overflow and weir loading',
   brief:`A rectangular clarifier ${CL.L} m long, ${CL.W} m wide and ${CL.H} m deep treats ${fmt(CL.Q)} m³/d. Its effluent weir is ${CL.weir} m long. Khalid wants to know if it meets the design guidelines.`,
   facts:[[`${CL.L} × ${CL.W} × ${CL.H} m`,'tank'],[`${fmt(CL.Q)} m³/d`,'flow'],[`${CL.weir} m`,'weir length']],
   steps:[
    {type:'num', key:'tp_clT', title:'Detention time', unit:'h',
     prompt:'What is the detention time?',
     eq:'t = V / Q', answer:CL_T, rel:0.01,
     traps:[{id:'tp_clTd', v:CL_T / 24, lab:'Left detention time in days', msg:'Convert days to hours.'}],
     hint:'513 m³ / 3000 m³/d.'},
    {type:'num', key:'tp_clVo', title:'Overflow rate', unit:'m³/m²·d',
     prompt:'What is the overflow rate?',
     eq:'v<sub>o</sub> = Q / A<sub>s</sub>', answer:CL_VO, rel:0.01,
     traps:[{id:'tp_clVoX', v:CL.Q / (CL.W * CL.H), lab:'Used the cross-section instead of the surface area for overflow rate', msg:'Overflow rate uses the plan area: length × width.'}],
     hint:'3000 / (27 × 5).'},
    {type:'num', key:'tp_clWl', title:'Weir loading', unit:'m³/m·d',
     prompt:'What is the weir loading?',
     eq:'WL = Q / L<sub>weir</sub>', answer:CL_WL, rel:0.01,
     traps:[{id:'tp_clWlA', v:CL.Q / CL.L, lab:'Divided by tank length instead of weir length', msg:'Use the 50 m of weir.'}],
     hint:'3000 / 50.'}],
   debrief:`${f1(CL_T)} h, ${f1(CL_VO)} m/d and ${fmt(CL_WL)} m³/m·d. All within typical limits, so the clarifier passes.`},

  {id:11, ch:'phys', art:'settletypes', name:'Four ways to settle', tag:'Concepts',
   tagline:'Settling types and partial removal',
   brief:'Khalid quizzes you on the settling types before you design the new clarifiers. Then a quick calculation: some fine particles settle slower than the tank’s overflow rate.',
   facts:[['Type I–IV','settling types'],[`${SF.vs} m/h`,'particle v_s'],[`${SF.vo} m/h`,'overflow rate']],
   steps:[
    {type:'match', key:'tp_sfMatch', title:'Name the type',
     prompt:'Match each situation to its settling type.',
     choices:['Type I','Type II','Type III','Type IV'],
     items:[
      {t:'Grit in a grit chamber', ans:'Type I'},
      {t:'Flocs after coagulation, growing as they fall', ans:'Type II'},
      {t:'Activated sludge settling as a blanket in a secondary clarifier', ans:'Type III'},
      {t:'Sludge compacting at the clarifier bottom', ans:'Type IV'}],
     okMsg:'All matched.',
     lab:'Mismatched settling types'},
    {type:'num', key:'tp_sfR', title:'Partial removal', unit:'%',
     prompt:'In an ideal tank, what fraction of particles with v<sub>s</sub> = 0.5 m/h is removed when v<sub>o</sub> = 0.9 m/h?',
     eq:'removal = v<sub>s</sub> / v<sub>o</sub>', answer:SF_R, abs:0.1,
     traps:[{id:'tp_sfR0', v:0, abs:0.1, lab:'Assumed particles slower than the overflow rate are never removed', msg:'Particles that enter low in the tank still reach the floor: v_s / v_o of them.'}],
     hint:'0.5 / 0.9.'},
    {type:'choice', key:'tp_sfDesign', title:'The design variable',
     prompt:'For Type I settling, which tank dimension controls removal?',
     options:[
      {t:'Surface area, through the overflow rate Q/A', r:'ok', msg:'Right. Ideally, depth doesn’t affect removal; area does.'},
      {t:'Depth only', r:'bad', lab:'Thought depth controls discrete settling removal', msg:'Deeper tanks take longer to settle through, which cancels out.'},
      {t:'Weir length only', r:'bad', lab:'Thought weir length controls removal', msg:'Weir loading matters for scour, not ideal settling.'}]}],
   debrief:`${f1(SF_R)}% of the slow particles still settle. Bigger surface area, not deeper tanks, is the way to catch more.`},

  {id:12, ch:'phys', art:'filter', name:'Backwash budget', tag:'Calculation',
   tagline:'Filtration rate and wash water',
   brief:`A rapid sand filter is ${FI.a} m by ${FI.b} m and produces ${fmt(FI.Q)} m³ per day. Once a day it is backwashed at ${FI.bw} m/min for ${FI.t} minutes.`,
   facts:[[`${FI.a} × ${FI.b} m`,'filter'],[`${fmt(FI.Q)} m³/d`,'filtered'],[`${FI.bw} m/min × ${FI.t} min`,'backwash']],
   steps:[
    {type:'num', key:'tp_fiR', title:'Filtration rate', unit:'m/h',
     prompt:'What is the filtration rate?',
     eq:'rate = Q / A', answer:FI_R, rel:0.01,
     traps:[{id:'tp_fiRd', v:FI.Q / FI_A, lab:'Left the filtration rate in m/d', msg:'Divide by 24 for m/h.'}],
     hint:'9500 / 40.5 per day.'},
    {type:'num', key:'tp_fiW', title:'Wash water', unit:'m³',
     prompt:'How much water does each backwash use?',
     eq:'V = rate × A × t', answer:FI_W, rel:0.01,
     traps:[{id:'tp_fiWh', v:FI.bw * FI_A * FI.t / 60, lab:'Converted the backwash time to hours with a per-minute rate', msg:'The rate is per minute, so use 12 minutes.'}],
     hint:'0.61 × 40.5 × 12.'},
    {type:'num', key:'tp_fiP', title:'Share of production', unit:'%',
     prompt:'What percentage of the filtered water is used for backwashing?',
     eq:'% = V<sub>wash</sub> / Q<sub>daily</sub> × 100', answer:FI_P, abs:0.02,
     traps:[{id:'tp_fiPinv', v:FI.Q / FI_W, abs:0.02, lab:'Inverted the wash water percentage', msg:'Wash volume over daily production.'}],
     hint:'296 / 9500.'}],
   debrief:`${f1(FI_R)} m/h, and ${fmt(FI_W)} m³ of wash water a day (${f1(FI_P)}%). Typical is 2 to 5%, so it’s fine.`},

  // ===== 4. Coagulation, softening, sorption =====
  {id:13, ch:'chem', art:'jar', name:'Not enough alkalinity', tag:'Chemistry',
   tagline:'Alum, alkalinity and lime',
   brief:`The jar test sets the alum dose at ${CG.dose} mg/L. One mole of alum (≈ 600 g) consumes 3 moles of alkalinity (300 g as CaCO₃). The raw water has only ${CG.alk} mg/L alkalinity as CaCO₃, and Khalid wants ${CG.res} mg/L left after coagulation. Lime is Ca(OH)₂ (74 g per 100 g as CaCO₃).`,
   facts:[[`${CG.dose} mg/L`,'alum dose'],[`${CG.alk} mg/L`,'natural alkalinity'],[`${CG.res} mg/L`,'residual wanted']],
   steps:[
    {type:'num', key:'tp_cgUse', title:'Alkalinity consumed', unit:'mg/L as CaCO₃',
     prompt:'How much alkalinity will the alum consume?',
     eq:'Alk = dose × 300/600', answer:CG_USE, abs:0.05,
     traps:[{id:'tp_cgUse3', v:CG.dose * 3, abs:0.05, lab:'Used the mole ratio without converting to mass', msg:'3 mol of alkalinity is 300 g as CaCO₃ per 600 g of alum: 0.5 mg per mg.'}],
     hint:'40 × 0.5.'},
    {type:'num', key:'tp_cgLime', title:'Lime to add', unit:'mg/L Ca(OH)₂',
     prompt:'How much lime must be added?',
     eq:'lime = (consumed + residual − natural) × 74/100', answer:CG_LIME, rel:0.01,
     traps:[{id:'tp_cgLimeAs', v:CG_USE + CG.res - CG.alk, abs:0.05, lab:'Left the lime dose as CaCO3 instead of Ca(OH)2', msg:'Convert from “as CaCO₃” to actual lime: × 74/100.'},
            {id:'tp_cgLimeNr', v:(CG_USE - CG.alk) * 74 / 100, abs:0.05, lab:'Forgot the residual alkalinity', msg:'Khalid wants 10 mg/L left to buffer the pH.'}],
     hint:'(20 + 10 − 15) × 0.74.'},
    {type:'choice', key:'tp_cgJar', title:'Reading the jar test',
     prompt:'In the jar test, how do you pick the optimum dose?',
     options:[
      {t:'The lowest dose that gives the lowest settled turbidity', r:'ok', msg:'Right. More coagulant beyond that point costs money and can restabilise particles.'},
      {t:'The highest dose tested, to be safe', r:'bad', lab:'Chose the highest coagulant dose by default', msg:'Overdosing can make turbidity worse and wastes chemical.'},
      {t:'The dose with the fastest mixing', r:'bad', lab:'Confused mixing speed with dose selection', msg:'All jars get the same mixing. Compare settled turbidity.'}]}],
   debrief:`Alum eats ${fmt(CG_USE)} mg/L of alkalinity, more than the water has. Add ${f1(CG_LIME)} mg/L of lime and the flocs form properly.`},

  {id:14, ch:'chem', art:'hardness', name:'Hard water from the wells', tag:'Chemistry',
   tagline:'Total, carbonate and noncarbonate hardness',
   brief:`The groundwater analysis: Ca²⁺ = ${HD.Ca} mg/L, Mg²⁺ = ${HD.Mg} mg/L, HCO₃⁻ = ${HD.HCO3} mg/L. Equivalent weights: Ca ${HD.ewCa}, Mg ${HD.ewMg}, HCO₃ ${HD.ewH} mg/meq.`,
   facts:[[`${HD.Ca} / ${HD.Mg} mg/L`,'Ca / Mg'],[`${HD.HCO3} mg/L`,'bicarbonate'],['× 50 / EW','to mg/L as CaCO₃']],
   steps:[
    {type:'num', key:'tp_hdTH', title:'Total hardness', unit:'mg/L as CaCO₃',
     prompt:'What is the total hardness?',
     eq:'TH = Ca(50/20) + Mg(50/12.2)', answer:HD_TH, rel:0.005,
     traps:[{id:'tp_hdTHraw', v:HD.Ca + HD.Mg, abs:0.05, lab:'Added Ca and Mg in mg/L without converting to CaCO3', msg:'Convert each to mg/L as CaCO₃ first.'}],
     hint:'100 + 60.2.'},
    {type:'num', key:'tp_hdCH', title:'Carbonate hardness', unit:'mg/L as CaCO₃',
     prompt:'What is the carbonate hardness?',
     eq:'CH = min(TH, alkalinity)', answer:HD_CH, rel:0.005,
     traps:[{id:'tp_hdCHth', v:HD_TH, abs:0.05, lab:'Took all hardness as carbonate hardness', msg:'CH can’t exceed the alkalinity.'}],
     hint:'Alkalinity = 164.7 × 50/61 = 135.'},
    {type:'num', key:'tp_hdNCH', title:'Noncarbonate hardness', unit:'mg/L as CaCO₃',
     prompt:'What is the noncarbonate hardness?',
     eq:'NCH = TH − CH', answer:HD_NCH, abs:0.05,
     traps:[{id:'tp_hdNCHa', v:HD_ALK, abs:0.05, lab:'Gave alkalinity as noncarbonate hardness', msg:'NCH = TH − CH.'}],
     hint:'160.2 − 135.'}],
   debrief:`TH ${fmt(HD_TH)}, CH ${fmt(HD_CH)} and NCH ${fmt(HD_NCH)} mg/L as CaCO₃: hard water. Time to soften.`},

  {id:15, ch:'chem', art:'softening', name:'Lime and soda ash', tag:'Calculation',
   tagline:'Chemical doses for softening',
   brief:`From the bar graph, the water contains (in meq/L): CO₂ ${LS.CO2}, Ca(HCO₃)₂ ${LS.CaB}, Mg(HCO₃)₂ ${LS.MgB}, MgSO₄ ${LS.MgS}. Use the reference table: CO₂ and Ca(HCO₃)₂ need lime 1:1, Mg(HCO₃)₂ needs lime 2:1, MgSO₄ needs lime 1:1 plus soda ash 1:1. Ignore excess lime.`,
   facts:[[`${LS.CO2} / ${LS.CaB}`,'CO₂ / Ca(HCO₃)₂'],[`${LS.MgB} / ${LS.MgS}`,'Mg(HCO₃)₂ / MgSO₄'],['37 / 53','EW lime / soda ash']],
   steps:[
    {type:'num', key:'tp_lsL', title:'Lime needed', unit:'meq/L',
     prompt:'How much lime is needed?',
     eq:'lime = CO₂ + Ca(HCO₃)₂ + 2 Mg(HCO₃)₂ + MgSO₄', answer:LS_L, abs:0.005,
     traps:[{id:'tp_lsL1', v:LS.CO2 + LS.CaB + LS.MgB + LS.MgS, abs:0.005, lab:'Used one equivalent of lime for magnesium bicarbonate', msg:'Mg(HCO₃)₂ takes two: one for the bicarbonate, one to precipitate Mg(OH)₂.'},
            {id:'tp_lsLco2', v:LS_L - LS.CO2, abs:0.005, lab:'Forgot the lime used up by CO2', msg:'CO₂ reacts with lime first.'}],
     hint:'0.4 + 2.0 + 1.4 + 0.5.'},
    {type:'num', key:'tp_lsLmg', title:'Lime in mg/L', unit:'mg/L Ca(OH)₂',
     prompt:'Convert the lime dose to mg/L of Ca(OH)₂.',
     eq:'mg/L = meq/L × 37', answer:LS_LMG, rel:0.005,
     traps:[{id:'tp_lsLmg74', v:LS_L * 74, abs:0.05, lab:'Used molar mass instead of equivalent weight for lime', msg:'Ca(OH)₂ has 2 equivalents per mole: EW = 37.'}],
     hint:'4.3 × 37.'},
    {type:'num', key:'tp_lsS', title:'Soda ash', unit:'mg/L Na₂CO₃',
     prompt:'How much soda ash is needed, in mg/L?',
     eq:'soda = MgSO₄ (meq/L) × 53', answer:LS_SMG, rel:0.005,
     traps:[{id:'tp_lsSmeq', v:LS_S, abs:0.005, lab:'Left the soda ash dose in meq/L', msg:'Multiply by 53 mg/meq.'}],
     hint:'0.5 × 53.'}],
   debrief:`${fmt(LS_LMG)} mg/L of lime and ${f1(LS_SMG)} mg/L of soda ash. Some hardness remains (about 30 as Ca and 10 as Mg): that’s the practical limit.`},

  {id:16, ch:'chem', art:'carbon', name:'The phenol spill', tag:'Sorption',
   tagline:'Isotherms and carbon dose',
   brief:`Phenol leaked into a ${fmt(SB.Vt)} m³ storage tank at ${SB.C0} mg/L. In the lab, 1 L of the water with ${SB.M} g of powdered activated carbon reached ${SB.Ce} mg/L. The best-fit Freundlich isotherm is S = ${f1(SB.k)} C<sup>${SB.n}</sup> (S in mg/g, C in mg/L).`,
   facts:[[`${SB.C0} mg/L`,'phenol'],[`${SB.M} g → ${SB.Ce} mg/L`,'lab bottle'],[`S = ${f1(SB.k)}C^${SB.n}`,'Freundlich']],
   steps:[
    {type:'num', key:'tp_sbS', title:'Loading in the bottle', unit:'mg/g',
     prompt:'How much phenol did each gram of carbon take up in the bottle?',
     eq:'C<sub>0</sub>V = CV + MS', answer:SB_S, rel:0.01,
     traps:[{id:'tp_sbSC', v:SB.C0 * SB.V / SB.M, lab:'Used initial concentration without subtracting the equilibrium value', msg:'Only what left the water went onto the carbon: C₀ − C.'}],
     hint:'(50 − 13) × 1 / 0.1.'},
    {type:'num', key:'tp_sbSt', title:'Capacity at the target', unit:'mg/g',
     prompt:'The target is 1 mg/L. What is the carbon’s capacity at that concentration?',
     eq:'S = k C<sup>n</sup>', answer:SB_ST, rel:0.01,
     traps:[{id:'tp_sbStC0', v:SB.k * Math.pow(SB.C0, SB.n), lab:'Read the isotherm at the starting concentration', msg:'In a batch, carbon ends up in equilibrium with the final concentration.'}],
     hint:'At C = 1, S = k.'},
    {type:'num', key:'tp_sbKg', title:'Carbon to buy', unit:'kg',
     prompt:'How much powdered carbon is needed for the whole tank?',
     eq:'M = V (C<sub>0</sub> − C) / S', answer:SB_KG, rel:0.01,
     traps:[{id:'tp_sbKgS', v:SB.Vt * (SB.C0 - SB.Ct) / SB_S, lab:'Used the lab-bottle loading instead of the isotherm at the target', msg:'At 1 mg/L the carbon holds far less than at 13 mg/L.'}],
     hint:'1000 m³ × 49 g/m³ / 72.1 g/kg.'}],
   debrief:`About ${fmt(SB_KG)} kg of carbon. At low concentrations carbon holds less, which is why polishing to tight limits is expensive.`},

  // ===== 5. Desalination and disinfection =====
  {id:17, ch:'desdis', art:'distill', name:'Where does the salt go?', tag:'Mass balance',
   tagline:'Brine from the distillation unit',
   brief:`The thermal desalination unit takes in ${fmt(DS.Qf)} m³/d of seawater at ${fmt(DS.Cf)} mg/L TDS and produces ${fmt(DS.Qp)} m³/d of fresh water at ${DS.Cp} mg/L. Everything else leaves as brine.`,
   facts:[[`${fmt(DS.Qf)} m³/d`,'feed'],[`${fmt(DS.Cf)} mg/L`,'feed TDS'],[`${fmt(DS.Qp)} m³/d @ ${DS.Cp}`,'product']],
   steps:[
    {type:'num', key:'tp_dsQb', title:'Brine flow', unit:'m³/d',
     prompt:'What is the brine flow?',
     eq:'Q<sub>B</sub> = Q<sub>F</sub> − Q<sub>P</sub>', answer:DS_QB, rel:0.005,
     traps:[{id:'tp_dsQbF', v:DS.Qf, lab:'Took brine flow as the feed flow', msg:'Water balance: brine = feed − product.'}],
     hint:'10,000 − 8,000.'},
    {type:'num', key:'tp_dsCb', title:'Brine TDS', unit:'mg/L',
     prompt:'What is the TDS of the brine?',
     eq:'Q<sub>F</sub>C<sub>F</sub> = Q<sub>P</sub>C<sub>P</sub> + Q<sub>B</sub>C<sub>B</sub>', answer:DS_CB, rel:0.005,
     traps:[{id:'tp_dsCbF', v:DS.Cf, lab:'Assumed brine has the same salinity as the feed', msg:'Almost all the salt ends up in a fifth of the water, so the brine is far saltier.'}],
     hint:'(4 × 10⁸ − 4 × 10⁵) / 2000.'},
    {type:'num', key:'tp_dsRec', title:'Recovery', unit:'%',
     prompt:'What is the recovery?',
     eq:'r = Q<sub>P</sub> / Q<sub>F</sub>', answer:DS_REC, abs:0.05,
     traps:[{id:'tp_dsRecB', v:DS_QB / DS.Qf * 100, abs:0.05, lab:'Gave the brine fraction instead of recovery', msg:'Recovery is the product fraction.'}],
     hint:'8000 / 10,000.'}],
   debrief:`${fmt(DS_QB)} m³/d of brine at ${fmt(DS_CB)} mg/L: five times saltier than the sea. The outfall needs diffusers to protect the marine life.`},

  {id:18, ch:'desdis', art:'ro', name:'Pushing past osmosis', tag:'Design',
   tagline:'Reverse osmosis membrane area',
   brief:`The new seawater RO train must produce ${fmt(RO.Q)} m³/d. The membrane coefficient is K = ${RO.K} m³/(m²·d·bar) at 25 °C. Feed pressure exceeds permeate by ${RO.dp} bar, and the osmotic pressure difference is ${RO.dpi} bar. In winter (18 °C) you need ${RO.cf}× more area.`,
   facts:[[`${fmt(RO.Q)} m³/d`,'permeate'],[`Δp ${RO.dp} / Δπ ${RO.dpi} bar`,'pressures'],[`× ${RO.cf}`,'winter area factor']],
   steps:[
    {type:'num', key:'tp_roF', title:'Water flux', unit:'m³/m²·d',
     prompt:'What is the water flux through the membrane?',
     eq:'F<sub>w</sub> = K (Δp − Δπ)', answer:RO_F, abs:0.0005,
     traps:[{id:'tp_roFpi', v:RO.K * RO.dp, abs:0.0005, lab:'Ignored osmotic pressure in RO flux', msg:'Only the pressure above osmotic pressure drives water through.'}],
     hint:'0.015 × (60 − 30).'},
    {type:'num', key:'tp_roA', title:'Area at 25 °C', unit:'m²',
     prompt:'What membrane area is needed at 25 °C?',
     eq:'A = Q / F<sub>w</sub>', answer:RO_A, rel:0.01,
     traps:[{id:'tp_roAx', v:RO.Q * RO_F, lab:'Multiplied flow by flux to get area', msg:'A = Q / F_w.'}],
     hint:'10,000 / 0.45.'},
    {type:'num', key:'tp_roAT', title:'Design area', unit:'m²',
     prompt:'What area must be installed to cover winter?',
     eq:'A<sub>design</sub> = A<sub>25</sub> × factor', answer:RO_AT, rel:0.01,
     traps:[{id:'tp_roATd', v:RO_A / RO.cf, lab:'Divided by the temperature factor', msg:'Colder water is more viscous; you need more area, not less.'}],
     hint:'22,222 × 1.25.'}],
   debrief:`${fmt(RO_AT)} m² of membrane: about ${Math.ceil(RO_AT / 37)} standard 8-inch elements. Pressure is energy, so recovering it from the brine matters.`},

  {id:19, ch:'desdis', art:'logs', name:'Counting in logs', tag:'Calculation',
   tagline:'Log inactivation and CT',
   brief:`At the wastewater plant, the disinfection unit cuts coliforms from ${fmt(LG.N0)} to ${LG.N} per 100 mL. Separately, the water plant achieves 99% Giardia inactivation with ${LG.C1} mg/L free chlorine for ${LG.t1} minutes. Operators want to lower the dose to ${LG.C2} mg/L.`,
   facts:[[`${fmt(LG.N0)} → ${LG.N}`,'coliforms /100 mL'],[`${LG.C1} mg/L × ${LG.t1} min`,'current'],[`${LG.C2} mg/L`,'proposed dose']],
   steps:[
    {type:'num', key:'tp_lgL', title:'Log inactivation', unit:'log',
     prompt:'What log inactivation does the unit achieve?',
     eq:'log inactivation = −log(1 − efficiency) = log(N<sub>0</sub>/N)', answer:LG_L, abs:0.005,
     traps:[{id:'tp_lgLln', v:Math.log(LG.N0 / LG.N), abs:0.005, lab:'Used ln instead of log10 for log inactivation', msg:'Log inactivation is base 10.'}],
     hint:'log(1000).'},
    {type:'num', key:'tp_lgT2', title:'New contact time', unit:'min',
     prompt:'At 2 mg/L, what contact time keeps the same inactivation?',
     eq:'C<sub>1</sub>t<sub>1</sub> = C<sub>2</sub>t<sub>2</sub>', answer:LG_T2, rel:0.005,
     traps:[{id:'tp_lgT2x', v:LG.C2 * LG.t1 / LG.C1, lab:'Inverted the CT relationship', msg:'Less chlorine needs more time: t₂ = C₁t₁ / C₂.'}],
     hint:'36 / 2.'},
    {type:'choice', key:'tp_lgStrong', title:'The strongest disinfectant',
     prompt:'For 1-log Giardia inactivation, the CT table lists: free chlorine about 35, chloramine about 600, chlorine dioxide about 8, ozone about 0.5 mg·min/L. Which is strongest?',
     options:[
      {t:'Ozone: it needs the lowest CT', r:'ok', msg:'Right. Lower CT means it works faster at lower doses.'},
      {t:'Chloramine: it has the highest CT', r:'bad', lab:'Read a high CT as a strong disinfectant', msg:'High CT means weak. Chloramine is weak but long-lasting.'},
      {t:'Free chlorine: it’s the most common', r:'bad', lab:'Confused common use with disinfection strength', msg:'Chlorine is popular for its residual, not because it’s strongest.'}]}],
   debrief:`${f1(LG_L)}-log removal, and ${fmt(LG_T2)} min of contact at the lower dose. Ozone kills fastest but leaves no residual in the pipes.`},

  {id:20, ch:'desdis', art:'chlorine', name:'Chlorine on the dosing panel', tag:'Operation',
   tagline:'Demand, dose and the right disinfectant',
   brief:`The operator doses ${CD.dose} mg/L of chlorine and measures ${CD.res} mg/L residual leaving the contact tank. The plant treats ${fmt(CD.Q)} m³/d.`,
   facts:[[`${CD.dose} mg/L`,'applied dose'],[`${CD.res} mg/L`,'residual'],[`${fmt(CD.Q)} m³/d`,'flow']],
   steps:[
    {type:'num', key:'tp_cdDem', title:'Chlorine demand', unit:'mg/L',
     prompt:'What is the chlorine demand of the water?',
     eq:'demand = dose − residual', answer:CD_DEM, abs:0.005,
     traps:[{id:'tp_cdDemS', v:CD.dose + CD.res, abs:0.005, lab:'Added residual to dose to get demand', msg:'Demand is what was used up: dose − residual.'}],
     hint:'5 − 1.5.'},
    {type:'num', key:'tp_cdKg', title:'Chlorine per day', unit:'kg/d',
     prompt:'How much chlorine is used per day?',
     eq:'M = dose × Q / 1000', answer:CD_KG, rel:0.005,
     traps:[{id:'tp_cdKgR', v:CD.res * CD.Q / 1000, lab:'Calculated chlorine use from the residual instead of the dose', msg:'You pay for the whole applied dose.'}],
     hint:'5 × 20,000 / 1000.'},
    {type:'match', key:'tp_cdMatch', title:'Pros and cons',
     prompt:'Match each disinfectant to its key trait.',
     choices:['Free chlorine','Chloramine','Ozone','UV'],
     items:[
      {t:'Cheap with a good residual, but forms THMs with organics', ans:'Free chlorine'},
      {t:'Weak but long-lasting residual for big networks', ans:'Chloramine'},
      {t:'Very strong, no residual, generated on site', ans:'Ozone'},
      {t:'No chemicals added, no residual, needs clear water', ans:'UV'}],
     okMsg:'All matched.',
     lab:'Mismatched disinfectant traits'}],
   debrief:`Demand ${f1(CD_DEM)} mg/L and ${fmt(CD_KG)} kg of chlorine a day. Many plants pair a strong primary disinfectant with chlorine or chloramine for the network.`},

  // ===== 6. Biological treatment =====
  {id:21, ch:'bio', art:'aeration', name:'Inside the aeration tank', tag:'Calculation',
   tagline:'Aeration period, F/M and removal',
   brief:`The activated sludge plant treats Q = ${fmt(AS.Q)} m³/d with ${fmt(AS.QR)} m³/d of return sludge. The aeration tank is ${fmt(AS.V)} m³ with MLSS ${fmt(AS.X)} mg/L. BOD falls from ${AS.S0} to ${AS.Se} mg/L.`,
   facts:[[`${fmt(AS.Q)} + ${fmt(AS.QR)} m³/d`,'Q + Q_R'],[`${fmt(AS.V)} m³`,'tank volume'],[`${fmt(AS.X)} mg/L`,'MLSS']],
   steps:[
    {type:'num', key:'tp_asT', title:'Aeration period', unit:'h',
     prompt:'Following the course definition (V over the total flow through the tank, Q + Q<sub>R</sub>), what is the aeration period?',
     eq:'t = V / (Q + Q<sub>R</sub>)', answer:AS_T, rel:0.01,
     traps:[{id:'tp_asTq', v:AS.V / AS.Q * 24, lab:'Left the return flow out of the aeration period', msg:'The tank also carries the return sludge flow.'}],
     hint:'2800 / 11,300 days.'},
    {type:'num', key:'tp_asFM', title:'F/M ratio', unit:'d⁻¹',
     prompt:'What is the food-to-microorganism ratio?',
     eq:'F/M = Q·BOD<sub>in</sub> / (V·MLSS)', answer:AS_FM, abs:0.0005,
     traps:[{id:'tp_asFMinv', v:AS.V * AS.X / (AS.Q * AS.S0), abs:0.0005, lab:'Inverted the F/M ratio', msg:'Food on top, microorganisms below.'}],
     hint:'8100 × 185 / (2800 × 2600).'},
    {type:'num', key:'tp_asE', title:'BOD removal', unit:'%',
     prompt:'What is the BOD removal efficiency?',
     eq:'E = (BOD<sub>in</sub> − BOD<sub>out</sub>) / BOD<sub>in</sub>', answer:AS_E, abs:0.05,
     traps:[{id:'tp_asEr', v:AS.Se / AS.S0 * 100, abs:0.05, lab:'Gave the fraction remaining instead of removed', msg:'Efficiency is what was taken out.'}],
     hint:'(185 − 15) / 185.'}],
   debrief:`${f1(AS_T)} h of aeration, F/M ${f2(AS_FM)} d⁻¹ and ${f1(AS_E)}% BOD removal: a conventional plant doing its job.`},

  {id:22, ch:'bio', art:'sludgeage', name:'How old are the bugs?', tag:'Operation',
   tagline:'Recycle ratio and sludge age',
   brief:`The same plant wastes ${AS.Qw} m³/d of sludge at ${fmt(AS.Xw)} mg/L. The effluent carries ${AS.SSe} mg/L of suspended solids.`,
   facts:[[`${AS.Qw} m³/d @ ${fmt(AS.Xw)}`,'waste sludge'],[`${AS.SSe} mg/L`,'effluent SS'],[`${fmt(AS.V)} m³ @ ${fmt(AS.X)}`,'tank solids']],
   steps:[
    {type:'num', key:'tp_asR', title:'Recycle ratio', unit:'(–)',
     prompt:'What is the recycle ratio?',
     eq:'R = Q<sub>R</sub> / Q', answer:AS_R, abs:0.0005,
     traps:[{id:'tp_asRinv', v:AS.Q / AS.QR, abs:0.0005, lab:'Inverted the recycle ratio', msg:'R = Q_R / Q.'}],
     hint:'3200 / 8100.'},
    {type:'num', key:'tp_asSRT', title:'Sludge age', unit:'d',
     prompt:'What is the sludge age (mean cell residence time)?',
     eq:'SRT = V·MLSS / (Q<sub>w</sub>X<sub>w</sub> + (Q − Q<sub>w</sub>)SS<sub>e</sub>)', answer:AS_SRT, rel:0.01,
     traps:[{id:'tp_asSRTn', v:AS_SRTn, lab:'Ignored solids lost in the effluent for sludge age', msg:'Effluent solids leave the system too. Include them.'}],
     hint:'7.28 × 10⁶ / (1.27 × 10⁶ + 0.12 × 10⁶).'},
    {type:'choice', key:'tp_asOld', title:'Older sludge?',
     prompt:'If the operator halves the wasting rate, what happens?',
     options:[
      {t:'Sludge age and MLSS rise; F/M falls', r:'ok', msg:'Right. Less wasting, more biomass held, less food per bug.'},
      {t:'Sludge age falls', r:'bad', lab:'Reversed the effect of wasting on sludge age', msg:'Less wasting keeps solids longer: SRT rises.'},
      {t:'Nothing changes: wasting only affects the sludge line', r:'bad', lab:'Thought wasting rate doesn’t affect the process', msg:'Wasting is the main control knob for SRT.'}]}],
   debrief:`R = ${f2(AS_R)} and a sludge age of ${f1(AS_SRT)} days. Wasting is the operator’s main control knob.`},

  {id:23, ch:'bio', art:'trickling', name:'The old trickling filter', tag:'Calculation',
   tagline:'Hydraulic and BOD loading',
   brief:`A second, older train uses a trickling filter: ${TF.D} m diameter, ${TF.H} m deep, with recirculation ratio R = ${TF.R}. It receives Q = ${fmt(TF.Q)} m³/d of raw sewage at ${TF.bod} mg/L BOD; the primary clarifier removes ${TF.prim * 100}% of the BOD first.`,
   facts:[[`${TF.D} m × ${TF.H} m`,'diameter × depth'],[`R = ${TF.R}`,'recirculation'],[`${TF.bod} mg/L`,'raw BOD']],
   steps:[
    {type:'num', key:'tp_tfHL', title:'Hydraulic loading', unit:'m³/m²·d',
     prompt:'What is the hydraulic loading, including recirculation?',
     eq:'HL = Q(1 + R) / A', answer:TF_HL, rel:0.01,
     traps:[{id:'tp_tfHLnr', v:TF.Q / TF_A, lab:'Left recirculation out of the hydraulic loading', msg:'Recirculated flow also passes over the media.'}],
     hint:'A = π × 26² / 4 = 531 m².'},
    {type:'num', key:'tp_tfBL', title:'BOD loading', unit:'kg/m³·d',
     prompt:'What is the BOD loading on the filter media (settled BOD only, not recirculation)?',
     eq:'BL = Q × BOD<sub>settled</sub> / V', answer:TF_BL, rel:0.01,
     traps:[{id:'tp_tfBLraw', v:TF.Q * TF.bod / 1000 / (TF_A * TF.H), lab:'Used raw BOD instead of settled BOD for filter loading', msg:'The primary clarifier removes 35% first: use 117 mg/L.'}],
     hint:'Settled BOD = 0.65 × 180 = 117 mg/L.'}],
   debrief:`HL ${f1(TF_HL)} m³/m²·d and ${f2(TF_BL)} kg BOD/m³·d. From the efficiency curves, that loading gives about ${TF.E20 * 100}% removal at 20 °C.`},

  {id:24, ch:'bio', art:'winter', name:'A cold night at the filter', tag:'Finale',
   tagline:'Temperature and the final effluent',
   brief:`At 20 °C the trickling filter removes ${TF.E20 * 100}% of the settled BOD. On a cold winter night the wastewater drops to ${TF.T} °C. The discharge permit is 30 mg/L BOD.`,
   facts:[[`${TF.E20 * 100}%`,'E at 20 °C'],[`${TF.T} °C`,'winter temperature'],['30 mg/L','permit']],
   steps:[
    {type:'num', key:'tp_tfE', title:'Efficiency at 16 °C', unit:'(fraction)',
     prompt:'What is the removal efficiency at 16 °C?',
     eq:'E<sub>T</sub> = E<sub>20</sub> × 1.035<sup>(T − 20)</sup>', answer:TF_ET, abs:0.0005,
     traps:[{id:'tp_tfEup', v:TF.E20 * Math.pow(1.035, 20 - TF.T), abs:0.0005, lab:'Flipped the temperature correction exponent', msg:'Colder water slows the bugs: (T − 20) is negative.'}],
     hint:'1.035^(−4) = 0.871.'},
    {type:'num', key:'tp_tfEff', title:'Effluent BOD', unit:'mg/L',
     prompt:'What is the effluent BOD?',
     eq:'BOD<sub>out</sub> = BOD<sub>in</sub> (1 − E)', answer:TF_EFF, rel:0.01,
     traps:[{id:'tp_tfEffraw', v:TF.bod * (1 - TF_ET), lab:'Applied filter efficiency to raw instead of settled BOD', msg:'The filter receives 117 mg/L, not 180.'},
            {id:'tp_tfEffE', v:TF_S * TF_ET, lab:'Gave BOD removed instead of BOD remaining', msg:'Remaining = BOD_in × (1 − E).'}],
     hint:'117 × (1 − 0.68).'},
    {type:'choice', key:'tp_tfFix', title:'Over the permit',
     prompt:'The effluent is above 30 mg/L. What’s the best quick fix?',
     options:[
      {t:'Raise the recirculation ratio to improve contact and removal', r:'ok', msg:'Right. More recirculation raises efficiency on the curves. Covering the filter to keep it warm helps too.'},
      {t:'Turn off recirculation to save energy', r:'bad', lab:'Reduced recirculation when removal is too low', msg:'That lowers efficiency further.'},
      {t:'Add more chlorine to the effluent', r:'bad', lab:'Used chlorine to fix high BOD', msg:'Chlorine disinfects; it doesn’t remove BOD.'}]}],
   debrief:`At ${TF.T} °C the filter drops to ${fmt(TF_ET * 100)}% and the effluent hits ${fmt(TF_EFF)} mg/L, over the permit. Recirculation goes up and the filter gets a cover. Khalid: “Every unit on this site, you’ve now run. Welcome to the team.”`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const water = (x, y, w, h, o = 0.35) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--cold)" opacity="${o}"/>`;
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
const dots = (n, x0, y0, w, h, r = 2, col = 'var(--muted)', seed = 5) => { let s = seed, o = ''; for (let i = 0; i < n; i++){ s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280; o += `<circle cx="${(x0 + a * w).toFixed(1)}" cy="${(y0 + b * h).toFixed(1)}" r="${r}" fill="${col}"/>`; } return o; };
const axes = (x0, y0, w, h, xl, yl) => `<line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}" stroke="var(--ink)"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h}" stroke="var(--ink)"/><text x="${x0 + w - 50}" y="${y0 + 14}" class="svgmuted">${xl}</text><text x="${x0 + 4}" y="${y0 - h + 4}" class="svgmuted">${yl}</text>`;

const ART = {
  beaker(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Seawater and groundwater beakers">
    ${[[70, 'seawater', 'var(--cold)', 0.6], [230, 'groundwater', 'var(--cold)', 0.3]].map(([x, t, c, o]) => `<path d="M${x} 30 v90 h60 v-90" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${x + 2}" y="60" width="56" height="58" fill="${c}" opacity="${o}"/><text x="${x - 6}" y="142" class="svgmuted">${t}</text>`).join('')}
    ${dots(30, 74, 64, 52, 50, 1.6, 'var(--ink)', 3)}${dots(8, 234, 64, 52, 50, 2.4, 'var(--hot)', 7)}<text x="150" y="60" class="svgtext">40,000</text><text x="150" y="76" class="svgmuted">mg/L TDS</text><text x="300" y="80" class="svgtext">Ca²⁺</text></svg>`; },
  town(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Town growing and two treatment units in series">
    ${[[20, 80], [44, 66], [68, 90]].map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="${120 - y}" fill="var(--hot-soft)" stroke="var(--ink)"/>`).join('')}${[[92, 60], [116, 76]].map(([x, y]) => `<rect x="${x}" y="${y}" width="20" height="${120 - y}" fill="none" stroke="var(--ink)" stroke-dasharray="3 3"/>`).join('')}
    ${box(170, 70, 60, 40)}<text x="186" y="94" class="svgtext">40%</text>${box(260, 70, 60, 40)}<text x="276" y="94" class="svgtext">50%</text>${arrow(146, 90, 168, 90, 'var(--cold)', 2)}${arrow(232, 90, 258, 90, 'var(--cold)', 2)}${arrow(322, 90, 350, 90, 'var(--cold)', 2)}<text x="20" y="140" class="svgmuted">10 years of growth</text></svg>`; },
  petri(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Petri dishes with coliform colonies">
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="${50 + i * 65}" cy="70" r="26" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>${dots([1, 0, 2, 6, 0][i], 34 + i * 65, 54, 32, 32, 3, 'var(--hot)', i + 3)}`).join('')}
    <text x="250" y="120" class="svgtext">&gt; 4 /100 mL</text><text x="40" y="136" class="svgmuted">40 samples a month</text></svg>`; },
  dish(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Evaporating dish, filter and furnace">
    <path d="M30 80 Q70 110 110 80" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/><text x="50" y="130" class="svgmuted">TS</text>
    <path d="M150 50 L190 100 L230 50 Z" fill="none" stroke="var(--ink)" stroke-width="2"/><line x1="160" y1="60" x2="220" y2="60" stroke="var(--muted)" stroke-width="4"/><text x="176" y="130" class="svgmuted">TSS</text>
    <rect x="270" y="50" width="60" height="50" rx="4" fill="var(--hot)" opacity="0.6" stroke="var(--ink)"/><text x="278" y="80" class="svgtext">550 °C</text><text x="284" y="130" class="svgmuted">VSS</text></svg>`; },
  batch(){ const X = t => 40 + t * 25, Y = c => 130 - c * 4.4;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="First-order decay curve in a batch tank">
    ${axes(40, 130, 300, 120, 't (days)', 'C (mg/L)')}<path d="M${Array.from({length:49}, (_, i) => { const t = i * 0.25; return `${X(t)} ${Y(BR.C0 * Math.exp(-BR.k * t))}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="${X(7)}" y1="130" x2="${X(7)}" y2="20" stroke="var(--line)" stroke-dasharray="4 3"/><text x="${X(7) - 14}" y="18" class="svgmuted">7 d</text><line x1="${X(BR_T)}" y1="130" x2="${X(BR_T)}" y2="40" stroke="var(--cold)" stroke-dasharray="4 3"/><text x="${X(BR_T) + 4}" y="40" class="svgmuted">9 d</text></svg>`; },
  cstrpfr(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Stirred tank beside a long plug-flow channel">
    ${box(30, 30, 110, 100)}${water(32, 40, 106, 88)}<line x1="85" y1="10" x2="85" y2="100" stroke="var(--ink)" stroke-width="3"/><rect x="70" y="96" width="30" height="6" fill="var(--ink)"/><text x="54" y="146" class="svgmuted">CSTR</text>
    <rect x="170" y="70" width="170" height="24" fill="none" stroke="var(--ink)" stroke-width="2.5"/><rect x="172" y="72" width="166" height="20" fill="url(#pg)"/>
    <defs><linearGradient id="pg"><stop offset="0" stop-color="var(--hot)" stop-opacity="0.7"/><stop offset="1" stop-color="var(--cold)" stop-opacity="0.3"/></linearGradient></defs><text x="236" y="116" class="svgmuted">PFR</text></svg>`; },
  river(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Outfall into a creek and a downstream intake">
    <path d="M0 60 Q120 40 200 70 T360 70 V100 Q280 100 200 100 T0 92 Z" fill="var(--cold)" opacity="0.4"/>
    <path d="M60 10 V52" stroke="var(--ink)" stroke-width="5"/><rect x="40" y="0" width="40" height="14" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="86" y="14" class="svgmuted">outfall</text>
    <rect x="300" y="104" width="30" height="20" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="276" y="140" class="svgmuted">farm intake</text>${arrow(110, 80, 260, 82, 'var(--ink)', 2)}<text x="150" y="124" class="svgmuted">30 km</text></svg>`; },
  eqtank(){ const X = i => 50 + i * 48, Y = q => 130 - q / 12;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Demand bars against average plant output">
    ${axes(40, 130, 300, 120, 'time', 'm³/h')}${EQ.q.map((q, i) => `<rect x="${X(i)}" y="${Y(q)}" width="40" height="${q / 12}" fill="${q > EQ_AVGQ ? 'var(--hot)' : 'var(--cold)'}" opacity="0.6"/>`).join('')}
    <line x1="40" y1="${Y(EQ_AVGQ)}" x2="340" y2="${Y(EQ_AVGQ)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/><text x="300" y="${Y(EQ_AVGQ) - 4}" class="svgmuted">average</text></svg>`; },
  grit(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Grit particle trajectory in a channel">
    ${box(30, 40, 300, 70)}${water(32, 42, 296, 66)}${arrow(40, 30, 120, 30, 'var(--cold)', 2)}<text x="50" y="22" class="svgmuted">v_x = 0.25 m/s</text>
    <path d="M40 46 L220 106" stroke="var(--hot)" stroke-width="2" stroke-dasharray="4 3"/><circle cx="40" cy="46" r="4" fill="var(--hot)"/><circle cx="220" cy="106" r="4" fill="var(--hot)"/><text x="140" y="134" class="svgmuted">13.5 m</text></svg>`; },
  clarifier(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rectangular clarifier with weir">
    ${box(30, 40, 290, 80)}${water(32, 50, 286, 68)}<path d="M40 110 L300 118" stroke="var(--muted)" stroke-width="6" opacity="0.6"/>
    ${arrow(4, 70, 28, 70, 'var(--cold)', 3)}<rect x="300" y="44" width="16" height="8" fill="var(--ink)"/>${arrow(322, 50, 352, 50, 'var(--cold)', 3)}<text x="270" y="36" class="svgmuted">weir 50 m</text><text x="120" y="140" class="svgmuted">27 × 5 × 3.8 m</text></svg>`; },
  settletypes(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Four settling columns">
    ${['I', 'II', 'III', 'IV'].map((t, i) => { const x = 30 + i * 82; return `${box(x, 20, 50, 100)}${i === 0 ? dots(6, x + 6, 30, 38, 80, 2.4, 'var(--hot)', 3) : i === 1 ? dots(6, x + 6, 30, 38, 80, 2 + 0, 'var(--hot)', 5) + `<circle cx="${x + 26}" cy="100" r="7" fill="var(--hot)"/>` : i === 2 ? `<rect x="${x + 2}" y="70" width="46" height="48" fill="var(--hot)" opacity="0.5"/>` : `<rect x="${x + 2}" y="96" width="46" height="22" fill="var(--hot)" opacity="0.9"/>`}<text x="${x + 14}" y="140" class="svgtext">${t}</text>`; }).join('')}</svg>`; },
  filter(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Filter during backwash">
    ${box(100, 10, 160, 130)}${water(102, 14, 156, 44)}<rect x="102" y="58" width="156" height="50" fill="var(--hot-soft)"/>${dots(40, 104, 60, 152, 46, 1.6, 'var(--hot)', 9)}
    ${arrow(180, 140, 180, 116, 'var(--cold)', 3)}${arrow(140, 50, 140, 20, 'var(--cold)', 2)}${arrow(220, 50, 220, 20, 'var(--cold)', 2)}<text x="270" y="40" class="svgmuted">wash water up</text><text x="270" y="90" class="svgmuted">sand bed</text></svg>`; },
  jar(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Jar test beakers and lime bag">
    ${[0.55, 0.35, 0.12, 0.2, 0.3].map((o, i) => { const x = 20 + i * 50; return `<rect x="${x}" y="50" width="36" height="70" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${x + 2}" y="60" width="32" height="58" fill="var(--hot)" opacity="${o}"/><line x1="${x + 18}" y1="24" x2="${x + 18}" y2="96" stroke="var(--ink)" stroke-width="2"/>`; }).join('')}
    <rect x="290" y="60" width="50" height="60" rx="6" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="296" y="94" class="svgtext">lime</text><text x="100" y="140" class="svgmuted">optimum dose</text></svg>`; },
  hardness(){ const W = v => v * 50; let x = 40;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Milliequivalent bar graph">
    ${[[HD_CA / 50, 'Ca²⁺', 'var(--hot)'], [HD_MG / 50, 'Mg²⁺', 'var(--hot-soft)']].map(([v, t, c]) => { const s = `<rect x="${x}" y="40" width="${W(v)}" height="30" fill="${c}" stroke="var(--ink)"/><text x="${x + 6}" y="60" class="svgtext">${t}</text>`; x += W(v); return s; }).join('')}
    <rect x="40" y="80" width="${W(HD_ALK / 50)}" height="30" fill="var(--cold)" opacity="0.6" stroke="var(--ink)"/><text x="46" y="100" class="svgtext">HCO₃⁻</text><text x="40" y="134" class="svgmuted">meq/L</text>
    <line x1="${40 + W(HD_ALK / 50)}" y1="30" x2="${40 + W(HD_ALK / 50)}" y2="118" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="${44 + W(HD_ALK / 50)}" y="28" class="svgmuted">NCH →</text></svg>`; },
  softening(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Softening basin with precipitate">
    ${box(60, 30, 240, 100)}${water(62, 40, 236, 88)}${dots(40, 70, 90, 220, 36, 2.2, 'var(--ink)', 11)}<rect x="62" y="118" width="236" height="10" fill="var(--muted)"/>
    <rect x="20" y="4" width="50" height="26" rx="4" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="26" y="22" class="svgtext">lime</text><rect x="290" y="4" width="62" height="26" rx="4" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="294" y="22" class="svgtext">soda</text><text x="120" y="70" class="svgmuted">CaCO₃ + Mg(OH)₂ ↓</text></svg>`; },
  carbon(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Freundlich isotherm curve">
    ${axes(40, 130, 300, 120, 'C (mg/L)', 'S (mg/g)')}<path d="M${Array.from({length:41}, (_, i) => { const c = 0.1 + i * 1.25; return `${40 + c * 5.8} ${130 - SB.k * Math.pow(c, SB.n) / 4}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <circle cx="${40 + SB.Ce * 5.8}" cy="${130 - SB_S / 4}" r="5" fill="var(--cold)"/><text x="${44 + SB.Ce * 5.8}" y="${126 - SB_S / 4}" class="svgmuted">lab bottle</text><circle cx="${40 + SB.Ct * 5.8}" cy="${130 - SB_ST / 4}" r="5" fill="var(--ink)"/><text x="60" y="${118 - SB_ST / 4}" class="svgmuted">target</text></svg>`; },
  distill(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Distillation unit mass balance">
    ${box(130, 30, 100, 90)}<text x="148" y="80" class="svgtext">distiller</text>${arrow(20, 75, 128, 75, 'var(--cold)', 3)}<text x="20" y="66" class="svgmuted">seawater</text>
    ${arrow(232, 50, 340, 50, 'var(--cold)', 3)}<text x="250" y="40" class="svgmuted">fresh water</text>${arrow(232, 104, 340, 104, 'var(--hot)', 4)}<text x="270" y="126" class="svgmuted">brine</text></svg>`; },
  ro(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Reverse osmosis membrane">
    <rect x="30" y="30" width="300" height="40" fill="var(--cold)" opacity="0.6"/><rect x="30" y="74" width="300" height="6" fill="var(--ink)"/><rect x="30" y="84" width="300" height="36" fill="var(--cold)" opacity="0.2"/>
    ${[80, 150, 220, 290].map(x => arrow(x, 60, x, 100, 'var(--cold)', 2)).join('')}${dots(30, 34, 34, 292, 30, 1.8, 'var(--ink)', 13)}<text x="40" y="24" class="svgmuted">seawater, 60 bar</text><text x="40" y="140" class="svgmuted">permeate</text></svg>`; },
  logs(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Log reduction staircase">
    ${[0, 1, 2, 3].map(i => `<rect x="${40 + i * 74}" y="${20 + i * 26}" width="64" height="${110 - i * 26}" fill="var(--hot)" opacity="${0.8 - i * 0.18}"/><text x="${48 + i * 74}" y="${16 + i * 26}" class="svgmuted">${['10,000', '1,000', '100', '10'][i]}</text>`).join('')}
    <text x="250" y="40" class="svgtext">3-log</text><text x="250" y="56" class="svgmuted">= 99.9%</text></svg>`; },
  chlorine(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Chlorine dose split into demand and residual">
    <rect x="40" y="50" width="196" height="34" fill="var(--hot)" opacity="0.5"/><rect x="236" y="50" width="84" height="34" fill="var(--cold)" opacity="0.6"/>
    <text x="90" y="72" class="svgtext">demand 3.5</text><text x="250" y="72" class="svgtext">1.5</text><text x="240" y="104" class="svgmuted">residual</text><path d="M40 40 h280" stroke="var(--ink)"/><text x="130" y="32" class="svgtext">dose 5 mg/L</text></svg>`; },
  aeration(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Aeration tank with return sludge">
    ${box(40, 30, 180, 80)}<rect x="42" y="40" width="176" height="68" fill="var(--hot-soft)"/>${dots(20, 50, 46, 160, 56, 3, 'var(--cold)', 3)}
    <path d="M250 40 L300 40 L290 100 L260 100 Z" fill="none" stroke="var(--ink)" stroke-width="2"/>${arrow(222, 60, 248, 60, 'var(--cold)', 2)}${arrow(302, 46, 350, 46, 'var(--cold)', 2)}
    <path d="M275 102 V130 H100 V112" fill="none" stroke="var(--hot)" stroke-width="2" stroke-dasharray="5 3"/><text x="140" y="146" class="svgmuted">return sludge Q_R</text>${arrow(4, 60, 38, 60, 'var(--cold)', 2)}</svg>`; },
  sludgeage(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Solids leaving by wasting and in the effluent">
    ${box(60, 30, 160, 80)}<rect x="62" y="40" width="156" height="68" fill="var(--hot-soft)"/>${dots(30, 70, 46, 140, 56, 2.4, 'var(--hot)', 5)}
    ${arrow(222, 50, 340, 50, 'var(--cold)', 2)}<text x="250" y="42" class="svgmuted">effluent SS</text>${arrow(140, 112, 140, 146, 'var(--hot)', 4)}<text x="150" y="140" class="svgtext">waste Q_w</text><text x="70" y="24" class="svgmuted">SRT = solids held / solids lost</text></svg>`; },
  trickling(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Trickling filter with rotating arm">
    <ellipse cx="180" cy="40" rx="140" ry="20" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M40 40 V120 Q180 150 320 120 V40" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>${dots(60, 50, 50, 260, 70, 4, 'var(--muted)', 17)}
    <line x1="60" y1="36" x2="300" y2="44" stroke="var(--ink)" stroke-width="4"/>${[90, 140, 220, 270].map(x => `<line x1="${x}" y1="44" x2="${x}" y2="56" stroke="var(--cold)" stroke-width="2"/>`).join('')}<text x="140" y="16" class="svgmuted">26 m diameter</text></svg>`; },
  winter(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Cold night over the trickling filter">
    <rect x="0" y="0" width="360" height="150" fill="var(--cold)" opacity="0.12"/><circle cx="310" cy="30" r="16" fill="var(--bg)" stroke="var(--muted)"/>${dots(14, 10, 10, 260, 40, 1.4, 'var(--muted)', 21)}
    <path d="M60 80 V130 Q180 150 300 130 V80" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/><ellipse cx="180" cy="80" rx="120" ry="16" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <rect x="20" y="70" width="14" height="60" rx="7" fill="none" stroke="var(--ink)"/><rect x="23" y="104" width="8" height="24" fill="var(--cold)"/><text x="14" y="146" class="svgtext">16 °C</text></svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (25–36): bring every chapter to six levels ----
const fx = (v, d = 2) => (+v).toFixed(d);
const EC = {ec:1200, k:0.65, sal:35, rho:1.025};
const RS = {r:[0.6, 0.8, 0.9]};
const RS_left = RS.r.reduce((p, r) => p * (1 - r), 1);
const TR = {t10:18, hrt:40, C:1.2};
const TR_bf = TR.t10 / TR.hrt;
const WO = {V:200, Q:50, C0:20, C:2};
const WO_t = WO.V / WO.Q, WO_T = WO_t * Math.log(WO.C0 / WO.C);
const SL = {Q:15000, R:0.5, X:3000, A:1200};
const SL_slr = SL.Q * (1 + SL.R) * SL.X / 1000 / SL.A;
const UF = {h:30, v:10, bw:6};
const UF_V = UF.h * UF.v, UF_e = (UF_V - UF.bw) / UF_V;
const GAC = {V:40, Q:400, kg:20000, vol:1.2e6};
const IX = {cap:50, V:2, hard:250};
const IX_kg = IX.cap * IX.V, IX_m3 = IX_kg * 1000 / IX.hard;
const OS = {g:35, MW:58.44, T:298};
const OS_M = OS.g / OS.MW, OS_pi = 2 * OS_M * 0.08314 * OS.T;
const UV = {I:10, t:4, need:12, I2:3};
const PX = {Y:0.6, Q:15000, dS:190, kd:0.06, srt:10};
const PX_g = PX.Y * PX.Q * PX.dS / 1000, PX_net = PX_g / (1 + PX.kd * PX.srt);
const NI = {Q:15000, N:30};
const NI_kg = NI.Q * NI.N / 1000;

LEVELS.push(
  // ===== Units and water quality =====
  {id:25, ch:'basics', art:'beaker', name:'Salty, brackish or fresh?', tag:'Lab',
   tagline:'Conductivity and salinity',
   brief:`A groundwater well reads an electrical conductivity of ${EC.ec} µS/cm. Use TDS ≈ ${EC.k} × EC. Khalid also wants seawater’s ${EC.sal} g/kg salinity in mg/L (density ${EC.rho} kg/L).`,
   facts:[[`${EC.ec} µS/cm`,'well EC'],[`${EC.k}`,'TDS/EC factor'],[`${EC.sal} g/kg`,'seawater salinity']],
   steps:[
    {type:'num', key:'tp2_ecT', title:'Well TDS', unit:'mg/L',
     prompt:'Estimate the TDS of the well water.', eq:'TDS ≈ 0.65 × EC', answer:EC.k * EC.ec, rel:0.01,
     traps:[{id:'tp2_ecTd', v:EC.ec / EC.k, lab:'Divided by the conversion factor instead of multiplying', msg:'TDS (mg/L) is a bit less than EC (µS/cm).'}],
     hint:'0.65 × 1200.'},
    {type:'num', key:'tp2_ecS', title:'Seawater TDS', unit:'mg/L',
     prompt:'What is the seawater salinity in mg/L?', eq:'mg/L = g/kg × 1000 × density', answer:EC.sal * 1000 * EC.rho, rel:0.01,
     traps:[{id:'tp2_ecSn', v:EC.sal * 1000, lab:'Ignored seawater density converting g/kg to mg/L', msg:'A litre of seawater weighs 1.025 kg.'}],
     hint:'35 × 1000 × 1.025.'},
    {type:'choice', key:'tp2_eccls', title:'Classify the well',
     prompt:'How would you classify the well water?',
     options:[{t:'Fresh (under about 1000 mg/L)', r:'ok', msg:'Right, though near the upper end of good taste.'},
      {t:'Brackish', r:'bad', lab:'Misclassified water by TDS', msg:'Brackish starts around 1000 mg/L.'},
      {t:'Seawater', r:'bad', lab:'Misclassified water by TDS', msg:'Seawater is about 35 000 mg/L.'}]}],
   debrief:`The well has about ${fmt(EC.k * EC.ec)} mg/L TDS; seawater about ${fmt(EC.sal * 1000 * EC.rho)} mg/L. Conductivity is the quick field check.`},

  {id:26, ch:'basics', art:'dish', name:'Barriers in series', tag:'Calculation',
   tagline:'Overall and log removal',
   brief:`At the groundwater plant, particles pass three barriers: coagulation–settling removes ${RS.r[0] * 100}%, filtration ${RS.r[1] * 100}% of what is left, and a cartridge filter ${RS.r[2] * 100}% of what remains.`,
   facts:RS.r.map((r, k) => [`${r * 100}%`, `barrier ${k + 1}`]),
   steps:[
    {type:'num', key:'tp2_rsO', title:'Overall removal', unit:'%',
     prompt:'What is the overall removal?', eq:'1 − Π(1 − r<sub>i</sub>)', answer:(1 - RS_left) * 100, rel:0.001,
     traps:[{id:'tp2_rsavg', v:RS.r.reduce((a, b) => a + b, 0) / 3 * 100, lab:'Averaged removal efficiencies in series', msg:'In series, multiply the fractions left.'}],
     hint:'0.4 × 0.2 × 0.1 is what passes.'},
    {type:'num', key:'tp2_rsL', title:'Log removal', unit:'log',
     prompt:'Express it as log removal.', eq:'log = −log₁₀(fraction left)', answer:-Math.log10(RS_left), rel:0.01,
     traps:[{id:'tp2_rsln', v:-Math.log(RS_left), lab:'Used natural log for log removal', msg:'Log removal uses log₁₀.'}],
     hint:'−log₁₀ 0.008.'},
    {type:'choice', key:'tp2_rsorder', title:'Does order matter?',
     prompt:'If the three barriers were rearranged, the overall removal would…',
     options:[{t:'stay the same (in this simple model)', r:'ok', msg:'Right. Multiplication doesn’t care about order, though real plants put coarse removal first.'},
      {t:'always rise', r:'bad', lab:'Thought reordering barriers changes ideal overall removal', msg:'The product of fractions is the same.'},
      {t:'always fall', r:'bad', lab:'Thought reordering barriers changes ideal overall removal', msg:'The product is unchanged.'}]}],
   debrief:`${fx((1 - RS_left) * 100, 1)}% overall, about ${fx(-Math.log10(RS_left), 1)} logs. Multiple barriers multiply.`},

  // ===== Reactors =====
  {id:27, ch:'react', art:'cstrpfr', name:'Tracer test on the contact tank', tag:'Field test',
   tagline:'t₁₀ and baffling factor',
   brief:`Khalid runs a tracer test on the chlorine contact tank. The hydraulic detention time is ${TR.hrt} min, but 10% of the tracer comes out by ${TR.t10} min. The free chlorine residual is ${TR.C} mg/L.`,
   facts:[[`${TR.hrt} min`,'HRT'],[`${TR.t10} min`,'t₁₀'],[`${TR.C} mg/L`,'residual']],
   steps:[
    {type:'num', key:'tp2_trBF', title:'Baffling factor', unit:'(no units)',
     prompt:'What is the baffling factor?', eq:'BF = t₁₀ / HRT', answer:TR_bf, abs:0.005,
     traps:[{id:'tp2_trBFi', v:TR.hrt / TR.t10, abs:0.005, lab:'Inverted the baffling factor', msg:'BF = t₁₀/HRT, always below 1.'}],
     hint:'18 / 40.'},
    {type:'num', key:'tp2_trCT', title:'CT credit', unit:'mg·min/L',
     prompt:'What CT credit does the tank earn?', eq:'CT = C × t₁₀', answer:TR.C * TR.t10, rel:0.01,
     traps:[{id:'tp2_trCTh', v:TR.C * TR.hrt, lab:'Used HRT instead of t₁₀ for CT', msg:'Regulators use t₁₀, the time that 90% of water stays at least.'}],
     hint:'1.2 × 18.'},
    {type:'choice', key:'tp2_trfix', title:'Improve it',
     prompt:'How could Khalid raise the baffling factor without a bigger tank?',
     options:[{t:'Add baffles to make the flow more like plug flow', r:'ok', msg:'Right. Serpentine baffles can push BF to 0.7 or more.'},
      {t:'Add more chlorine', r:'mid', lab:'Raised C instead of fixing short-circuiting', msg:'That raises CT, but not the baffling factor.'},
      {t:'Increase the flow', r:'bad', lab:'Thought more flow improves hydraulics', msg:'More flow shortens contact time.'}]}],
   debrief:`BF = ${fx(TR_bf)}, CT = ${fx(TR.C * TR.t10, 1)} mg·min/L. Short-circuiting costs CT; baffles buy it back.`},

  {id:28, ch:'react', art:'eqtank', name:'Flushing the tank', tag:'Calculation',
   tagline:'Unsteady CSTR washout',
   brief:`A ${WO.V} m³ mixed tank got contaminated to ${WO.C0} mg/L. Clean water now flows through at ${WO.Q} m³/h. Khalid needs it below ${WO.C} mg/L before returning it to service.`,
   facts:[[`${WO.V} m³`,'volume'],[`${WO.Q} m³/h`,'flow'],[`${WO.C0} → ${WO.C} mg/L`,'target']],
   steps:[
    {type:'num', key:'tp2_woT', title:'Detention time', unit:'h',
     prompt:'What is the hydraulic detention time?', eq:'τ = V/Q', answer:WO_t, rel:0.01,
     traps:[{id:'tp2_woTi', v:WO.Q / WO.V, lab:'Inverted the detention time', msg:'τ = V/Q.'}],
     hint:'200 / 50.'},
    {type:'num', key:'tp2_wot', title:'Flushing time', unit:'h',
     prompt:'How long until the concentration falls to 2 mg/L?', eq:'C = C₀ e<sup>−t/τ</sup>', answer:WO_T, rel:0.01,
     traps:[{id:'tp2_wolin', v:WO_t * (1 - WO.C / WO.C0), lab:'Assumed linear washout of a mixed tank', msg:'A mixed tank washes out exponentially.'},
            {id:'tp2_woone', v:WO_t, lab:'Assumed one detention time flushes the tank', msg:'After one τ, 37% is still there.'}],
     hint:'τ × ln 10.'},
    {type:'choice', key:'tp2_wofast', title:'Faster',
     prompt:'Which would cut flushing time most?',
     options:[{t:'Drain it and refill instead of flushing through', r:'ok', msg:'Right. Draining removes the contaminated volume at once.'},
      {t:'Turn off the mixer', r:'mid', lab:'Thought stopping mixing always speeds flushing', msg:'It might create plug flow, but dead zones can make it worse.'},
      {t:'Halve the flow', r:'bad', lab:'Thought less flow speeds flushing', msg:'Less flow doubles τ.'}]}],
   debrief:`τ = ${WO_t} h and it takes ${fx(WO_T, 1)} h to flush. Mixed tanks dilute slowly, so drain when you can.`},

  // ===== Settling and filtration =====
  {id:29, ch:'phys', art:'clarifier', name:'Secondary clarifier loading', tag:'Calculation',
   tagline:'Solids loading rate',
   brief:`The wastewater plant’s secondary clarifiers have ${fmt(SL.A)} m² of surface. Flow is ${fmt(SL.Q)} m³/d with return ratio ${SL.R}, and the MLSS is ${fmt(SL.X)} mg/L.`,
   facts:[[`${fmt(SL.A)} m²`,'area'],[`${fmt(SL.Q)} m³/d`,'Q'],[`${SL.R}`,'R'],[`${fmt(SL.X)} mg/L`,'MLSS']],
   steps:[
    {type:'num', key:'tp2_slQ', title:'Flow into the clarifier', unit:'m³/d',
     prompt:'What flow enters the clarifiers (forward plus return)?', eq:'Q + Q<sub>r</sub> = Q (1 + R)', answer:SL.Q * (1 + SL.R), rel:0.01,
     traps:[{id:'tp2_slQf', v:SL.Q, lab:'Left the return flow out of the clarifier inflow', msg:'Return sludge passes through the clarifier too.'}],
     hint:'15 000 × 1.5.'},
    {type:'num', key:'tp2_slS', title:'Solids loading rate', unit:'kg/m²·d',
     prompt:'What is the solids loading rate?', eq:'SLR = (Q + Q<sub>r</sub>) X / A', answer:SL_slr, rel:0.01,
     traps:[{id:'tp2_slSf', v:SL.Q * SL.X / 1000 / SL.A, lab:'Used forward flow only for solids loading', msg:'Use Q + Q<sub>r</sub>.'}],
     hint:'22 500 × 3 / 1200.'},
    {type:'choice', key:'tp2_slok', title:'Within limits?',
     prompt:'Typical average design limits are around 100–150 kg/m²·d. What do you conclude?',
     options:[{t:'Comfortably within limits', r:'ok', msg:'Right. There is room for growth.'},
      {t:'Overloaded', r:'bad', lab:'Misjudged a solids loading check', msg:'56 is well below 100–150.'},
      {t:'Can’t tell without the overflow rate', r:'mid', lab:'Thought solids loading needs the overflow rate', msg:'Both are checked, but this one passes on its own.'}]}],
   debrief:`${fx(SL_slr, 0)} kg/m²·d, well within typical limits. Remember the return flow in clarifier loading.`},

  {id:30, ch:'phys', art:'filter', name:'Is the filter earning its keep?', tag:'Calculation',
   tagline:'Unit filter run volume',
   brief:`A groundwater plant filter runs ${UF.h} h at ${UF.v} m/h between backwashes. Each backwash uses ${UF.bw} m³ of water per m² of filter.`,
   facts:[[`${UF.h} h`,'run length'],[`${UF.v} m/h`,'rate'],[`${UF.bw} m³/m²`,'backwash']],
   steps:[
    {type:'num', key:'tp2_ufV', title:'Unit filter run volume', unit:'m³/m²',
     prompt:'What is the UFRV?', eq:'UFRV = rate × run time', answer:UF_V, rel:0.01,
     traps:[{id:'tp2_ufVd', v:UF.v * UF.h / 24, lab:'Mixed hours and days in UFRV', msg:'Rate in m/h × run in h.'}],
     hint:'10 × 30.'},
    {type:'num', key:'tp2_ufE', title:'Production efficiency', unit:'%',
     prompt:'What share of filtered water is net production?', eq:'(UFRV − backwash)/UFRV', answer:UF_e * 100, rel:0.005,
     traps:[{id:'tp2_ufEb', v:UF.bw / UF_V * 100, lab:'Gave the backwash share instead of net production', msg:'Net = (300 − 6)/300.'}],
     hint:'294 / 300.'},
    {type:'choice', key:'tp2_ufmin', title:'Rule of thumb',
     prompt:'A common guide is UFRV above about 200 m³/m². What if runs shorten to 10 h?',
     options:[{t:'UFRV drops to 100; investigate pretreatment or media', r:'ok', msg:'Right. Efficiency falls and backwash costs climb.'},
      {t:'Fine, shorter runs are always better', r:'bad', lab:'Thought shorter filter runs are better', msg:'They waste backwash water.'},
      {t:'Raise the filtration rate to compensate', r:'bad', lab:'Raised filter rate to fix short runs', msg:'That usually shortens runs further.'}]}],
   debrief:`UFRV ${UF_V} m³/m² with ${fx(UF_e * 100, 0)}% net production. Watch UFRV to catch problems early.`},

  // ===== Chemistry =====
  {id:31, ch:'chem', art:'carbon', name:'Size the carbon contactor', tag:'Design',
   tagline:'EBCT and carbon usage',
   brief:`A granular activated carbon contactor holds ${GAC.V} m³ of carbon (${fmt(GAC.kg)} kg) and treats ${GAC.Q} m³/h. It treats about ${fmt(GAC.vol)} m³ before breakthrough.`,
   facts:[[`${GAC.V} m³`,'bed volume'],[`${GAC.Q} m³/h`,'flow'],[`${fmt(GAC.vol)} m³`,'to breakthrough']],
   steps:[
    {type:'num', key:'tp2_gacE', title:'Empty bed contact time', unit:'min',
     prompt:'What is the EBCT?', eq:'EBCT = V / Q', answer:GAC.V / GAC.Q * 60, rel:0.01,
     traps:[{id:'tp2_gacEh', v:GAC.V / GAC.Q, lab:'Left EBCT in hours', msg:'Multiply hours by 60.'}],
     hint:'40/400 h.'},
    {type:'num', key:'tp2_gacU', title:'Carbon usage rate', unit:'g/m³',
     prompt:'What is the carbon usage rate?', eq:'CUR = mass of carbon / volume treated', answer:GAC.kg * 1000 / GAC.vol, rel:0.01,
     traps:[{id:'tp2_gacUk', v:GAC.kg / GAC.vol, lab:'Left the carbon usage in kg/m³', msg:'Multiply by 1000 for g/m³.'}],
     hint:'20 000 kg / 1.2 × 10⁶ m³.'},
    {type:'choice', key:'tp2_gaclead', title:'Two columns',
     prompt:'Why run two GAC columns in series (lead–lag)?',
     options:[{t:'The lead can be used to full exhaustion while the lag protects the effluent', r:'ok', msg:'Right. Better carbon use with no breakthrough risk.'},
      {t:'Carbon only works in pairs', r:'bad', lab:'Thought GAC needs two columns to work', msg:'One works; two use carbon better.'},
      {t:'To double the flow', r:'bad', lab:'Confused series with parallel columns', msg:'Series doesn’t add capacity, it adds polish.'}]}],
   debrief:`EBCT ${fx(GAC.V / GAC.Q * 60, 0)} min, carbon use ${fx(GAC.kg * 1000 / GAC.vol, 1)} g/m³. Lead–lag gets the most from every kilogram.`},

  {id:32, ch:'chem', art:'hardness', name:'Ion exchange softener', tag:'Calculation',
   tagline:'Capacity and run length',
   brief:`A small softener for the staff building has ${IX.V} m³ of resin with an exchange capacity of ${IX.cap} kg hardness (as CaCO₃) per m³. The well water has ${IX.hard} mg/L hardness as CaCO₃.`,
   facts:[[`${IX.V} m³`,'resin'],[`${IX.cap} kg/m³`,'capacity'],[`${IX.hard} mg/L`,'hardness']],
   steps:[
    {type:'num', key:'tp2_ixK', title:'Total capacity', unit:'kg as CaCO₃',
     prompt:'How much hardness can the bed remove per cycle?', eq:'capacity × volume', answer:IX_kg, rel:0.01,
     traps:[{id:'tp2_ixKd', v:IX.cap / IX.V, lab:'Divided capacity by resin volume', msg:'Multiply: 50 kg/m³ × 2 m³.'}],
     hint:'50 × 2.'},
    {type:'num', key:'tp2_ixV', title:'Water per cycle', unit:'m³',
     prompt:'How much water can it soften before regeneration?', eq:'V = capacity / hardness', answer:IX_m3, rel:0.01,
     traps:[{id:'tp2_ixVu', v:IX_kg / IX.hard, lab:'Didn’t convert kg to g when dividing by mg/L', msg:'mg/L = g/m³, so use 100 000 g.'}],
     hint:'100 000 g / 250 g/m³.'},
    {type:'choice', key:'tp2_ixregen', title:'Regeneration',
     prompt:'How is a sodium-form softener regenerated?',
     options:[{t:'With concentrated salt brine (NaCl)', r:'ok', msg:'Right. The brine waste is then a disposal issue on the coast.'},
      {t:'With chlorine', r:'bad', lab:'Thought chlorine regenerates ion exchange resin', msg:'Chlorine damages resin.'},
      {t:'It never needs regeneration', r:'bad', lab:'Thought ion exchange resin never exhausts', msg:'Capacity is finite: 400 m³ here.'}]}],
   debrief:`${IX_kg} kg capacity softens ${fmt(IX_m3)} m³ per cycle. Then it needs brine regeneration.`},

  // ===== Desalination and disinfection =====
  {id:33, ch:'desdis', art:'ro', name:'How hard does RO have to push?', tag:'Calculation',
   tagline:'Osmotic pressure',
   brief:`Treat seawater as ${OS.g} g/L of NaCl (${OS.MW} g/mol) at ${OS.T} K. NaCl splits into two ions.`,
   facts:[[`${OS.g} g/L`,'NaCl'],[`${OS.MW} g/mol`,'molar mass'],[`${OS.T} K`,'temperature']],
   steps:[
    {type:'num', key:'tp2_osM', title:'Molarity', unit:'mol/L',
     prompt:'What is the NaCl molarity?', eq:'M = (g/L) / MW', answer:OS_M, rel:0.01,
     traps:[{id:'tp2_osMi', v:2 * OS_M, lab:'Doubled molarity for dissociation too early', msg:'Molarity of NaCl first; the van ’t Hoff factor comes next.'}],
     hint:'35 / 58.44.'},
    {type:'num', key:'tp2_osP', title:'Osmotic pressure', unit:'bar',
     prompt:'What is the osmotic pressure?', eq:'π = i M R T, R = 0.08314 L·bar/(mol·K)', answer:OS_pi, rel:0.01,
     traps:[{id:'tp2_osPi', v:OS_pi / 2, lab:'Forgot the van ’t Hoff factor for NaCl', msg:'NaCl gives two ions: i = 2.'},
            {id:'tp2_osPC', v:2 * OS_M * 0.08314 * 25, lab:'Used °C instead of kelvin', msg:'Use T in kelvin.'}],
     hint:'2 × 0.599 × 0.08314 × 298.'},
    {type:'choice', key:'tp2_osfeed', title:'Feed pressure',
     prompt:'RO plants feed seawater at 55–70 bar. Why so much more than π?',
     options:[{t:'Brine gets saltier along the membrane and flux needs net driving pressure', r:'ok', msg:'Right. Osmotic pressure rises toward the brine end.'},
      {t:'To push water through the pipes', r:'mid', lab:'Attributed RO pressure to pipe friction', msg:'Pipe losses are small; osmotic effects dominate.'},
      {t:'To kill bacteria', r:'bad', lab:'Thought RO pressure is for disinfection', msg:'Pressure drives separation, not disinfection.'}]}],
   debrief:`π ≈ ${fx(OS_pi, 1)} bar for seawater. RO must beat that, plus the rise toward the brine end.`},

  {id:34, ch:'desdis', art:'logs', name:'UV for the groundwater', tag:'Calculation',
   tagline:'Dose = intensity × time',
   brief:`A UV reactor gives an average intensity of ${UV.I} mW/cm² with ${UV.t} s exposure. Khalid’s target dose for 3-log Cryptosporidium is ${UV.need} mJ/cm².`,
   facts:[[`${UV.I} mW/cm²`,'intensity'],[`${UV.t} s`,'exposure'],[`${UV.need} mJ/cm²`,'target']],
   steps:[
    {type:'num', key:'tp2_uvD', title:'UV dose', unit:'mJ/cm²',
     prompt:'What dose does the reactor deliver?', eq:'D = I × t', answer:UV.I * UV.t, rel:0.01,
     traps:[{id:'tp2_uvDd', v:UV.I / UV.t, lab:'Divided intensity by time for UV dose', msg:'Dose = intensity × time.'}],
     hint:'10 × 4.'},
    {type:'num', key:'tp2_uvt', title:'Time with dirty lamps', unit:'s',
     prompt:`If lamp fouling drops intensity to ${UV.I2} mW/cm², what exposure gives the ${UV.need} mJ/cm² target?`, eq:'t = D / I', answer:UV.need / UV.I2, rel:0.01,
     traps:[{id:'tp2_uvtx', v:UV.need * UV.I2, lab:'Multiplied dose by intensity for time', msg:'t = D/I.'}],
     hint:'12 / 3.'},
    {type:'choice', key:'tp2_uvres', title:'After UV',
     prompt:'What must still follow UV before water enters the network?',
     options:[{t:'A chlorine or chloramine residual', r:'ok', msg:'Right. UV leaves no residual.'},
      {t:'Nothing; UV is enough', r:'bad', lab:'Thought UV gives network protection', msg:'UV has no residual to protect the pipes.'},
      {t:'A second UV reactor', r:'bad', lab:'Thought more UV gives a residual', msg:'Still no residual.'}]}],
   debrief:`${UV.I * UV.t} mJ/cm² clean, but fouled lamps need ${fx(UV.need / UV.I2, 0)} s. Keep sleeves clean and add a chlorine residual.`},

  // ===== Biological =====
  {id:35, ch:'bio', art:'aeration', name:'How much sludge will we waste?', tag:'Calculation',
   tagline:'Yield and decay',
   brief:`The aeration basin removes ${PX.dS} mg/L BOD from ${fmt(PX.Q)} m³/d. Yield Y = ${PX.Y} kg VSS/kg BOD, decay k<sub>d</sub> = ${PX.kd} /d, and SRT = ${PX.srt} d.`,
   facts:[[`${PX.dS} mg/L`,'BOD removed'],[`${PX.Y}`,'Y'],[`${PX.kd} /d`,'k<sub>d</sub>'],[`${PX.srt} d`,'SRT']],
   steps:[
    {type:'num', key:'tp2_pxG', title:'Gross growth', unit:'kg VSS/d',
     prompt:'What is the gross biomass growth?', eq:'Y Q ΔS', answer:PX_g, rel:0.01,
     traps:[{id:'tp2_pxGB', v:PX.Q * PX.dS / 1000, lab:'Left out the yield', msg:'Only part of the BOD becomes cells: × Y.'}],
     hint:'0.6 × 15 000 × 0.19.'},
    {type:'num', key:'tp2_pxN', title:'Net sludge production', unit:'kg VSS/d',
     prompt:'What is the net biomass production?', eq:'P<sub>x</sub> = Y Q ΔS / (1 + k<sub>d</sub> SRT)', answer:PX_net, rel:0.01,
     traps:[{id:'tp2_pxNg', v:PX_g, lab:'Ignored endogenous decay', msg:'Divide by 1 + k<sub>d</sub> SRT.'},
            {id:'tp2_pxNm', v:PX_g * (1 - PX.kd * PX.srt), lab:'Subtracted decay instead of dividing', msg:'The formula divides by (1 + k<sub>d</sub>SRT).'}],
     hint:'1710 / 1.6.'},
    {type:'choice', key:'tp2_pxsrt', title:'Longer SRT',
     prompt:'If Khalid raises the SRT to 20 days, sludge production…',
     options:[{t:'falls, because more biomass decays', r:'ok', msg:'Right, at the cost of more aeration.'},
      {t:'rises', r:'bad', lab:'Thought longer SRT increases sludge production', msg:'Older sludge has more decay.'},
      {t:'is unchanged', r:'bad', lab:'Ignored SRT in sludge production', msg:'SRT is in the denominator.'}]}],
   debrief:`About ${fmt(PX_net)} kg VSS/d to waste. Longer SRT means less sludge but more air.`},

  {id:36, ch:'bio', art:'trickling', name:'Ammonia limits arrive', tag:'Calculation',
   tagline:'Nitrification oxygen and alkalinity',
   brief:`New permit: ammonia must go. The plant must nitrify ${NI.N} mg/L of ammonia-N on ${fmt(NI.Q)} m³/d. Nitrification uses 4.57 g O₂ and 7.14 g alkalinity (as CaCO₃) per g N.`,
   facts:[[`${NI.N} mg/L`,'NH₄-N to oxidise'],[`${fmt(NI.Q)} m³/d`,'flow']],
   steps:[
    {type:'num', key:'tp2_niN', title:'Nitrogen load', unit:'kg N/d',
     prompt:'How much ammonia-N is oxidised each day?', eq:'Q × N / 1000', answer:NI_kg, rel:0.01,
     traps:[{id:'tp2_niNg', v:NI.Q * NI.N, lab:'Didn’t convert g to kg', msg:'Divide by 1000.'}],
     hint:'15 000 × 30 / 1000.'},
    {type:'num', key:'tp2_niO', title:'Extra oxygen', unit:'kg O₂/d',
     prompt:'How much extra oxygen does nitrification need?', eq:'4.57 × N', answer:4.57 * NI_kg, rel:0.01,
     traps:[{id:'tp2_niO32', v:3.43 * NI_kg, lab:'Used only the first nitrification step’s oxygen', msg:'Ammonia to nitrite to nitrate together need 4.57 g/g.'}],
     hint:'4.57 × 450.'},
    {type:'num', key:'tp2_niA', title:'Alkalinity consumed', unit:'kg CaCO₃/d',
     prompt:'How much alkalinity is consumed?', eq:'7.14 × N', answer:7.14 * NI_kg, rel:0.01,
     traps:[{id:'tp2_niA0', v:4.57 * NI_kg, lab:'Used the oxygen factor for alkalinity', msg:'Alkalinity uses 7.14 g CaCO₃ per g N.'}],
     hint:'7.14 × 450.'}],
   debrief:`Nitrifying ${NI_kg} kg N/d takes ${fmt(4.57 * NI_kg)} kg O₂ and ${fmt(7.14 * NI_kg)} kg alkalinity a day. Check alkalinity, or the pH will crash.`}
);
// Keep each chapter’s levels together, with the winter finale last.
{ const order = CHAPTERS.map(c => c.id); LEVELS.sort((a, b) => order.indexOf(a.ch) - order.indexOf(b.ch) || (a.id === 24) - (b.id === 24)); }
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
window.COURSES['treatment-processes'] = {
  id:'treatment-processes', title:'Water & Wastewater Treatment Processes', field:'Environmental engineering',
  blurb:'Run a coastal utility’s three plants: units and water quality, reactors and equalization, settling and filters, coagulation, softening and carbon, desalination and disinfection, and biological treatment.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
