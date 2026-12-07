// Course: Water & Wastewater Technology — demand and quality, coagulation and flocculation,
// sedimentation and filtration, disinfection, wastewater characteristics and primary treatment,
// and activated sludge with sludge handling.
// Story: you join Mariam, the operations manager, as a new graduate engineer at the Wadi Noor
// water works and its sister wastewater plant, through a busy first season.
// Content is generic and can be used in any first course on water and wastewater treatment.
(function(){
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const fmt = v => Math.round(v).toLocaleString('en');

// ---- Numbers for each level ----
// Demand and quality
const DEM = {P:120000, q:250, md:1.8, ph:2.7};
const DEM_AVG = DEM.P * DEM.q / 1000, DEM_MD = DEM_AVG * DEM.md, DEM_PH = DEM_AVG * DEM.ph / 86400;
const STO = {eq:0.20, fire:200, fh:3, res:0.25};
const STO_EQ = STO.eq * DEM_MD, STO_F = STO.fire * STO.fh * 3600 / 1000, STO_T = (STO_EQ + STO_F) * (1 + STO.res);

// Coagulation and flocculation
const Q = DEM_MD;                  // plant design flow, m³/d
const QS = Q / 86400;              // m³/s
const MU = 1.0e-3;                 // Pa·s, water at about 20 °C
const JAR = {dose:30, alkPer:0.5, alk:40};
const JAR_KG = JAR.dose * Q / 1000, JAR_ALK = JAR.dose * JAR.alkPer;
const RM = {G:800, t:30};
const RM_V = QS * RM.t, RM_P = RM.G ** 2 * MU * RM_V;
const FL = {G:40, t:20};
const FL_GT = FL.G * FL.t * 60, FL_V = QS * FL.t * 60, FL_P = FL.G ** 2 * MU * FL_V;

// Sedimentation and filtration
const ST = {d:0.02e-3, rs:2650, rw:998, mu:1.002e-3, vo:40};
const ST_VS = 9.81 * (ST.rs - ST.rw) * ST.d ** 2 / (18 * ST.mu), ST_VSMD = ST_VS * 86400, ST_FR = Math.min(1, ST_VSMD / ST.vo) * 100;
const SED = {OR:40, n:4, LW:4, h:3.5};
const SED_A = Q / SED.OR, SED_A1 = SED_A / SED.n, SED_W = Math.sqrt(SED_A1 / SED.LW), SED_T = SED_A * SED.h / Q * 24;
const FI = {rate:5, a1:50};
const FI_A = Q / (FI.rate * 24), FI_N = Math.ceil(FI_A / FI.a1) + 1;

// Disinfection
const CT = {C:1.2, hrt:80, bf:0.5, req:45};
const CT_T10 = CT.hrt * CT.bf, CT_CT = CT.C * CT_T10;
const CL = {dem:2.3, res:1.2, hth:0.65};
const CL_D = CL.dem + CL.res, CL_KG = CL_D * Q / 1000, CL_HTH = CL_KG / CL.hth;
const CK = {k:0.3, logs:3};
const CK_T = CK.logs * Math.LN10 / CK.k;

// Wastewater characteristics and primary treatment
const BOD = {DOi:8.6, DOf:3.8, vs:5, vb:300, k:0.23};
const BOD_5 = (BOD.DOi - BOD.DOf) / (BOD.vs / BOD.vb), BOD_L = BOD_5 / (1 - Math.exp(-BOD.k * 5));
const WW = {P:120000, q:200, bod:250, rem:0.35};
const WW_Q = WW.P * WW.q / 1000, WW_LOAD = WW.bod * WW_Q / 1000, WW_SEC = WW_LOAD * (1 - WW.rem);
const PC = {OR:40, n:2};
const PC_A = WW_Q / PC.OR, PC_D = Math.sqrt(4 * PC_A / PC.n / Math.PI);

// Activated sludge and sludge
const AS = {S0:160, X:3000, FM:0.3};
const AS_V = WW_Q * AS.S0 / (AS.FM * AS.X), AS_HRT = AS_V / WW_Q * 24;
const SR = {srt:8, Xr:10000, sv:270};
const SR_QW = AS_V * AS.X / (SR.srt * SR.Xr), SR_SVI = SR.sv * 1000 / AS.X;
const SL = {kg:4000, s1:0.04, s2:0.08, sg:1.02};
const SL_V1 = SL.kg / (1000 * SL.sg * SL.s1), SL_V2 = SL.kg / (1000 * SL.sg * SL.s2);

// ---- Chapters ----
const CHAPTERS = [
  {id:'dem',  title:'Demand and water quality',     lo:'Design flows, peaking factors, quality parameters and storage', icon:'dem'},
  {id:'coag', title:'Coagulation and flocculation', lo:'Jar tests, chemical doses, velocity gradient and mixing power', icon:'coag'},
  {id:'sed',  title:'Sedimentation and filtration', lo:'Stokes’ law, overflow rate, tank sizing and rapid sand filters', icon:'sed'},
  {id:'dis',  title:'Disinfection',                 lo:'CT, chlorine dose and demand, kill kinetics and breakpoint chlorination', icon:'dis'},
  {id:'ww',   title:'Wastewater and primary treatment', lo:'BOD, wastewater flows and loads, and primary clarifiers', icon:'ww'},
  {id:'bio',  title:'Activated sludge and sludge',  lo:'F/M ratio, aeration tank volume, SRT, SVI and sludge volumes', icon:'bio'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Demand and water quality =====
  {id:1, ch:'dem', art:'city', name:'How thirsty is the city?', tag:'Warm-up',
   tagline:'Day 1: size the design flows',
   brief:`Welcome to Wadi Noor water works. Mariam, the operations manager, hands you the expansion file on your first morning: the town will grow to ${fmt(DEM.P)} people using ${DEM.q} L per person per day. “Before we build anything,” she says, “tell me how much water we must make.”`,
   facts:[[fmt(DEM.P),'design population'],[`${DEM.q} L/c·d`,'per-capita demand'],[`${DEM.md} / ${DEM.ph}`,'max-day / peak-hour factor']],
   steps:[
    {type:'num', key:'ww_demAvg', title:'Average day demand', unit:'m³/d',
     prompt:'What is the average day demand?',
     eq:'Q<sub>avg</sub> = P × q / 1000', answer:DEM_AVG, rel:0.01,
     traps:[{id:'ww_demL', v:DEM.P * DEM.q, lab:'Left the demand in litres per day', msg:'That number is in litres. Divide by 1000 to get cubic metres.'}],
     hint:'120,000 × 250 L, then convert litres to m³.'},
    {type:'num', key:'ww_demMD', title:'Maximum day demand', unit:'m³/d',
     prompt:'The treatment plant is sized for the maximum day. What flow is that?',
     eq:'Q<sub>md</sub> = 1.8 × Q<sub>avg</sub>', answer:DEM_MD, rel:0.01,
     traps:[{id:'ww_demMDph', v:DEM_AVG * DEM.ph, lab:'Used the peak-hour factor to size the treatment plant', msg:'Treatment plants are sized for maximum day. Peak hour is met by storage and the network.'}],
     hint:'Multiply the average day by 1.8.'},
    {type:'num', key:'ww_demPH', title:'Peak hour flow', unit:'m³/s',
     prompt:'The distribution mains must carry the peak hour. What is it in m³/s?',
     eq:'Q<sub>ph</sub> = 2.7 × Q<sub>avg</sub> / 86,400', answer:DEM_PH, rel:0.01,
     traps:[{id:'ww_demPHmd', v:DEM_MD / 86400, lab:'Used the max-day factor for peak hour', msg:'Peak hour uses its own, larger factor: 2.7.'},
            {id:'ww_demPHh', v:DEM_AVG * DEM.ph / 24, lab:'Divided by hours instead of seconds in a day', msg:'That gives m³/h. There are 86,400 s in a day.'}],
     hint:'30,000 × 2.7 = 81,000 m³/d. Now per second.'}],
   debrief:`Average ${fmt(DEM_AVG)} m³/d, max day ${fmt(DEM_MD)} m³/d for the plant, and ${f2(DEM_PH)} m³/s at peak hour for the pipes. Mariam nods: “Good. Now you know the numbers everyone else will build on.”`},

  {id:2, ch:'dem', art:'lab', name:'What’s in the water?', tag:'Concepts',
   tagline:'Read the lab report like an engineer',
   brief:'The lab sends over the raw water report for the new wellfield and the river intake. Mariam wants you to sort the parameters and decide which ones matter for health.',
   facts:[['Physical','what you see and feel'],['Chemical','what’s dissolved'],['Biological','what’s alive']],
   steps:[
    {type:'match', key:'ww_wqmatch', title:'Sort the parameters',
     prompt:'Sort each parameter into its group.',
     choices:['Physical','Chemical','Biological'],
     items:[
      {t:'Turbidity', ans:'Physical'},
      {t:'Colour and taste', ans:'Physical'},
      {t:'Nitrate', ans:'Chemical'},
      {t:'Hardness (Ca²⁺, Mg²⁺)', ans:'Chemical'},
      {t:'E. coli', ans:'Biological'},
      {t:'Giardia cysts', ans:'Biological'}],
     okMsg:'All sorted.',
     lab:'Misgrouped water quality parameters'},
    {type:'choice', key:'ww_wqind', title:'Why test for coliforms?',
     prompt:'The lab tests for coliform bacteria, not for every pathogen. Why?',
     options:[
      {t:'Coliforms indicate faecal contamination and are easy to culture', r:'ok', msg:'Right. They are indicator organisms: if they’re present, pathogens may be too.'},
      {t:'Coliforms are the most dangerous pathogens in water', r:'bad', lab:'Thought coliforms are the main pathogen', msg:'Most coliforms are harmless. They are tested as a cheap signal of faecal pollution.'},
      {t:'Chlorine cannot kill coliforms', r:'bad', lab:'Thought coliforms resist chlorine', msg:'Chlorine kills coliforms easily. That’s why their absence after treatment is a useful check.'}]},
    {type:'multi', key:'ww_wqhealth', title:'Health or nuisance?',
     prompt:'Which of these are mainly health concerns rather than aesthetic ones? Select all that apply.',
     options:[
      {t:'Nitrate (blue-baby syndrome)', ok:true},
      {t:'Arsenic', ok:true},
      {t:'Faecal coliforms', ok:true},
      {t:'Slight iron colour', ok:false, lab:'Treated an aesthetic issue as a health risk'},
      {t:'Moderate hardness', ok:false, lab:'Treated hardness as a health risk'}],
     okMsg:'Right. Iron colour and hardness are nuisances; nitrate, arsenic and pathogens can make people sick.',
     missLab:'Missed a health-related parameter',
     hint:'Ask: could this make someone ill, or does it just look, taste or scale badly?'}],
   debrief:'Physical, chemical and biological parameters each need different treatment. Health limits come first, then the aesthetic ones customers complain about.'},

  {id:3, ch:'dem', art:'tank', name:'The tank on the hill', tag:'Design',
   tagline:'Balance the day, fight the fire',
   brief:`The town needs a new ground reservoir. Mariam lists the rules: equalisation storage of ${STO.eq * 100}% of max day, a fire flow of ${STO.fire} L/s for ${STO.fh} hours, and an emergency reserve of ${STO.res * 100}% on top.`,
   facts:[[`${fmt(DEM_MD)} m³/d`,'max day'],[`${STO.fire} L/s × ${STO.fh} h`,'fire flow'],[`+${STO.res * 100}%`,'emergency reserve']],
   steps:[
    {type:'num', key:'ww_stoEq', title:'Equalisation storage', unit:'m³',
     prompt:'How much storage is needed to balance demand over the day?',
     eq:'V<sub>eq</sub> = 0.20 × Q<sub>md</sub> × 1 d', answer:STO_EQ, rel:0.01,
     traps:[{id:'ww_stoEqAvg', v:STO.eq * DEM_AVG, lab:'Based equalisation storage on the average day', msg:'Storage is sized for the maximum day, when the tank works hardest.'}],
     hint:'20% of 54,000 m³.'},
    {type:'num', key:'ww_stoF', title:'Fire storage', unit:'m³',
     prompt:'How much water must be held for fire fighting?',
     eq:'V<sub>fire</sub> = Q<sub>fire</sub> × t', answer:STO_F, rel:0.01,
     traps:[{id:'ww_stoFmin', v:STO.fire * STO.fh * 60 / 1000, lab:'Converted hours to minutes instead of seconds', msg:'The flow is per second: 3 h = 10,800 s.'},
            {id:'ww_stoFL', v:STO.fire * STO.fh * 3600, lab:'Left the fire storage in litres', msg:'Divide by 1000 to get m³.'}],
     hint:'200 L/s × 10,800 s, then litres to m³.'},
    {type:'num', key:'ww_stoT', title:'Total reservoir volume', unit:'m³',
     prompt:'Add the emergency reserve. What total volume should the reservoir hold?',
     eq:'V = (V<sub>eq</sub> + V<sub>fire</sub>) × 1.25', answer:STO_T, rel:0.01,
     traps:[{id:'ww_stoTnr', v:STO_EQ + STO_F, lab:'Forgot the emergency reserve', msg:'Add the 25% reserve for pipe bursts and power cuts.'}],
     hint:'(10,800 + 2,160) × 1.25.'}],
   debrief:`A ${fmt(STO_T)} m³ reservoir: ${fmt(STO_EQ)} to balance the day, ${fmt(STO_F)} for fire, and a reserve for bad days. The civil team starts on the foundations.`},

  // ===== 2. Coagulation and flocculation =====
  {id:4, ch:'coag', art:'jar', name:'Six jars on the bench', tag:'Lab',
   tagline:'After the sandstorm, the river turns brown',
   brief:`A sandstorm upstream has sent the river turbidity soaring. You run a jar test with alum: the jar at ${JAR.dose} mg/L gives the clearest water. The plant runs at ${fmt(Q)} m³/d. Each mg/L of alum uses about ${JAR.alkPer} mg/L of alkalinity (as CaCO₃), and the raw water has ${JAR.alk} mg/L.`,
   facts:[[`${JAR.dose} mg/L`,'optimum alum dose'],[`${fmt(Q)} m³/d`,'plant flow'],[`${JAR.alk} mg/L`,'raw alkalinity']],
   steps:[
    {type:'num', key:'ww_jarKg', title:'Daily alum use', unit:'kg/d',
     prompt:'How much alum will the plant use per day?',
     eq:'M = C × Q / 1000   (mg/L × m³/d → kg/d)', answer:JAR_KG, rel:0.01,
     traps:[{id:'ww_jarG', v:JAR.dose * Q, lab:'Gave the chemical mass in grams per day', msg:'mg/L × m³/d gives g/d. Divide by 1000 for kg/d.'},
            {id:'ww_jarAvg', v:JAR.dose * DEM_AVG / 1000, lab:'Used the average day flow for chemical feed', msg:'The plant is running at its design (max-day) flow today.'}],
     hint:'1 mg/L = 1 g/m³.'},
    {type:'num', key:'ww_jarAlk', title:'Alkalinity consumed', unit:'mg/L as CaCO₃',
     prompt:'How much alkalinity will the alum consume?',
     eq:'Alk used = 0.5 × dose', answer:JAR_ALK, abs:0.05,
     traps:[{id:'ww_jarAlkx2', v:JAR.dose * 2, abs:0.05, lab:'Multiplied instead of using 0.5 mg/L per mg/L of alum', msg:'Each mg/L of alum uses half a mg/L of alkalinity.'}],
     hint:'30 × 0.5.'},
    {type:'choice', key:'ww_jarLime', title:'Add lime?',
     prompt:'The raw water has 40 mg/L of alkalinity. Do you need to add lime or soda ash?',
     options:[
      {t:'No. 15 mg/L is used and about 25 mg/L stays as a buffer', r:'ok', msg:'Right. There’s enough natural alkalinity, with a healthy margin left to hold the pH.'},
      {t:'Yes. Any alum dose needs lime', r:'bad', lab:'Thought alum always needs added alkalinity', msg:'Only when the natural alkalinity runs short. Here 40 mg/L covers the 15 mg/L used.'},
      {t:'No. Alum doesn’t affect alkalinity at all', r:'bad', lab:'Forgot that alum consumes alkalinity', msg:'Alum forms Al(OH)₃ and releases acid, which eats alkalinity.'}]}],
   debrief:`${fmt(JAR_KG)} kg of alum a day, and the river’s own alkalinity is enough to buffer it. By evening the settled water is clear again.`},

  {id:5, ch:'coag', art:'mixer', name:'Thirty seconds of chaos', tag:'Calculation',
   tagline:'Size the rapid mixer',
   brief:`Alum must be mixed into the whole flow in seconds. Mariam asks you to size the rapid-mix tank: velocity gradient G = ${RM.G} s⁻¹, detention ${RM.t} s, water viscosity ${MU} Pa·s.`,
   facts:[[`${RM.G} s⁻¹`,'velocity gradient G'],[`${RM.t} s`,'detention time'],[`${f3(QS)} m³/s`,'plant flow']],
   steps:[
    {type:'num', key:'ww_rmQ', title:'Flow in m³/s', unit:'m³/s',
     prompt:'Convert the design flow to m³/s.',
     eq:'Q = 54,000 / 86,400', answer:QS, rel:0.01,
     traps:[{id:'ww_rmQh', v:Q / 24, lab:'Converted to m³/h instead of m³/s', msg:'That is per hour. Divide by 86,400 for per second.'}],
     hint:'There are 86,400 seconds in a day.'},
    {type:'num', key:'ww_rmV', title:'Tank volume', unit:'m³',
     prompt:'What volume does the rapid-mix tank need?',
     eq:'V = Q × t', answer:RM_V, rel:0.01,
     traps:[{id:'ww_rmVmin', v:QS * RM.t * 60, lab:'Took the rapid-mix time as minutes', msg:'Rapid mixing lasts seconds, not minutes.'}],
     hint:'0.625 m³/s × 30 s.'},
    {type:'num', key:'ww_rmP', title:'Mixer power', unit:'kW',
     prompt:'What power must the mixer deliver to the water?',
     eq:'P = G² μ V', answer:RM_P / 1000, rel:0.01,
     traps:[{id:'ww_rmPg', v:RM.G * MU * RM_V / 1000, lab:'Forgot to square G in P = G²μV', msg:'Power goes with G squared. Doubling the gradient takes four times the power.'},
            {id:'ww_rmPW', v:RM_P, lab:'Gave the mixer power in watts when asked for kW', msg:'Divide by 1000 for kW.'}],
     hint:'800² × 0.001 × 18.75 W, then kW.'}],
   debrief:`A ${f2(RM_V)} m³ tank with a ${f1(RM_P / 1000)} kW mixer spreads the alum through the whole flow in half a minute.`},

  {id:6, ch:'coag', art:'floc', name:'Gentle does it', tag:'Calculation',
   tagline:'Grow the floc without breaking it',
   brief:`Next comes flocculation: slow paddles that let tiny particles bump together and grow. The design uses G = ${FL.G} s⁻¹ for ${FL.t} minutes.`,
   facts:[[`${FL.G} s⁻¹`,'velocity gradient'],[`${FL.t} min`,'detention time'],['10⁴ – 10⁵','typical Gt']],
   steps:[
    {type:'num', key:'ww_flGt', title:'Gt value', unit:'(–)',
     prompt:'What is the dimensionless Gt value?',
     eq:'Gt = G × t (t in seconds)', answer:FL_GT, rel:0.01,
     traps:[{id:'ww_flGtmin', v:FL.G * FL.t, lab:'Used minutes instead of seconds in Gt', msg:'G is per second, so t must be in seconds too: 20 min = 1200 s.'}],
     hint:'40 × 1200.'},
    {type:'num', key:'ww_flP', title:'Paddle power', unit:'W',
     prompt:'The flocculator volume is Q·t. What power must the paddles deliver?',
     eq:'P = G² μ (Q t)', answer:FL_P, rel:0.01,
     traps:[{id:'ww_flPg', v:FL.G * MU * FL_V, lab:'Forgot to square G in P = G²μV', msg:'Square the velocity gradient.'}],
     hint:'V = 0.625 × 1200 = 750 m³.'},
    {type:'choice', key:'ww_flTaper', title:'Why taper?',
     prompt:'The flocculator has three compartments with G falling from 60 to 40 to 20 s⁻¹. Why?',
     options:[
      {t:'Big flocs break easily, so mixing gets gentler as they grow', r:'ok', msg:'Right. Tapered flocculation grows the floc fast at first, then protects it.'},
      {t:'To save power in the first compartment', r:'bad', lab:'Thought tapering is mainly about saving energy', msg:'The first compartment uses the most power. Tapering is about floc size, not energy.'},
      {t:'Higher G at the end helps flocs settle', r:'bad', lab:'Reversed the tapering direction', msg:'High G at the end would shear the floc apart before the settling tank.'}]}],
   debrief:`Gt = ${fmt(FL_GT)}, right in the typical range, using about ${fmt(FL_P)} W. The floc comes out like fluffy snowflakes, ready to settle.`},

  // ===== 3. Sedimentation and filtration =====
  {id:7, ch:'sed', art:'settle', name:'How fast does silt fall?', tag:'Calculation',
   tagline:'Stokes’ law meets the overflow rate',
   brief:`Some fine silt from the sandstorm skips coagulation. Mariam wants to know how much the settling tanks will catch: particle diameter ${ST.d * 1000} mm, density ${ST.rs} kg/m³, water ${ST.rw} kg/m³ with μ = ${ST.mu} Pa·s. The tanks run at an overflow rate of ${ST.vo} m/d.`,
   facts:[[`${ST.d * 1000} mm`,'silt diameter'],[`${ST.rs} kg/m³`,'particle density'],[`${ST.vo} m/d`,'overflow rate']],
   steps:[
    {type:'num', key:'ww_stVs', title:'Settling velocity', unit:'mm/s',
     prompt:'What is the particle’s settling velocity?',
     eq:'v<sub>s</sub> = g (ρ<sub>s</sub> − ρ<sub>w</sub>) d² / (18 μ)', answer:ST_VS * 1000, rel:0.01,
     traps:[{id:'ww_stVsrho', v:9.81 * ST.rs * ST.d ** 2 / (18 * ST.mu) * 1000, lab:'Used particle density instead of the density difference', msg:'Buoyancy matters: use ρs − ρw.'}],
     hint:'d = 2 × 10⁻⁵ m. Square it.'},
    {type:'num', key:'ww_stVsd', title:'In metres per day', unit:'m/d',
     prompt:'Convert the settling velocity to m/d so it can be compared with the overflow rate.',
     eq:'m/s × 86,400', answer:ST_VSMD, rel:0.01,
     traps:[{id:'ww_stVsdh', v:ST_VS * 3600, lab:'Converted settling velocity per hour instead of per day', msg:'That’s m/h. A day has 86,400 s.'}],
     hint:'0.000359 m/s × 86,400.'},
    {type:'num', key:'ww_stFr', title:'Fraction removed', unit:'%',
     prompt:'In an ideal settling tank, what percentage of these particles is removed?',
     eq:'removal = v<sub>s</sub> / v<sub>o</sub>  (max 100%)', answer:ST_FR, abs:0.5,
     traps:[{id:'ww_stFr100', v:100, abs:0.5, lab:'Assumed all particles settle in the tank', msg:'Particles slower than the overflow rate are only partly removed: v_s / v_o.'}],
     hint:'31 / 40.'}],
   debrief:`The silt falls at ${f1(ST_VSMD)} m/d, slower than the ${ST.vo} m/d overflow rate, so only about ${Math.round(ST_FR)}% is caught. That’s why coagulation matters: bigger flocs fall much faster.`},

  {id:8, ch:'sed', art:'clarifier', name:'Four long tanks', tag:'Design',
   tagline:'Size the settling basins',
   brief:`Time to size the new rectangular settling basins for ${fmt(Q)} m³/d. Mariam’s rules: overflow rate ${SED.OR} m³/m²·d, ${SED.n} identical tanks, length:width ${SED.LW}:1, water depth ${SED.h} m.`,
   facts:[[`${SED.OR} m/d`,'overflow rate'],[`${SED.n}`,'tanks'],[`${SED.h} m`,'depth']],
   steps:[
    {type:'num', key:'ww_sedA', title:'Total surface area', unit:'m²',
     prompt:'What total surface area is needed?',
     eq:'A = Q / v<sub>o</sub>', answer:SED_A, rel:0.01,
     traps:[{id:'ww_sedAx', v:Q * SED.OR, lab:'Multiplied flow by overflow rate', msg:'Overflow rate is flow per area, so A = Q / v_o.'}],
     hint:'54,000 / 40.'},
    {type:'num', key:'ww_sedW', title:'Tank width', unit:'m',
     prompt:'Each tank is 4 times as long as it is wide. How wide is each tank?',
     eq:'A<sub>1</sub> = 4W² → W = √(A<sub>1</sub>/4)', answer:SED_W, rel:0.01,
     traps:[{id:'ww_sedWall', v:Math.sqrt(SED_A / SED.LW), lab:'Sized one tank for the whole plant area', msg:'Split the area among the four tanks first.'}],
     hint:'One tank: 1350 / 4 = 337.5 m².'},
    {type:'num', key:'ww_sedT', title:'Detention time', unit:'h',
     prompt:'How long does water stay in the basins?',
     eq:'t = A h / Q', answer:SED_T, rel:0.01,
     traps:[{id:'ww_sedTd', v:SED_T / 24, lab:'Left detention time in days', msg:'Convert days to hours.'}],
     hint:'1350 × 3.5 / 54,000 days.'}],
   debrief:`Four tanks about ${f1(SED_W)} m wide and ${f1(SED_W * SED.LW)} m long, holding water for ${f1(SED_T)} hours: well inside the usual 1.5 to 4 h.`},

  {id:9, ch:'sed', art:'filter', name:'Sand, the last barrier', tag:'Design',
   tagline:'How many filters, and how to clean them',
   brief:`After settling, water passes through rapid sand filters at ${FI.rate} m/h. Each filter bed is ${FI.a1} m². Mariam reminds you: “Always one spare. A filter is offline every time it backwashes.”`,
   facts:[[`${FI.rate} m/h`,'filtration rate'],[`${FI.a1} m²`,'per filter'],['+1','standby']],
   steps:[
    {type:'num', key:'ww_fiA', title:'Filter area', unit:'m²',
     prompt:'What total filter area is needed?',
     eq:'A = Q / rate', answer:FI_A, rel:0.01,
     traps:[{id:'ww_fiAd', v:Q / FI.rate, lab:'Mixed m³/d flow with an m/h filtration rate', msg:'Convert the rate to m/d (× 24) or the flow to m³/h first.'}],
     hint:'5 m/h = 120 m/d.'},
    {type:'num', key:'ww_fiN', title:'Number of filters', unit:'filters',
     prompt:'How many filters should be built, including one standby?',
     eq:'n = ⌈A / A<sub>1</sub>⌉ + 1', answer:FI_N, abs:0.01,
     traps:[{id:'ww_fiNns', v:FI_N - 1, abs:0.01, lab:'Left out the standby filter', msg:'One filter is always backwashing or under repair.'}],
     hint:'450 / 50 = 9 duty filters.'},
    {type:'choice', key:'ww_fiBw', title:'Time to backwash',
     prompt:'Filter 3 shows rising head loss and its effluent turbidity is starting to climb. What do you do?',
     options:[
      {t:'Backwash it: reverse the flow to expand the bed and flush the trapped solids', r:'ok', msg:'Right. Backwash on head loss or turbidity breakthrough, whichever comes first.'},
      {t:'Increase the filtration rate to push water through', r:'bad', lab:'Pushed a clogged filter harder', msg:'That drives solids through the bed and into the treated water.'},
      {t:'Replace all the sand', r:'mid', lab:'Replaced media instead of backwashing', msg:'Sand lasts years. Backwashing cleans it in minutes.'}]}],
   debrief:`${FI_N} filters of ${FI.a1} m², one always on standby. Filter 3 is backwashed and back in service by lunchtime.`},

  // ===== 4. Disinfection =====
  {id:10, ch:'dis', art:'contact', name:'Concentration × time', tag:'Calculation',
   tagline:'Is the contact tank killing enough?',
   brief:`The regulator visits next week. You must show the clearwell gives enough disinfection. Free chlorine residual is ${CT.C} mg/L, the tank’s hydraulic detention time is ${CT.hrt} min and its baffling factor is ${CT.bf}. The required CT is ${CT.req} mg·min/L.`,
   facts:[[`${CT.C} mg/L`,'chlorine residual'],[`${CT.hrt} min`,'HRT'],[`${CT.bf}`,'baffling factor']],
   steps:[
    {type:'num', key:'ww_ctT10', title:'Effective contact time', unit:'min',
     prompt:'What is the effective contact time t₁₀?',
     eq:'t<sub>10</sub> = BF × HRT', answer:CT_T10, abs:0.05,
     traps:[{id:'ww_ctT10hrt', v:CT.hrt, abs:0.05, lab:'Used full HRT instead of t10', msg:'Short-circuiting means some water leaves early. Use t₁₀ = BF × HRT.'}],
     hint:'0.5 × 80.'},
    {type:'num', key:'ww_ctCT', title:'CT achieved', unit:'mg·min/L',
     prompt:'What CT does the tank achieve?',
     eq:'CT = C × t<sub>10</sub>', answer:CT_CT, abs:0.05,
     traps:[{id:'ww_ctCThrt', v:CT.C * CT.hrt, abs:0.05, lab:'Calculated CT with full HRT instead of t10', msg:'Use t₁₀, not the average time.'}],
     hint:'1.2 × 40.'},
    {type:'choice', key:'ww_ctPass', title:'Pass or fail?',
     prompt:'The requirement is 45 mg·min/L. What do you report?',
     options:[
      {t:'Pass: 48 is above 45, with a thin margin worth watching', r:'ok', msg:'Right. It passes, but a small drop in residual would fail it.'},
      {t:'Fail: CT must be at least double the requirement', r:'bad', lab:'Invented a safety factor on CT', msg:'The rule is CT achieved ≥ CT required.'},
      {t:'Pass: 96 is far above 45', r:'bad', lab:'Reported CT with full HRT', msg:'That uses the full HRT. With t₁₀ the CT is 48.'}]}],
   debrief:`CT = ${f1(CT_CT)} against ${CT.req} required: a pass. Mariam suggests adding baffles to raise the factor for a safer margin.`},

  {id:11, ch:'dis', art:'chlorine', name:'Ordering chlorine', tag:'Calculation',
   tagline:'Demand, residual and the supplier’s order',
   brief:`Purchasing needs your chlorine order. The water has a chlorine demand of ${CL.dem} mg/L and you want a ${CL.res} mg/L residual leaving the plant. The plant uses calcium hypochlorite (HTH) with ${CL.hth * 100}% available chlorine.`,
   facts:[[`${CL.dem} mg/L`,'chlorine demand'],[`${CL.res} mg/L`,'target residual'],[`${CL.hth * 100}%`,'HTH strength']],
   steps:[
    {type:'num', key:'ww_clD', title:'Chlorine dose', unit:'mg/L',
     prompt:'What chlorine dose is needed?',
     eq:'dose = demand + residual', answer:CL_D, abs:0.005,
     traps:[{id:'ww_clDres', v:CL.res, abs:0.005, lab:'Dosed only the residual, ignoring chlorine demand', msg:'The demand is used up first. Dose = demand + residual.'},
            {id:'ww_clDdem', v:CL.dem, abs:0.005, lab:'Dosed only the chlorine demand with no residual', msg:'Without a residual, nothing protects the network.'}],
     hint:'2.3 + 1.2.'},
    {type:'num', key:'ww_clKg', title:'Chlorine per day', unit:'kg/d',
     prompt:'How much chlorine (as Cl₂) does the plant need per day?',
     eq:'M = dose × Q / 1000', answer:CL_KG, rel:0.01,
     traps:[{id:'ww_clKgG', v:CL_D * Q, lab:'Gave the chemical mass in grams per day', msg:'Divide by 1000 for kg/d.'}],
     hint:'3.5 × 54,000 / 1000.'},
    {type:'num', key:'ww_clHth', title:'HTH to order', unit:'kg/d',
     prompt:'How much HTH product is that per day?',
     eq:'M<sub>HTH</sub> = M<sub>Cl₂</sub> / 0.65', answer:CL_HTH, rel:0.01,
     traps:[{id:'ww_clHthx', v:CL_KG * CL.hth, lab:'Multiplied by product strength instead of dividing', msg:'The product is weaker than pure chlorine, so you need more of it, not less.'}],
     hint:'189 / 0.65.'}],
   debrief:`${fmt(CL_HTH)} kg of HTH a day, about ${fmt(CL_HTH * 30 / 1000)} tonnes a month. Purchasing places the order.`},

  {id:12, ch:'dis', art:'breakpoint', name:'The breakpoint curve', tag:'Concepts',
   tagline:'Kill rates and the strange dip',
   brief:`A new trainee asks you why chlorine residual sometimes falls when you add more chlorine. Before you explain, Mariam gives you a kill-rate question: in a batch test, the bacteria follow Chick’s law with k = ${CK.k} min⁻¹.`,
   facts:[[`${CK.k} min⁻¹`,'kill rate k'],[`${CK.logs}-log`,'target (99.9%)'],['N = N₀e⁻ᵏᵗ','Chick’s law']],
   steps:[
    {type:'num', key:'ww_ckT', title:'Time for 99.9% kill', unit:'min',
     prompt:'How long does it take to kill 99.9% of the bacteria?',
     eq:'t = ln(N₀/N) / k', answer:CK_T, rel:0.01,
     traps:[{id:'ww_ckTlog', v:CK.logs / CK.k, lab:'Used log10 instead of ln in Chick’s law', msg:'Chick’s law uses e: ln(1000) = 6.91, not 3.'},
            {id:'ww_ckT1', v:Math.LN10 / CK.k, lab:'Computed one log of kill instead of three', msg:'99.9% is three logs: N₀/N = 1000.'}],
     hint:'ln(1000) = 6.91.'},
    {type:'match', key:'ww_bpmatch', title:'Read the breakpoint curve',
     prompt:'Match what happens to each part of the breakpoint curve.',
     choices:['Zone 1','Zone 2','Zone 3','Past breakpoint'],
     items:[
      {t:'Chlorine is used up by Fe²⁺, Mn²⁺ and H₂S: no residual', ans:'Zone 1'},
      {t:'Chloramines form and the combined residual rises', ans:'Zone 2'},
      {t:'Chloramines are destroyed and the residual falls', ans:'Zone 3'},
      {t:'Free chlorine residual rises with every extra mg/L', ans:'Past breakpoint'}],
     okMsg:'All matched.',
     lab:'Misread the breakpoint chlorination curve'},
    {type:'choice', key:'ww_bpwhy', title:'Answer the trainee',
     prompt:'So why does the residual drop in zone 3?',
     options:[
      {t:'Extra chlorine oxidises the chloramines to nitrogen gas', r:'ok', msg:'Right. Past the hump, chlorine breaks down the ammonia compounds it formed.'},
      {t:'The chlorine evaporates faster at higher doses', r:'bad', lab:'Blamed breakpoint dip on evaporation', msg:'It’s chemistry, not evaporation: the chloramines are oxidised.'},
      {t:'The test kit is wrong above 1 mg/L', r:'bad', lab:'Blamed the breakpoint dip on the test kit', msg:'The dip is real and well understood.'}]}],
   debrief:`99.9% kill takes ${f1(CK_T)} min at k = ${CK.k}. The trainee now knows the dip: chlorine destroys the chloramines first, then free residual builds.`},

  // ===== 5. Wastewater and primary treatment =====
  {id:13, ch:'ww', art:'bod', name:'Five days in the dark', tag:'Lab',
   tagline:'Measure how hungry the sewage is',
   brief:`Mariam sends you across the road to the wastewater plant. Your first job is a BOD test: ${BOD.vs} mL of raw sewage in a ${BOD.vb} mL bottle, topped up with aerated water. DO starts at ${BOD.DOi} mg/L and is ${BOD.DOf} mg/L after five days at 20 °C. The rate constant is k = ${BOD.k} d⁻¹.`,
   facts:[[`${BOD.vs} / ${BOD.vb} mL`,'sample / bottle'],[`${BOD.DOi} → ${BOD.DOf}`,'DO mg/L'],[`${BOD.k} d⁻¹`,'k (base e)']],
   steps:[
    {type:'num', key:'ww_bod5', title:'BOD₅', unit:'mg/L',
     prompt:'What is the five-day BOD of the sewage?',
     eq:'BOD<sub>5</sub> = (DO<sub>i</sub> − DO<sub>f</sub>) / P', answer:BOD_5, rel:0.01,
     traps:[{id:'ww_bod5nd', v:BOD.DOi - BOD.DOf, abs:0.01, lab:'Forgot the BOD dilution factor', msg:'Only 5 mL of the 300 mL bottle is sewage. Divide by P = 5/300.'}],
     hint:'P = 5 / 300.'},
    {type:'num', key:'ww_bodL', title:'Ultimate BOD', unit:'mg/L',
     prompt:'What is the ultimate carbonaceous BOD?',
     eq:'L<sub>0</sub> = BOD<sub>5</sub> / (1 − e<sup>−5k</sup>)', answer:BOD_L, rel:0.01,
     traps:[{id:'ww_bodLx', v:BOD_5 * (1 - Math.exp(-BOD.k * 5)), lab:'Multiplied instead of dividing to get ultimate BOD', msg:'Ultimate BOD is larger than BOD₅: divide by the fraction exerted in 5 days.'}],
     hint:'1 − e^(−1.15) = 0.683.'},
    {type:'choice', key:'ww_bodStr', title:'How strong?',
     prompt:'Typical raw domestic sewage has a BOD₅ of 110 to 350 mg/L. How would you describe this sample?',
     options:[
      {t:'Medium to strong domestic sewage', r:'ok', msg:'Right. 288 mg/L is toward the strong end, but normal.'},
      {t:'Weak, probably diluted by groundwater', r:'bad', lab:'Misjudged the sewage strength as weak', msg:'Weak sewage would be near 110 mg/L.'},
      {t:'Industrial waste, far above domestic levels', r:'bad', lab:'Misjudged domestic sewage as industrial', msg:'It’s inside the domestic range.'}]}],
   debrief:`BOD₅ = ${fmt(BOD_5)} mg/L and L₀ ≈ ${fmt(BOD_L)} mg/L. That’s the oxygen the plant must supply, or the receiving water would lose.`},

  {id:14, ch:'ww', art:'sewer', name:'What comes down the pipe', tag:'Calculation',
   tagline:'Flow and organic load',
   brief:`The wastewater plant serves the same ${fmt(WW.P)} people, each sending ${WW.q} L/d to the sewer. Raw BOD₅ is ${WW.bod} mg/L. The primary clarifiers remove ${WW.rem * 100}% of it.`,
   facts:[[fmt(WW.P),'population'],[`${WW.q} L/c·d`,'wastewater per person'],[`${WW.bod} mg/L`,'raw BOD₅']],
   steps:[
    {type:'num', key:'ww_wwQ', title:'Wastewater flow', unit:'m³/d',
     prompt:'What is the average wastewater flow?',
     eq:'Q = P × q / 1000', answer:WW_Q, rel:0.01,
     traps:[{id:'ww_wwQwater', v:DEM_AVG, lab:'Used water demand as the sewage flow', msg:'Not all water reaches the sewer (irrigation, losses). Use 200 L/c·d.'}],
     hint:'120,000 × 200 L.'},
    {type:'num', key:'ww_wwLoad', title:'BOD load', unit:'kg/d',
     prompt:'What BOD load arrives at the plant each day?',
     eq:'load = C × Q / 1000', answer:WW_LOAD, rel:0.01,
     traps:[{id:'ww_wwLoadG', v:WW.bod * WW_Q, lab:'Gave the BOD load in grams per day', msg:'Divide by 1000 for kg/d.'}],
     hint:'250 × 24,000 / 1000.'},
    {type:'num', key:'ww_wwSec', title:'Load to secondary', unit:'kg/d',
     prompt:'What BOD load goes on to secondary treatment?',
     eq:'load × (1 − 0.35)', answer:WW_SEC, rel:0.01,
     traps:[{id:'ww_wwSecRem', v:WW_LOAD * WW.rem, lab:'Gave the BOD removed instead of the BOD remaining', msg:'That’s what primary takes out. The rest goes on.'}],
     hint:'6000 × 0.65.'}],
   debrief:`${fmt(WW_Q)} m³/d carrying ${fmt(WW_LOAD)} kg of BOD a day, about ${fmt(WW_LOAD * 1000 / WW.P)} g per person. Primary passes ${fmt(WW_SEC)} kg/d to the aeration tanks.`},

  {id:15, ch:'ww', art:'primary', name:'Round tanks, slow water', tag:'Design',
   tagline:'Size the primary clarifiers',
   brief:`The primary clarifiers need replacing. Design for ${fmt(WW_Q)} m³/d at an overflow rate of ${PC.OR} m³/m²·d, with ${PC.n} identical circular tanks.`,
   facts:[[`${fmt(WW_Q)} m³/d`,'flow'],[`${PC.OR} m/d`,'overflow rate'],[`${PC.n}`,'circular tanks']],
   steps:[
    {type:'num', key:'ww_pcA', title:'Total surface area', unit:'m²',
     prompt:'What total surface area is needed?',
     eq:'A = Q / v<sub>o</sub>', answer:PC_A, rel:0.01,
     traps:[{id:'ww_pcAx', v:WW_Q * PC.OR, lab:'Multiplied flow by overflow rate', msg:'A = Q / v_o.'}],
     hint:'24,000 / 40.'},
    {type:'num', key:'ww_pcD', title:'Tank diameter', unit:'m',
     prompt:'What diameter is each tank?',
     eq:'D = √(4 A<sub>1</sub> / π)', answer:PC_D, rel:0.01,
     traps:[{id:'ww_pcDall', v:Math.sqrt(4 * PC_A / Math.PI), lab:'Sized one tank for the whole plant area', msg:'Each tank takes half the area.'},
            {id:'ww_pcDr', v:Math.sqrt(PC_A / PC.n / Math.PI), lab:'Gave the radius instead of the diameter', msg:'That is the radius. Double it.'}],
     hint:'One tank: 300 m².'},
    {type:'multi', key:'ww_pcRem', title:'What does primary remove?',
     prompt:'What does a primary clarifier mainly remove? Select all that apply.',
     options:[
      {t:'Settleable solids', ok:true},
      {t:'Floating grease and scum', ok:true},
      {t:'Part of the BOD attached to solids', ok:true},
      {t:'Dissolved BOD', ok:false, lab:'Thought primary removes dissolved BOD'},
      {t:'Pathogens, fully', ok:false, lab:'Thought primary treatment disinfects'}],
     okMsg:'Right. Primary is physical: what sinks or floats. Dissolved organics need the bugs in secondary.',
     missLab:'Missed something primary clarifiers remove',
     hint:'Primary treatment uses only gravity.'}],
   debrief:`Two clarifiers about ${f1(PC_D)} m across. The sludge they collect will go to the digesters.`},

  // ===== 6. Activated sludge and sludge =====
  {id:16, ch:'bio', art:'aeration', name:'Feeding the bugs', tag:'Design',
   tagline:'Size the aeration tank by F/M',
   brief:`Now the heart of the plant: activated sludge. Primary effluent has a BOD₅ of ${AS.S0} mg/L. You’ll run the mixed liquor at ${AS.X} mg/L and a food-to-microorganism ratio of ${AS.FM} d⁻¹.`,
   facts:[[`${AS.S0} mg/L`,'influent BOD₅'],[`${AS.X} mg/L`,'MLSS'],[`${AS.FM} d⁻¹`,'F/M']],
   steps:[
    {type:'num', key:'ww_asV', title:'Aeration tank volume', unit:'m³',
     prompt:'What aeration tank volume gives the target F/M?',
     eq:'V = Q S<sub>0</sub> / (F/M × X)', answer:AS_V, rel:0.01,
     traps:[{id:'ww_asVinv', v:WW_Q * AS.FM * AS.X / AS.S0, lab:'Inverted the F/M equation', msg:'F/M = QS₀ / (VX), so V = QS₀ / (F/M · X).'}],
     hint:'24,000 × 160 / (0.3 × 3000).'},
    {type:'num', key:'ww_asHRT', title:'Hydraulic retention time', unit:'h',
     prompt:'What is the hydraulic retention time?',
     eq:'HRT = V / Q', answer:AS_HRT, rel:0.01,
     traps:[{id:'ww_asHRTd', v:AS_HRT / 24, lab:'Left detention time in days', msg:'Convert days to hours.'}],
     hint:'4267 / 24,000 days.'},
    {type:'choice', key:'ww_asFM', title:'Too much food?',
     prompt:'If the operators let the MLSS fall to 1500 mg/L at the same flow and load, what happens?',
     options:[
      {t:'F/M doubles to 0.6 d⁻¹: the bugs are overfed and effluent quality may fall', r:'ok', msg:'Right. Fewer bugs, same food: higher F/M, poorer settling and treatment.'},
      {t:'F/M halves: the bugs starve', r:'bad', lab:'Reversed the effect of MLSS on F/M', msg:'Less biomass means more food per bug, so F/M rises.'},
      {t:'Nothing changes, F/M depends only on flow', r:'bad', lab:'Ignored biomass in F/M', msg:'M is the biomass: X × V.'}]}],
   debrief:`A ${fmt(AS_V)} m³ aeration tank with ${f1(AS_HRT)} h retention. The blowers hum and the bugs get to work.`},

  {id:17, ch:'bio', art:'sludgeage', name:'How old is the sludge?', tag:'Operation',
   tagline:'Waste, settle and check the SVI',
   brief:`To keep the sludge age at ${SR.srt} days, the plant wastes some return sludge (${fmt(SR.Xr)} mg/L) every day. Ignore solids lost in the effluent. In the lab, a 1 L settleometer of mixed liquor (${AS.X} mg/L) shows ${SR.sv} mL of sludge after 30 minutes.`,
   facts:[[`${SR.srt} d`,'target SRT'],[`${fmt(SR.Xr)} mg/L`,'return sludge'],[`${SR.sv} mL/L`,'30-min settled volume']],
   steps:[
    {type:'num', key:'ww_srQw', title:'Waste sludge flow', unit:'m³/d',
     prompt:'How much return sludge must be wasted per day?',
     eq:'Q<sub>w</sub> = V X / (SRT × X<sub>r</sub>)', answer:SR_QW, rel:0.01,
     traps:[{id:'ww_srQwX', v:AS_V * AS.X / (SR.srt * AS.X), lab:'Used MLSS instead of return sludge concentration', msg:'You waste from the return line, where solids are at X_r = 10,000 mg/L.'}],
     hint:'4267 × 3000 / (8 × 10,000).'},
    {type:'num', key:'ww_srSVI', title:'Sludge volume index', unit:'mL/g',
     prompt:'What is the sludge volume index?',
     eq:'SVI = SV<sub>30</sub> (mL/L) × 1000 / MLSS (mg/L)', answer:SR_SVI, rel:0.01,
     traps:[{id:'ww_srSVIu', v:SR.sv / AS.X, lab:'Missed the ×1000 in the SVI units', msg:'MLSS is in mg/L: multiply by 1000 to get mL per gram.'}],
     hint:'270 × 1000 / 3000.'},
    {type:'choice', key:'ww_srSettle', title:'How does it settle?',
     prompt:'What does an SVI of 90 mL/g say about the sludge?',
     options:[
      {t:'It settles well (SVI below about 120)', r:'ok', msg:'Right. Compact, healthy floc.'},
      {t:'It is bulking and will wash out', r:'bad', lab:'Misread a good SVI as bulking', msg:'Bulking sludge has an SVI above about 150.'},
      {t:'It is too dense and will clog the pumps', r:'bad', lab:'Thought low SVI is a problem', msg:'90 mL/g is in the normal, good range.'}]}],
   debrief:`Waste ${fmt(SR_QW)} m³/d to hold an ${SR.srt}-day sludge age. SVI ${fmt(SR_SVI)}: the clarifiers will stay clear.`},

  {id:18, ch:'bio', art:'digester', name:'Mountains of sludge', tag:'Finale',
   tagline:'Thicken, digest, reuse',
   brief:`Your last job of the season: the plant produces ${fmt(SL.kg)} kg of dry solids a day at ${SL.s1 * 100}% solids (specific gravity ${SL.sg}). The new gravity belt thickener will raise that to ${SL.s2 * 100}%. Mariam wants the volume savings before the board meeting.`,
   facts:[[`${fmt(SL.kg)} kg/d`,'dry solids'],[`${SL.s1 * 100}% → ${SL.s2 * 100}%`,'solids content'],[`${SL.sg}`,'sludge SG']],
   steps:[
    {type:'num', key:'ww_slV1', title:'Sludge volume now', unit:'m³/d',
     prompt:'What volume of sludge is produced at 4% solids?',
     eq:'V = M / (ρ<sub>w</sub> × SG × s)', answer:SL_V1, rel:0.01,
     traps:[{id:'ww_slV1nsg', v:SL.kg / (1000 * SL.s1), lab:'Ignored the sludge specific gravity', msg:'Close, but include SG = 1.02 for full marks.'}],
     hint:'4000 / (1000 × 1.02 × 0.04).'},
    {type:'num', key:'ww_slV2', title:'After thickening', unit:'m³/d',
     prompt:'What volume remains after thickening to 8%?',
     eq:'V = M / (ρ<sub>w</sub> × SG × s)', answer:SL_V2, rel:0.01,
     traps:[{id:'ww_slV2x', v:SL_V1 * 2, lab:'Thought thickening increases volume', msg:'More solids per litre means less water, so less volume.'}],
     hint:'Doubling the solids content halves the volume.'},
    {type:'multi', key:'ww_slReuse', title:'The board asks: now what?',
     prompt:'Which are sound next steps for the thickened sludge? Select all that apply.',
     options:[
      {t:'Anaerobic digestion to stabilise it and make biogas', ok:true},
      {t:'Dewatering to a cake before transport', ok:true},
      {t:'Land application if it meets pathogen and metals limits', ok:true},
      {t:'Discharge it to the sea outfall', ok:false, lab:'Proposed dumping sludge at sea'},
      {t:'Spread raw sludge on crops straight away', ok:false, lab:'Skipped stabilisation before land application'}],
     okMsg:'Right. Stabilise, dewater, then reuse safely. Biogas can even power the blowers.',
     missLab:'Missed a sound sludge management step',
     hint:'Think stabilise → dewater → reuse or dispose.'}],
   debrief:`Thickening cuts the sludge from ${f1(SL_V1)} to ${f1(SL_V2)} m³/d: half the trucks. Digestion will turn it into biogas and safe biosolids. Mariam signs off your first season: “Water in, clean water out, and nothing wasted. Well done.”`},
];
function f3(v){ return v.toFixed(3); }

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const water = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--cold)" opacity="0.35"/>`;
const tankBox = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
const dots = (n, x0, y0, w, h, r = 2.2, col = 'var(--muted)', seed = 7) => { let s = seed, o = ''; for (let i = 0; i < n; i++){ s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280; o += `<circle cx="${(x0 + a * w).toFixed(1)}" cy="${(y0 + b * h).toFixed(1)}" r="${r}" fill="${col}"/>`; } return o; };
const bubbles = (x0, y0, w, h) => dots(18, x0, y0, w, h, 3, 'var(--bg)', 3).replace(/fill="var\(--bg\)"/g, 'fill="none" stroke="var(--cold)" stroke-width="1.5"');

const ART = {
  city(){ const b = [[30, 70, 26], [62, 50, 30], [98, 80, 22], [126, 60, 28]];
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Town and its water works">
    ${b.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${130 - y}" fill="var(--hot-soft)" stroke="var(--ink)"/>`).join('')}
    <line x1="10" y1="130" x2="350" y2="130" stroke="var(--line)"/>
    <rect x="230" y="80" width="90" height="50" fill="none" stroke="var(--ink)" stroke-width="2"/>${water(232, 100, 86, 28)}
    <text x="236" y="74" class="svgtext">water works</text>${arrow(225, 110, 165, 110, 'var(--cold)', 3)}
    <text x="40" y="30" class="svgmuted">120,000 people × 250 L/d</text></svg>`; },
  lab(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Lab sample bottles">
    ${[60, 140, 220].map((x, i) => `<path d="M${x} 40 h30 v12 l10 18 v56 h-50 v-56 l10 -18 Z" fill="none" stroke="var(--ink)" stroke-width="2"/>${water(x - 9, 80, 48, 45)}<text x="${x - 6}" y="142" class="svgmuted">${['physical', 'chemical', 'biological'][i]}</text>`).join('')}
    ${dots(10, 52, 85, 45, 35, 1.6, 'var(--muted)', 2)}${dots(8, 212, 85, 45, 35, 2.4, 'var(--hot)', 5)}
    <text x="280" y="60" class="svgtext">NO₃⁻</text><text x="280" y="84" class="svgtext">E. coli</text><text x="280" y="108" class="svgtext">NTU</text></svg>`; },
  tank(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Reservoir on a hill split into storage zones">
    <path d="M0 140 Q120 60 200 60 Q280 60 360 140 Z" fill="var(--hot-soft)"/>
    ${tankBox(140, 20, 120, 50)}<rect x="142" y="22" width="116" height="8" fill="var(--cold)" opacity="0.2"/><rect x="142" y="30" width="116" height="20" fill="var(--cold)" opacity="0.4"/><rect x="142" y="50" width="116" height="9" fill="var(--hot)" opacity="0.4"/><rect x="142" y="59" width="116" height="9" fill="var(--cold)" opacity="0.7"/>
    <text x="268" y="40" class="svgmuted">equalisation</text><text x="268" y="56" class="svgmuted">fire</text><text x="268" y="70" class="svgmuted">reserve</text>
    ${arrow(140, 64, 60, 120, 'var(--cold)', 2)}<text x="20" y="110" class="svgmuted">to town</text></svg>`; },
  jar(){ const shade = [0.15, 0.3, 0.55, 0.4, 0.25, 0.2];
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Jar test with six beakers">
    ${shade.map((o, i) => { const x = 22 + i * 56; return `<rect x="${x}" y="50" width="40" height="70" fill="none" stroke="var(--ink)" stroke-width="2"/><rect x="${x + 2}" y="62" width="36" height="56" fill="var(--hot)" opacity="${(0.65 - o).toFixed(2)}"/><line x1="${x + 20}" y1="20" x2="${x + 20}" y2="90" stroke="var(--ink)" stroke-width="2"/><rect x="${x + 12}" y="86" width="16" height="5" fill="var(--ink)"/><text x="${x + 6}" y="138" class="svgmuted">${10 + i * 10}</text>`; }).join('')}
    <text x="134" y="16" class="svgtext">clearest →</text><text x="300" y="148" class="svgmuted">mg/L</text></svg>`; },
  mixer(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rapid mix tank with turbine">
    ${tankBox(120, 30, 120, 100)}${water(122, 40, 116, 88)}<line x1="180" y1="10" x2="180" y2="100" stroke="var(--ink)" stroke-width="3"/>
    <rect x="160" y="96" width="40" height="8" fill="var(--ink)"/><rect x="168" y="4" width="24" height="14" rx="3" fill="var(--hot-soft)" stroke="var(--ink)"/>
    <path d="M140 80 q20 -30 40 0 q20 30 40 0" fill="none" stroke="var(--hot)" stroke-width="2"/><path d="M140 110 q20 -20 40 0 q20 20 40 0" fill="none" stroke="var(--hot)" stroke-width="2"/>
    ${arrow(60, 60, 118, 60, 'var(--cold)', 3)}<text x="40" y="50" class="svgmuted">raw + alum</text><text x="250" y="20" class="svgtext">G = 800 s⁻¹</text></svg>`; },
  floc(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Three-stage tapered flocculator">
    ${[0, 1, 2].map(i => `${tankBox(30 + i * 100, 30, 100, 90)}${water(32 + i * 100, 40, 96, 78)}<circle cx="${80 + i * 100}" cy="80" r="${24 - i * 4}" fill="none" stroke="var(--ink)" stroke-dasharray="6 5" stroke-width="2"/>${dots(10 - i * 2, 40 + i * 100, 46, 80, 66, 1.6 + i * 1.6, 'var(--hot)', 3 + i)}<text x="${60 + i * 100}" y="140" class="svgmuted">G ${[60, 40, 20][i]}</text>`).join('')}
    <text x="120" y="20" class="svgtext">flocs grow →</text></svg>`; },
  settle(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Particle settling against upflow">
    ${tankBox(60, 20, 240, 110)}${water(62, 30, 236, 98)}
    ${arrow(150, 50, 150, 110, 'var(--hot)', 2)}<circle cx="150" cy="46" r="4" fill="var(--hot)"/><text x="160" y="84" class="svgtext">vₛ</text>
    ${arrow(240, 110, 240, 50, 'var(--cold)', 2)}<text x="250" y="84" class="svgtext">v₀</text><text x="70" y="146" class="svgmuted">removal = vₛ / v₀</text></svg>`; },
  clarifier(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rectangular settling basins in plan">
    ${[0, 1, 2, 3].map(i => `<rect x="40" y="${16 + i * 30}" width="240" height="24" fill="var(--cold)" opacity="0.3" stroke="var(--ink)"/>${dots(6, 220, 20 + i * 30, 56, 16, 2, 'var(--muted)', i + 2)}`).join('')}
    ${arrow(10, 70, 38, 70, 'var(--cold)', 3)}${arrow(282, 70, 340, 70, 'var(--cold)', 3)}<text x="120" y="146" class="svgmuted">L = 4W, depth 3.5 m</text></svg>`; },
  filter(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rapid sand filter cross-section">
    ${tankBox(100, 10, 160, 130)}${water(102, 20, 156, 40)}<rect x="102" y="60" width="156" height="40" fill="var(--hot-soft)"/>${dots(40, 104, 62, 152, 36, 1.5, 'var(--hot)', 9)}
    <rect x="102" y="100" width="156" height="22" fill="var(--line)" opacity="0.5"/><rect x="102" y="122" width="156" height="16" fill="none" stroke="var(--ink)" stroke-dasharray="4 3"/>
    <text x="270" y="44" class="svgmuted">water</text><text x="270" y="84" class="svgmuted">sand</text><text x="270" y="114" class="svgmuted">gravel</text><text x="270" y="134" class="svgmuted">underdrain</text>
    ${arrow(60, 30, 98, 30, 'var(--cold)', 3)}${arrow(180, 130, 180, 148, 'var(--cold)', 2)}</svg>`; },
  contact(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Baffled chlorine contact tank">
    ${tankBox(40, 20, 280, 110)}${water(42, 22, 276, 106)}${[1, 2, 3, 4].map(i => `<line x1="${40 + i * 56}" y1="${i % 2 ? 20 : 50}" x2="${40 + i * 56}" y2="${i % 2 ? 100 : 130}" stroke="var(--ink)" stroke-width="3"/>`).join('')}
    <path d="M60 110 V40 H110 V120 H160 V40 H210 V120 H260 V40 H300" fill="none" stroke="var(--hot)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="40" y="146" class="svgmuted">baffles push t₁₀ toward the HRT</text></svg>`; },
  chlorine(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Chlorine dose split into demand and residual">
    <rect x="80" y="40" width="200" height="34" fill="var(--hot)" opacity="0.5"/><rect x="280" y="40" width="40" height="34" fill="var(--cold)" opacity="0.6"/>
    <text x="140" y="62" class="svgtext">demand 2.3</text><text x="282" y="62" class="svgtext">1.2</text><text x="282" y="94" class="svgmuted">residual</text>
    <path d="M80 30 h240" stroke="var(--ink)"/><text x="160" y="24" class="svgtext">dose = 3.5 mg/L</text>
    <rect x="20" y="96" width="44" height="44" rx="6" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="24" y="124" class="svgtext">HTH</text></svg>`; },
  breakpoint(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Breakpoint chlorination curve">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--ink)"/><line x1="40" y1="130" x2="40" y2="10" stroke="var(--ink)"/>
    <path d="M40 130 L90 130 L170 50 L230 110 L330 20" fill="none" stroke="var(--hot)" stroke-width="3"/><circle cx="230" cy="110" r="5" fill="var(--cold)"/>
    <text x="210" y="128" class="svgmuted">breakpoint</text>${[[55, '1'], [125, '2'], [195, '3']].map(([x, t]) => `<text x="${x}" y="24" class="svgmuted">${t}</text>`).join('')}
    <text x="250" y="146" class="svgmuted">dose →</text><text x="46" y="10" class="svgmuted">residual</text></svg>`; },
  bod(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="BOD bottles and the BOD curve">
    <path d="M40 40 h30 v14 l10 12 v60 h-50 v-60 l10 -12 Z" fill="none" stroke="var(--ink)" stroke-width="2"/>${water(32, 76, 46, 48)}<text x="30" y="142" class="svgmuted">300 mL</text>
    <line x1="140" y1="130" x2="340" y2="130" stroke="var(--ink)"/><line x1="140" y1="130" x2="140" y2="20" stroke="var(--ink)"/>
    <path d="M${Array.from({length:31}, (_, k) => { const t = k / 2; return `${140 + t * 13} ${130 - 90 * (1 - Math.exp(-BOD.k * t))}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="140" y1="40" x2="340" y2="40" stroke="var(--line)" stroke-dasharray="4 3"/><text x="300" y="36" class="svgmuted">L₀</text><line x1="205" y1="130" x2="205" y2="${130 - 90 * (1 - Math.exp(-BOD.k * 5))}" stroke="var(--cold)" stroke-dasharray="3 3"/><text x="196" y="144" class="svgmuted">5 d</text></svg>`; },
  sewer(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Sewer pipe flowing to the plant">
    <path d="M10 60 L250 100" stroke="var(--ink)" stroke-width="22" stroke-linecap="round"/><path d="M10 64 L250 104" stroke="var(--muted)" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
    ${[40, 100, 160].map(x => `<rect x="${x}" y="10" width="26" height="30" fill="var(--hot-soft)" stroke="var(--ink)"/><line x1="${x + 13}" y1="40" x2="${x + 13}" y2="${60 + (x - 10) / 6}" stroke="var(--ink)"/>`).join('')}
    ${tankBox(270, 80, 70, 50)}${water(272, 96, 66, 32)}<text x="268" y="74" class="svgtext">WWTP</text><text x="40" y="140" class="svgmuted">200 L per person per day</text></svg>`; },
  primary(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Circular primary clarifier section">
    <path d="M40 30 L40 100 L180 130 L320 100 L320 30" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M42 34 L42 99 L180 128 L318 99 L318 34 Z" fill="var(--cold)" opacity="0.3"/>
    <path d="M60 104 L180 128 L300 104" fill="var(--muted)" opacity="0.5"/><line x1="180" y1="10" x2="180" y2="120" stroke="var(--ink)" stroke-width="2"/><line x1="70" y1="112" x2="290" y2="112" stroke="var(--ink)" stroke-width="2"/>
    <rect x="166" y="34" width="28" height="30" fill="none" stroke="var(--ink)"/><text x="200" y="26" class="svgmuted">scum skimmer</text><text x="60" y="148" class="svgmuted">sludge to digester</text></svg>`; },
  aeration(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Aeration tank with air bubbles">
    ${tankBox(40, 30, 240, 100)}<rect x="42" y="40" width="236" height="88" fill="var(--hot-soft)"/>${bubbles(50, 46, 220, 70)}
    <line x1="50" y1="124" x2="270" y2="124" stroke="var(--ink)" stroke-width="3"/>${[70, 110, 150, 190, 230].map(x => `<circle cx="${x}" cy="124" r="4" fill="var(--ink)"/>`).join('')}
    ${arrow(10, 60, 38, 60, 'var(--cold)', 3)}${arrow(282, 60, 340, 60, 'var(--cold)', 3)}<text x="290" y="50" class="svgmuted">to clarifier</text><text x="110" y="20" class="svgtext">F/M = 0.3 d⁻¹</text></svg>`; },
  sludgeage(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Settleometer and sludge wasting">
    <rect x="40" y="20" width="60" height="110" fill="none" stroke="var(--ink)" stroke-width="2"/>${water(42, 22, 56, 70)}<rect x="42" y="92" width="56" height="36" fill="var(--hot)" opacity="0.5"/>
    <text x="106" y="96" class="svgmuted">270 mL</text><text x="30" y="146" class="svgmuted">30 min</text>
    ${tankBox(190, 40, 80, 60)}<rect x="192" y="50" width="76" height="48" fill="var(--hot-soft)"/>${arrow(230, 100, 230, 130, 'var(--hot)', 2)}<text x="240" y="130" class="svgmuted">waste Qw</text>
    <path d="M270 90 C320 90 320 140 230 140" fill="none" stroke="var(--cold)" stroke-dasharray="4 3"/><text x="292" y="80" class="svgmuted">return</text></svg>`; },
  digester(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Egg-shaped digester and biogas">
    <ellipse cx="120" cy="80" rx="50" ry="62" fill="var(--hot-soft)" stroke="var(--ink)" stroke-width="2.5"/>${dots(14, 85, 60, 70, 70, 2.4, 'var(--muted)', 11)}
    ${arrow(120, 18, 120, 4, 'var(--hot)', 2)}<text x="130" y="14" class="svgtext">biogas</text>
    <rect x="230" y="100" width="90" height="30" fill="var(--muted)" opacity="0.5" stroke="var(--ink)"/><text x="236" y="94" class="svgmuted">biosolids</text>${arrow(172, 110, 226, 114, 'var(--ink)', 2)}
    <text x="210" y="46" class="svgtext">4% → 8%</text><text x="210" y="64" class="svgmuted">half the volume</text></svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (19–36): three more per chapter ----
const fx = (v, d = 2) => (+v).toFixed(d);
const ST = {ff:3000, dur:2, md:8000, eq:0.25, em:0.25};                  // L/min, h, m³/d, -, -
const ST_f = ST.ff * 60 * ST.dur / 1000, ST_e = ST.eq * ST.md, ST_t = (ST_f + ST_e) * (1 + ST.em);
const PJ = {P1:40000, P2:52000, n:10, out:20};
const PJ_r = (PJ.P2 / PJ.P1) ** (1 / PJ.n) - 1, PJ_P = PJ.P2 * (1 + PJ_r) ** PJ.out;
const IB = {cat:[[80, 20.04], [24, 12.15], [46, 23.0]], an:[[244, 61.0], [96, 48.0], [71, 35.5]]};
const IB_c = IB.cat.reduce((s, [m, e]) => s + m / e, 0), IB_a = IB.an.reduce((s, [m, e]) => s + m / e, 0);
const IB_err = (IB_a - IB_c) / (IB_a + IB_c) * 100;
const FE = {dose:30, Q:20000, MW1:162.2, MW2:106.87};
const FE_kg = FE.dose * FE.Q / 1000, FE_sl = FE_kg * FE.MW2 / FE.MW1;
const PD = {CD:1.8, A:2, v:0.6, k:0.75, V:500, mu:1.0e-3};
const PD_vr = PD.k * PD.v, PD_P = PD.CD * PD.A * 1000 * PD_vr ** 3 / 2, PD_G = Math.sqrt(PD_P / (PD.mu * PD.V));
const DS = {vo:1.5, vs:1.0, Q:500};
const BX = {L:0.6, n:0.42, ne:0.55};
const BX_Le = BX.L * (1 - BX.n) / (1 - BX.ne);
const CW = {k:0.5, C:1, logs:3};
const CW_t = Math.log(10 ** CW.logs) / (CW.k * CW.C);
const HY = {pct:12.5, rho:1.2, dose:2, Q:15000};
const HY_gL = HY.pct / 100 * HY.rho * 1000, HY_kg = HY.dose * HY.Q / 1000, HY_L = HY_kg * 1000 / HY_gL;
const HO = {pKa:7.5};
const HO_f = pH => 1 / (1 + 10 ** (pH - HO.pKa));
const PE = {Q:500, BOD:1200, g:60};
const PE_kg = PE.Q * PE.BOD / 1000, PE_n = PE_kg * 1000 / PE.g;
const II = {dry:8000, wet:14000, km:50};
const RS = {X:3000, Xr:9000, Q:20000};
const RS_R = RS.X / (RS.Xr - RS.X);
const DG = {VS:2000, d:0.55, y:0.9, ch4:0.65};
const DG_d = DG.VS * DG.d, DG_g = DG_d * DG.y, DG_m = DG_g * DG.ch4;
const DW = {V:75, s1:0.04, s2:0.22};
const DW_kg = DW.V * DW.s1 * 1000, DW_c = DW.V * DW.s1 / DW.s2;

LEVELS.push(
  // ===== Demand and quality =====
  {id:19, ch:'dem', art:'tank', name:'Enough water for a fire', tag:'Design',
   tagline:'Storage components',
   brief:`Mariam is sizing a second hilltop tank. It must cover equalization (${ST.eq * 100}% of the ${fmt(ST.md)} m³/d maximum day), a fire flow of ${fmt(ST.ff)} L/min for ${ST.dur} hours, and an emergency reserve of ${ST.em * 100}% on top of both.`,
   facts:[[`${fmt(ST.md)} m³/d`,'maximum day'],[`${fmt(ST.ff)} L/min × ${ST.dur} h`,'fire flow'],[`${ST.em * 100}%`,'emergency reserve']],
   steps:[
    {type:'num', key:'ww2_stF', title:'Fire storage', unit:'m³',
     prompt:'What volume is needed for firefighting?', eq:'V = flow × duration', answer:ST_f, rel:0.01,
     traps:[{id:'ww2_stFh', v:ST.ff * ST.dur / 1000, lab:'Forgot to convert hours to minutes', msg:'2 h = 120 min.'}],
     hint:'3000 L/min × 120 min.'},
    {type:'num', key:'ww2_stE', title:'Equalization storage', unit:'m³',
     prompt:'What volume is needed for equalization?', eq:'V = 0.25 × Q<sub>md</sub>', answer:ST_e, rel:0.01,
     traps:[{id:'ww2_stEf', v:ST.md, lab:'Stored a whole day for equalization', msg:'Equalization is a fraction of the day: 25%.'}],
     hint:'0.25 × 8000.'},
    {type:'num', key:'ww2_stT', title:'Total storage', unit:'m³',
     prompt:'What total tank volume is needed?', eq:'V = (fire + eq) × 1.25', answer:ST_t, rel:0.01,
     traps:[{id:'ww2_stTn', v:ST_f + ST_e, lab:'Left out the emergency reserve', msg:'Add 25% on top.'}],
     hint:'(360 + 2000) × 1.25.'}],
   debrief:`The tank needs ${fmt(ST_t)} m³. Equalization dominates, but fire storage must always be kept full.`},

  {id:20, ch:'dem', art:'x_growth', name:'Twenty years of growth', tag:'Planning',
   tagline:'Geometric projection',
   brief:`Wadi Noor had ${fmt(PJ.P1)} people in one census and ${fmt(PJ.P2)} ten years later. Mariam needs a 20-year projection from the latest census.`,
   facts:[[`${fmt(PJ.P1)} → ${fmt(PJ.P2)}`,'over 10 years'],[`${PJ.out} yr`,'projection']],
   steps:[
    {type:'num', key:'ww2_pjr', title:'Annual growth rate', unit:'%',
     prompt:'What is the geometric (compound) annual growth rate?', eq:'r = (P₂/P₁)<sup>1/n</sup> − 1', answer:PJ_r * 100, rel:0.01,
     traps:[{id:'ww2_pjlin', v:(PJ.P2 / PJ.P1 - 1) / PJ.n * 100, lab:'Used a simple average rate for geometric growth', msg:'Compound growth uses the nth root.'}],
     hint:'1.3<sup>0.1</sup> − 1.'},
    {type:'num', key:'ww2_pjP', title:'Population in 20 years', unit:'people',
     prompt:'What population do you project in 20 years?', eq:'P = P₂ (1 + r)²⁰', answer:PJ_P, rel:0.01,
     traps:[{id:'ww2_pjA', v:PJ.P2 + 2 * (PJ.P2 - PJ.P1), lab:'Used arithmetic growth when geometric was asked', msg:'Arithmetic adds 12 000 per decade; geometric compounds.'}],
     hint:'52 000 × 1.3².'},
    {type:'choice', key:'ww2_pjwhich', title:'Which model?',
     prompt:'When is a geometric projection most appropriate?',
     options:[{t:'For a young, fast-growing town with room to expand', r:'ok', msg:'Right. Mature cities often grow more slowly (arithmetic or logistic).'},
      {t:'For any city, always', r:'bad', lab:'Applied geometric growth to every city', msg:'Geometric growth overestimates for mature cities.'},
      {t:'Only for shrinking cities', r:'bad', lab:'Misapplied geometric projection', msg:'It is for rapid growth.'}]}],
   debrief:`${fx(PJ_r * 100, 2)}% a year gives about ${fmt(PJ_P)} people in 20 years. Check projections against land and planning limits.`},

  {id:21, ch:'dem', art:'lab', name:'Does the analysis balance?', tag:'Lab',
   tagline:'Cation–anion balance',
   brief:'The lab sends a full ion analysis of well water (mg/L): Ca²⁺ 80, Mg²⁺ 24, Na⁺ 46, HCO₃⁻ 244, SO₄²⁻ 96, Cl⁻ 71. Mariam wants to know if it is trustworthy.',
   facts:[['Ca 80, Mg 24, Na 46','cations, mg/L'],['HCO₃ 244, SO₄ 96, Cl 71','anions, mg/L']],
   steps:[
    {type:'num', key:'ww2_ibC', title:'Sum of cations', unit:'meq/L',
     prompt:'What is the sum of cations? (Equivalent weights: Ca 20.04, Mg 12.15, Na 23.0)', eq:'meq/L = (mg/L) / EW', answer:IB_c, rel:0.01,
     traps:[{id:'ww2_ibCm', v:80 / 40.08 + 24 / 24.3 + 46 / 23, lab:'Used molar mass instead of equivalent weight for divalent ions', msg:'For Ca²⁺ and Mg²⁺, divide the molar mass by 2.'}],
     hint:'80/20.04 + 24/12.15 + 46/23.'},
    {type:'num', key:'ww2_ibA', title:'Sum of anions', unit:'meq/L',
     prompt:'What is the sum of anions? (EW: HCO₃ 61.0, SO₄ 48.0, Cl 35.5)', eq:'meq/L = (mg/L) / EW', answer:IB_a, rel:0.01,
     traps:[{id:'ww2_ibAm', v:244 / 61 + 96 / 96 + 71 / 35.5, lab:'Used molar mass for sulfate instead of equivalent weight', msg:'SO₄²⁻ has two charges: EW = 96/2.'}],
     hint:'244/61 + 96/48 + 71/35.5.'},
    {type:'num', key:'ww2_ibE', title:'Balance error', unit:'%',
     prompt:'What is the percent balance error?', eq:'E = (Σa − Σc)/(Σa + Σc) × 100', answer:IB_err, abs:0.05,
     traps:[{id:'ww2_ibEs', v:(IB_a - IB_c) / IB_a * 100, abs:0.05, lab:'Divided by anions only for the balance error', msg:'Divide by the sum of both.'}],
     hint:'(8.0 − 7.97)/(15.97).'}],
   debrief:`Cations ${fx(IB_c)} and anions ${fx(IB_a)} meq/L: an error of ${fx(IB_err, 2)}%. Well under 5%, so the analysis is sound.`},

  // ===== Coagulation =====
  {id:22, ch:'coag', art:'jar', name:'Switch to ferric', tag:'Lab',
   tagline:'Chemical use and sludge',
   brief:`Mariam is trialling ferric chloride (FeCl₃, ${FE.MW1} g/mol) at ${FE.dose} mg/L on ${fmt(FE.Q)} m³/d. Each mole forms one mole of ferric hydroxide sludge (Fe(OH)₃, ${FE.MW2} g/mol).`,
   facts:[[`${FE.dose} mg/L`,'FeCl₃ dose'],[`${fmt(FE.Q)} m³/d`,'flow']],
   steps:[
    {type:'num', key:'ww2_feK', title:'Ferric chloride use', unit:'kg/d',
     prompt:'How much FeCl₃ is used each day?', eq:'kg/d = mg/L × m³/d / 1000', answer:FE_kg, rel:0.01,
     traps:[{id:'ww2_feKg', v:FE.dose * FE.Q, lab:'Didn’t convert g to kg', msg:'mg/L × m³/d = g/d; divide by 1000.'}],
     hint:'30 × 20 000 / 1000.'},
    {type:'num', key:'ww2_feS', title:'Hydroxide sludge', unit:'kg/d',
     prompt:'How much Fe(OH)₃ sludge forms each day?', eq:'kg Fe(OH)₃ = kg FeCl₃ × 106.87/162.2', answer:FE_sl, rel:0.01,
     traps:[{id:'ww2_feSinv', v:FE_kg * FE.MW1 / FE.MW2, lab:'Inverted the molar mass ratio', msg:'Fe(OH)₃ is lighter per mole than FeCl₃.'}],
     hint:'600 × 0.659.'},
    {type:'choice', key:'ww2_feph', title:'Why ferric?',
     prompt:'One advantage of ferric over alum is that it…',
     options:[{t:'works over a wider pH range', r:'ok', msg:'Right. Ferric coagulates well from about pH 4 to 9.'},
      {t:'uses no alkalinity', r:'bad', lab:'Thought ferric consumes no alkalinity', msg:'Ferric also consumes alkalinity.'},
      {t:'makes no sludge', r:'bad', lab:'Thought ferric coagulation makes no sludge', msg:'It makes hydroxide sludge, as you just found.'}]}],
   debrief:`${fmt(FE_kg)} kg/d of ferric makes about ${fmt(FE_sl)} kg/d of hydroxide sludge, before adding the solids it captures.`},

  {id:23, ch:'coag', art:'floc', name:'Paddles in the flocculator', tag:'Calculation',
   tagline:'Drag power and G',
   brief:`A paddle flocculator has ${PD.A} m² of paddle area with drag coefficient ${PD.CD}. Paddle tips move at ${PD.v} m/s, and the water moves at about a quarter of that, so the relative speed is ${PD.k * 100}% of tip speed. The basin is ${PD.V} m³.`,
   facts:[[`${PD.A} m²`,'paddle area'],[`${PD.v} m/s`,'tip speed'],[`${PD.V} m³`,'basin']],
   steps:[
    {type:'num', key:'ww2_pdv', title:'Relative velocity', unit:'m/s',
     prompt:'What is the paddle speed relative to the water?', eq:'v<sub>r</sub> = 0.75 v', answer:PD_vr, rel:0.01,
     traps:[{id:'ww2_pdv25', v:0.25 * PD.v, lab:'Used the water speed instead of the relative speed', msg:'Relative speed = paddle − water = 75% of tip speed.'}],
     hint:'0.75 × 0.6.'},
    {type:'num', key:'ww2_pdP', title:'Power input', unit:'W',
     prompt:'What power do the paddles put into the water?', eq:'P = C<sub>D</sub> A ρ v<sub>r</sub>³ / 2', answer:PD_P, rel:0.01,
     traps:[{id:'ww2_pdP2', v:PD.CD * PD.A * 1000 * PD_vr ** 2 / 2, lab:'Used v² instead of v³ for drag power', msg:'Power is force × velocity, so v³.'}],
     hint:'1.8 × 2 × 1000 × 0.45³ / 2.'},
    {type:'num', key:'ww2_pdG', title:'Velocity gradient', unit:'1/s',
     prompt:'What is the velocity gradient G?', eq:'G = √(P / (μV))', answer:PD_G, rel:0.01,
     traps:[{id:'ww2_pdGs', v:PD_P / (PD.mu * PD.V), lab:'Forgot the square root in G', msg:'G = √(P/μV).'}],
     hint:'√(164 / 0.5).'}],
   debrief:`The paddles deliver ${fx(PD_P, 0)} W for G ≈ ${fx(PD_G, 0)} s⁻¹, right in the gentle flocculation range.`},

  {id:24, ch:'coag', art:'mixer', name:'How coagulants work', tag:'Concepts',
   tagline:'Four mechanisms',
   brief:'A visiting student asks how a few mg/L of alum can clear muddy water. Mariam hands the question to you.',
   facts:[['ζ','zeta potential']],
   steps:[
    {type:'match', key:'ww2_cgmatch', title:'Name the mechanism',
     prompt:'Match each description.', choices:['Charge neutralisation','Sweep floc','Interparticle bridging','Double-layer compression'],
     items:[{t:'Positive metal ions cancel the particles’ negative charge', ans:'Charge neutralisation'},{t:'Particles get trapped in a falling hydroxide precipitate', ans:'Sweep floc'},{t:'Long polymer chains link particles together', ans:'Interparticle bridging'},{t:'High ionic strength squeezes the charged layer around particles', ans:'Double-layer compression'}],
     okMsg:'Right.', lab:'Mixed up coagulation mechanisms'},
    {type:'choice', key:'ww2_cgzeta', title:'Zeta potential',
     prompt:'Raw water particles have a zeta potential of −30 mV. Coagulation aims to bring it…',
     options:[{t:'close to zero', r:'ok', msg:'Right. Near zero, particles stop repelling and can stick.'},
      {t:'more negative', r:'bad', lab:'Thought coagulation increases particle charge', msg:'More charge means more repulsion.'},
      {t:'strongly positive', r:'mid', lab:'Overshot the coagulant dose target', msg:'Overdosing restabilises particles with positive charge.'}]},
    {type:'multi', key:'ww2_cgover', title:'Overdosing',
     prompt:'What can happen if too much coagulant is added?',
     options:[{t:'Particles restabilise with a positive charge', ok:true},{t:'Treated water turbidity rises again', ok:true},{t:'More sludge and chemical cost', ok:true},{t:'Water becomes perfectly clear', ok:false, lab:'Thought more coagulant always means clearer water'}],
     okMsg:'Right. That is why jar tests find the optimum dose.', missLab:'Missed effects of coagulant overdosing'}],
   debrief:'Coagulants cancel charge, sweep particles into floc, or bridge them. Jar tests find the dose that works without overdosing.'},

  // ===== Sedimentation and filtration =====
  {id:25, ch:'sed', art:'settle', name:'Which particles get caught?', tag:'Calculation',
   tagline:'Ideal settling basin',
   brief:`The settling tank runs at an overflow rate of ${DS.vo} m/h. Mariam wants to know how well it catches particles settling at ${DS.vs} m/h.`,
   facts:[[`${DS.vo} m/h`,'overflow rate'],[`${DS.vs} m/h`,'particle settling velocity']],
   steps:[
    {type:'num', key:'ww2_dsF', title:'Removal fraction', unit:'%',
     prompt:'In an ideal basin, what percentage of these particles is removed?', eq:'F = v<sub>s</sub> / v<sub>o</sub>', answer:DS.vs / DS.vo * 100, rel:0.01,
     traps:[{id:'ww2_dsFinv', v:DS.vo / DS.vs * 100, lab:'Inverted the removal ratio', msg:'Removal can’t exceed 100%: F = v<sub>s</sub>/v<sub>o</sub>.'},
            {id:'ww2_dsF0', v:0, abs:0.5, lab:'Thought slower particles are not removed at all', msg:'Particles entering low in the tank still reach the floor.'}],
     hint:'1.0 / 1.5.'},
    {type:'num', key:'ww2_dsA', title:'Area for complete removal', unit:'m²',
     prompt:`For a flow of ${DS.Q} m³/h, what surface area would remove all of these particles?`, eq:'A = Q / v<sub>s</sub>', answer:DS.Q / DS.vs, rel:0.01,
     traps:[{id:'ww2_dsAvo', v:DS.Q / DS.vo, lab:'Used the current overflow rate instead of the particle velocity', msg:'Set the overflow rate equal to v<sub>s</sub>.'}],
     hint:'500 / 1.0.'},
    {type:'choice', key:'ww2_dsdepth', title:'Deeper tank?',
     prompt:'For discrete particles in an ideal basin, does making the tank deeper improve removal?',
     options:[{t:'No. Removal depends on surface area, not depth', r:'ok', msg:'Right. Hazen’s classic result.'},
      {t:'Yes, deeper is always better', r:'bad', lab:'Thought depth controls discrete particle removal', msg:'Deeper tanks give more time but particles must fall further.'},
      {t:'Yes, removal doubles with depth', r:'bad', lab:'Thought removal scales with depth', msg:'Depth cancels out for discrete settling.'}]}],
   debrief:`Two thirds of 1.0 m/h particles settle. Surface area, not depth, controls ideal settling.`},

  {id:26, ch:'sed', art:'filter', name:'Bed expansion in backwash', tag:'Calculation',
   tagline:'Fluidise the sand',
   brief:`A sand bed is ${BX.L} m deep with porosity ${BX.n}. During backwash it expands until the porosity is ${BX.ne}.`,
   facts:[[`${BX.L} m`,'bed depth'],[`${BX.n}`,'porosity at rest'],[`${BX.ne}`,'expanded porosity']],
   steps:[
    {type:'num', key:'ww2_bxL', title:'Expanded depth', unit:'m',
     prompt:'What is the expanded bed depth?', eq:'L<sub>e</sub> = L (1 − n)/(1 − n<sub>e</sub>)', answer:BX_Le, rel:0.01,
     traps:[{id:'ww2_bxLinv', v:BX.L * (1 - BX.ne) / (1 - BX.n), lab:'Inverted the expansion ratio', msg:'The sand volume is constant, so higher porosity means a deeper bed.'}],
     hint:'0.6 × 0.58 / 0.45.'},
    {type:'num', key:'ww2_bxP', title:'Expansion', unit:'%',
     prompt:'What is the percentage bed expansion?', eq:'(L<sub>e</sub> − L)/L', answer:(BX_Le - BX.L) / BX.L * 100, rel:0.01,
     traps:[{id:'ww2_bxPn', v:(BX.ne - BX.n) * 100, lab:'Took the porosity change as the expansion', msg:'Expansion compares depths.'}],
     hint:'(0.773 − 0.6)/0.6.'},
    {type:'choice', key:'ww2_bxtrough', title:'Trough height',
     prompt:'Why must the wash-water troughs sit above the expanded bed?',
     options:[{t:'So sand isn’t washed out with the dirty water', r:'ok', msg:'Right. Lost sand means a thinner filter.'},
      {t:'To make backwash faster', r:'bad', lab:'Linked trough height to backwash speed', msg:'It’s about keeping the media.'},
      {t:'It doesn’t matter', r:'bad', lab:'Ignored media loss in backwash', msg:'Troughs too low wash sand away.'}]}],
   debrief:`The bed expands ${fx((BX_Le - BX.L) / BX.L * 100, 0)}% to ${fx(BX_Le, 2)} m. Troughs go above that to keep the sand.`},

  {id:27, ch:'sed', art:'filter', name:'Filter run troubleshooting', tag:'Concepts',
   tagline:'Head loss and breakthrough',
   brief:'Filter 3 keeps needing early backwash. Mariam asks you to work through the possible causes.',
   facts:[['head loss','clogging'],['breakthrough','turbidity rises']],
   steps:[
    {type:'match', key:'ww2_frmatch', title:'What ends the run?',
     prompt:'Match each symptom to its meaning.', choices:['Head loss limit','Turbidity breakthrough'],
     items:[{t:'Water level above the filter keeps rising', ans:'Head loss limit'},{t:'Filtered water turbidity climbs', ans:'Turbidity breakthrough'},{t:'Flow drops at constant head', ans:'Head loss limit'}],
     okMsg:'Right. Either one ends a filter run.', lab:'Confused head loss with breakthrough'},
    {type:'choice', key:'ww2_frdual', title:'Dual media',
     prompt:'Why add a layer of coarse anthracite above the sand?',
     options:[{t:'Big flocs are caught deeper in the coarse layer, so the surface doesn’t clog fast', r:'ok', msg:'Right. Dual media uses more of the bed depth.'},
      {t:'Anthracite disinfects the water', r:'bad', lab:'Thought anthracite disinfects', msg:'It filters; it doesn’t disinfect.'},
      {t:'It makes backwashing unnecessary', r:'bad', lab:'Thought dual media needs no backwash', msg:'All filters need backwashing.'}]},
    {type:'multi', key:'ww2_frcause', title:'Short runs',
     prompt:'Which could cause short filter runs?',
     options:[{t:'Poor settling upstream sends more floc to the filter', ok:true},{t:'Algae in summer', ok:true},{t:'Mud balls from poor backwashing', ok:true},{t:'Lower filtration rate', ok:false, lab:'Thought a lower filtration rate shortens runs'}],
     okMsg:'Right. Fix the upstream process first.', missLab:'Missed causes of short filter runs'}],
   debrief:'Runs end on head loss or breakthrough. Dual media, good settling and thorough backwash keep runs long.'},

  // ===== Disinfection =====
  {id:28, ch:'dis', art:'contact', name:'Three logs of kill', tag:'Calculation',
   tagline:'Chick–Watson',
   brief:`Lab tests give a Chick–Watson rate constant of k = ${CW.k} L/(mg·min) for the target bacteria. Mariam holds a chlorine residual of ${CW.C} mg/L and needs ${CW.logs}-log (99.9%) inactivation.`,
   facts:[[`${CW.k} L/(mg·min)`,'k'],[`${CW.C} mg/L`,'C'],[`${CW.logs}-log`,'target']],
   steps:[
    {type:'num', key:'ww2_cwln', title:'ln(N₀/N)', unit:'(no units)',
     prompt:'What is ln(N₀/N) for 3-log inactivation?', eq:'ln(10³)', answer:Math.log(10 ** CW.logs), rel:0.01,
     traps:[{id:'ww2_cwlog', v:CW.logs, lab:'Used log₁₀ where ln is needed', msg:'Chick–Watson uses natural logs: ln 1000 = 6.91.'}],
     hint:'3 × 2.303.'},
    {type:'num', key:'ww2_cwt', title:'Contact time', unit:'min',
     prompt:'What contact time is needed?', eq:'t = ln(N₀/N) / (k C)', answer:CW_t, rel:0.01,
     traps:[{id:'ww2_cwt10', v:CW.logs / (CW.k * CW.C), lab:'Used log₁₀ in the Chick–Watson time', msg:'Use ln.'}],
     hint:'6.91 / 0.5.'},
    {type:'choice', key:'ww2_cwdbl', title:'Double the dose',
     prompt:'If Mariam doubles the residual to 2 mg/L, the contact time needed…',
     options:[{t:'halves', r:'ok', msg:'Right. With n = 1, C × t is constant.'},
      {t:'quarters', r:'bad', lab:'Thought time falls with C²', msg:'With first-order dependence on C, t ∝ 1/C.'},
      {t:'stays the same', r:'bad', lab:'Ignored concentration in kill rate', msg:'Higher C speeds kill.'}]}],
   debrief:`${fx(CW_t, 1)} minutes at ${CW.C} mg/L gives 3 logs. C × t is what counts.`},

  {id:29, ch:'dis', art:'contact', name:'Hypochlorite instead of gas', tag:'Operation',
   tagline:'Liquid dosing',
   brief:`The works is switching from chlorine gas to ${HY.pct}% sodium hypochlorite (density ${HY.rho} kg/L). The dose is ${HY.dose} mg/L as Cl₂ on ${fmt(HY.Q)} m³/d.`,
   facts:[[`${HY.pct}%`,'available chlorine'],[`${HY.rho} kg/L`,'density'],[`${HY.dose} mg/L`,'dose']],
   steps:[
    {type:'num', key:'ww2_hyK', title:'Chlorine needed', unit:'kg/d',
     prompt:'How much chlorine (as Cl₂) is needed per day?', eq:'kg/d = mg/L × m³/d / 1000', answer:HY_kg, rel:0.01,
     traps:[{id:'ww2_hyKg', v:HY.dose * HY.Q, lab:'Didn’t convert g to kg', msg:'Divide by 1000.'}],
     hint:'2 × 15 000 / 1000.'},
    {type:'num', key:'ww2_hyL', title:'Solution pumped', unit:'L/d',
     prompt:'How many litres of hypochlorite solution per day?', eq:'L/d = kg/d / (kg Cl₂ per L)', answer:HY_L, rel:0.01,
     traps:[{id:'ww2_hyLrho', v:HY_kg / (HY.pct / 100), lab:'Ignored solution density', msg:'Each litre weighs 1.2 kg, so holds 0.15 kg of chlorine.'}],
     hint:'12.5% × 1.2 kg/L = 150 g/L.'},
    {type:'choice', key:'ww2_hystore', title:'Storage',
     prompt:'Why shouldn’t the works buy a year’s supply of hypochlorite at once?',
     options:[{t:'It decomposes over time, especially when warm, losing strength and forming chlorate', r:'ok', msg:'Right. Keep stocks fresh and cool.'},
      {t:'It gets stronger with age', r:'bad', lab:'Thought hypochlorite strengthens with age', msg:'It weakens.'},
      {t:'It freezes in the desert', r:'bad', lab:'Gave an implausible storage reason', msg:'Heat, not cold, is the issue.'}]}],
   debrief:`${HY_kg} kg/d of chlorine means ${fx(HY_L, 0)} L/d of hypochlorite. Store it cool and use it fresh.`},

  {id:30, ch:'dis', art:'breakpoint', name:'pH and chlorine power', tag:'Calculation',
   tagline:'HOCl versus OCl⁻',
   brief:`Free chlorine splits between strong HOCl and weak OCl⁻ depending on pH (pK<sub>a</sub> = ${HO.pKa}). Mariam wants to know how pH affects disinfection.`,
   facts:[[`${HO.pKa}`,'pK<sub>a</sub>']],
   steps:[
    {type:'num', key:'ww2_ho7', title:'HOCl at pH 7', unit:'%',
     prompt:'What percentage of free chlorine is HOCl at pH 7?', eq:'HOCl fraction = 1/(1 + 10<sup>pH − pKa</sup>)', answer:HO_f(7) * 100, rel:0.01,
     traps:[{id:'ww2_ho7inv', v:(1 - HO_f(7)) * 100, lab:'Gave the OCl⁻ fraction instead of HOCl', msg:'Below the pK<sub>a</sub>, HOCl dominates.'}],
     hint:'1/(1 + 10<sup>−0.5</sup>).'},
    {type:'num', key:'ww2_ho8', title:'HOCl at pH 8', unit:'%',
     prompt:'And at pH 8?', eq:'1/(1 + 10<sup>0.5</sup>)', answer:HO_f(8) * 100, rel:0.01,
     traps:[{id:'ww2_ho8inv', v:(1 - HO_f(8)) * 100, lab:'Gave the OCl⁻ fraction instead of HOCl', msg:'Above the pK<sub>a</sub>, OCl⁻ dominates.'}],
     hint:'1/(1 + 3.16).'},
    {type:'choice', key:'ww2_hopH', title:'What to do?',
     prompt:'After lime softening the water is at pH 9. What does that mean for chlorination?',
     options:[{t:'Disinfection is much weaker; disinfect before raising pH or allow more CT', r:'ok', msg:'Right. At pH 9 only about 3% is HOCl.'},
      {t:'Disinfection is stronger at high pH', r:'bad', lab:'Thought high pH strengthens chlorine', msg:'OCl⁻ is about 80 times weaker than HOCl.'},
      {t:'pH doesn’t matter for chlorine', r:'bad', lab:'Ignored pH in chlorine disinfection', msg:'pH sets the HOCl share.'}]}],
   debrief:`HOCl is ${fx(HO_f(7) * 100, 0)}% at pH 7 but ${fx(HO_f(8) * 100, 0)}% at pH 8. Chlorinate at lower pH where you can.`},

  // ===== Wastewater =====
  {id:31, ch:'ww', art:'sewer', name:'The dairy’s discharge', tag:'Calculation',
   tagline:'Population equivalent',
   brief:`A dairy wants to connect ${PE.Q} m³/d of wastewater at ${fmt(PE.BOD)} mg/L BOD₅. A resident produces about ${PE.g} g BOD₅ per day.`,
   facts:[[`${PE.Q} m³/d`,'flow'],[`${fmt(PE.BOD)} mg/L`,'BOD₅'],[`${PE.g} g/c/d`,'per person']],
   steps:[
    {type:'num', key:'ww2_peK', title:'BOD load', unit:'kg/d',
     prompt:'What BOD₅ load does the dairy send?', eq:'kg/d = Q × C / 1000', answer:PE_kg, rel:0.01,
     traps:[{id:'ww2_peKg', v:PE.Q * PE.BOD, lab:'Didn’t convert g to kg', msg:'Divide by 1000.'}],
     hint:'500 × 1200 / 1000.'},
    {type:'num', key:'ww2_peN', title:'Population equivalent', unit:'people',
     prompt:'How many residents does that equal?', eq:'PE = load / per-capita load', answer:PE_n, rel:0.01,
     traps:[{id:'ww2_peNQ', v:PE.Q * 1000 / 200, lab:'Based population equivalent on flow instead of BOD load', msg:'PE here is about organic load.'}],
     hint:'600 000 g / 60 g.'},
    {type:'choice', key:'ww2_pepre', title:'What to ask',
     prompt:'What should Mariam ask the dairy to do?',
     options:[{t:'Pre-treat to cut BOD before discharge, or pay a strength surcharge', r:'ok', msg:'Right. 10 000 PE is a big new load.'},
      {t:'Dilute with clean water first', r:'bad', lab:'Suggested dilution as treatment', msg:'Dilution doesn’t reduce the load in kg/d.'},
      {t:'Nothing; BOD isn’t regulated', r:'bad', lab:'Ignored industrial BOD loads', msg:'Industrial loads are controlled by discharge permits.'}]}],
   debrief:`The dairy equals about ${fmt(PE_n)} people. Industrial loads need pre-treatment or surcharges.`},

  {id:32, ch:'ww', art:'primary', name:'Rain gets into the sewers', tag:'Calculation',
   tagline:'Infiltration and inflow',
   brief:`In dry weather the plant receives ${fmt(II.dry)} m³/d. After winter rains, inflow jumps to ${fmt(II.wet)} m³/d. The network is ${II.km} km long.`,
   facts:[[`${fmt(II.dry)} m³/d`,'dry weather'],[`${fmt(II.wet)} m³/d`,'wet weather'],[`${II.km} km`,'sewers']],
   steps:[
    {type:'num', key:'ww2_iiV', title:'Infiltration and inflow', unit:'m³/d',
     prompt:'How much extra water enters in wet weather?', eq:'I/I = Q<sub>wet</sub> − Q<sub>dry</sub>', answer:II.wet - II.dry, rel:0.01,
     traps:[{id:'ww2_iiW', v:II.wet, lab:'Took total wet-weather flow as infiltration', msg:'Subtract the normal dry-weather flow.'}],
     hint:'14 000 − 8000.'},
    {type:'num', key:'ww2_iik', title:'Per km of sewer', unit:'m³/km/d',
     prompt:'What is that per km of sewer?', eq:'I/I / length', answer:(II.wet - II.dry) / II.km, rel:0.01,
     traps:[{id:'ww2_iikx', v:(II.wet - II.dry) * II.km, lab:'Multiplied by length instead of dividing', msg:'Per km means divide.'}],
     hint:'6000 / 50.'},
    {type:'num', key:'ww2_iiP', title:'Share of wet flow', unit:'%',
     prompt:'What percentage of the wet-weather flow is rainwater?', eq:'I/I ÷ Q<sub>wet</sub>', answer:(II.wet - II.dry) / II.wet * 100, rel:0.01,
     traps:[{id:'ww2_iiPd', v:(II.wet - II.dry) / II.dry * 100, lab:'Divided by dry flow instead of wet flow', msg:'The question asks the share of wet-weather flow.'}],
     hint:'6000 / 14 000.'}],
   debrief:`${fx((II.wet - II.dry) / II.wet * 100, 0)}% of the wet flow is rainwater. Fixing cracked pipes and illegal roof connections saves treatment capacity.`},

  {id:33, ch:'ww', art:'bod', name:'What’s in raw sewage?', tag:'Concepts',
   tagline:'Typical characteristics',
   brief:'Mariam asks you to sanity-check the new lab’s first month of results.',
   facts:[['COD > BOD','always']],
   steps:[
    {type:'match', key:'ww2_rsmatch', title:'Typical medium-strength values',
     prompt:'Match each parameter to a typical value for medium-strength domestic sewage.', choices:['About 200–250 mg/L','About 400–500 mg/L','About 35–45 mg/L N','About 6–8 mg/L P'],
     items:[{t:'BOD₅', ans:'About 200–250 mg/L'},{t:'COD', ans:'About 400–500 mg/L'},{t:'Total nitrogen', ans:'About 35–45 mg/L N'},{t:'Total phosphorus', ans:'About 6–8 mg/L P'}],
     okMsg:'Right.', lab:'Misjudged typical sewage strengths'},
    {type:'choice', key:'ww2_rscod', title:'Suspicious result',
     prompt:'One sample shows BOD₅ = 300 mg/L and COD = 250 mg/L. What do you conclude?',
     options:[{t:'Something is wrong: COD should always exceed BOD', r:'ok', msg:'Right. COD oxidises everything BOD does, and more.'},
      {t:'It is a very biodegradable sample', r:'bad', lab:'Accepted BOD greater than COD', msg:'BOD can’t exceed COD.'},
      {t:'Normal for industrial waste', r:'bad', lab:'Accepted BOD greater than COD for industry', msg:'Even industrial samples have COD > BOD.'}]},
    {type:'multi', key:'ww2_rsratio', title:'BOD/COD ratio',
     prompt:'Which are true about the BOD₅/COD ratio?',
     options:[{t:'About 0.5 for typical domestic sewage', ok:true},{t:'A low ratio suggests hard-to-degrade or toxic waste', ok:true},{t:'It can help choose biological versus chemical treatment', ok:true},{t:'It is always exactly 1', ok:false, lab:'Thought BOD equals COD'}],
     okMsg:'Right.', missLab:'Missed facts about the BOD/COD ratio'}],
   debrief:'Typical sewage: BOD ~220, COD ~450 mg/L. COD always beats BOD; a low ratio flags tough industrial waste.'},

  // ===== Activated sludge and sludge =====
  {id:34, ch:'bio', art:'aeration', name:'How much sludge to return?', tag:'Operation',
   tagline:'Return ratio from a mass balance',
   brief:`Mariam wants MLSS of ${fmt(RS.X)} mg/L in the aeration tank. The return sludge from the clarifier thickens to ${fmt(RS.Xr)} mg/L. Plant flow is ${fmt(RS.Q)} m³/d.`,
   facts:[[`${fmt(RS.X)} mg/L`,'MLSS'],[`${fmt(RS.Xr)} mg/L`,'RAS'],[`${fmt(RS.Q)} m³/d`,'flow']],
   steps:[
    {type:'num', key:'ww2_rsR', title:'Return ratio', unit:'(no units)',
     prompt:'What return ratio R = Q<sub>r</sub>/Q is needed?', eq:'R = X / (X<sub>r</sub> − X)', answer:RS_R, abs:0.005,
     traps:[{id:'ww2_rsRs', v:RS.X / RS.Xr, abs:0.005, lab:'Divided MLSS by RAS concentration directly', msg:'The mass balance gives R = X/(X<sub>r</sub> − X).'}],
     hint:'3000 / 6000.'},
    {type:'num', key:'ww2_rsQ', title:'Return flow', unit:'m³/d',
     prompt:'What return sludge flow is that?', eq:'Q<sub>r</sub> = R × Q', answer:RS_R * RS.Q, rel:0.01,
     traps:[{id:'ww2_rsQQ', v:RS.Q / RS_R, lab:'Divided by R instead of multiplying', msg:'Q<sub>r</sub> = R Q.'}],
     hint:'0.5 × 20 000.'},
    {type:'choice', key:'ww2_rsbulk', title:'Bulking sludge',
     prompt:'Filamentous bulking stops the sludge thickening, so RAS falls to 6000 mg/L. What happens to R?',
     options:[{t:'It must rise to 1.0 to hold the same MLSS', r:'ok', msg:'Right. Thin RAS means pumping much more.'},
      {t:'It can fall', r:'bad', lab:'Thought thinner return sludge needs less return flow', msg:'Thinner RAS carries fewer solids per m³.'},
      {t:'No change', r:'bad', lab:'Ignored RAS concentration in return ratio', msg:'R depends directly on X<sub>r</sub>.'}]}],
   debrief:`R = ${RS_R}, so ${fmt(RS_R * RS.Q)} m³/d of return sludge. Watch settleability: bulking forces R up fast.`},

  {id:35, ch:'bio', art:'digester', name:'Gas from the digester', tag:'Calculation',
   tagline:'Biogas and methane',
   brief:`The anaerobic digester receives ${fmt(DG.VS)} kg of volatile solids a day and destroys ${DG.d * 100}% of them. Each kg destroyed yields about ${DG.y} m³ of biogas, which is ${DG.ch4 * 100}% methane.`,
   facts:[[`${fmt(DG.VS)} kg VS/d`,'feed'],[`${DG.d * 100}%`,'VS destroyed'],[`${DG.y} m³/kg`,'gas yield'],[`${DG.ch4 * 100}%`,'methane']],
   steps:[
    {type:'num', key:'ww2_dgD', title:'VS destroyed', unit:'kg/d',
     prompt:'How much VS is destroyed each day?', eq:'VS<sub>d</sub> = feed × destruction', answer:DG_d, rel:0.01,
     traps:[{id:'ww2_dgDr', v:DG.VS * (1 - DG.d), lab:'Gave the VS remaining instead of destroyed', msg:'Destroyed = 55% of the feed.'}],
     hint:'2000 × 0.55.'},
    {type:'num', key:'ww2_dgG', title:'Biogas', unit:'m³/d',
     prompt:'How much biogas is produced?', eq:'G = VS<sub>d</sub> × yield', answer:DG_g, rel:0.01,
     traps:[{id:'ww2_dgGf', v:DG.VS * DG.y, lab:'Used VS fed instead of VS destroyed for gas yield', msg:'Only destroyed VS makes gas.'}],
     hint:'1100 × 0.9.'},
    {type:'num', key:'ww2_dgM', title:'Methane', unit:'m³/d',
     prompt:'How much of that is methane?', eq:'CH₄ = G × 0.65', answer:DG_m, rel:0.01,
     traps:[{id:'ww2_dgMc', v:DG_g * (1 - DG.ch4), lab:'Gave the CO₂ fraction instead of methane', msg:'Methane is 65%.'}],
     hint:'990 × 0.65.'}],
   debrief:`${fmt(DG_m)} m³/d of methane, enough to heat the digester and run a small generator.`},

  {id:36, ch:'bio', art:'sludgeage', name:'Squeeze the sludge', tag:'Finale',
   tagline:'Dewatering',
   brief:`End of the season. The plant makes ${DW.V} m³/d of digested sludge at ${DW.s1 * 100}% solids. A new belt press can dewater it to a ${DW.s2 * 100}% solids cake.`,
   facts:[[`${DW.V} m³/d`,'sludge'],[`${DW.s1 * 100}%`,'feed solids'],[`${DW.s2 * 100}%`,'cake solids']],
   steps:[
    {type:'num', key:'ww2_dwK', title:'Dry solids', unit:'kg/d',
     prompt:'How many kg of dry solids are in the sludge each day (density ≈ 1000 kg/m³)?', eq:'kg = V × solids × 1000', answer:DW_kg, rel:0.01,
     traps:[{id:'ww2_dwKw', v:DW.V * 1000, lab:'Gave the wet mass instead of dry solids', msg:'Multiply by the solids fraction.'}],
     hint:'75 × 0.04 × 1000.'},
    {type:'num', key:'ww2_dwC', title:'Cake volume', unit:'m³/d',
     prompt:'Roughly what volume of cake leaves the press?', eq:'V<sub>cake</sub> ≈ V × s₁ / s₂', answer:DW_c, rel:0.01,
     traps:[{id:'ww2_dwCinv', v:DW.V * DW.s2 / DW.s1, lab:'Inverted the solids ratio', msg:'Dewatering shrinks the volume.'}],
     hint:'75 × 4 / 22.'},
    {type:'choice', key:'ww2_dwuse', title:'Where does it go?',
     prompt:'What is the best use for well-digested, dewatered sludge that meets quality limits?',
     options:[{t:'Land application as a soil conditioner', r:'ok', msg:'Right. It returns nutrients and organic matter to the soil.'},
      {t:'Dumping in the wadi', r:'bad', lab:'Suggested uncontrolled sludge disposal', msg:'Uncontrolled dumping pollutes.'},
      {t:'Mixing back into the drinking water', r:'bad', lab:'Suggested an unsafe sludge use', msg:'Never.'}]}],
   debrief:`Dewatering cuts ${DW.V} m³ to about ${fx(DW_c, 1)} m³ a day. A great first season with Mariam, engineer.`}
);

Object.assign(ART, {
  x_growth(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Population growth curve">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--line)" stroke-width="2"/><line x1="40" y1="130" x2="40" y2="10" stroke="var(--line)" stroke-width="2"/>
    <path d="M40 112 C140 100 230 70 330 18" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <line x1="40" y1="112" x2="330" y2="76" stroke="var(--cold)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="250" y="24" class="svgmuted">geometric</text><text x="250" y="100" class="svgmuted">arithmetic</text><text x="300" y="146" class="svgmuted">years</text></svg>`; }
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
window.COURSES['water-wastewater'] = {
  id:'water-wastewater', title:'Water & Wastewater Technology', field:'Environmental engineering',
  blurb:'Run the Wadi Noor water works and its wastewater plant: design flows and storage, coagulation, settling and filters, chlorine and CT, BOD and clarifiers, activated sludge and sludge handling.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
