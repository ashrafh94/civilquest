// Course: Introduction to Environmental Engineering — units and water chemistry, mass balances and
// reactors, river water quality, water treatment, wastewater treatment, solid waste and planning.
// Story: you are the new environmental engineer for a growing riverside city. Huda, the city's
// environment director, brings you a new problem each week.
// Content is generic and can be used in any introductory environmental engineering course.
(function(){
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), f3 = v => v.toFixed(3);
const fmtInt = v => Math.round(v).toLocaleString('en');

// ---- Numbers for each level ----
// Units and chemistry
const HARD = {Ca:60, Mg:18, eqCaCO3:50.04, eqCa:20.04, eqMg:12.15};
const HARD_T = HARD.Ca * HARD.eqCaCO3 / HARD.eqCa + HARD.Mg * HARD.eqCaCO3 / HARD.eqMg;
const AIR = {co:9, mwCO:28.01, so2:80, mwSO2:64.07, Vm:24.45};
const AIR_CO = AIR.co * AIR.mwCO / AIR.Vm, AIR_SO2 = AIR.so2 * AIR.Vm / AIR.mwSO2;

// Mass balances and reactors
const MIX = {Qr:10, Cr:20, Qf:0.5, Cf:500, lim:30};
const MIX_C = (MIX.Qr * MIX.Cr + MIX.Qf * MIX.Cf) / (MIX.Qr + MIX.Qf), MIX_MAX = (MIX.lim * (MIX.Qr + MIX.Qf) - MIX.Qr * MIX.Cr) / MIX.Qf;
const LAG = {V:20000, Q:2000, k:0.2, Cin:100};
const LAG_T = LAG.V / LAG.Q, LAG_CM = LAG.Cin / (1 + LAG.k * LAG_T), LAG_PF = LAG.Cin * Math.exp(-LAG.k * LAG_T);
const FLUSH = {C0:5, Cf:1, V:50000, Q:5000};
const FLUSH_T = FLUSH.V / FLUSH.Q * Math.log(FLUSH.C0 / FLUSH.Cf);

// River water quality
const BOD = {DOi:8.5, DOf:4.3, Vs:15, Vb:300, k:0.23};
const BOD_5 = (BOD.DOi - BOD.DOf) / (BOD.Vs / BOD.Vb), BOD_U = BOD_5 / (1 - Math.exp(-5 * BOD.k));
const SP = {Qr:9, Lr:3, DOr:8, Qw:1, Lw:40, DOw:2, sat:9.0, kd:0.3, kr:0.7, t:1};
const SP_L0 = (SP.Qr * SP.Lr + SP.Qw * SP.Lw) / (SP.Qr + SP.Qw), SP_DO0 = (SP.Qr * SP.DOr + SP.Qw * SP.DOw) / (SP.Qr + SP.Qw);
const SP_D0 = SP.sat - SP_DO0;
const SP_D = SP.kd * SP_L0 / (SP.kr - SP.kd) * (Math.exp(-SP.kd * SP.t) - Math.exp(-SP.kr * SP.t)) + SP_D0 * Math.exp(-SP.kr * SP.t);
const SP_DO = SP.sat - SP_D;

// Water treatment
const WTP = {Q:0.5, alum:30, alk:0.5, sor:30, vs:1, CT:45, res:1.5, bf:0.5};   // m³/s, mg/L, mg/L per mg/L, m/d, m/h, mg·min/L, mg/L, –
const WTP_QD = WTP.Q * 86400, WTP_ALUM = WTP.alum * WTP_QD / 1000, WTP_ALK = WTP.alum * WTP.alk;
const WTP_A = WTP_QD / WTP.sor, WTP_D = Math.sqrt(4 * (WTP_A / 2) / Math.PI), WTP_REM = Math.min(1, WTP.vs * 24 / WTP.sor) * 100;
const WTP_T10 = WTP.CT / WTP.res, WTP_V = WTP.Q * 60 * WTP_T10 / WTP.bf;

// Wastewater
const TOWN = {P:40000, q:200, bod:250};
const TOWN_Q = TOWN.P * TOWN.q / 1000, TOWN_BOD = TOWN_Q * TOWN.bod / 1000;
const AS = {V:2500, X:3000, Q:8000, S0:200, Qw:60, Xw:10000};
const AS_FM = AS.Q * AS.S0 / (AS.V * AS.X), AS_HRT = AS.V / AS.Q * 24, AS_SRT = AS.V * AS.X / (AS.Qw * AS.Xw);

// Solid waste and planning
const POP = {P1:80000, P2:100000, dt:10, ahead:20};
const POP_R = Math.pow(POP.P2 / POP.P1, 1 / POP.dt) - 1, POP_F = POP.P2 * Math.pow(1 + POP_R, POP.ahead);
const LF = {P:150000, g:1.5, rho:700, cover:1.2, cap:2.5e6};
const LF_V = LF.P * LF.g * 365 / LF.rho * LF.cover, LF_LIFE = LF.cap / LF_V;
const WTE = {t:300, hv:10, eta:0.25};                                   // t/d, MJ/kg
const WTE_MW = WTE.t * 1000 * WTE.hv / 86400 * WTE.eta;                // MJ/s = MW

// ---- Chapters ----
const CHAPTERS = [
  {id:'chem',  title:'Units and water chemistry', lo:'Concentration units, gas conversions, hardness and pH', icon:'chem'},
  {id:'mass',  title:'Mass balances and reactors', lo:'Mixing, first-order decay, CMFR and plug-flow reactors', icon:'mass'},
  {id:'river', title:'River water quality',       lo:'BOD, dissolved oxygen and the oxygen sag curve', icon:'river'},
  {id:'wt',    title:'Drinking water treatment',  lo:'Coagulation, sedimentation and disinfection', icon:'wt'},
  {id:'ww',    title:'Wastewater treatment',      lo:'Flows and loads, activated sludge and the treatment train', icon:'ww'},
  {id:'sw',    title:'Solid waste and planning',  lo:'Population forecasts, landfill life and waste-to-energy', icon:'sw'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Units and chemistry =====
  {id:1, ch:'chem', art:'tap', name:'Hard water complaints', tag:'Warm-up',
   tagline:'Week 1: the kettles are scaling',
   brief:`Welcome to the city’s environment department. Your first call: residents in the old town say their kettles are crusting up. Huda, the environment director, sends you the lab results for the tap water: Ca²⁺ ${HARD.Ca} mg/L and Mg²⁺ ${HARD.Mg} mg/L.`,
   facts:[[`${HARD.Ca} mg/L`,'calcium'],[`${HARD.Mg} mg/L`,'magnesium'],['as CaCO₃','report hardness']],
   steps:[
    {type:'num', key:'ie_hard', title:'Total hardness', unit:'mg/L as CaCO₃',
     prompt:'What is the total hardness, expressed as CaCO₃?',
     eq:`mg/L as CaCO₃ = mg/L ion × (${HARD.eqCaCO3} / EW<sub>ion</sub>) &nbsp;&nbsp; EW<sub>Ca</sub> = ${HARD.eqCa}, EW<sub>Mg</sub> = ${HARD.eqMg}`, answer:HARD_T, rel:0.006,
     traps:[{id:'ie_hardsum', v:HARD.Ca + HARD.Mg, lab:'Added ion concentrations without converting to CaCO₃', msg:'78 mg/L is just the ions added. Convert each to its CaCO₃ equivalent first.'}],
     hint:'Calcium: 60 × 50.04/20.04. Magnesium: 18 × 50.04/12.15.'},
    {type:'choice', key:'ie_hardclass', title:'How hard is it?',
     prompt:'How would you classify this water?',
     options:[
      {t:'Very hard (above about 180 mg/L as CaCO₃)', r:'ok', msg:'Right. That explains the scaling kettles.'},
      {t:'Soft (below 75 mg/L)', r:'bad', lab:'Misclassified water hardness', msg:'Check your number: it is well above 75 mg/L.'},
      {t:'Moderately hard (75–150 mg/L)', r:'mid', lab:'Misclassified water hardness', msg:'It is above 150 and even above 180 mg/L.'}]},
    {type:'choice', key:'ie_hardfix', title:'What to tell residents',
     prompt:'Is very hard water a health risk?',
     options:[
      {t:'Not a health risk, but it scales pipes and appliances; softening is an aesthetic and maintenance choice', r:'ok', msg:'Right. Hardness is mainly an economic and aesthetic issue.'},
      {t:'Yes, it is toxic and must be removed', r:'bad', lab:'Thought hardness is a health hazard', msg:'Calcium and magnesium at these levels aren’t harmful to drink.'},
      {t:'Yes, it causes waterborne disease', r:'bad', lab:'Confused hardness with microbial contamination', msg:'Hardness is dissolved minerals, not microbes.'}]}],
   debrief:`Total hardness is about ${HARD_T.toFixed(0)} mg/L as CaCO₃: very hard. Convert each ion with its equivalent weight before adding.`},

  {id:2, ch:'chem', art:'air', name:'The market air monitor', tag:'Calculation',
   tagline:'ppm, µg/m³ and back',
   brief:`A new air monitor at the central market reports carbon monoxide at ${AIR.co} ppm and sulphur dioxide at ${AIR.so2} µg/m³. Huda needs both in the units the standards use. Assume 25 °C and 1 atm.`,
   facts:[[`${AIR.co} ppm`,'CO'],[`${AIR.so2} µg/m³`,'SO₂'],[`${AIR.Vm} L/mol`,'molar volume at 25 °C']],
   steps:[
    {type:'num', key:'ie_co', title:'CO in mg/m³', unit:'mg/m³',
     prompt:'Convert the CO reading to mg/m³.',
     eq:'mg/m³ = ppm × MW / 24.45', answer:AIR_CO, rel:0.006,
     traps:[{id:'ie_co224', v:AIR.co * AIR.mwCO / 22.414, lab:'Used the 0 °C molar volume at 25 °C', msg:'22.4 L/mol is for 0 °C. At 25 °C use 24.45 L/mol.'},
            {id:'ie_coinv', v:AIR.co * AIR.Vm / AIR.mwCO, lab:'Inverted the ppm to mg/m³ conversion', msg:'Going from ppm to mass, multiply by MW and divide by molar volume.'}],
     hint:'MW of CO is 28.01 g/mol.'},
    {type:'num', key:'ie_so2', title:'SO₂ in ppb', unit:'ppb',
     prompt:'Convert the SO₂ reading to ppb.',
     eq:'ppb = µg/m³ × 24.45 / MW', answer:AIR_SO2, rel:0.006,
     traps:[{id:'ie_so2ppm', v:AIR_SO2 / 1000, lab:'Gave ppm when ppb was asked', msg:'µg/m³ converts to ppb with this formula; that looks like ppm.'}],
     hint:'MW of SO₂ is 64.07 g/mol.'},
    {type:'choice', key:'ie_ppmwhy', title:'Why convert?',
     prompt:'Why can ppm and µg/m³ not be swapped directly for gases?',
     options:[
      {t:'ppm is a volume ratio, µg/m³ is a mass per volume; the link depends on molar mass, temperature and pressure', r:'ok', msg:'Right. That is why the conversion needs MW and molar volume.'},
      {t:'They can, they’re the same thing', r:'bad', lab:'Treated ppm and µg/m³ as equal for gases', msg:'In water 1 mg/L ≈ 1 ppm, but in air the two units differ.'},
      {t:'Only because of humidity', r:'bad', lab:'Thought humidity is the main reason for unit conversion', msg:'The key factors are molar mass, temperature and pressure.'}]}],
   debrief:`CO is ${f2(AIR_CO)} mg/m³ and SO₂ is ${f1(AIR_SO2)} ppb. In air, ppm is a mole ratio; converting to mass needs molar mass and molar volume.`},

  {id:3, ch:'chem', art:'ph', name:'Chemistry check-up', tag:'Concepts',
   tagline:'pH, moles and concentration',
   brief:'Huda is training two interns and asks you to run a quick chemistry refresher before they start sampling.',
   facts:[['pH 7','neutral'],['×10','per pH unit'],['mol/L','molarity']],
   steps:[
    {type:'choice', key:'ie_ph10', title:'One pH unit',
     prompt:'A lake drops from pH 6 to pH 5 after acid rain. How has the hydrogen ion concentration changed?',
     options:[
      {t:'It is 10 times higher', r:'ok', msg:'Right. pH = −log[H⁺], so each unit is a factor of 10.'},
      {t:'It is 20% higher', r:'bad', lab:'Treated pH as a linear scale', msg:'pH is logarithmic: one unit is a tenfold change.'},
      {t:'It is 10 times lower', r:'bad', lab:'Reversed the direction of pH', msg:'Lower pH means more acidic: more H⁺.'}]},
    {type:'match', key:'ie_units', title:'Match the units',
     prompt:'Match each quantity to the most common unit.',
     choices:['mg/L','µg/m³','mol/L','NTU'],
     items:[
      {t:'Nitrate in drinking water', ans:'mg/L'},
      {t:'PM2.5 in city air', ans:'µg/m³'},
      {t:'Strength of an acid in the lab', ans:'mol/L'},
      {t:'Turbidity of river water', ans:'NTU'}],
     okMsg:'All matched.',
     lab:'Mixed up environmental concentration units'},
    {type:'multi', key:'ie_mgL', title:'1 mg/L',
     prompt:'Which statements about 1 mg/L in dilute water are true? Select all that apply.',
     options:[
      {t:'It is about 1 ppm by mass', ok:true},
      {t:'It equals 1 g/m³', ok:true},
      {t:'It equals 1000 µg/L', ok:true},
      {t:'It equals 1 ppb', ok:false, lab:'Confused mg/L with ppb'}],
     okMsg:'Right. 1 mg/L ≈ 1 ppm in water, = 1 g/m³ = 1000 µg/L.',
     missLab:'Missed equivalent water concentration units',
     hint:'A litre of water weighs about 1 kg.'}],
   debrief:'pH is logarithmic, so one unit is ten times the H⁺. In water, 1 mg/L ≈ 1 ppm = 1 g/m³ = 1000 µg/L.'},

  // ===== 2. Mass balances =====
  {id:4, ch:'mass', art:'merge', name:'The factory outfall', tag:'Calculation',
   tagline:'Mixing two streams',
   brief:`A food factory discharges ${MIX.Qf} m³/s of brine at ${MIX.Cf} mg/L chloride into the river, which flows at ${MIX.Qr} m³/s with ${MIX.Cr} mg/L upstream. Downstream irrigators need chloride below ${MIX.lim} mg/L.`,
   facts:[[`${MIX.Qr} m³/s`,`river, ${MIX.Cr} mg/L`],[`${MIX.Qf} m³/s`,`factory, ${MIX.Cf} mg/L`],[`${MIX.lim} mg/L`,'limit']],
   steps:[
    {type:'num', key:'ie_mixC', title:'Downstream chloride', unit:'mg/L',
     prompt:'Assume complete mixing. What is the chloride concentration downstream?',
     eq:'C = (Q<sub>1</sub>C<sub>1</sub> + Q<sub>2</sub>C<sub>2</sub>) / (Q<sub>1</sub> + Q<sub>2</sub>)', answer:MIX_C, rel:0.006,
     traps:[{id:'ie_mixavg', v:(MIX.Cr + MIX.Cf) / 2, lab:'Averaged concentrations without weighting by flow', msg:'The river is 20 times bigger than the outfall. Weight each concentration by its flow.'},
            {id:'ie_mixnoQ', v:(MIX.Qr * MIX.Cr + MIX.Qf * MIX.Cf) / MIX.Qr, lab:'Divided by river flow only instead of total flow', msg:'Downstream, the flow is 10.5 m³/s.'}],
     hint:'Mass in per second: 10 × 20 + 0.5 × 500.'},
    {type:'num', key:'ie_mixMax', title:'Allowed factory concentration', unit:'mg/L',
     prompt:'What is the highest factory chloride that keeps the river at 30 mg/L?',
     eq:'C<sub>f</sub> = [C<sub>lim</sub>·(Q<sub>r</sub> + Q<sub>f</sub>) − Q<sub>r</sub>·C<sub>r</sub>] / Q<sub>f</sub>', answer:MIX_MAX, rel:0.006,
     traps:[{id:'ie_mixlim', v:MIX.lim, lab:'Set the discharge limit equal to the river standard', msg:'The river dilutes the outfall, so the factory may discharge more than 30 mg/L.'}],
     hint:'Rearrange the mixing equation for C<sub>f</sub>.'},
    {type:'choice', key:'ie_mixlow', title:'Dry season',
     prompt:'In the dry season the river drops to 3 m³/s. What happens?',
     options:[
      {t:'Less dilution, so the same discharge pushes chloride higher; the permit should be set for low flow', r:'ok', msg:'Right. Permits are usually based on a low-flow design condition.'},
      {t:'Nothing, the factory discharge hasn’t changed', r:'bad', lab:'Ignored dilution flow in a mass balance', msg:'The same mass enters less water, so the concentration rises.'},
      {t:'Chloride goes down because there’s less water', r:'bad', lab:'Reversed the effect of dilution', msg:'Less water means less dilution, not more.'}]}],
   debrief:`Downstream chloride is ${f1(MIX_C)} mg/L, and the factory could go up to ${MIX_MAX.toFixed(0)} mg/L at this flow. Weight by flow, and design for low flow.`},

  {id:5, ch:'mass', art:'reactors', name:'Mixed lagoon or long channel?', tag:'Calculation',
   tagline:'CMFR versus plug flow',
   brief:`The city is choosing a natural treatment basin for a pollutant that decays by first-order kinetics, k = ${LAG.k} d⁻¹. Volume ${fmtInt(LAG.V)} m³, flow ${fmtInt(LAG.Q)} m³/d, inlet ${LAG.Cin} mg/L. Option A is a round, well-mixed lagoon; option B is a long, narrow channel of the same volume.`,
   facts:[[`${LAG.Cin} mg/L`,'inlet'],[`${LAG.k} d⁻¹`,'decay rate'],[`${LAG_T} d`,'detention time']],
   steps:[
    {type:'num', key:'ie_lagCM', title:'Mixed lagoon outlet', unit:'mg/L',
     prompt:'Treat the lagoon as a steady-state CMFR. What is the outlet concentration?',
     eq:'C = C<sub>in</sub> / (1 + k·θ) &nbsp;&nbsp; θ = V/Q', answer:LAG_CM, rel:0.006,
     traps:[{id:'ie_lagPF', v:LAG_PF, lab:'Used the plug-flow equation for a mixed reactor', msg:'That’s the plug-flow result. A CMFR uses 1/(1 + kθ).'}],
     hint:'θ = 20 000 / 2000 = 10 days.'},
    {type:'num', key:'ie_lagPF', title:'Channel outlet', unit:'mg/L',
     prompt:'Treat the channel as plug flow. What is the outlet concentration?',
     eq:'C = C<sub>in</sub>·e<sup>−k·θ</sup>', answer:LAG_PF, rel:0.006,
     traps:[{id:'ie_lag10', v:LAG.Cin * Math.pow(10, -LAG.k * LAG_T), lab:'Used base 10 instead of e for first-order decay', msg:'First-order decay uses e<sup>−kθ</sup>.'}],
     hint:'e<sup>−2</sup> ≈ 0.135.'},
    {type:'choice', key:'ie_lagpick', title:'Which one?',
     prompt:'Which basin should the city build?',
     options:[
      {t:'The plug-flow channel, which gives lower outlet concentration for the same volume', r:'ok', msg:'Right. For first-order decay, plug flow always beats a single mixed tank.'},
      {t:'The mixed lagoon, because mixing helps treatment', r:'bad', lab:'Thought a CMFR outperforms plug flow for first-order decay', msg:'Mixing dilutes the inlet straight down to the outlet concentration, so the reaction runs slower.'},
      {t:'Either, they perform the same', r:'bad', lab:'Thought reactor type doesn’t matter', msg:'Same volume and θ, but very different results.'}]}],
   debrief:`The mixed lagoon leaves ${f1(LAG_CM)} mg/L; the channel only ${f1(LAG_PF)} mg/L. For first-order decay, plug flow wins.`},

  {id:6, ch:'mass', art:'pond', name:'Flush the park pond', tag:'Calculation',
   tagline:'A non-steady mass balance',
   brief:`A truck spilled a dye into the city park pond: ${FLUSH.C0} mg/L, well mixed. Clean water now flows through at ${fmtInt(FLUSH.Q)} m³/d. The pond holds ${fmtInt(FLUSH.V)} m³, and the dye doesn’t decay. Huda wants to reopen when it falls to ${FLUSH.Cf} mg/L.`,
   facts:[[`${FLUSH.C0} mg/L`,'after spill'],[`${FLUSH.Cf} mg/L`,'reopen'],[`${FLUSH.V / FLUSH.Q} d`,'detention time']],
   steps:[
    {type:'num', key:'ie_flushT', title:'Time to reopen', unit:'days',
     prompt:'How long until the pond reaches 1 mg/L?',
     eq:'C = C<sub>0</sub>·e<sup>−t/θ</sup> &nbsp;&nbsp; θ = V/Q', answer:FLUSH_T, rel:0.006,
     traps:[{id:'ie_flushlin', v:FLUSH.V / FLUSH.Q * (FLUSH.C0 - FLUSH.Cf) / FLUSH.C0, lab:'Assumed a mixed pond flushes linearly', msg:'In a mixed pond the outflow concentration falls as it flushes, so the decline is exponential.'},
            {id:'ie_flushplug', v:FLUSH.V / FLUSH.Q, lab:'Assumed one detention time flushes a mixed pond', msg:'One θ only gets you to e⁻¹ ≈ 37% of the start.'}],
     hint:'t = θ·ln(C<sub>0</sub>/C).'},
    {type:'multi', key:'ie_flushfaster', title:'Reopen sooner',
     prompt:'Which actions would shorten the closure? Select all that apply.',
     options:[
      {t:'Increase the flushing flow', ok:true},
      {t:'Lower the pond level first to reduce the volume, if safe', ok:true},
      {t:'Stop the inflow so the dye settles', ok:false, lab:'Stopped flushing to remove a conservative pollutant'},
      {t:'Stir the pond harder', ok:false, lab:'Thought mixing speeds up flushing of a mixed pond'}],
     okMsg:'Right. Shorter θ means faster flushing. A conservative dye won’t settle or decay.',
     missLab:'Missed ways to speed up flushing',
     hint:'The time constant is θ = V/Q.'},
    {type:'choice', key:'ie_flushdecay', title:'If it decayed',
     prompt:'If the dye also broke down with first-order rate k, how would the equation change?',
     options:[
      {t:'C = C<sub>0</sub>·e<sup>−(1/θ + k)·t</sup>: both flushing and decay remove it', r:'ok', msg:'Right. The removal rates add.'},
      {t:'C = C<sub>0</sub>·e<sup>−k·t</sup>: only decay matters', r:'bad', lab:'Ignored flushing when decay is present', msg:'Flushing still removes dye. Both terms add up.'},
      {t:'It would not change', r:'bad', lab:'Ignored decay in a non-steady mass balance', msg:'Decay is an extra sink, so the dye falls faster.'}]}],
   debrief:`The pond can reopen after about ${f1(FLUSH_T)} days. Flushing a mixed volume is exponential with time constant V/Q; decay adds to it.`},

  // ===== 3. River water quality =====
  {id:7, ch:'river', art:'bottle', name:'The BOD bottle', tag:'Calculation',
   tagline:'How much oxygen will the waste use?',
   brief:`A BOD test on the treatment plant effluent: ${BOD.Vs} mL of sample in a ${BOD.Vb} mL bottle, topped up with aerated dilution water. Initial DO ${BOD.DOi} mg/L, after 5 days at 20 °C ${BOD.DOf} mg/L. The BOD rate constant is ${BOD.k} d⁻¹.`,
   facts:[[`${BOD.Vs} / ${BOD.Vb} mL`,'sample / bottle'],[`${BOD.DOi} → ${BOD.DOf}`,'DO, mg/L'],[`${BOD.k} d⁻¹`,'k']],
   steps:[
    {type:'num', key:'ie_bod5', title:'5-day BOD', unit:'mg/L',
     prompt:'What is the BOD₅ of the effluent?',
     eq:'BOD<sub>5</sub> = (DO<sub>i</sub> − DO<sub>f</sub>) / P &nbsp;&nbsp; P = V<sub>sample</sub>/V<sub>bottle</sub>', answer:BOD_5, rel:0.006,
     traps:[{id:'ie_bodnoP', v:BOD.DOi - BOD.DOf, lab:'Forgot the dilution factor in a BOD test', msg:'Only 15 mL of the 300 mL bottle is sample. Divide by P = 0.05.'}],
     hint:'P = 15/300 = 0.05.'},
    {type:'num', key:'ie_bodU', title:'Ultimate BOD', unit:'mg/L',
     prompt:'What is the ultimate BOD, L₀?',
     eq:'BOD<sub>t</sub> = L<sub>0</sub>·(1 − e<sup>−k·t</sup>)', answer:BOD_U, rel:0.006,
     traps:[{id:'ie_bodU10', v:BOD_5 / (1 - Math.pow(10, -5 * BOD.k)), lab:'Used base 10 with a base-e rate constant', msg:'This k is a base-e constant. Use e<sup>−kt</sup>.'},
            {id:'ie_bodUmul', v:BOD_5 * (1 - Math.exp(-5 * BOD.k)), lab:'Multiplied instead of dividing to get ultimate BOD', msg:'Ultimate BOD is bigger than BOD<sub>5</sub>. Divide by (1 − e<sup>−5k</sup>).'}],
     hint:'1 − e<sup>−1.15</sup> ≈ 0.683.'},
    {type:'choice', key:'ie_bodvalid', title:'Is the test valid?',
     prompt:'Standard methods want a DO drop of at least 2 mg/L and at least 1 mg/L left at the end. Is this test valid?',
     options:[
      {t:'Yes. The drop is 4.2 mg/L and 4.3 mg/L remains', r:'ok', msg:'Right. Both checks pass.'},
      {t:'No. The DO dropped too much', r:'bad', lab:'Misapplied BOD test validity checks', msg:'4.3 mg/L is left, well above 1 mg/L.'},
      {t:'No. You can’t dilute a BOD sample', r:'bad', lab:'Thought BOD samples can’t be diluted', msg:'Dilution is standard practice for strong samples.'}]}],
   debrief:`BOD₅ = ${BOD_5.toFixed(0)} mg/L and L₀ ≈ ${BOD_U.toFixed(0)} mg/L. Always correct for dilution and check the DO limits.`},

  {id:8, ch:'river', art:'sag', name:'The oxygen sag', tag:'Calculation',
   tagline:'Streeter–Phelps below the outfall',
   brief:`Below the city’s treatment plant the river (${SP.Qr} m³/s, BOD<sub>u</sub> ${SP.Lr} mg/L, DO ${SP.DOr} mg/L) receives ${SP.Qw} m³/s of effluent (BOD<sub>u</sub> ${SP.Lw} mg/L, DO ${SP.DOw} mg/L). DO saturation is ${SP.sat} mg/L, k<sub>d</sub> = ${SP.kd} d⁻¹ and k<sub>r</sub> = ${SP.kr} d⁻¹. The fishing club worries about the stretch one day downstream.`,
   facts:[[`${SP.Qr} + ${SP.Qw} m³/s`,'river + effluent'],[`k<sub>d</sub> ${SP.kd}`,'deoxygenation'],[`k<sub>r</sub> ${SP.kr}`,'reaeration']],
   steps:[
    {type:'num', key:'ie_spL0', title:'BOD after mixing', unit:'mg/L',
     prompt:'What is the ultimate BOD just below the outfall?',
     eq:'L<sub>0</sub> = (Q<sub>r</sub>L<sub>r</sub> + Q<sub>w</sub>L<sub>w</sub>) / (Q<sub>r</sub> + Q<sub>w</sub>)', answer:SP_L0, rel:0.006,
     traps:[{id:'ie_spL0avg', v:(SP.Lr + SP.Lw) / 2, lab:'Averaged concentrations without weighting by flow', msg:'Weight by flow: the river is nine times bigger.'}],
     hint:'Same mixing rule as the factory outfall.'},
    {type:'num', key:'ie_spD0', title:'Initial deficit', unit:'mg/L',
     prompt:'What is the initial oxygen deficit just below the outfall?',
     eq:'D<sub>0</sub> = DO<sub>sat</sub> − DO<sub>mix</sub>', answer:SP_D0, rel:0.006,
     traps:[{id:'ie_spD0do', v:SP_DO0, lab:'Gave mixed DO instead of the deficit', msg:'That is the mixed DO. The deficit is saturation minus that.'}],
     hint:'Mix the DO first: (9 × 8 + 1 × 2)/10.'},
    {type:'num', key:'ie_spDO', title:'DO one day downstream', unit:'mg/L',
     prompt:'What is the dissolved oxygen after 1 day of travel?',
     eq:'D = k<sub>d</sub>L<sub>0</sub>/(k<sub>r</sub> − k<sub>d</sub>)·(e<sup>−k<sub>d</sub>t</sup> − e<sup>−k<sub>r</sub>t</sup>) + D<sub>0</sub>e<sup>−k<sub>r</sub>t</sup> &nbsp;&nbsp; DO = DO<sub>sat</sub> − D', answer:SP_DO, rel:0.01,
     traps:[{id:'ie_spDOD', v:SP_D, lab:'Gave the deficit instead of the DO', msg:'That is the deficit. Subtract it from saturation.'},
            {id:'ie_spDOnoD0', v:SP.sat - SP.kd * SP_L0 / (SP.kr - SP.kd) * (Math.exp(-SP.kd * SP.t) - Math.exp(-SP.kr * SP.t)), lab:'Left the initial deficit out of Streeter–Phelps', msg:'The river starts with a deficit of 1.6 mg/L. Add its decayed part.'}],
     hint:'e<sup>−0.3</sup> = 0.741, e<sup>−0.7</sup> = 0.497.'}],
   debrief:`Below the outfall L₀ = ${f1(SP_L0)} mg/L and D₀ = ${f1(SP_D0)} mg/L; after a day, DO is about ${f2(SP_DO)} mg/L. The sag is a race between BOD using oxygen and the river breathing it back in.`},

  {id:9, ch:'river', art:'lake', name:'Algae in the reservoir', tag:'Concepts',
   tagline:'Eutrophication and the sag curve',
   brief:'The city’s drinking water reservoir turned green this summer. Huda asks you to brief the council on what’s happening and what to do.',
   facts:[['N, P','nutrients'],['DO','dissolved oxygen'],['summer','stratification']],
   steps:[
    {type:'match', key:'ie_eutro', title:'Cause and effect',
     prompt:'Match each step of eutrophication to its description.',
     choices:['Cause','Bloom','Consequence'],
     items:[
      {t:'Phosphorus from fertilisers and wastewater enters the lake', ans:'Cause'},
      {t:'Algae multiply rapidly near the surface', ans:'Bloom'},
      {t:'Dead algae decay and use up oxygen at the bottom', ans:'Consequence'},
      {t:'Fish kills and taste and odour problems', ans:'Consequence'}],
     okMsg:'All matched.',
     lab:'Mixed up stages of eutrophication'},
    {type:'choice', key:'ie_limit', title:'Which nutrient?',
     prompt:'In most freshwater lakes, controlling which nutrient is most effective against algae?',
     options:[
      {t:'Phosphorus, usually the limiting nutrient in fresh water', r:'ok', msg:'Right. Cutting phosphorus starves the bloom.'},
      {t:'Carbon', r:'bad', lab:'Picked carbon as the limiting nutrient', msg:'Algae get carbon from the air and water; it rarely limits growth.'},
      {t:'Nitrogen, always', r:'mid', lab:'Thought nitrogen always limits freshwater algae', msg:'Nitrogen can limit some lakes and many coastal waters, but phosphorus is the usual freshwater target.'}]},
    {type:'multi', key:'ie_crit', title:'The critical point',
     prompt:'About the critical point on a river’s oxygen sag curve, which statements are true? Select all that apply.',
     options:[
      {t:'It is where dissolved oxygen is lowest', ok:true},
      {t:'There, the rate of deoxygenation equals the rate of reaeration', ok:true},
      {t:'It is always right at the outfall', ok:false, lab:'Placed the critical point at the outfall'},
      {t:'Its DO is the one to compare with the fish standard', ok:true}],
     okMsg:'Right. The minimum DO happens downstream, where oxygen use and reaeration balance.',
     missLab:'Missed facts about the critical point',
     hint:'Think about where dD/dt = 0.'}],
   debrief:'Phosphorus drives freshwater blooms; decaying algae then strip oxygen. On a river, the critical point is downstream, where reaeration finally catches up.'},

  // ===== 4. Drinking water treatment =====
  {id:10, ch:'wt', art:'jar', name:'Alum for the water plant', tag:'Calculation',
   tagline:'Coagulant dose and supply',
   brief:`The city water plant treats ${WTP.Q} m³/s of river water. After the rains the jar tests call for ${WTP.alum} mg/L of alum. Each mg/L of alum uses about ${WTP.alk} mg/L of alkalinity as CaCO₃.`,
   facts:[[`${WTP.Q} m³/s`,'plant flow'],[`${WTP.alum} mg/L`,'alum dose'],[`${WTP.alk}`,'mg/L alk per mg/L alum']],
   steps:[
    {type:'num', key:'ie_alum', title:'Daily alum use', unit:'kg/d',
     prompt:'How much alum does the plant use per day?',
     eq:'kg/d = mg/L × Q (m³/d) / 1000', answer:WTP_ALUM, rel:0.006,
     traps:[{id:'ie_alumsec', v:WTP.alum * WTP.Q, lab:'Used flow per second instead of per day for a daily mass', msg:'Convert the flow to m³/d first: 0.5 × 86 400.'}],
     hint:'1 mg/L = 1 g/m³.'},
    {type:'num', key:'ie_alk', title:'Alkalinity used', unit:'mg/L as CaCO₃',
     prompt:'How much alkalinity does the dose consume?',
     eq:'alk = dose × 0.5', answer:WTP_ALK, rel:0.006, traps:[],
     hint:'30 × 0.5.'},
    {type:'choice', key:'ie_alklow', title:'Low alkalinity water',
     prompt:'The river’s natural alkalinity is only 10 mg/L as CaCO₃. What should the operators do?',
     options:[
      {t:'Add lime or soda ash, so the alum doesn’t crash the pH and coagulation still works', r:'ok', msg:'Right. Coagulation needs buffering; add alkalinity if the water lacks it.'},
      {t:'Double the alum dose', r:'bad', lab:'Increased coagulant dose when alkalinity is short', msg:'That consumes even more alkalinity and drops the pH further.'},
      {t:'Nothing, alkalinity doesn’t matter', r:'bad', lab:'Ignored alkalinity in coagulation', msg:'Alum consumes alkalinity; without enough, pH falls and floc forms poorly.'}]}],
   debrief:`The plant uses about ${fmtInt(WTP_ALUM)} kg of alum a day, consuming ${WTP_ALK} mg/L of alkalinity. Check alkalinity before you dose.`},

  {id:11, ch:'wt', art:'clarifier', name:'Size the settling tanks', tag:'Calculation',
   tagline:'Overflow rate decides it',
   brief:`The plant needs new sedimentation tanks for ${WTP.Q} m³/s with a design overflow rate of ${WTP.sor} m³/m²·d, split between two circular tanks. Typical floc settles at ${WTP.vs} m/h.`,
   facts:[[`${fmtInt(WTP_QD)} m³/d`,'flow'],[`${WTP.sor} m/d`,'overflow rate'],['2','tanks']],
   steps:[
    {type:'num', key:'ie_clA', title:'Total surface area', unit:'m²',
     prompt:'What total tank surface area is needed?',
     eq:'A = Q / v<sub>o</sub>', answer:WTP_A, rel:0.006,
     traps:[{id:'ie_clAsec', v:WTP.Q / WTP.sor, lab:'Mixed flow per second with overflow rate per day', msg:'Use consistent units: Q in m³/d with an overflow rate in m/d.'}],
     hint:'43 200 / 30.'},
    {type:'num', key:'ie_clD', title:'Diameter of each tank', unit:'m',
     prompt:'What diameter does each of the two tanks need?',
     eq:'D = √(4·A<sub>each</sub> / π)', answer:WTP_D, rel:0.006,
     traps:[{id:'ie_clDone', v:Math.sqrt(4 * WTP_A / Math.PI), lab:'Sized one tank for the full area when two tanks share the flow', msg:'Each tank gets half the area.'}],
     hint:'Each tank has 720 m².'},
    {type:'num', key:'ie_clRem', title:'Floc removal', unit:'%',
     prompt:'What fraction of the 1 m/h floc does an ideal settling tank remove?',
     eq:'removal = v<sub>s</sub> / v<sub>o</sub> (when v<sub>s</sub> < v<sub>o</sub>)', answer:WTP_REM, rel:0.006,
     traps:[{id:'ie_clRem100', v:100, lab:'Assumed particles slower than the overflow rate are fully removed', msg:'1 m/h = 24 m/d, slower than the 30 m/d overflow rate, so only part is removed.'}],
     hint:'Convert 1 m/h to m/d.'}],
   debrief:`Two tanks of ${f1(WTP_D)} m diameter give ${fmtInt(WTP_A)} m². Floc settling at 24 m/d is ${WTP_REM.toFixed(0)}% removed. Surface area, not depth, sets an ideal tank’s performance.`},

  {id:12, ch:'wt', art:'contact', name:'Chlorine contact tank', tag:'Calculation',
   tagline:'CT for safe water',
   brief:`To meet the virus inactivation target the plant needs a CT of ${WTP.CT} mg·min/L. The chlorine residual leaving the tank is ${WTP.res} mg/L, and the proposed serpentine tank has a baffling factor of ${WTP.bf}.`,
   facts:[[`${WTP.CT} mg·min/L`,'required CT'],[`${WTP.res} mg/L`,'residual'],[`${WTP.bf}`,'baffling factor']],
   steps:[
    {type:'num', key:'ie_ctT', title:'Required contact time', unit:'min',
     prompt:'What T₁₀ is needed?',
     eq:'T<sub>10</sub> = CT / C', answer:WTP_T10, rel:0.006,
     traps:[{id:'ie_ctmul', v:WTP.CT * WTP.res, lab:'Multiplied CT by concentration instead of dividing', msg:'CT is concentration times time, so time = CT/C.'}],
     hint:'45 / 1.5.'},
    {type:'num', key:'ie_ctV', title:'Tank volume', unit:'m³',
     prompt:'What volume does the tank need?',
     eq:'V = Q·T<sub>10</sub> / baffling factor', answer:WTP_V, rel:0.006,
     traps:[{id:'ie_ctnobf', v:WTP.Q * 60 * WTP_T10, lab:'Ignored the baffling factor in a contact tank', msg:'Short-circuiting means T<sub>10</sub> is only half the hydraulic time. Divide by 0.5.'}],
     hint:'Q = 30 m³/min.'},
    {type:'choice', key:'ie_ctbetter', title:'Make it smaller',
     prompt:'How could the city build a smaller contact tank and still meet CT?',
     options:[
      {t:'Add more baffles to push the baffling factor toward 0.7 or higher', r:'ok', msg:'Right. Better baffling means less short-circuiting and more useful contact time.'},
      {t:'Use an open, round tank with no baffles', r:'bad', lab:'Thought unbaffled tanks improve contact time', msg:'An unbaffled tank short-circuits badly; its factor can be as low as 0.1.'},
      {t:'Lower the chlorine residual', r:'bad', lab:'Lowered residual to shrink a contact tank', msg:'Lower C means a longer time is needed for the same CT.'}]}],
   debrief:`The tank needs T₁₀ = ${WTP_T10} min, so ${fmtInt(WTP_V)} m³ at a baffling factor of ${WTP.bf}. Good baffling saves concrete.`},

  // ===== 5. Wastewater =====
  {id:13, ch:'ww', art:'sewer', name:'Plan the new treatment plant', tag:'Calculation',
   tagline:'Flows and loads from people',
   brief:`The new eastern suburb will house ${fmtInt(TOWN.P)} people. Design guidelines give ${TOWN.q} L of wastewater per person per day at ${TOWN.bod} mg/L BOD₅.`,
   facts:[[fmtInt(TOWN.P),'people'],[`${TOWN.q} L/p·d`,'wastewater'],[`${TOWN.bod} mg/L`,'BOD₅']],
   steps:[
    {type:'num', key:'ie_townQ', title:'Average daily flow', unit:'m³/d',
     prompt:'What is the average wastewater flow?',
     eq:'Q = population × per-capita flow', answer:TOWN_Q, rel:0.006,
     traps:[{id:'ie_townL', v:TOWN.P * TOWN.q, lab:'Gave flow in litres when m³ was asked', msg:'Convert litres to cubic metres: divide by 1000.'}],
     hint:'40 000 × 200 L.'},
    {type:'num', key:'ie_townBOD', title:'BOD load', unit:'kg/d',
     prompt:'What BOD₅ load reaches the plant each day?',
     eq:'load = Q × C', answer:TOWN_BOD, rel:0.006,
     traps:[{id:'ie_townBODg', v:TOWN_Q * TOWN.bod, lab:'Left the load in grams instead of kilograms', msg:'m³/d × mg/L gives g/d. Divide by 1000 for kg/d.'}],
     hint:'1 mg/L = 1 g/m³.'},
    {type:'choice', key:'ie_townpeak', title:'Design for the peak',
     prompt:'The pumps and pipes must cope with the morning rush. Which flow do you size them for?',
     options:[
      {t:'The peak hourly flow, typically two to three times the average for a town this size', r:'ok', msg:'Right. Hydraulic units are sized for peaks; biological units more for average loads.'},
      {t:'The average flow', r:'bad', lab:'Sized hydraulic units for average flow', msg:'Flows swing through the day. Size pipes and pumps for the peak.'},
      {t:'The minimum night flow', r:'bad', lab:'Sized hydraulic units for minimum flow', msg:'Minimum flow matters for self-cleansing velocity, not capacity.'}]}],
   debrief:`The suburb sends ${fmtInt(TOWN_Q)} m³/d carrying ${fmtInt(TOWN_BOD)} kg/d of BOD₅, about ${(TOWN_BOD * 1000 / TOWN.P).toFixed(0)} g per person. Size hydraulics for peak flow.`},

  {id:14, ch:'ww', art:'aeration', name:'Tune the aeration tank', tag:'Calculation',
   tagline:'F/M, HRT and sludge age',
   brief:`The activated sludge tank is ${fmtInt(AS.V)} m³ with MLVSS ${fmtInt(AS.X)} mg/L. It receives ${fmtInt(AS.Q)} m³/d at ${AS.S0} mg/L BOD after primary settling. Operators waste ${AS.Qw} m³/d of sludge at ${fmtInt(AS.Xw)} mg/L.`,
   facts:[[`${fmtInt(AS.V)} m³`,'tank'],[`${fmtInt(AS.X)} mg/L`,'MLVSS'],[`${AS.Qw} m³/d`,'waste sludge']],
   steps:[
    {type:'num', key:'ie_asFM', title:'Food to microorganism ratio', unit:'d⁻¹',
     prompt:'What is the F/M ratio?',
     eq:'F/M = Q·S<sub>0</sub> / (V·X)', answer:AS_FM, rel:0.006,
     traps:[{id:'ie_asFMinv', v:1 / AS_FM, lab:'Inverted the F/M ratio', msg:'F/M is food over microorganisms: Q·S<sub>0</sub> on top.'}],
     hint:'8000 × 200 / (2500 × 3000).'},
    {type:'num', key:'ie_asHRT', title:'Hydraulic retention time', unit:'h',
     prompt:'What is the hydraulic retention time?',
     eq:'HRT = V / Q', answer:AS_HRT, rel:0.006,
     traps:[{id:'ie_asHRTd', v:AS.V / AS.Q, lab:'Gave HRT in days when hours were asked', msg:'That is in days. Multiply by 24.'}],
     hint:'2500 / 8000 days.'},
    {type:'num', key:'ie_asSRT', title:'Sludge age (SRT)', unit:'d',
     prompt:'Ignoring solids in the effluent, what is the solids retention time?',
     eq:'SRT = V·X / (Q<sub>w</sub>·X<sub>w</sub>)', answer:AS_SRT, rel:0.006,
     traps:[{id:'ie_asSRTq', v:AS.V / AS.Qw, lab:'Ignored solids concentrations in the sludge age', msg:'SRT compares the mass of solids in the tank with the mass wasted per day.'}],
     hint:'Mass in tank / mass wasted per day.'}],
   debrief:`F/M ≈ ${f2(AS_FM)} d⁻¹, HRT ${f1(AS_HRT)} h and SRT ${f1(AS_SRT)} d: a conventional plant. Sludge age, not water age, decides which microbes thrive.`},

  {id:15, ch:'ww', art:'train', name:'Order the treatment train', tag:'Concepts',
   tagline:'From screens to disinfection',
   brief:'The council wants to know what each stage of the new plant does. Huda asks you to explain the treatment train simply.',
   facts:[['primary','physical'],['secondary','biological'],['tertiary','polishing']],
   steps:[
    {type:'match', key:'ie_train', title:'Which stage?',
     prompt:'Match each process to its stage.',
     choices:['Preliminary','Primary','Secondary','Tertiary'],
     items:[
      {t:'Bar screens and grit chambers', ans:'Preliminary'},
      {t:'Settling tanks that remove about a third of the BOD', ans:'Primary'},
      {t:'Activated sludge that removes dissolved organics', ans:'Secondary'},
      {t:'Filtration and nutrient removal before reuse', ans:'Tertiary'}],
     okMsg:'All matched.',
     lab:'Mixed up wastewater treatment stages'},
    {type:'multi', key:'ie_nitri', title:'Nitrification',
     prompt:'Which statements about nitrification in activated sludge are true? Select all that apply.',
     options:[
      {t:'It converts ammonia to nitrate', ok:true},
      {t:'It needs oxygen', ok:true},
      {t:'It needs a long enough sludge age, because nitrifiers grow slowly', ok:true},
      {t:'It removes nitrogen gas from the water by itself', ok:false, lab:'Confused nitrification with denitrification'}],
     okMsg:'Right. Nitrification makes nitrate; denitrification (without oxygen) turns it into N₂ gas.',
     missLab:'Missed facts about nitrification',
     hint:'Nitrification and denitrification are different steps.'},
    {type:'choice', key:'ie_reuse', title:'Reuse the water',
     prompt:'The city wants to irrigate parks with the treated effluent. Which extra step matters most?',
     options:[
      {t:'Filtration and disinfection to remove pathogens', r:'ok', msg:'Right. Public contact means pathogens must be controlled.'},
      {t:'More grit removal', r:'bad', lab:'Picked grit removal as the key reuse step', msg:'Grit is removed at the start. Pathogens are the main risk for reuse.'},
      {t:'Adding more alum at the start', r:'mid', lab:'Picked the wrong main reuse step', msg:'It may help filtration, but disinfection is what protects the public.'}]}],
   debrief:'Preliminary removes rags and grit, primary settles solids, secondary removes dissolved organics biologically, and tertiary polishes for reuse.'},

  // ===== 6. Solid waste and planning =====
  {id:16, ch:'sw', art:'city', name:'How big will the city get?', tag:'Calculation',
   tagline:'Forecast population for design',
   brief:`Every plan starts with population. The census counted ${fmtInt(POP.P1)} people ten years ago and ${fmtInt(POP.P2)} now. Huda wants a ${POP.ahead}-year forecast assuming geometric growth.`,
   facts:[[fmtInt(POP.P1),'10 years ago'],[fmtInt(POP.P2),'today'],[`${POP.ahead} years`,'design horizon']],
   steps:[
    {type:'num', key:'ie_popR', title:'Annual growth rate', unit:'% per year',
     prompt:'What is the geometric annual growth rate?',
     eq:'r = (P<sub>2</sub>/P<sub>1</sub>)<sup>1/n</sup> − 1', answer:POP_R * 100, rel:0.006,
     traps:[{id:'ie_popRlin', v:(POP.P2 / POP.P1 - 1) / POP.dt * 100, lab:'Used a linear growth rate for geometric growth', msg:'2.5%/yr is the simple average. Compound growth needs the 10th root.'}],
     hint:'1.25<sup>0.1</sup>.'},
    {type:'num', key:'ie_popF', title:'Population in 20 years', unit:'people',
     prompt:'What will the population be in 20 years?',
     eq:'P = P<sub>2</sub>·(1 + r)<sup>n</sup>', answer:POP_F, rel:0.006,
     traps:[{id:'ie_popFlin', v:POP.P2 + (POP.P2 - POP.P1) * POP.ahead / POP.dt, lab:'Projected geometric growth linearly', msg:'Linear growth adds 20 000 each decade. Geometric growth compounds.'}],
     hint:'Two more decades at ×1.25 each.'},
    {type:'choice', key:'ie_popuse', title:'Which method?',
     prompt:'For a young, fast-growing city with land to expand, which method is usually more realistic for a 20-year horizon?',
     options:[
      {t:'Geometric growth, checked against land and planning limits', r:'ok', msg:'Right. Young cities compound; check that the land and services can support it.'},
      {t:'Population stays the same', r:'bad', lab:'Assumed zero growth for a growing city', msg:'The census shows clear growth.'},
      {t:'Linear decline', r:'bad', lab:'Projected decline against the trend', msg:'Nothing in the data suggests a decline.'}]}],
   debrief:`Growth is ${f2(POP_R * 100)}% a year, giving about ${fmtInt(POP_F)} people in 20 years. Every pipe, plant and landfill is sized from this number.`},

  {id:17, ch:'sw', art:'landfill', name:'How long will the landfill last?', tag:'Calculation',
   tagline:'Waste volume per year',
   brief:`The city’s ${fmtInt(LF.P)} residents produce ${LF.g} kg of waste per person per day. At the landfill it is compacted to ${LF.rho} kg/m³, and daily cover adds ${(LF.cover - 1) * 100}% to the volume. The site has ${(LF.cap / 1e6).toFixed(1)} million m³ of space.`,
   facts:[[`${LF.g} kg/p·d`,'waste'],[`${LF.rho} kg/m³`,'compacted'],[`${(LF.cap / 1e6).toFixed(1)} Mm³`,'capacity']],
   steps:[
    {type:'num', key:'ie_lfV', title:'Landfill volume per year', unit:'m³/yr',
     prompt:'How much landfill volume does the city use each year?',
     eq:'V = P × g × 365 / ρ × (1 + cover)', answer:LF_V, rel:0.006,
     traps:[{id:'ie_lfnocover', v:LF_V / LF.cover, lab:'Left daily cover out of the landfill volume', msg:'Soil cover takes space too: multiply by 1.2.'}],
     hint:'150 000 × 1.5 × 365 kg per year.'},
    {type:'num', key:'ie_lfLife', title:'Landfill life', unit:'years',
     prompt:'How many years will the landfill last at today’s rates?',
     eq:'life = capacity / annual volume', answer:LF_LIFE, rel:0.006,
     traps:[{id:'ie_lfLifenc', v:LF.cap * LF.cover / LF_V, lab:'Left daily cover out of the landfill volume', msg:'Include the cover soil, which shortens the life.'}],
     hint:'2.5 million m³ / your annual volume.'},
    {type:'multi', key:'ie_lfextend', title:'Extend its life',
     prompt:'Which measures would make the landfill last longer? Select all that apply.',
     options:[
      {t:'Separate food waste for composting', ok:true},
      {t:'Recycling programmes for paper, metal and plastics', ok:true},
      {t:'Heavier compactors to raise the density', ok:true},
      {t:'Population growth', ok:false, lab:'Thought population growth extends landfill life'}],
     okMsg:'Right. Less waste in, denser waste once placed.',
     missLab:'Missed ways to extend landfill life',
     hint:'Life = capacity ÷ (mass ÷ density).'}],
   debrief:`The city fills about ${fmtInt(LF_V)} m³ a year, so the site lasts about ${f1(LF_LIFE)} years, less with growth. Diversion and compaction buy time.`},

  {id:18, ch:'sw', art:'wte', name:'Waste to energy?', tag:'Calculation',
   tagline:'Final week: power from rubbish',
   brief:`A developer proposes a waste-to-energy plant burning ${WTE.t} t/d of the city’s rubbish, with a heating value of ${WTE.hv} MJ/kg and ${WTE.eta * 100}% electrical efficiency. Huda wants your view for the council vote.`,
   facts:[[`${WTE.t} t/d`,'waste'],[`${WTE.hv} MJ/kg`,'heating value'],[`${WTE.eta * 100}%`,'efficiency']],
   steps:[
    {type:'num', key:'ie_wte', title:'Electrical output', unit:'MW',
     prompt:'What average electrical power would the plant produce?',
     eq:'P = (mass/s) × HV × η', answer:WTE_MW, rel:0.006,
     traps:[{id:'ie_wtenoeta', v:WTE_MW / WTE.eta, lab:'Forgot conversion efficiency in an energy calculation', msg:'That is the heat released. Only 25% becomes electricity.'},
            {id:'ie_wtehr', v:WTE_MW * 24, lab:'Mixed up per-hour and per-day mass rates', msg:'Divide the daily mass by 86 400 s, not 3600.'}],
     hint:'300 000 kg/d ÷ 86 400 s/d × 10 MJ/kg.'},
    {type:'match', key:'ie_hier', title:'The waste hierarchy',
     prompt:'Rank each option in the waste hierarchy.',
     choices:['Most preferred','Middle','Least preferred'],
     items:[
      {t:'Reduce and reuse', ans:'Most preferred'},
      {t:'Recycling and composting', ans:'Middle'},
      {t:'Energy recovery', ans:'Middle'},
      {t:'Landfill without energy recovery', ans:'Least preferred'}],
     okMsg:'Right. Prevent first, recover materials next, then energy, and landfill last.',
     lab:'Misordered the waste hierarchy'},
    {type:'choice', key:'ie_wteair', title:'Before you say yes',
     prompt:'What is the biggest environmental condition you’d attach to the plant?',
     options:[
      {t:'Strict air pollution controls and continuous emissions monitoring for particulates, acid gases, NOₓ and dioxins', r:'ok', msg:'Right. Modern plants need scrubbers, fabric filters and monitoring.'},
      {t:'None, burning waste is always clean', r:'bad', lab:'Thought waste incineration has no emissions', msg:'Burning waste can emit particulates, acid gases and dioxins without controls.'},
      {t:'Only a taller stack', r:'mid', lab:'Relied on stack height alone for incinerator emissions', msg:'A taller stack dilutes, but doesn’t remove, pollutants. Control them at source.'}]}],
   debrief:`The plant would make about ${f2(WTE_MW)} MW. Energy recovery beats landfill but sits below reduction and recycling, and it needs strong air controls. That’s a year of keeping the city clean. Great work.`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const tank = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>${label ? `<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" class="svgmuted">${label}</text>` : ''}`;
const ART = {
  tap(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Scaled kettle and tap">
    <path d="M60 40 H120 V60 H100" fill="none" stroke="var(--ink)" stroke-width="6"/>${[0, 1, 2].map(k => `<circle cx="100" cy="${74 + k * 14}" r="4" fill="var(--cold)"/>`).join('')}
    <path d="M190 60 H290 L280 130 H200 Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><path d="M200 118 H280 L279 130 H201 Z" fill="var(--line)"/>
    <text x="196" y="50" class="svgmuted">limescale = CaCO₃</text><text x="40" y="146" class="svgmuted">Ca²⁺ + Mg²⁺ → hardness</text></svg>`; },
  air(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Air monitor at a market">
    <rect x="40" y="60" width="50" height="70" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><line x1="65" y1="60" x2="65" y2="30" stroke="var(--ink)" stroke-width="2"/><circle cx="65" cy="26" r="6" fill="var(--hot)"/>
    ${[0, 1, 2, 3].map(k => `<path d="M${130 + k * 52} 130 V90 l22 -18 l22 18 V130" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/>`).join('')}
    <text x="20" y="20" class="svgmuted">ppm ⇄ µg/m³</text><text x="130" y="60" class="svgmuted">market stalls</text></svg>`; },
  ph(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="pH scale">
    <defs><linearGradient id="phg" x1="0" x2="1"><stop offset="0" stop-color="var(--hot)"/><stop offset="0.5" stop-color="var(--good)"/><stop offset="1" stop-color="var(--cold)"/></linearGradient></defs>
    <rect x="20" y="60" width="320" height="24" rx="12" fill="url(#phg)"/>${Array.from({length:15}, (_, k) => `<text x="${20 + k * 320 / 14}" y="104" text-anchor="middle" class="svgmuted">${k}</text>`).join('')}
    <text x="20" y="48" class="svgmuted">acid</text><text x="180" y="48" text-anchor="middle" class="svgtext">neutral</text><text x="340" y="48" text-anchor="end" class="svgmuted">basic</text><text x="180" y="134" text-anchor="middle" class="svgmuted">each step = ×10 in [H⁺]</text></svg>`; },
  merge(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Factory outfall mixing into a river">
    <path d="M10 60 H350 V100 H10 Z" fill="var(--cold-soft)"/><rect x="140" y="10" width="50" height="30" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="146" y="30" class="svgmuted">factory</text>
    <line x1="165" y1="40" x2="165" y2="62" stroke="var(--hot)" stroke-width="5"/><path d="M165 64 Q220 80 350 80" fill="none" stroke="var(--hot)" stroke-width="2" stroke-dasharray="4 3"/>
    ${arrow(20, 80, 80, 80, 'var(--cold)', 3)}<text x="20" y="120" class="svgmuted">10 m³/s, 20 mg/L</text><text x="250" y="120" class="svgmuted">mixed C = ?</text></svg>`; },
  reactors(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Mixed lagoon and plug-flow channel">
    <circle cx="80" cy="70" r="46" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><path d="M60 70 a20 20 0 1 1 40 0" fill="none" stroke="var(--cold)" stroke-width="2"/>${arrow(100, 70, 92, 80, 'var(--cold)', 2)}
    <text x="40" y="134" class="svgmuted">A: mixed (CMFR)</text>
    <path d="M160 40 H340 V60 H180 V80 H340 V100 H160" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M160 50 H330 M330 70 H170 M170 90 H340" fill="none" stroke="var(--cold)" stroke-width="6" opacity="0.5"/>
    <text x="180" y="134" class="svgmuted">B: plug flow</text></svg>`; },
  pond(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Park pond being flushed">
    <ellipse cx="180" cy="80" rx="130" ry="46" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2"/>
    ${arrow(10, 80, 50, 80, 'var(--cold)', 4)}${arrow(310, 80, 350, 80, 'var(--hot)', 4)}<text x="10" y="70" class="svgmuted">clean in</text><text x="300" y="70" class="svgmuted">dyed out</text>
    <text x="180" y="86" text-anchor="middle" class="svgtext">C = C₀·e^(−t/θ)</text></svg>`; },
  bottle(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="BOD bottles">
    ${[0, 1].map(k => `<path d="M${90 + k * 140} 40 h30 v14 q22 10 22 34 v40 h-74 v-40 q0 -24 22 -34 z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><text x="${105 + k * 140}" y="146" text-anchor="middle" class="svgmuted">${k ? 'day 5: 4.3' : 'day 0: 8.5'} mg/L</text>`).join('')}
    <text x="180" y="26" text-anchor="middle" class="svgmuted">15 mL sample in 300 mL, 20 °C, dark</text></svg>`; },
  sag(){ const X = t => 30 + t * 50, Y = d => 30 + d * 30;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Dissolved oxygen sag curve">
    <line x1="30" y1="${Y(0)}" x2="340" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 3"/><text x="300" y="${Y(0) - 4}" class="svgmuted">DO sat</text>
    <path d="M${X(0)} ${Y(1.6)} ${Array.from({length:60}, (_, k) => { const t = k / 10; const D = SP.kd * SP_L0 / (SP.kr - SP.kd) * (Math.exp(-SP.kd * t) - Math.exp(-SP.kr * t)) + SP_D0 * Math.exp(-SP.kr * t); return `L${X(t)} ${Y(D)}`; }).join(' ')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="${X(1)}" y1="20" x2="${X(1)}" y2="140" stroke="var(--cold)" stroke-dasharray="3 3"/><text x="${X(1) + 4}" y="140" class="svgmuted">1 day</text><text x="30" y="146" class="svgmuted">outfall</text></svg>`; },
  lake(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Stratified lake with algae bloom">
    <path d="M20 40 H340 L300 140 H60 Z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><rect x="24" y="40" width="312" height="12" fill="var(--good-soft)"/>
    ${Array.from({length:18}, (_, k) => `<circle cx="${40 + k * 17}" cy="${46 + (k % 3)}" r="3" fill="var(--good)"/>`).join('')}
    <line x1="40" y1="90" x2="320" y2="90" stroke="var(--muted)" stroke-dasharray="4 3"/><text x="230" y="84" class="svgmuted">thermocline</text><text x="120" y="124" class="svgmuted">low oxygen at the bottom</text></svg>`; },
  jar(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Jar test beakers">
    ${[0, 1, 2, 3].map(k => `<rect x="${40 + k * 75}" y="40" width="50" height="80" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><line x1="${65 + k * 75}" y1="20" x2="${65 + k * 75}" y2="90" stroke="var(--ink)" stroke-width="2"/><rect x="${55 + k * 75}" y="88" width="20" height="4" fill="var(--ink)"/>
      <text x="${65 + k * 75}" y="136" text-anchor="middle" class="svgmuted">${[10, 20, 30, 40][k]} mg/L</text>`).join('')}
    <rect x="190" y="104" width="50" height="16" fill="var(--line)"/></svg>`; },
  clarifier(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Circular settling tank cross-section">
    <path d="M30 40 H330 V100 L180 130 L30 100 Z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><rect x="170" y="30" width="20" height="50" fill="none" stroke="var(--ink)"/>
    ${[[120, 60], [240, 70], [90, 80], [260, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="var(--muted)"/>${arrow(x, y + 4, x + 6, y + 22, 'var(--muted)', 1.5)}`).join('')}
    ${arrow(320, 46, 350, 46, 'var(--cold)', 2)}<text x="30" y="24" class="svgmuted">overflow rate = Q / A</text></svg>`; },
  contact(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Baffled chlorine contact tank">
    <rect x="30" y="20" width="300" height="110" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/>
    ${[0, 1, 2, 3, 4].map(k => `<line x1="${80 + k * 50}" y1="${k % 2 ? 20 : 50}" x2="${80 + k * 50}" y2="${k % 2 ? 100 : 130}" stroke="var(--ink)" stroke-width="4"/>`).join('')}
    <path d="M40 40 V115 H105 V35 H155 V115 H205 V35 H255 V115 H320" fill="none" stroke="var(--cold)" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="34" y="146" class="svgmuted">Cl₂ in</text><text x="280" y="146" class="svgmuted">to city</text></svg>`; },
  sewer(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Houses connected to a sewer">
    ${[0, 1, 2, 3, 4].map(k => `<path d="M${30 + k * 60} 80 v-26 l20 -16 l20 16 v26 z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><line x1="${50 + k * 60}" y1="80" x2="${50 + k * 60}" y2="110" stroke="var(--line)" stroke-width="3"/>`).join('')}
    <line x1="20" y1="112" x2="340" y2="124" stroke="var(--hot)" stroke-width="8"/>${arrow(300, 136, 346, 140, 'var(--hot)', 2)}<text x="230" y="146" class="svgmuted">to the plant</text></svg>`; },
  aeration(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Activated sludge aeration tank and clarifier">
    ${tank(20, 40, 180, 80, 'aeration tank')}${Array.from({length:16}, (_, k) => `<circle cx="${34 + (k % 8) * 22}" cy="${110 - Math.floor(k / 8) * 30 - (k % 2) * 8}" r="4" fill="none" stroke="var(--cold)"/>`).join('')}
    <path d="M240 40 H330 V100 L285 120 L240 100 Z" fill="var(--cold-soft)" stroke="var(--ink)" stroke-width="2"/><text x="250" y="136" class="svgmuted">clarifier</text>
    ${arrow(200, 60, 238, 60, 'var(--ink)', 2)}<path d="M285 120 V140 H110 V122" fill="none" stroke="var(--hot)" stroke-width="2"/><text x="120" y="148" class="svgmuted">return + waste sludge</text></svg>`; },
  train(){ const st = ['screen', 'grit', 'primary', 'aeration', 'clarifier', 'filter', 'UV'];
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Wastewater treatment train">
    ${st.map((s, k) => `<rect x="${10 + k * 49}" y="56" width="40" height="36" rx="5" fill="${k < 2 ? 'var(--bg)' : k < 3 ? 'var(--hot-soft)' : k < 5 ? 'var(--cold-soft)' : 'var(--good-soft)'}" stroke="var(--ink)"/>
      <text x="${30 + k * 49}" y="110" text-anchor="middle" class="svgmuted" font-size="9">${s}</text>${k < st.length - 1 ? arrow(50 + k * 49, 74, 58 + k * 49, 74, 'var(--ink)', 1.5) : ''}`).join('')}
    <text x="20" y="36" class="svgmuted">preliminary → primary → secondary → tertiary</text></svg>`; },
  city(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Growing city skyline">
    ${[30, 50, 70, 40, 90, 60, 110, 45, 80, 55].map((h, k) => `<rect x="${20 + k * 32}" y="${130 - h}" width="24" height="${h}" fill="${k > 6 ? 'var(--hot-soft)' : 'var(--bg)'}" stroke="var(--ink)"/>`).join('')}
    <line x1="10" y1="130" x2="350" y2="130" stroke="var(--line)" stroke-width="3"/><text x="250" y="20" class="svgmuted">tomorrow</text><text x="20" y="20" class="svgmuted">today</text></svg>`; },
  landfill(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Landfill cells with daily cover">
    <path d="M20 130 L60 50 H300 L340 130 Z" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${70 + c * 56}" y="${60 + r * 22}" width="52" height="18" fill="var(--hot-soft)" stroke="var(--muted)"/>`).join('')).join('')}
    <text x="70" y="44" class="svgmuted">waste cells with daily soil cover</text><line x1="20" y1="132" x2="340" y2="132" stroke="var(--cold)" stroke-width="3"/><text x="230" y="146" class="svgmuted">liner</text></svg>`; },
  wte(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Waste-to-energy plant">
    <rect x="40" y="70" width="110" height="60" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><path d="M70 120 c-10 -14 0 -26 6 -38 c6 12 16 24 6 38 z" fill="var(--hot)"/>
    <rect x="170" y="20" width="16" height="110" fill="var(--line)"/><rect x="200" y="80" width="70" height="50" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="210" y="110" class="svgmuted">turbine</text>
    <path d="M280 100 l14 -20 h-10 l12 -20" fill="none" stroke="var(--good)" stroke-width="3"/><text x="40" y="146" class="svgmuted">furnace</text><text x="150" y="14" class="svgmuted">stack + controls</text></svg>`; },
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
window.COURSES['intro-environmental'] = {
  id:'intro-environmental', title:'Introduction to Environmental Engineering', field:'Environmental engineering',
  blurb:'Keep a growing riverside city clean for a year: water chemistry and units, mass balances and reactors, river oxygen, drinking water treatment, wastewater treatment, and solid waste planning.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
