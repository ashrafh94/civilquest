// Course: Air Quality Engineering — design of air pollution control: basics, combustion, meteorology,
// dispersion, particulates, VOC measurement and VOC control.
// Content is generic and can be used in any course on air pollution control.
(function(){
// ---- Physics: VOC balance and NIST Antoine coefficients for toluene ----
const A = 4.23679, B = 1426.448, C = -45.957; // NIST toluene, log10(Psat/bar) = A − B/(T/K + C)
const TMIN = 273.13, TMAX = 297.89, P0 = 1.01325;
const yOut = (yin, eta) => (1 - eta) * yin / (1 - eta * yin);
const Tof = p => B / (A - Math.log10(p)) - C;
const Psat = T => Math.pow(10, A - B / (T + C));

// Illustrative coolant reach: lowest gas outlet temperature each system can deliver (game assumption)
const COOLANTS = [
  {id:'cw',    name:'Cooling water',            reach:303, cost:'$'},
  {id:'chw',   name:'Chilled water',            reach:283, cost:'$$'},
  {id:'brine', name:'Brine / glycol',           reach:263, cost:'$$$'},
  {id:'ref',   name:'Mechanical refrigeration', reach:233, cost:'$$$$'},
  {id:'cryo',  name:'Cryogenic (liquid N₂)',    reach:173, cost:'$$$$$'},
];

function fmt(v){ if (v === null || v === undefined || isNaN(v)) return '?'; const a = Math.abs(v); return (a !== 0 && a < 0.001) ? v.toExponential(3) : (a >= 100 ? v.toFixed(2) : v.toPrecision(5)); }

function numSteps(yin, eta, P){
  const yo = yOut(yin, eta), ps = yo * P, T = Tof(ps);
  return [
    {type:'num', key:'yout', title:'Outlet mole fraction', unit:'–',
     prompt:`Use the VOC balance on 1 mol of inlet gas. Carrier gas stays gaseous; only toluene condenses.`,
     eq:'y<sub>out</sub> = (1 − η)·y<sub>in</sub> / (1 − η·y<sub>in</sub>)',
     answer:yo, rel:0.006,
     traps:[{id:'dilute', v:(1-eta)*yin, msg:'That is the dilute shortcut (1 − η)·y<sub>in</sub>. Removing toluene also shrinks the total outlet flow, so divide by (1 − η·y<sub>in</sub>).'}],
     hint:`Inlet: VOC = y<sub>in</sub>, carrier = 1 − y<sub>in</sub>. Outlet VOC = (1 − η)·y<sub>in</sub>, total outlet = 1 − η·y<sub>in</sub>.`},
    {type:'num', key:'psat', title:'Required vapour pressure', unit:'bar',
     prompt:`For ideal gas and pure liquid toluene, the outlet gas sits at equilibrium with the condensate.`,
     eq:'P<sub>sat</sub>(T) ≈ y<sub>out</sub>·P', answer:ps, rel:0.006,
     traps:[{id:'noP', v:yo, msg:'That is y<sub>out</sub> on its own. Multiply by the total pressure P in bar.'},
            {id:'kPa', v:yo*P*100, msg:'Units: this looks like kPa. The NIST coefficients use bar.'}],
     hint:`P = ${P} bar. Use your y<sub>out</sub> from the previous step.`},
    {type:'num', key:'T', title:'Condenser outlet temperature', unit:'K',
     prompt:`Rearrange the NIST Antoine equation for toluene to find the temperature where P<sub>sat</sub> equals your target.`,
     eq:'T = B / [A − log<sub>10</sub>(P<sub>sat</sub>)] − C &nbsp;&nbsp; A = 4.23679, B = 1426.448, C = −45.957',
     answer:T, abs:0.4,
     traps:[{id:'degC', v:T-273.15, abs:0.5, msg:'That looks like °C. Enter the temperature in kelvin.'},
            {id:'ln', v:B/(A-Math.log(ps))-C, abs:0.5, msg:'Natural log used. The NIST form uses log<sub>10</sub>.'},
            {id:'signC', v:B/(A-Math.log10(ps))+C, abs:0.5, msg:'Check the sign: T = B/[A − log<sub>10</sub>P] − C, and C is negative, so you add 45.957.'}],
     hint:'log<sub>10</sub> of a number below 1 is negative, so A − log<sub>10</sub>(P<sub>sat</sub>) is larger than A.'}
  ];
}

const coolantStep = (humid) => ({type:'coolant', key:'coolant', title:'Choose the coolant', humid,
  prompt:'Each system has a coldest gas outlet temperature it can reach. Pick the cheapest one that still hits your target.'});

// ===================== DESIGN CHAPTERS (control basics → VOC measurement) =====================
// Every numeric answer below is computed from the stated case data, so the text and the answer can't drift apart.

// --- Control basics ---
const PEN1 = 0.07, PEN4 = Math.pow(PEN1, 4);
const MIXF = [0.99, 0.75, 0.30];
const MIX_P1 = MIXF.map(e => 1 - e);                       // fraction of each size left after one collector
const MIX_OUT1 = MIX_P1.reduce((a, b) => a + b, 0);         // per 1 kg of each size
const MIX_OUT2 = MIX_P1.reduce((a, p) => a + p * p, 0);
const FAN = {Q:480, dP:2500, eta:0.85, plant:500};          // m³/s, Pa, –, MW
const FAN_MW = FAN.Q * FAN.dP / FAN.eta / 1e6;

// --- Combustion ---
const O2AIR = 0.21, CH4_STOICH = 1 / (1 + 2 / O2AIR);       // mol fraction of methane in a stoichiometric methane–air mix
const LEAN = 0.46, RICH = 1.64;                             // flammable limits as fractions of stoichiometric (methane)
const EXA = 0.20, HUM = 0.0116;                             // excess air, mol water per mol dry air
const CMB = (() => { const o2 = 2 * (1 + EXA), n2 = o2 * 0.79 / 0.21, dry = o2 + n2, w = HUM * dry;
  const tot = 1 + (2 + w) + (o2 - 2) + n2; return {o2, n2, dry, w, tot, o2wet:(o2 - 2) / tot, o2dry:(o2 - 2) / (tot - 2 - w)}; })();

// --- Meteorology ---
const GAMMA = 9.8;                                           // dry adiabatic lapse rate, K/km
const MET = {T0:35, dz:0.8, amb:4};                          // ground °C, rise km, ambient fall K/km
const MET_PARCEL = MET.T0 - GAMMA * MET.dz, MET_AMB = MET.T0 - MET.amb * MET.dz;

// --- Dispersion ---
const BOX = {W:8, L:12, u:4, H:800, b:10, q:5e-6, u2:5, f1:0.4};   // km, km, m/s, m, µg/m³, g/(s·m²)
const boxC = (Lkm, u) => BOX.b + BOX.q * Lkm * 1000 / (u * BOX.H) * 1e6;
const BOX_C1 = boxC(BOX.L, BOX.u), BOX_C2 = boxC(BOX.W, BOX.u2), BOX_ANN = BOX.f1 * BOX_C1 + (1 - BOX.f1) * BOX_C2;
const GP = {Q:30, u:5, sy:40, sz:25, y:50, z:25, H:60};      // g/s, m/s, m
const GP_C0 = GP.Q / (2 * Math.PI * GP.u * GP.sy * GP.sz) * 1e6;   // µg/m³, plume centreline
const GP_OFF = GP_C0 * Math.exp(-GP.y * GP.y / (2 * GP.sy * GP.sy)) * Math.exp(-GP.z * GP.z / (2 * GP.sz * GP.sz));
const GP_GND = GP.Q / (Math.PI * GP.u * GP.sy * GP.sz) * Math.exp(-GP.H * GP.H / (2 * GP.sz * GP.sz)) * 1e6;
const PR = {Vs:15, D:2.5, u:4, P:1013, Ts:420, Ta:300, h:80};   // m/s, m, m/s, mbar, K, K, m (Holland)
const PR_DH = PR.Vs * PR.D / PR.u * (1.5 + 2.68e-3 * PR.P * (PR.Ts - PR.Ta) / PR.Ts * PR.D);

// --- Particulates ---
const MU = 1.8e-5, RHOP = 2000, G = 9.81;                    // Pa·s, kg/m³, m/s²
const GS = {H:2, L:10, V:1, d:50e-6};
const GS_VT = G * RHOP * GS.d * GS.d / (18 * MU);
const GS_BLOCK = GS_VT * GS.L / (GS.V * GS.H), GS_MIXED = 1 - Math.exp(-GS_BLOCK);
const CY = {W:0.25, N:5, Vc:15, d:10};                       // m, turns, m/s, µm
const CY_D50 = Math.sqrt(9 * MU * CY.W / (2 * Math.PI * CY.N * CY.Vc * RHOP)) * 1e6;   // µm (Lapple)
const CY_ETA = 1 / (1 + Math.pow(CY_D50 / CY.d, 2));
const ESP = {w:0.08, A:6000, Q:200, target:0.99};
const ESP_ETA = 1 - Math.exp(-ESP.w * ESP.A / ESP.Q), ESP_AREA = -ESP.Q * Math.log(1 - ESP.target) / ESP.w;
const FIB = {target:0.42, spacing:5, rows:100};
const FIB_ROW = FIB.target / FIB.spacing, FIB_PEN = Math.pow(1 - FIB_ROW, FIB.rows);
const BAG = {comp:4, bags:100, area:4.3, Q:30};              // compartments, bags each, m² per bag, m³/s
const BAG_A2C = BAG.Q * 60 / ((BAG.comp - 1) * BAG.bags * BAG.area);   // m/min with one compartment offline

// --- VOC vapour pressure ---
const RA = {xb:0.4, pb:95.2, pt:28.4, P:760};                // benzene–toluene at 25 °C, mmHg
const RA_PB = RA.xb * RA.pb, RA_YB = RA_PB / RA.P, RA_YTOT = (RA_PB + (1 - RA.xb) * RA.pt) / RA.P;
const AW = {A:8.07131, B:1730.63, C:233.426, T:30, RH:0.6}; // water, log10(p/mmHg) = A − B/(C + T/°C)
const AW_P = Math.pow(10, AW.A - AW.B / (AW.C + AW.T)), AW_Y = AW.RH * AW_P / 760;

const DESIGN_CHAPTERS = [
  {id:'ctl',  title:'Control basics',        lo:'Efficiency, penetration, collectors in series, fan power and cost', icon:'series'},
  {id:'comb', title:'Combustion',            lo:'Stoichiometry, flammable limits, excess air and flue-gas composition', icon:'flame'},
  {id:'met',  title:'Meteorology',           lo:'Lapse rate, stability, mixing height and pollution episodes', icon:'sky'},
  {id:'disp', title:'Dispersion models',     lo:'Box model, Gaussian plume and plume rise', icon:'plume'},
  {id:'pm',   title:'Particulate control',   lo:'Settlers, cyclones, electrostatic precipitators and filters', icon:'pm'},
  {id:'vocm', title:'VOC vapour pressure and measurement', lo:'Raoult’s law, the Antoine equation and stack test methods', icon:'gc'},
];

const DESIGN_LEVELS = [
  // ===== Control basics =====
  {id:19, ch:'ctl', art:'series', name:'Nines and penetration', tag:'Calculation',
   tagline:'Four 93% collectors in series',
   brief:'A process line has four identical collectors in series, each 93% efficient on a homogeneous gas. The permit is written in “nines”.',
   facts:[['4','collectors in series'],['93%','each'],['homogeneous','pollutant']],
   steps:[
    {type:'num', key:'ctl_pen', title:'Overall penetration', unit:'–',
     prompt:'What fraction of the pollutant gets through all four collectors?',
     eq:'p = 1 − η &nbsp;&nbsp; p<sub>overall</sub> = p<sub>1</sub>·p<sub>2</sub>·p<sub>3</sub>·p<sub>4</sub>', answer:PEN4, rel:0.01,
     traps:[{id:'ctl_addpen', v:4 * PEN1, lab:'Added penetrations instead of multiplying', msg:'Adding gives 0.28. Each collector only sees what the one before it let through, so the penetrations multiply.'},
            {id:'ctl_effmult', v:Math.pow(0.93, 4), lab:'Multiplied efficiencies instead of penetrations', msg:'0.93⁴ multiplies the efficiencies, which has no physical meaning here. Multiply the penetrations (0.07 each).'},
            {id:'ctl_giveeff', v:1 - PEN4, lab:'Gave overall efficiency instead of penetration', msg:'That is the overall efficiency. The question asks for the fraction that gets through.'}],
     hint:'Each collector lets 0.07 of what reaches it pass through.'},
    {type:'choice', key:'ctl_nines', title:'How many nines?',
     prompt:`The overall efficiency is ${(100 * (1 - PEN4)).toFixed(4)}%. How would you state that in nines?`,
     options:[
      {t:'Four nines (at least 99.99%)', r:'ok', msg:'Right. 99.9976% clears 99.99% but not 99.999%.'},
      {t:'Five nines (99.999%)', r:'bad', lab:'Overstated the number of nines', msg:'99.9976% falls short of 99.999%. Count only the nines it fully reaches.'},
      {t:'Three nines (99.9%)', r:'bad', lab:'Understated the number of nines', msg:'It goes past 99.99%, so you can claim four nines.'}]},
    {type:'num', key:'ctl_nunits', title:'How many in series?', unit:'collectors',
     prompt:'A different stream needs at least 99.9% removal, and each available unit is 90% efficient. What is the smallest number of units in series that meets the target?',
     eq:'p<sub>overall</sub> = (0.10)<sup>n</sup> ≤ 0.001', answer:3, abs:0.01,
     traps:[{id:'ctl_n2', v:2, lab:'Stopped one collector short (99% instead of 99.9%)', msg:'Two units give 99%. You need one more nine.'}],
     hint:'Each unit removes one nine when its penetration is 0.10.'}],
   debrief:'Penetrations multiply in series, so four 93% units let through only 0.07⁴ ≈ 2.4 × 10⁻⁵ of a homogeneous pollutant: four nines. Each 90% unit adds one nine.'},

  {id:20, ch:'ctl', art:'series', name:'Mixed particle sizes', tag:'Calculation',
   tagline:'Big, medium and small particles',
   brief:'A dust stream contains equal masses of large, medium and small particles. One collector removes 99%, 75% and 30% of them by mass. Then the plant adds a second, identical collector downstream.',
   facts:[['1 : 1 : 1','large : medium : small'],['99 / 75 / 30%','efficiency by size'],['2','identical collectors']],
   steps:[
    {type:'num', key:'ctl_mix1', title:'One collector, overall', unit:'–',
     prompt:'What is the overall mass efficiency of the first collector? Give it as a fraction.',
     eq:'η = Σ (mass fraction × efficiency for that size)', answer:1 - MIX_OUT1 / 3, rel:0.006,
     traps:[{id:'ctl_mixmult', v:MIXF.reduce((a, b) => a * b, 1), lab:'Multiplied size-class efficiencies together', msg:'Multiplying 0.99 × 0.75 × 0.30 has no meaning here. Weight each efficiency by its share of the mass.'},
            {id:'ctl_mixpct', v:100 * (1 - MIX_OUT1 / 3), lab:'Gave a percentage when a fraction was asked', msg:'That looks like a percentage. Enter it as a fraction.'}],
     hint:'Each size is one third of the mass.'},
    {type:'num', key:'ctl_mix2', title:'Two collectors, overall', unit:'–',
     prompt:'What is the overall mass efficiency of the two collectors together?',
     eq:'left after both = Σ (1/3)·p<sub>size</sub>²', answer:1 - MIX_OUT2 / 3, rel:0.006,
     traps:[{id:'ctl_mixhomog', v:1 - Math.pow(MIX_OUT1 / 3, 2), lab:'Treated a mixed-size dust like a homogeneous gas', msg:'Squaring the overall penetration assumes every particle is equally easy to catch. Track each size class through both collectors.'}],
     hint:'Per kilogram of each size, the first collector leaves 0.01, 0.25 and 0.70 kg. The second leaves the same fractions of those.'},
    {type:'num', key:'ctl_mix3', title:'The second collector alone', unit:'–',
     prompt:'What efficiency does the second collector achieve on the gas it actually receives?',
     eq:'η<sub>2</sub> = 1 − (mass leaving collector 2) / (mass entering collector 2)', answer:1 - MIX_OUT2 / MIX_OUT1, rel:0.006,
     traps:[{id:'ctl_mixsame', v:1 - MIX_OUT1 / 3, lab:'Assumed the second collector matches the first', msg:'It is the same hardware, but it is fed a different dust. Compare what enters and leaves the second unit.'}],
     hint:`Mass in to collector 2 = ${MIX_OUT1.toFixed(2)} kg; mass out = ${MIX_OUT2.toFixed(4)} kg (per 3 kg fed).`},
    {type:'choice', key:'ctl_mixwhy', title:'Why is it lower?',
     prompt:'Why does the identical second collector do so much worse?',
     options:[
      {t:'The first unit removed most of the easy, large particles, so the second sees mostly small, hard-to-catch ones', r:'ok', msg:'Exactly. Efficiency depends on the particle size mix the device receives.'},
      {t:'Collectors wear out when placed in series', r:'bad', lab:'Blamed equipment wear for the series effect', msg:'Nothing has worn out. Look at what the second unit is being fed.'},
      {t:'The gas flow doubles through the second unit', r:'bad', lab:'Thought series collectors double the gas flow', msg:'The same gas passes through both units; the flow does not change.'}]}],
   debrief:'For particles, efficiency depends on size, so you track each size class. The first collector takes the easy particles and leaves the second one a harder job: about 42% instead of 68%.'},

  {id:21, ch:'ctl', art:'series', name:'Fan power and cost', tag:'Calculation',
   tagline:'What does pressure drop cost?',
   brief:`A ${FAN.plant} MW power plant sends ${FAN.Q} m³/s of flue gas through a new control device with a pressure drop of ${FAN.dP / 1000} kPa. The fan is ${FAN.eta * 100}% efficient.`,
   facts:[[`${FAN.Q} m³/s`,'gas flow'],[`${FAN.dP / 1000} kPa`,'device pressure drop'],[`${FAN.eta * 100}%`,'fan efficiency']],
   steps:[
    {type:'num', key:'ctl_fan', title:'Fan power', unit:'MW',
     prompt:'Because ΔP is tiny compared with atmospheric pressure, the gas can be treated as incompressible. What power does the fan draw?',
     eq:'Power = Q·ΔP / η<sub>fan</sub>', answer:FAN_MW, rel:0.006,
     traps:[{id:'ctl_fannoeta', v:FAN.Q * FAN.dP / 1e6, lab:'Left out the fan efficiency', msg:'That is the ideal power. A real fan needs more, so divide by its efficiency.'},
            {id:'ctl_fanxeta', v:FAN.Q * FAN.dP * FAN.eta / 1e6, lab:'Multiplied by fan efficiency instead of dividing', msg:'An inefficient fan needs more power, not less. Divide by η.'},
            {id:'ctl_fanW', v:FAN.Q * FAN.dP / FAN.eta, lab:'Gave fan power in W instead of MW', msg:'That is in watts. Convert to MW.'}],
     hint:'Pa × m³/s = W.'},
    {type:'num', key:'ctl_fanpct', title:'Share of plant output', unit:'%',
     prompt:'What percentage of the plant’s net output does this fan consume?',
     eq:'% = 100 × fan power / plant output', answer:100 * FAN_MW / FAN.plant, rel:0.006,
     traps:[{id:'ctl_fanfrac', v:FAN_MW / FAN.plant, lab:'Gave a fraction when a percentage was asked', msg:'That is a fraction. Multiply by 100.'}],
     hint:`Divide your fan power by ${FAN.plant} MW.`},
    {type:'choice', key:'ctl_fancut', title:'Cut the cost',
     prompt:'Which change lowers both the fan power and the purchase cost of the control device most directly?',
     options:[
      {t:'Reduce the volume of gas to be treated, for example by cutting air leaks and excess air', r:'ok', msg:'Right. Capital cost scales roughly with volumetric flow, and fan power is Q·ΔP.'},
      {t:'Build a taller stack', r:'bad', lab:'Thought a taller stack reduces control cost', msg:'A taller stack disperses the pollutant; it does not shrink the device or the fan duty.'},
      {t:'Buy a larger fan', r:'bad', lab:'Thought a bigger fan cuts power use', msg:'A bigger fan moves the same gas against the same ΔP. The power demand does not drop.'}]},
    {type:'choice', key:'ctl_cost', title:'How good is the estimate?',
     prompt:'You estimate the installed cost from published cost curves. A vendor later gives a firm quote. Which accuracy ranges are typical?',
     options:[
      {t:'Study estimate about ±30–50%; firm vendor quote about ±1–3%', r:'ok', msg:'Correct. Use published curves to compare options, and vendor quotes for budgets.'},
      {t:'Both are accurate to about ±1%', r:'bad', lab:'Overrated the accuracy of study cost estimates', msg:'Cost curves are generalized. They are good for screening, not for a firm budget.'},
      {t:'Vendor quotes are the less reliable of the two', r:'bad', lab:'Thought vendor quotes are less accurate than cost curves', msg:'The vendor prices the actual equipment, so its quote is far tighter.'}]}],
   debrief:`The fan draws Q·ΔP/η ≈ ${FAN_MW.toFixed(2)} MW, about ${(100 * FAN_MW / FAN.plant).toFixed(2)}% of the plant’s output, every hour it runs. Treating less gas cuts both the running and capital costs.`},

  // ===== Combustion =====
  {id:22, ch:'comb', art:'flame', name:'Flammable limits', tag:'Calculation',
   tagline:'Too lean, too rich',
   brief:'A process vent carries methane in air. Before choosing a control, you need to know when this mixture can burn on its own and when it can explode in the duct.',
   facts:[['CH₄','fuel'],['21% O₂','in air'],['46% / 164%','lean / rich limit, % of stoichiometric']],
   steps:[
    {type:'num', key:'comb_st', title:'Stoichiometric mixture', unit:'mol %',
     prompt:'What is the methane mole percentage in a stoichiometric methane–air mixture?',
     eq:'CH₄ + 2 O₂ → CO₂ + 2 H₂O &nbsp;&nbsp; air per mol CH₄ = 2 / 0.21', answer:100 * CH4_STOICH, rel:0.01,
     traps:[{id:'comb_stO2', v:100 / 3, lab:'Mixed methane with pure oxygen instead of air', msg:'1 mol CH₄ in 3 mol of mixture is for pure oxygen. Air brings nitrogen too: 2/0.21 mol of air per mol CH₄.'},
            {id:'comb_stfrac', v:CH4_STOICH, lab:'Gave a fraction when a percentage was asked', msg:'That is a fraction. Enter it as mol %.'}],
     hint:'Total moles = 1 mol CH₄ + 2/0.21 mol air.'},
    {type:'num', key:'comb_lel', title:'Lower explosive limit', unit:'mol %',
     prompt:'Methane’s lean limit is 46% of the stoichiometric concentration. What is its LEL in air?',
     eq:'LEL = 0.46 × stoichiometric mol %', answer:LEAN * 100 * CH4_STOICH, rel:0.01,
     traps:[{id:'comb_uel', v:RICH * 100 * CH4_STOICH, lab:'Used the rich limit when asked for the lean limit', msg:'That is the rich (upper) limit. The lean limit uses 46%.'}],
     hint:'Multiply your stoichiometric mol % by 0.46.'},
    {type:'choice', key:'comb_lean', title:'Will a 2% vent burn?',
     prompt:'The vent is 2% methane in air. What does that mean for control?',
     options:[
      {t:'It is below the LEL, so it cannot sustain a flame alone; an oxidizer needs supplemental fuel', r:'ok', msg:'Right. Below the lean limit there is not enough fuel to keep burning.'},
      {t:'It will burn readily at a flare tip', r:'bad', lab:'Expected a sub-LEL mixture to sustain a flame', msg:'2% is less than half the LEL. It cannot hold a flame on its own.'},
      {t:'It is too rich to burn', r:'bad', lab:'Confused the lean and rich limits', msg:'Too rich would be above about 15.6%. This stream is too lean.'}]},
    {type:'choice', key:'comb_duct', title:'Keep the duct safe',
     prompt:'Another vent can swing up to 8% methane. How should the ductwork to the oxidizer be designed?',
     options:[
      {t:'Dilute with air so the gas stays well below the LEL, commonly under 25% of LEL, with monitoring', r:'ok', msg:'Correct. Keeping the duct far below the LEL keeps it out of the explosive range.'},
      {t:'Run at the stoichiometric mixture for the hottest flame', r:'bad', lab:'Designed a duct inside the flammable range', msg:'A stoichiometric mixture in a duct is an explosion hazard.'},
      {t:'Nothing special, since 8% is below the rich limit', r:'bad', lab:'Thought being below the UEL means safe', msg:'Between the LEL and UEL the mixture is flammable. 8% sits right inside that range.'}]}],
   debrief:`Stoichiometric methane in air is about ${(100 * CH4_STOICH).toFixed(1)}%, so the flammable range runs from about ${(LEAN * 100 * CH4_STOICH).toFixed(1)}% to ${(RICH * 100 * CH4_STOICH).toFixed(1)}%. Below the LEL you need supplemental fuel; inside the range you have an explosion hazard.`},

  {id:23, ch:'comb', art:'flame', name:'Excess air and flue gas', tag:'Calculation',
   tagline:'20% excess air, humid air',
   brief:`Methane burns completely with ${EXA * 100}% excess air. The air carries ${HUM} mol of water vapour per mol of dry air. Work on a basis of 1 mol of methane.`,
   facts:[['1 mol','CH₄ basis'],[`${EXA * 100}%`,'excess air'],[`${HUM}`,'mol H₂O / mol dry air']],
   steps:[
    {type:'num', key:'comb_air', title:'Dry air supplied', unit:'mol',
     prompt:'How many moles of dry air are supplied per mol of methane?',
     eq:'O₂ supplied = 2 × (1 + E) &nbsp;&nbsp; dry air = O₂ / 0.21', answer:CMB.dry, rel:0.006,
     traps:[{id:'comb_airst', v:2 / 0.21, lab:'Left out the excess air', msg:'That is the stoichiometric air. Add the 20% excess.'},
            {id:'comb_airO2', v:CMB.o2, lab:'Gave moles of O₂ instead of moles of air', msg:'That is the oxygen only. Divide by 0.21 to get air.'}],
     hint:'Stoichiometric O₂ is 2 mol per mol CH₄.'},
    {type:'num', key:'comb_tot', title:'Total flue gas', unit:'mol',
     prompt:'How many moles of flue gas (wet, including water) leave per mol of methane?',
     eq:'CO₂ + H₂O (formed + from air) + leftover O₂ + N₂', answer:CMB.tot, rel:0.006,
     traps:[{id:'comb_totnohum', v:CMB.tot - CMB.w, lab:'Forgot the water vapour carried in with the air', msg:'You missed the humidity. The air brings 0.0116 mol of water per mol of dry air.'},
            {id:'comb_totdry', v:CMB.tot - 2 - CMB.w, lab:'Gave the dry flue gas when wet was asked', msg:'That leaves out all the water. The question asks for wet flue gas.'}],
     hint:`CO₂ = 1, H₂O = 2 + ${CMB.w.toFixed(4)}, O₂ left = ${(CMB.o2 - 2).toFixed(1)}, N₂ = ${CMB.n2.toFixed(3)}.`},
    {type:'num', key:'comb_o2', title:'Oxygen in the stack', unit:'mol % (wet)',
     prompt:'What is the O₂ concentration in the flue gas, on a wet basis?',
     eq:'%O₂ = 100 × O₂ left / total flue gas', answer:100 * CMB.o2wet, rel:0.006,
     traps:[{id:'comb_o2dry', v:100 * CMB.o2dry, lab:'Reported O₂ on a dry basis when wet was asked', msg:'That is the dry-basis value. Stack analysers often report dry, but this asks for wet.'}],
     hint:'Only the excess oxygen, 0.4 mol, is left over.'}],
   debrief:`With ${EXA * 100}% excess air you supply ${CMB.dry.toFixed(2)} mol of dry air and get ${CMB.tot.toFixed(2)} mol of flue gas per mol of methane, with about ${(100 * CMB.o2wet).toFixed(1)}% O₂ wet. Excess air and humidity both add gas volume that downstream equipment has to handle.`},

  {id:24, ch:'comb', art:'flame', name:'Flames and time', tag:'Concepts',
   tagline:'Heating values, flame temperature, combustion time',
   brief:'An operator asks why burner data sheets quote two heating values, why oxy-fuel burners run so hot, and how long combustion actually takes in different equipment.',
   facts:[['HHV / LHV','two heating values'],['N₂','the heat sponge'],['ms to s','combustion times']],
   steps:[
    {type:'choice', key:'comb_hhv', title:'Two heating values',
     prompt:'What separates the higher heating value from the lower heating value?',
     options:[
      {t:'The HHV assumes the water formed is condensed and gives up its latent heat; the LHV assumes it leaves as vapour', r:'ok', msg:'Right. The gap is the latent heat of the combustion water.'},
      {t:'The HHV is measured at high altitude', r:'bad', lab:'Linked heating values to altitude', msg:'Altitude has nothing to do with it. It is about what happens to the water formed.'},
      {t:'The HHV uses pure oxygen, the LHV uses air', r:'bad', lab:'Linked heating values to oxygen versus air', msg:'The oxidant changes flame temperature, not the heat released per kilogram of fuel.'}]},
    {type:'choice', key:'comb_oxy', title:'Why so hot?',
     prompt:'Why are fuel–oxygen flames much hotter than fuel–air flames?',
     options:[
      {t:'Air brings nitrogen that absorbs heat without reacting', r:'ok', msg:'Correct. Remove the nitrogen and the same heat warms far less gas.'},
      {t:'Oxygen has a higher heating value than air', r:'bad', lab:'Thought the oxidant itself has a heating value', msg:'Heating value belongs to the fuel. The difference is the nitrogen diluent.'},
      {t:'Pure oxygen burns more fuel per mole', r:'bad', lab:'Thought oxygen changes the stoichiometry', msg:'The stoichiometry is the same; only the inert nitrogen is gone.'}]},
    {type:'match', key:'comb_time', title:'How long does it take?',
     prompt:'Match each burner to its approximate combustion time.',
     choices:['A few milliseconds','About 1–4 seconds'],
     items:[
      {t:'Kitchen gas stove', ans:'A few milliseconds'},
      {t:'Car engine at 2000 rpm', ans:'A few milliseconds'},
      {t:'Large coal-fired furnace with preheated air', ans:'About 1–4 seconds'},
      {t:'Medium industrial furnace without preheat', ans:'About 1–4 seconds'}],
     okMsg:'Right. Small, well-mixed flames finish in milliseconds; large furnaces need seconds because mixing takes longer.',
     lab:'Misjudged combustion times for small and large flames'}],
   debrief:'The HHV counts the latent heat of the water formed, the LHV does not. Nitrogen in air soaks up heat and lowers flame temperature. Combustion time grows with flame size because mixing, not chemistry, sets the pace.'},

  // ===== Meteorology =====
  {id:25, ch:'met', art:'sky', name:'Lapse rate and stability', tag:'Calculation',
   tagline:'Will the parcel keep rising?',
   brief:`On a clear, dry morning the ground-level air is ${MET.T0} °C. A parcel of air is pushed ${MET.dz * 1000} m upward. The measured air temperature falls ${MET.amb} °C per km.`,
   facts:[[`${MET.T0} °C`,'ground air'],[`${MET.dz * 1000} m`,'parcel lift'],[`−${MET.amb} °C/km`,'measured profile']],
   steps:[
    {type:'num', key:'met_parcel', title:'Parcel temperature', unit:'°C',
     prompt:`Dry air rising without exchanging heat cools at the dry adiabatic lapse rate, ${GAMMA} °C per km. What is the parcel temperature after rising ${MET.dz * 1000} m?`,
     eq:'T = T<sub>0</sub> − Γ·Δz', answer:MET_PARCEL, abs:0.15,
     traps:[{id:'met_plus', v:MET.T0 + GAMMA * MET.dz, abs:0.15, lab:'Warmed a rising parcel instead of cooling it', msg:'A rising parcel expands and cools. Subtract.'},
            {id:'met_m', v:MET.T0 - GAMMA * MET.dz * 1000, abs:0.5, lab:'Mixed up metres and kilometres in the lapse rate', msg:'Γ is per kilometre, so use 0.8 km.'}],
     hint:'9.8 °C per km × 0.8 km.'},
    {type:'choice', key:'met_moves', title:'Which way does it go?',
     prompt:`At ${MET.dz * 1000} m the surrounding air is ${MET_AMB.toFixed(1)} °C. What does the parcel do?`,
     options:[
      {t:'It is colder and denser than its surroundings, so it sinks back: the air is stable', r:'ok', msg:'Right. The real lapse rate is smaller than the adiabatic one, so vertical motion is damped.'},
      {t:'It is warmer than its surroundings, so it keeps rising: the air is unstable', r:'bad', lab:'Compared parcel and ambient temperatures the wrong way', msg:'Compare the numbers again: the parcel is the colder one.'},
      {t:'It stays where it is, because the air is neutral', r:'bad', lab:'Called a subadiabatic profile neutral', msg:'Neutral means the ambient lapse rate equals 9.8 °C/km. Here it is only 4 °C/km.'}]},
    {type:'match', key:'met_class', title:'Classify the soundings',
     prompt:'Match each measured temperature profile to its stability.',
     choices:['Unstable','Neutral','Stable','Inversion'],
     items:[
      {t:'Temperature falls 15 °C per km', ans:'Unstable'},
      {t:'Temperature falls 9.8 °C per km', ans:'Neutral'},
      {t:'Temperature falls 4 °C per km', ans:'Stable'},
      {t:'Temperature rises 5 °C per km', ans:'Inversion'}],
     okMsg:'All correct. Faster cooling than adiabatic is unstable, equal is neutral, slower is stable, and warming with height is an inversion.',
     lab:'Misclassified atmospheric stability from the lapse rate'}],
   debrief:`The parcel cools to ${MET_PARCEL.toFixed(1)} °C but its surroundings are ${MET_AMB.toFixed(1)} °C, so it sinks back. Stability comes from comparing the measured lapse rate with the adiabatic one.`},

  {id:26, ch:'met', art:'sky', name:'Density and mixing height', tag:'Calculation',
   tagline:'What drives vertical motion?',
   brief:'You are explaining to a planning board why a city’s air is worst on some mornings. Start with what makes air rise, then look at how deep the mixed layer is.',
   facts:[['20 °C','reference air'],['450–2100 m','average mixing heights'],['same','emissions and wind']],
   steps:[
    {type:'num', key:'met_rho', title:'Warmer air, lighter air', unit:'%',
     prompt:'For dry air at 20 °C and constant pressure, by what percentage does the density drop if the temperature rises by 1 °C?',
     eq:'ρ ∝ 1/T (ideal gas, T in K) &nbsp;&nbsp; Δρ/ρ ≈ −ΔT/T', answer:100 / 293.15, rel:0.01,
     traps:[{id:'met_rhoC', v:100 / 20, lab:'Used °C instead of kelvin in the ideal gas law', msg:'Use absolute temperature: 20 °C is 293.15 K.'},
            {id:'met_rhofrac', v:1 / 293.15, lab:'Gave a fraction when a percentage was asked', msg:'That is a fraction. Multiply by 100.'}],
     hint:'Divide 1 K by 293.15 K.'},
    {type:'choice', key:'met_humid', title:'Heat or humidity?',
     prompt:'Raising relative humidity by about 40% changes air density about as much as warming it by 1 °C. What follows?',
     options:[
      {t:'Most vertical motion in the atmosphere is driven by temperature differences, not humidity', r:'ok', msg:'Right. Temperature differences of a degree or two are common; 40% humidity swings are not.'},
      {t:'Humidity is the main driver of rising air', r:'bad', lab:'Thought humidity drives most vertical motion', msg:'It takes a huge humidity change to match one degree of warming.'},
      {t:'Neither affects air density', r:'bad', lab:'Thought temperature and humidity do not affect density', msg:'Both do. The question is which matters more.'}]},
    {type:'num', key:'met_mix', title:'A shallow morning', unit:'× higher',
     prompt:'Average mixing height is about 2100 m on summer afternoons and about 450 m on summer mornings. With the same emissions and wind, how many times higher is the well-mixed concentration in the morning?',
     eq:'c ∝ 1 / H (well-mixed layer)', answer:2100 / 450, rel:0.006,
     traps:[{id:'met_mixinv', v:450 / 2100, lab:'Inverted the mixing-height ratio', msg:'A shallower layer gives a higher concentration, so the answer is larger than 1.'}],
     hint:'The same pollutant fills a layer 450 m deep instead of 2100 m.'}],
   debrief:'A 1 °C change shifts density by about 0.34%, far more than ordinary humidity swings, so temperature drives vertical motion. The same emissions in a 450 m morning layer reach about 4.7 times the afternoon concentration.'},

  {id:27, ch:'met', art:'sky', name:'Pollution episodes', tag:'Concepts',
   tagline:'Inversions, fumigation, stagnation',
   brief:'A regional air agency reviews last year’s worst air days. Each one has a different meteorological cause.',
   facts:[['5','event types'],['dawn','worst hour for some'],['days','for others']],
   steps:[
    {type:'match', key:'met_epis', title:'Name the event',
     prompt:'Match each description to the event.',
     choices:['Radiation inversion','Subsidence inversion','Fumigation','Stagnation','Sea breeze'],
     items:[
      {t:'The ground cools on a clear night and chills the air just above it', ans:'Radiation inversion'},
      {t:'Air sinking in a high-pressure system warms and caps the air below', ans:'Subsidence inversion'},
      {t:'A plume trapped aloft is mixed down to the ground as morning heating breaks the inversion', ans:'Fumigation'},
      {t:'An air mass stays put for several days and pollutants keep building up', ans:'Stagnation'},
      {t:'Land heats faster than the water by day and cool marine air flows inland', ans:'Sea breeze'}],
     okMsg:'All matched. Each event limits dispersion in a different way.',
     lab:'Confused types of pollution episodes and inversions'},
    {type:'choice', key:'met_fum', title:'When does fumigation hit?',
     prompt:'A tall stack releases its plume into a strong ground-based inversion overnight. When are ground-level concentrations near the plant most likely to spike?',
     options:[
      {t:'Mid-morning, when the growing mixed layer reaches the plume and drags it down', r:'ok', msg:'Right. That is fumigation: short, intense exposure.'},
      {t:'At midnight, when the inversion is strongest', r:'bad', lab:'Thought the strongest inversion gives the ground-level peak', msg:'Overnight the plume stays trapped aloft, away from the ground.'},
      {t:'Mid-afternoon, when mixing is deepest', r:'bad', lab:'Expected the fumigation peak at maximum mixing', msg:'By afternoon the plume is diluted through a deep layer.'}]},
    {type:'multi', key:'met_bad', title:'Recipe for a bad air day',
     prompt:'Which conditions make high ground-level concentrations more likely? Select all that apply.',
     options:[
      {t:'Low mixing height', ok:true}, {t:'Light winds', ok:true}, {t:'A persistent inversion', ok:true},
      {t:'A valley or basin surrounded by mountains', ok:true},
      {t:'Strong winds above 6 m/s', ok:false, lab:'Thought strong winds worsen dispersion'},
      {t:'A deep, unstable afternoon mixed layer', ok:false, lab:'Thought deep mixing worsens air quality'}],
     okMsg:'Right. Shallow mixing, light winds, inversions and terrain that traps air all limit dilution.',
     missLab:'Missed conditions that trap pollutants',
     hint:'Think about what limits dilution vertically and horizontally.'}],
   debrief:'Inversions cap vertical mixing, stagnation stops horizontal transport, and fumigation briefly brings an elevated plume to the ground. Shallow mixing, light winds and trapping terrain make the worst days.'},

  // ===== Dispersion models =====
  {id:28, ch:'disp', art:'plume', name:'Box model city', tag:'Calculation',
   tagline:'A city as one well-mixed box',
   brief:`A city is ${BOX.W} km wide (across the wind) and ${BOX.L} km long (along the wind). Mixing height is ${BOX.H} m, the wind blows at ${BOX.u} m/s along the city, and the background CO is ${BOX.b} µg/m³. The CO emission rate is 5 × 10⁻⁶ g/(s·m²).`,
   facts:[[`${BOX.W} × ${BOX.L} km`,'width × length'],[`${BOX.H} m`,'mixing height'],[`${BOX.u} m/s`,'wind speed'],[`${BOX.b} µg/m³`,'background CO']],
   steps:[
    {type:'num', key:'disp_box', title:'CO over the city', unit:'µg/m³',
     prompt:'Using a fixed-box model, what is the CO concentration over the city?',
     eq:'c = b + q·L / (u·H)', answer:BOX_C1, rel:0.006,
     traps:[{id:'disp_nob', v:BOX_C1 - BOX.b, lab:'Left out the background concentration', msg:'That is only the city’s own contribution. Add the upwind background.'},
            {id:'disp_W', v:boxC(BOX.W, BOX.u), lab:'Used the width instead of the length along the wind', msg:'Emissions build up along the wind direction, so use the length L.'},
            {id:'disp_g', v:BOX.b + BOX.q * BOX.L * 1000 / (BOX.u * BOX.H), lab:'Forgot to convert g/m³ to µg/m³', msg:'q·L/(u·H) comes out in g/m³. Multiply by 10⁶ before adding the background.'}],
     hint:'Convert L to metres. q·L/(u·H) gives g/m³; multiply by 10⁶ for µg/m³.'},
    {type:'num', key:'disp_ann', title:'Annual average', unit:'µg/m³',
     prompt:`That wind blows ${BOX.f1 * 100}% of the time. The rest of the time the wind blows across the city (along its ${BOX.W} km width) at ${BOX.u2} m/s, with the same mixing height. What is the annual average CO?`,
     eq:'c<sub>annual</sub> = Σ (fraction of time × c for that condition)', answer:BOX_ANN, rel:0.006,
     traps:[{id:'disp_annavg', v:(BOX_C1 + BOX_C2) / 2, lab:'Averaged conditions without time weighting', msg:'The two conditions do not occur equally often. Weight each by its share of the year.'}],
     hint:`For the cross wind, L becomes ${BOX.W} km and u becomes ${BOX.u2} m/s.`},
    {type:'multi', key:'disp_boxlim', title:'Know the limits',
     prompt:'Which are real limitations of the fixed-box model? Select all that apply.',
     options:[
      {t:'It assumes the pollutant is perfectly mixed throughout the box', ok:true},
      {t:'It assumes emissions are spread evenly over the area', ok:true},
      {t:'It ignores the build-up of concentration from the upwind to the downwind edge', ok:true},
      {t:'It cannot include a background concentration', ok:false, lab:'Thought the box model cannot include background'}],
     okMsg:'Right. The box model is quick and transparent, but it averages away everything that varies inside the city.',
     missLab:'Missed limitations of the box model',
     hint:'What would a real city look like inside the box?'}],
   debrief:`The box model gives ${BOX_C1.toFixed(1)} µg/m³ for the along-wind case and an annual average of about ${BOX_ANN.toFixed(1)} µg/m³. It is a useful first estimate, but it hides hot spots and gradients.`},

  {id:29, ch:'disp', art:'plume', name:'Gaussian plume', tag:'Calculation',
   tagline:'Concentration across a plume',
   brief:`A stack emits ${GP.Q} g/s of SO₂. The wind is ${GP.u} m/s. At the downwind distance of interest, σ<sub>y</sub> = ${GP.sy} m and σ<sub>z</sub> = ${GP.sz} m.`,
   facts:[[`${GP.Q} g/s`,'SO₂ emission'],[`${GP.u} m/s`,'wind speed'],[`${GP.sy} m`,'σ<sub>y</sub>'],[`${GP.sz} m`,'σ<sub>z</sub>']],
   steps:[
    {type:'num', key:'disp_c0', title:'Plume centreline', unit:'µg/m³',
     prompt:'Ignoring the ground for now, what is the concentration on the plume centreline?',
     eq:'c = Q / (2π·u·σ<sub>y</sub>·σ<sub>z</sub>)', answer:GP_C0, rel:0.006,
     traps:[{id:'disp_c0pi', v:GP_C0 * 2, lab:'Used π instead of 2π in the plume equation', msg:'For a free plume the denominator has 2π. π alone is the ground-reflection form.'},
            {id:'disp_c0g', v:GP_C0 / 1e6, lab:'Gave the plume concentration in g/m³', msg:'That is in g/m³. Convert to µg/m³.'}],
     hint:'Q in g/s gives c in g/m³. Multiply by 10⁶.'},
    {type:'num', key:'disp_off', title:'Off the centreline', unit:'µg/m³',
     prompt:`What is the concentration ${GP.y} m to the side of the centreline and ${GP.z} m below it?`,
     eq:'c = c<sub>0</sub>·exp(−y²/2σ<sub>y</sub>²)·exp(−z²/2σ<sub>z</sub>²)', answer:GP_OFF, rel:0.006,
     traps:[{id:'disp_offsig', v:GP_C0 * Math.exp(-GP.y / (2 * GP.sy)) * Math.exp(-GP.z / (2 * GP.sz)), lab:'Forgot to square y, z and σ in the Gaussian exponent', msg:'The exponent uses y² and σ², not y and σ.'}],
     hint:`y²/2σ<sub>y</sub>² = ${(GP.y * GP.y / (2 * GP.sy * GP.sy)).toFixed(4)}, z²/2σ<sub>z</sub>² = ${(GP.z * GP.z / (2 * GP.sz * GP.sz)).toFixed(2)}.`},
    {type:'num', key:'disp_gnd', title:'At ground level', unit:'µg/m³',
     prompt:`The effective release height is ${GP.H} m. Including reflection from the ground, what is the ground-level concentration directly downwind?`,
     eq:'c(x, 0, 0) = Q / (π·u·σ<sub>y</sub>·σ<sub>z</sub>) · exp(−H²/2σ<sub>z</sub>²)', answer:GP_GND, rel:0.006,
     traps:[{id:'disp_norefl', v:GP_GND / 2, lab:'Left out ground reflection', msg:'The ground reflects the plume, doubling the concentration at ground level: use π, not 2π.'}],
     hint:`H²/2σ<sub>z</sub>² = ${(GP.H * GP.H / (2 * GP.sz * GP.sz)).toFixed(2)}.`}],
   debrief:`On the centreline the plume is about ${GP_C0.toFixed(0)} µg/m³, falling off as a bell curve to the sides and vertically. Ground reflection doubles the ground-level value compared with a free plume.`},

  {id:30, ch:'disp', art:'plume', name:'Plume rise and stability', tag:'Calculation',
   tagline:'How high does the plume really go?',
   brief:`An ${PR.h} m stack, ${PR.D} m in diameter, releases gas at ${PR.Vs} m/s and ${PR.Ts} K into air at ${PR.Ta} K and ${PR.P} mbar. The wind at stack height is ${PR.u} m/s.`,
   facts:[[`${PR.h} m`,'stack height'],[`${PR.Vs} m/s`,'exit velocity'],[`${PR.Ts} K`,'stack gas'],[`${PR.u} m/s`,'wind']],
   steps:[
    {type:'num', key:'disp_dh', title:'Plume rise', unit:'m',
     prompt:'Use the Holland equation to estimate the plume rise.',
     eq:'Δh = (V<sub>s</sub>·D/u)·[1.5 + 2.68×10⁻³·P·((T<sub>s</sub> − T<sub>a</sub>)/T<sub>s</sub>)·D] &nbsp;&nbsp; P in mbar', answer:PR_DH, rel:0.006,
     traps:[{id:'disp_dhmom', v:PR.Vs * PR.D / PR.u * 1.5, lab:'Kept only the momentum term of the plume rise', msg:'That is only the momentum part. The buoyancy term adds the effect of the hot gas.'},
            {id:'disp_dhTa', v:PR.Vs * PR.D / PR.u * (1.5 + 2.68e-3 * PR.P * (PR.Ts - PR.Ta) / PR.Ta * PR.D), lab:'Divided by ambient instead of stack temperature', msg:'The temperature difference is divided by the stack temperature T<sub>s</sub>.'}],
     hint:'(T<sub>s</sub> − T<sub>a</sub>)/T<sub>s</sub> = 120/420.'},
    {type:'num', key:'disp_H', title:'Effective stack height', unit:'m',
     prompt:'What effective height should go into the Gaussian plume equation?',
     eq:'H = h<sub>stack</sub> + Δh', answer:PR.h + PR_DH, rel:0.006,
     traps:[{id:'disp_Honly', v:PR.h, lab:'Used the physical stack height as the effective height', msg:'That ignores the plume rise you just calculated.'}],
     hint:'Add the plume rise to the physical stack height.'},
    {type:'choice', key:'disp_pg', title:'Pick the stability class',
     prompt:'It is a bright summer day (strong sunshine) with a surface wind above 6 m/s. Which Pasquill–Gifford stability class applies?',
     options:[
      {t:'C (slightly unstable)', r:'ok', msg:'Right. Strong sun makes it unstable, but the strong wind mixes it toward neutral, giving C.'},
      {t:'A (very unstable)', r:'bad', lab:'Ignored wind speed when picking the stability class', msg:'Class A needs strong sun and light winds. A wind above 6 m/s pulls it toward neutral.'},
      {t:'F (moderately stable)', r:'bad', lab:'Picked a night-time stability class for a sunny day', msg:'F is a clear night with light winds.'}]},
    {type:'choice', key:'disp_sig', title:'Which spreads fastest?',
     prompt:'At the same downwind distance, which stability class gives the largest σ<sub>z</sub>?',
     options:[
      {t:'A, very unstable', r:'ok', msg:'Correct. Vigorous vertical mixing spreads the plume fastest.'},
      {t:'D, neutral', r:'bad', lab:'Thought neutral air spreads plumes fastest', msg:'Neutral is in the middle. Unstable air mixes more.'},
      {t:'F, moderately stable', r:'bad', lab:'Thought stable air spreads plumes fastest', msg:'Stable air damps vertical motion, so σ<sub>z</sub> stays small.'}]}],
   debrief:`The plume rises about ${PR_DH.toFixed(1)} m, so the effective height is about ${(PR.h + PR_DH).toFixed(0)} m. Stability class, from sunshine and wind, sets how quickly σ<sub>y</sub> and σ<sub>z</sub> grow.`},

  // ===== Particulate control =====
  {id:31, ch:'pm', art:'settler', name:'Gravity settler', tag:'Calculation',
   tagline:'Block flow versus mixed flow',
   brief:`A settling chamber is ${GS.H} m high and ${GS.L} m long, with an average gas velocity of ${GS.V} m/s. The dust has a density of ${RHOP} kg/m³; gas viscosity is 1.8 × 10⁻⁵ Pa·s. Look at ${GS.d * 1e6} µm particles.`,
   facts:[[`${GS.H} m`,'height'],[`${GS.L} m`,'length'],[`${GS.V} m/s`,'gas velocity'],[`${GS.d * 1e6} µm`,'particle size']],
   steps:[
    {type:'num', key:'pm_vt', title:'Settling velocity', unit:'m/s',
     prompt:'Using Stokes’ law, what is the terminal settling velocity of these particles?',
     eq:'V<sub>t</sub> = g·ρ<sub>p</sub>·D<sub>p</sub>² / (18·μ) &nbsp;&nbsp; g = 9.81 m/s²', answer:GS_VT, rel:0.006,
     traps:[{id:'pm_vtum', v:G * RHOP * GS.d * 1e6 * GS.d * 1e6 / (18 * MU), lab:'Left particle diameter in µm in Stokes’ law', msg:'Convert the diameter to metres before squaring it.'},
            {id:'pm_vtnosq', v:G * RHOP * GS.d / (18 * MU), lab:'Forgot to square the particle diameter', msg:'Settling velocity grows with D<sub>p</sub>²: square the diameter.'}],
     hint:'50 µm = 5 × 10⁻⁵ m.'},
    {type:'num', key:'pm_block', title:'Block-flow efficiency', unit:'–',
     prompt:'With block (plug) flow and no mixing, what fraction of these particles is collected?',
     eq:'η = V<sub>t</sub>·L / (V<sub>avg</sub>·H)', answer:GS_BLOCK, rel:0.006,
     traps:[{id:'pm_blockinv', v:GS.V * GS.H / (GS_VT * GS.L), lab:'Inverted the settler efficiency ratio', msg:'Efficiency rises with settling velocity and length. Check which way up the ratio goes.'}],
     hint:'Compare the time to fall H with the time to travel L.'},
    {type:'num', key:'pm_mixed', title:'Mixed-flow efficiency', unit:'–',
     prompt:'If turbulence keeps the particles mixed vertically, what fraction is collected?',
     eq:'η = 1 − exp(−V<sub>t</sub>·L / (V<sub>avg</sub>·H))', answer:GS_MIXED, rel:0.006,
     traps:[{id:'pm_mixedblock', v:GS_BLOCK, lab:'Used the block-flow efficiency for mixed flow', msg:'That is the block-flow result. Mixed flow uses the exponential form.'}],
     hint:'Use your block-flow number as the exponent.'},
    {type:'choice', key:'pm_settle', title:'Where do settlers fit?',
     prompt:'Why are gravity settlers usually used as pre-cleaners rather than final control?',
     options:[
      {t:'They are cheap and simple but only catch large particles well, so they protect the downstream device', r:'ok', msg:'Right. Fine particles settle far too slowly to be caught in a chamber of reasonable size.'},
      {t:'They are the most efficient collector for fine particles', r:'bad', lab:'Thought gravity settlers capture fine particles well', msg:'Settling velocity falls with D<sub>p</sub>², so fine particles barely settle.'},
      {t:'They work only on liquid droplets', r:'bad', lab:'Thought settlers only collect droplets', msg:'They collect any particle dense and large enough to settle.'}]}],
   debrief:`A ${GS.d * 1e6} µm particle settles at about ${GS_VT.toFixed(3)} m/s. Block flow predicts ${(100 * GS_BLOCK).toFixed(0)}% capture, but turbulent mixing gives the more realistic ${(100 * GS_MIXED).toFixed(0)}%.`},

  {id:32, ch:'pm', art:'esp', name:'Cyclone and ESP', tag:'Calculation',
   tagline:'Spin it out, or charge it out',
   brief:`A cyclone with a ${CY.W} m inlet width, ${CY.N} effective turns and a ${CY.Vc} m/s inlet velocity pre-cleans the gas. An electrostatic precipitator (ESP) with ${ESP.A} m² of plates and a drift velocity of ${ESP.w} m/s then treats ${ESP.Q} m³/s.`,
   facts:[[`${CY.Vc} m/s`,'cyclone inlet velocity'],[`${CY.N}`,'turns'],[`${ESP.A} m²`,'ESP plate area'],[`${ESP.Q} m³/s`,'gas flow']],
   steps:[
    {type:'num', key:'pm_d50', title:'Cyclone cut diameter', unit:'µm',
     prompt:`What particle diameter does the cyclone collect with 50% efficiency? Particle density ${RHOP} kg/m³, viscosity 1.8 × 10⁻⁵ Pa·s.`,
     eq:'D<sub>50</sub> = √[9·μ·W / (2π·N·V<sub>c</sub>·ρ<sub>p</sub>)]', answer:CY_D50, rel:0.006,
     traps:[{id:'pm_d50m', v:CY_D50 / 1e6, lab:'Gave the cut diameter in metres instead of µm', msg:'That is in metres. Convert to µm.'},
            {id:'pm_d50nosqrt', v:Math.pow(CY_D50 / 1e6, 2) * 1e6, lab:'Forgot the square root in the cut-diameter formula', msg:'Take the square root of the bracket.'}],
     hint:'The bracket comes out in m²; the square root gives metres.'},
    {type:'num', key:'pm_cy10', title:'Efficiency at 10 µm', unit:'–',
     prompt:`What fraction of ${CY.d} µm particles does the cyclone collect?`,
     eq:'η = 1 / [1 + (D<sub>50</sub>/D<sub>p</sub>)²]', answer:CY_ETA, rel:0.006,
     traps:[{id:'pm_cyinv', v:1 / (1 + Math.pow(CY.d / CY_D50, 2)), lab:'Inverted the size ratio in the cyclone efficiency', msg:'The ratio is D<sub>50</sub>/D<sub>p</sub>. Particles larger than D<sub>50</sub> should be caught at more than 50%.'}],
     hint:'Particles bigger than the cut diameter are caught better than 50%.'},
    {type:'num', key:'pm_esp', title:'ESP efficiency', unit:'–',
     prompt:'What collection efficiency does the Deutsch–Anderson equation predict for the ESP?',
     eq:'η = 1 − exp(−w·A / Q)', answer:ESP_ETA, rel:0.006,
     traps:[{id:'pm_espnoexp', v:ESP.w * ESP.A / ESP.Q, lab:'Used w·A/Q without the exponential', msg:'w·A/Q is the exponent, not the efficiency.'}],
     hint:'w·A/Q is dimensionless here.'},
    {type:'num', key:'pm_espA', title:'Area for 99%', unit:'m²',
     prompt:`How much plate area would the ESP need for ${ESP.target * 100}% efficiency at the same drift velocity and flow?`,
     eq:'A = −(Q/w)·ln(1 − η)', answer:ESP_AREA, rel:0.006,
     traps:[{id:'pm_esplog10', v:-ESP.Q * Math.log10(1 - ESP.target) / ESP.w, lab:'Used log10 instead of ln in the Deutsch equation', msg:'The Deutsch–Anderson equation uses the natural log.'}],
     hint:'ln(0.01) = −4.605.'}],
   debrief:`The cyclone cuts at about ${CY_D50.toFixed(1)} µm, good for coarse dust. The ESP reaches ${(100 * ESP_ETA).toFixed(1)}% with ${ESP.A} m², and needs about ${Math.round(ESP_AREA).toLocaleString('en-US')} m² for ${ESP.target * 100}%: each extra nine costs more plate area.`},

  {id:33, ch:'pm', art:'filter', name:'Filters and choosing a collector', tag:'Calculation',
   tagline:'Fibres, bags and the final choice',
   brief:`A depth filter is built from rows of parallel fibres spaced ${FIB.spacing} fibre diameters apart, and each fibre catches ${FIB.target * 100}% of the particles heading straight at it. Elsewhere, a baghouse has ${BAG.comp} compartments of ${BAG.bags} bags, each bag ${BAG.area} m², treating ${BAG.Q} m³/s.`,
   facts:[[`${FIB.target * 100}%`,'single-fibre target efficiency'],[`${FIB.spacing} D`,'fibre spacing'],[`${BAG.comp} × ${BAG.bags}`,'baghouse bags'],[`${BAG.Q} m³/s`,'baghouse flow']],
   steps:[
    {type:'num', key:'pm_row', title:'One row of fibres', unit:'–',
     prompt:'Assume each fibre acts alone. What is the collection efficiency of one row?',
     eq:'η<sub>row</sub> = (target efficiency) × (fraction of the flow area the fibres block)', answer:FIB_ROW, rel:0.006,
     traps:[{id:'pm_rowtarget', v:FIB.target, lab:'Used single-fibre efficiency as the row efficiency', msg:'Only the particles heading at a fibre can be caught. The fibres block 1/5 of the flow area.'}],
     hint:'With fibres 5 diameters apart, they block 1/5 of the area.'},
    {type:'num', key:'pm_rows', title:'A hundred rows', unit:'– (penetration)',
     prompt:`The filter has ${FIB.rows} identical, non-interacting rows in series. What fraction of particles gets through?`,
     eq:'p = (1 − η<sub>row</sub>)<sup>n</sup>', answer:FIB_PEN, rel:0.01,
     traps:[{id:'pm_rowsadd', v:1 - FIB.rows * FIB_ROW, lab:'Added row efficiencies linearly', msg:'Adding gives a negative number. Rows in series multiply their penetrations.'}],
     hint:'Each row lets 0.916 of the particles through.'},
    {type:'num', key:'pm_a2c', title:'Baghouse air-to-cloth ratio', unit:'m/min',
     prompt:'One compartment is always offline for cleaning. What is the air-to-cloth ratio with the rest in service?',
     eq:'V = Q / A<sub>cloth in service</sub>', answer:BAG_A2C, rel:0.006,
     traps:[{id:'pm_a2call', v:BAG.Q * 60 / (BAG.comp * BAG.bags * BAG.area), lab:'Counted the compartment being cleaned as in service', msg:'One compartment is offline, so only three carry the gas.'},
            {id:'pm_a2cs', v:BAG.Q / ((BAG.comp - 1) * BAG.bags * BAG.area), lab:'Gave air-to-cloth ratio in m/s instead of m/min', msg:'That is in m/s. Air-to-cloth ratios are usually quoted per minute.'}],
     hint:'Q = 30 m³/s = 1800 m³/min.'},
    {type:'match', key:'pm_pick', title:'Choose a collector',
     prompt:'Match each case to the most sensible collector.',
     choices:['Gravity settler','Cyclone','ESP','Fabric filter (baghouse)','Wet scrubber'],
     items:[
      {t:'Knock out coarse grit ahead of other equipment, at the lowest cost', ans:'Gravity settler'},
      {t:'Moderate-cost removal of medium-sized dust from a sawmill', ans:'Cyclone'},
      {t:'Huge, hot flue-gas flow from a coal power plant, very low pressure drop wanted', ans:'ESP'},
      {t:'Very high efficiency on dry fine dust at moderate temperature', ans:'Fabric filter (baghouse)'},
      {t:'Sticky, hot, humid gas that also contains an acid gas', ans:'Wet scrubber'}],
     okMsg:'Good choices. Particle size, flow, temperature, moisture and required efficiency drive the selection.',
     lab:'Mismatched particulate collectors to applications'}],
   debrief:`One fibre row catches only ${(100 * FIB_ROW).toFixed(1)}%, but ${FIB.rows} rows let through just ${(FIB_PEN * 1e4).toFixed(1)} × 10⁻⁴ of the particles. The baghouse runs at about ${BAG_A2C.toFixed(2)} m/min with one compartment offline.`},

  // ===== VOC vapour pressure and measurement =====
  {id:34, ch:'vocm', art:'gc', name:'Raoult’s law', tag:'Calculation',
   tagline:'Vapour above a solvent mixture',
   brief:`A storage tank holds a liquid that is ${RA.xb * 100} mol% benzene and ${100 - RA.xb * 100} mol% toluene at 25 °C. At this temperature pure benzene has a vapour pressure of ${RA.pb} mmHg and pure toluene ${RA.pt} mmHg. The headspace is at ${RA.P} mmHg.`,
   facts:[[`${RA.xb}`,'x benzene'],[`${RA.pb} mmHg`,'p° benzene'],[`${RA.pt} mmHg`,'p° toluene'],[`${RA.P} mmHg`,'total pressure']],
   steps:[
    {type:'num', key:'voc_pb', title:'Benzene partial pressure', unit:'mmHg',
     prompt:'Assuming an ideal solution, what is the partial pressure of benzene in the headspace?',
     eq:'p<sub>i</sub> = x<sub>i</sub>·p°<sub>i</sub>', answer:RA_PB, rel:0.006,
     traps:[{id:'voc_pbpure', v:RA.pb, lab:'Used the pure-component vapour pressure for a mixture', msg:'That is pure benzene. In the mixture, multiply by its mole fraction.'}],
     hint:'Multiply 0.4 by 95.2 mmHg.'},
    {type:'num', key:'voc_yb', title:'Benzene in the vapour', unit:'mol fraction',
     prompt:'What is the benzene mole fraction in the headspace gas?',
     eq:'y<sub>i</sub> = p<sub>i</sub> / P', answer:RA_YB, rel:0.006,
     traps:[{id:'voc_ybnox', v:RA.pb / RA.P, lab:'Left out the liquid mole fraction in Raoult’s law', msg:'That uses pure benzene. Use the partial pressure from the mixture.'},
            {id:'voc_ybx', v:RA.xb, lab:'Assumed vapour composition equals liquid composition', msg:'Benzene is more volatile than toluene, so the vapour is not 0.4 benzene.'}],
     hint:'Divide your partial pressure by 760 mmHg.'},
    {type:'num', key:'voc_ytot', title:'Total VOC in the vapour', unit:'mol fraction',
     prompt:'What is the total VOC (benzene + toluene) mole fraction in the headspace?',
     eq:'y<sub>VOC</sub> = (x<sub>B</sub>·p°<sub>B</sub> + x<sub>T</sub>·p°<sub>T</sub>) / P', answer:RA_YTOT, rel:0.006,
     traps:[{id:'voc_ytotpure', v:(RA.pb + RA.pt) / RA.P, lab:'Summed pure-component vapour pressures without mole fractions', msg:'Each component contributes x·p°, not its full pure vapour pressure.'}],
     hint:'Toluene’s mole fraction in the liquid is 0.6.'}],
   debrief:`The headspace holds about ${(100 * RA_YB).toFixed(1)}% benzene and ${(100 * RA_YTOT).toFixed(1)}% total VOC. Benzene is a minority of the liquid but over two thirds of the vapour, because it is more volatile.`},

  {id:35, ch:'vocm', art:'gc', name:'Antoine equation', tag:'Calculation',
   tagline:'Vapour pressure from temperature',
   brief:`Estimate the water content of ambient air for a stack test at ${AW.T} °C and ${AW.RH * 100}% relative humidity, using Antoine constants for water in mmHg and °C.`,
   facts:[[`${AW.T} °C`,'air temperature'],[`${AW.RH * 100}%`,'relative humidity'],['760 mmHg','pressure']],
   steps:[
    {type:'num', key:'voc_pw', title:'Water vapour pressure', unit:'mmHg',
     prompt:`What is the vapour pressure of water at ${AW.T} °C?`,
     eq:`log<sub>10</sub>(p) = A − B/(C + T) &nbsp;&nbsp; A = ${AW.A}, B = ${AW.B}, C = ${AW.C}, T in °C, p in mmHg`, answer:AW_P, rel:0.006,
     traps:[{id:'voc_pwln', v:Math.exp(AW.A - AW.B / (AW.C + AW.T)), lab:'Used ln instead of log10 with Antoine constants', msg:'These constants use log<sub>10</sub>, so p = 10^(…).'},
            {id:'voc_pwK', v:Math.pow(10, AW.A - AW.B / (AW.C + AW.T + 273.15)), lab:'Used kelvin with °C Antoine constants', msg:'These constants expect T in °C, not kelvin.'}],
     hint:`B/(C + T) = ${AW.B}/${(AW.C + AW.T).toFixed(3)}.`},
    {type:'num', key:'voc_yw', title:'Water in the air', unit:'mol fraction',
     prompt:`At ${AW.RH * 100}% relative humidity and 760 mmHg, what is the mole fraction of water vapour in the air?`,
     eq:'y<sub>H₂O</sub> = RH × p°<sub>H₂O</sub> / P', answer:AW_Y, rel:0.006,
     traps:[{id:'voc_ywsat', v:AW_P / 760, lab:'Used saturated water content instead of applying RH', msg:'That is saturated air. Multiply by the relative humidity.'}],
     hint:'Relative humidity is the ratio of the actual partial pressure to the vapour pressure.'},
    {type:'choice', key:'voc_valid', title:'Use it at −40 °C?',
     prompt:'Your Antoine constants were fitted between 1 °C and 100 °C. Can you use them to find the vapour pressure at −40 °C?',
     options:[
      {t:'No. That is outside the fitted range, so find constants or data valid at that temperature', r:'ok', msg:'Right. An Antoine fit is only trustworthy inside the range it was fitted to.'},
      {t:'Yes. The equation works at any temperature', r:'bad', lab:'Extrapolated Antoine constants outside their range', msg:'It will return a number, but outside the fitted range that number is unsupported.'},
      {t:'Yes, if you convert to kelvin first', r:'bad', lab:'Thought unit conversion extends Antoine validity', msg:'Changing units does not change the range the constants were fitted to.'}]}],
   debrief:`Water’s vapour pressure at ${AW.T} °C is about ${AW_P.toFixed(1)} mmHg, so ${AW.RH * 100}% RH air is about ${(100 * AW_Y).toFixed(1)}% water vapour. Always check the temperature range of the constants.`},

  {id:36, ch:'vocm', art:'gc', name:'Which test method?', tag:'Concepts',
   tagline:'Methods 18, 25, 25A and 21',
   brief:'A permit asks for VOC emissions testing on three different vents, plus a leak survey of valves and flanges. Pick the right reference method and sampling approach for each job.',
   facts:[['4','reference methods'],['GC','separates compounds'],['FID','counts carbon']],
   steps:[
    {type:'match', key:'voc_meth', title:'Match the method',
     prompt:'Match each task to the test method.',
     choices:['Method 18','Method 25','Method 25A','Method 21'],
     items:[
      {t:'Concentrations of specific organic compounds in a mixed gas, by gas chromatography', ans:'Method 18'},
      {t:'Total gaseous non-methane organics, reported as carbon', ans:'Method 25'},
      {t:'Continuous, real-time total organic concentration with a flame ionization analyser', ans:'Method 25A'},
      {t:'Finding VOC leaks from valves, pumps and flanges', ans:'Method 21'}],
     okMsg:'All matched.',
     lab:'Mixed up VOC reference test methods'},
    {type:'choice', key:'voc_bag', title:'A vent with swinging flow',
     prompt:'One vent’s flow rate varies strongly through the batch. Which Method 18 sampling approach handles that best?',
     options:[
      {t:'Flexible bag sampling, which can fill at a rate that follows the flow', r:'ok', msg:'Right. Bags can be filled proportionally to the flow.'},
      {t:'Direct interface to the GC', r:'bad', lab:'Chose direct interface for a varying-flow source', msg:'A direct interface cannot sample proportionally or give a time-integrated sample.'},
      {t:'Adsorption tubes at a constant rate', r:'bad', lab:'Chose constant-rate tubes for a varying-flow source', msg:'Tubes must be sampled at a constant rate, which does not follow a swinging flow.'}]},
    {type:'choice', key:'voc_fid', title:'Where an FID struggles',
     prompt:'Which stream is a poor fit for Method 25A (flame ionization)?',
     options:[
      {t:'A vent rich in carbon tetrachloride and other highly chlorinated solvents', r:'ok', msg:'Correct. Highly substituted and halogenated compounds give a reduced FID response.'},
      {t:'A vent of hexane and heptane', r:'bad', lab:'Thought alkanes are a poor fit for an FID', msg:'Alkanes, alkenes and aromatics are exactly what an FID measures best.'},
      {t:'A vent of toluene and xylene', r:'bad', lab:'Thought aromatics are a poor fit for an FID', msg:'Aromatics respond well on an FID.'}]},
    {type:'multi', key:'voc_tube', title:'Adsorption tube caveats',
     prompt:'Before relying on adsorption tube samples, what must you know? Select all that apply.',
     options:[
      {t:'The breakthrough capacity of the sorbent for these compounds', ok:true},
      {t:'How moisture in the stack gas affects capacity', ok:true},
      {t:'The quantitative recovery of each compound from the sorbent', ok:true},
      {t:'The colour of the sorbent tube', ok:false, lab:'Picked an irrelevant adsorption tube property'}],
     okMsg:'Right. Capacity, moisture and recovery decide whether the tube result reflects the stack.',
     missLab:'Missed adsorption tube sampling caveats',
     hint:'What could make the tube under-report the true stack concentration?'}],
   debrief:'Method 18 identifies individual compounds by GC, Method 25 gives total non-methane organics as carbon, Method 25A gives a continuous FID reading, and Method 21 finds leaks. Match the sampling approach to the source: bags for varying flow.'},
];

// ---- Pictures for the design chapters ----
const ART = {
  series(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Collectors in series">
    <line x1="6" y1="70" x2="354" y2="70" stroke="var(--line)" stroke-width="6"/>
    ${[0,1,2,3].map(k=>`<rect x="${28+k*82}" y="40" width="56" height="60" rx="8" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
      <text x="${56+k*82}" y="75" text-anchor="middle" class="svgtext">p</text>`).join('')}
    ${[0,1,2,3,4].map(k=>`<circle cx="${14+k*82}" cy="${70}" r="${9-k*1.9}" fill="var(--hot)"/>`).join('')}
    <text x="180" y="22" text-anchor="middle" class="svgtext">What gets through one unit feeds the next</text>
    <text x="180" y="130" text-anchor="middle" class="svgmuted">p_overall = p₁ × p₂ × p₃ × p₄</text></svg>`; },
  flame(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Flammable range of a fuel in air">
    <rect x="20" y="60" width="320" height="22" rx="11" fill="var(--cold-soft)"/>
    <rect x="${20+320*0.0437/0.2}" y="56" width="${320*(0.1558-0.0437)/0.2}" height="30" fill="var(--hot-soft)" stroke="var(--hot)"/>
    <line x1="${20+320*0.095/0.2}" y1="48" x2="${20+320*0.095/0.2}" y2="94" stroke="var(--hot)" stroke-width="3"/>
    <text x="${20+320*0.095/0.2}" y="40" text-anchor="middle" class="svgtext">stoichiometric</text>
    <text x="${20+320*0.0437/0.2}" y="110" text-anchor="middle" class="svgmuted">LEL</text><text x="${20+320*0.1558/0.2}" y="110" text-anchor="middle" class="svgmuted">UEL</text>
    <text x="40" y="132" class="svgmuted">too lean</text><text x="180" y="132" text-anchor="middle" class="svgtext" style="fill:var(--hot)">flammable</text><text x="320" y="132" text-anchor="end" class="svgmuted">too rich</text>
    <text x="20" y="20" class="svgmuted">fuel in air, mol %  (methane shown)</text></svg>`; },
  sky(){ const X=t=>40+(t-15)*12, Y=z=>130-z*100;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Temperature profiles and stability">
    <line x1="40" y1="130" x2="340" y2="130" stroke="var(--line)"/><line x1="40" y1="130" x2="40" y2="20" stroke="var(--line)"/>
    <line x1="${X(35)}" y1="${Y(0)}" x2="${X(35-9.8)}" y2="${Y(1)}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 4"/>
    <text x="${X(35-9.8)-4}" y="${Y(1)-4}" text-anchor="end" class="svgmuted">adiabatic</text>
    <line x1="${X(35)}" y1="${Y(0)}" x2="${X(35-4)}" y2="${Y(1)}" stroke="var(--good)" stroke-width="3"/><text x="${X(31)+4}" y="${Y(1)+4}" class="svgmuted" style="fill:var(--good)">stable</text>
    <line x1="${X(35)}" y1="${Y(0)}" x2="${X(35-15)}" y2="${Y(1)}" stroke="var(--hot)" stroke-width="3"/><text x="${X(20)-4}" y="${Y(1)+14}" text-anchor="end" class="svgmuted" style="fill:var(--hot)">unstable</text>
    <text x="40" y="146" class="svgmuted">temperature →</text><text x="12" y="24" class="svgmuted">z ↑</text></svg>`; },
  plume(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Gaussian plume from a stack">
    <rect x="30" y="70" width="16" height="70" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <path d="M46 72 C120 40, 220 30, 350 24 L350 110 C220 100, 120 92, 46 78 Z" fill="var(--cold-soft)" stroke="var(--cold)"/>
    <line x1="46" y1="75" x2="350" y2="67" stroke="var(--cold)" stroke-dasharray="4 4"/>
    <path d="M260 26 q-30 40 0 80" fill="none" stroke="var(--hot)" stroke-width="2"/><text x="236" y="122" class="svgmuted" style="fill:var(--hot)">bell-shaped c</text>
    <line x1="20" y1="140" x2="350" y2="140" stroke="var(--line)" stroke-width="2"/>
    <text x="54" y="62" class="svgmuted">H = h + Δh</text><text x="350" y="16" text-anchor="end" class="svgmuted">wind →</text></svg>`; },
  settler(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Gravity settling chamber">
    <rect x="40" y="30" width="280" height="90" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
    <line x1="6" y1="50" x2="40" y2="50" stroke="var(--hot)" stroke-width="6" class="flow"/><line x1="320" y1="50" x2="354" y2="50" stroke="var(--cold)" stroke-width="6" class="flow"/>
    ${[[60,40,8],[90,44,6],[120,40,4],[150,46,3]].map(([x,y,r],k)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--hot)"/><path d="M${x} ${y} L${k>2?318:x+60+k*50} ${k>2?70:118}" stroke="var(--muted)" stroke-dasharray="3 3"/>`).join('')}
    ${Array.from({length:12},(_,k)=>`<circle cx="${110+k*16}" cy="116" r="3" fill="var(--ink)"/>`).join('')}
    <text x="180" y="20" text-anchor="middle" class="svgtext">Big particles fall out first</text>
    <text x="180" y="140" text-anchor="middle" class="svgmuted">small ones ride out with the gas</text></svg>`; },
  esp(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Electrostatic precipitator">
    <line x1="6" y1="75" x2="60" y2="75" stroke="var(--hot)" stroke-width="6" class="flow"/><line x1="300" y1="75" x2="354" y2="75" stroke="var(--cold)" stroke-width="6" class="flow"/>
    <line x1="60" y1="30" x2="300" y2="30" stroke="var(--ink)" stroke-width="4"/><line x1="60" y1="120" x2="300" y2="120" stroke="var(--ink)" stroke-width="4"/>
    ${[100,160,220,280].map(x=>`<line x1="${x}" y1="38" x2="${x}" y2="112" stroke="var(--hot)" stroke-width="2" stroke-dasharray="2 3"/>`).join('')}
    ${[[90,60],[130,90],[170,55],[210,95],[250,62]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="var(--muted)"/><path d="M${x} ${y} L${x+14} ${y<75?34:116}" stroke="var(--muted)" stroke-width="1.5"/>`).join('')}
    <text x="180" y="20" text-anchor="middle" class="svgmuted">grounded plate</text><text x="180" y="142" text-anchor="middle" class="svgmuted">charged particles drift to the plates</text></svg>`; },
  filter(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Rows of fibres in a depth filter">
    ${Array.from({length:6},(_,r)=>Array.from({length:5},(_,k)=>`<circle cx="${80+r*42}" cy="${30+k*22}" r="4" fill="var(--ink)"/>`).join('')).join('')}
    ${[38,60,82,104,126].map(y=>`<line x1="10" y1="${y-11}" x2="60" y2="${y-11}" stroke="var(--cold)" stroke-width="1.5"/>`).join('')}
    ${[[70,30],[112,52],[154,74]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="var(--hot)"/>`).join('')}
    <text x="10" y="146" class="svgmuted">gas →</text><text x="300" y="146" text-anchor="end" class="svgmuted">each row: p = 1 − η_row</text></svg>`; },
  gc(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Gas chromatogram">
    <line x1="30" y1="120" x2="340" y2="120" stroke="var(--line)" stroke-width="2"/><line x1="30" y1="120" x2="30" y2="20" stroke="var(--line)" stroke-width="2"/>
    <path d="M30 118 L80 118 Q90 30 100 118 L160 118 Q170 70 180 118 L240 118 Q252 50 264 118 L340 118" fill="none" stroke="var(--hot)" stroke-width="2.5"/>
    <text x="90" y="24" text-anchor="middle" class="svgmuted">benzene</text><text x="170" y="62" text-anchor="middle" class="svgmuted">toluene</text><text x="252" y="42" text-anchor="middle" class="svgmuted">xylene</text>
    <text x="340" y="140" text-anchor="end" class="svgmuted">retention time →</text><text x="8" y="16" class="svgmuted">signal</text></svg>`; },
};

// ---- Chapters ----
const VOC_CHAPTERS = [
  {id:'warm', title:'Adsorption', lo:'Carbon capacity and the stream properties that drive technology choice', icon:'warm'},
  {id:'ox', title:'Oxidation', lo:'Thermal and catalytic oxidation, heat recovery and catalyst sizing', icon:'oxid'},
  {id:'cond', title:'Condensation', lo:'Condenser outlet targets from a VOC balance and vapour-pressure data', icon:'cond'},
  {id:'bio', title:'Biological treatment', lo:'Biofilters, biotrickling filters and bioscrubbers', icon:'bio'},
  {id:'sel', title:'Choosing a technology', lo:'Defend a technology choice with evidence and a monitoring plan', icon:'select'},
  {id:'exit', title:'Review', lo:'Quick questions across the whole course', icon:'review'},
];
// Class order: design fundamentals first, then VOC control. Numbers follow that order.
const CHAPTERS = [...DESIGN_CHAPTERS, ...VOC_CHAPTERS].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

const VOC_LEVELS = [
  // ===== 0. Warm-up =====
  {id:1, ch:'warm', art:'warm', name:'Carbon check', tag:'Warm-up',
   tagline:'Usable capacity falls 25%',
   brief:'You have sized a carbon bed for a solvent vent. Humidity and ageing have cut the usable carbon capacity by 25%. The solvent load and cycle time stay the same.',
   facts:[['−25%','usable capacity'],['same','VOC load'],['same','cycle time']],
   steps:[
    {type:'num', key:'carbon', title:'How much more carbon?', unit:'× original',
     prompt:'By what factor must the carbon mass increase, all else fixed?',
     eq:'m<sub>carbon</sub> ∝ VOC load / usable capacity', answer:1/0.75, rel:0.006,
     traps:[{id:'carbon125', v:1.25, lab:'Added 25% back instead of dividing by 0.75', msg:'1.25 just adds the 25% back. Capacity is now 0.75 of the original, so mass scales by 1/0.75.'},
            {id:'carbon075', v:0.75, lab:'Reduced carbon when capacity fell', msg:'Less capacity per kilogram means you need more carbon, not less. Mass is inversely proportional to capacity.'}],
     hint:'If each kilogram now holds 0.75 of what it did, how many kilograms hold the same load?'},
    {type:'multi', key:'props', title:'What would change your recommendation?',
     prompt:'A plant has several VOC vents with different flow, concentration and composition. Which stream properties could change your control recommendation? Select all that apply.',
     options:[
      {t:'VOC concentration', ok:true}, {t:'Vapour pressure and whether the solvent is worth recovering', ok:true},
      {t:'Biodegradability', ok:true}, {t:'Compounds that could poison a catalyst', ok:true},
      {t:'Water vapour and particulates', ok:true}, {t:'How much the flow and loading vary', ok:true},
      {t:'The colour the stack is painted', ok:false, lab:'Picked an irrelevant stream property (stack colour)'}],
     okMsg:'All six matter, and each one shapes the choice: concentration and heat content in oxidation, vapour pressure in condensation, biodegradability in biological treatment.',
     missLab:'Missed stream properties that change the control choice',
     hint:'Think about what each technology needs: a fuel value, a vapour pressure, microbes, a clean catalyst.'}],
   debrief:'Carbon mass scales with 1/capacity, so a 25% capacity loss needs about 33% more carbon. When adsorption is not the best fit, the stream properties you just listed decide the alternative.'},

  // ===== 1. Oxidation =====
  {id:2, ch:'ox', art:'oxid', name:'The three Ts', tag:'Concepts',
   tagline:'Temperature, time, turbulence',
   brief:'A thermal oxidizer runs at its set temperature, yet a stack test shows poor VOC destruction. A second vent on site is a fuel-rich gas.',
   facts:[['on target','chamber temperature'],['poor','measured destruction'],['2','vents to treat']],
   steps:[
    {type:'choice', key:'hotpoor', title:'Hot but not working',
     prompt:'The chamber temperature is on target. What could still cause poor destruction?',
     options:[
      {t:'Too little residence time, poor mixing, or not enough oxygen', r:'ok', msg:'Right. Temperature is only one of the three Ts. Time and turbulence matter too, and so does oxygen availability.'},
      {t:'The temperature is too high for the VOC to react', r:'bad', lab:'Thought high temperature stops oxidation', msg:'Higher temperature speeds oxidation. Look at the other two Ts.'},
      {t:'Nothing. If the temperature is right, destruction is guaranteed', r:'bad', lab:'Believed temperature alone guarantees destruction', msg:'Temperature alone does not guarantee conversion. Residence time, mixing and oxygen all play a part.'}]},
    {type:'choice', key:'byprod', title:'What comes out?',
     prompt:'The vent gas contains a chlorinated solvent. What leaves the oxidizer?',
     options:[
      {t:'Only CO₂ and water', r:'bad', lab:'Assumed oxidation always gives only CO₂ and water', msg:'The chlorine has to go somewhere. Halogenated and sulfur-containing compounds can form acid gases.'},
      {t:'CO₂, water and acid gases such as HCl, which may need extra control downstream', r:'ok', msg:'Correct. Composition decides the byproducts, and acid gases may need a scrubber after the oxidizer.'},
      {t:'Nothing changes, because chlorinated compounds cannot be oxidized', r:'bad', lab:'Thought chlorinated VOCs cannot be oxidized', msg:'They can be oxidized. The issue is what they form.'}]},
    {type:'choice', key:'flare', title:'Flare or enclosed oxidizer?',
     prompt:'Vent 1 is a fuel-rich gas with a high heating value. Vent 2 is a large, dilute air stream with a trace of VOC. Which pairing makes sense?',
     options:[
      {t:'Flare for vent 1; enclosed thermal oxidizer with supplemental fuel and heat recovery for vent 2', r:'ok', msg:'Yes. A fuel-rich gas can burn at a flare tip. A dilute air stream needs a controlled chamber and supporting fuel.'},
      {t:'Flare for vent 2, because it will burn on its own', r:'bad', lab:'Expected a dilute air stream to sustain a flare', msg:'A dilute air stream has too little heating value to sustain stable combustion at a burner tip.'},
      {t:'Either option works the same for both vents', r:'bad', lab:'Ignored heating value and flow stability', msg:'Gas heating value and flow stability shape the choice.'}]}],
   debrief:'Temperature, time and turbulence work together, oxygen must be available, and composition decides the byproducts. Heating value and flow stability decide between a flare and an enclosed oxidizer.'},

  {id:3, ch:'ox', art:'oxid', name:'Heat recovery', tag:'Concepts',
   tagline:'Recuperative vs regenerative',
   brief:'The dilute stream needs supplemental fuel to reach operating temperature. Management wants the fuel bill down without losing performance.',
   facts:[['dilute','VOC stream'],['high','fuel use'],['2','recovery options']],
   steps:[
    {type:'choice', key:'whyhr', title:'Why recover heat?',
     prompt:'What does heat recovery actually do for this oxidizer?',
     options:[
      {t:'Hot exhaust preheats the incoming gas, so less supplemental fuel is needed', r:'ok', msg:'Exactly. Recovered heat lowers supplemental fuel demand.'},
      {t:'It guarantees 100% destruction', r:'bad', lab:'Thought heat recovery guarantees complete destruction', msg:'Heat recovery saves fuel. It does not by itself guarantee destruction.'},
      {t:'It removes the need to monitor temperature', r:'bad', lab:'Thought heat recovery removes the need for monitoring', msg:'Monitoring is still needed. Recovery equipment can foul or leak during switching.'}]},
    {type:'match', key:'hrtype', title:'Recuperative or regenerative?',
     prompt:'Match each description to the type of heat recovery.',
     choices:['Recuperative','Regenerative'],
     items:[
      {t:'Hot exhaust heats the inlet gas through a separating wall', ans:'Recuperative'},
      {t:'Ceramic beds store heat, and valves reverse the flow so the beds swap roles', ans:'Regenerative'},
      {t:'Works like two thermal batteries that take turns charging and discharging', ans:'Regenerative'},
      {t:'Fouling of the heat-exchange surface limits performance', ans:'Recuperative'}],
     okMsg:'All matched. A recuperator transfers heat across a surface. A regenerator stores it in beds and reverses the flow.',
     lab:'Mixed up recuperative and regenerative heat recovery'},
    {type:'choice', key:'mix', title:'Trace the gas paths',
     prompt:'In a recuperative heat exchanger, do the inlet gas and the hot exhaust mix?',
     options:[
      {t:'No. Heat crosses the surface without the streams intentionally mixing', r:'ok', msg:'Right. The two gas paths stay separate.'},
      {t:'Yes. They mix so heat transfers faster', r:'bad', lab:'Thought the gas streams in a recuperator mix', msg:'Mixing would send untreated gas straight to the stack. The surface keeps the paths apart.'}]}],
   debrief:'Recuperative recovery passes heat through a surface. Regenerative recovery stores heat in beds and swaps them by reversing the flow. Both cut fuel use, and neither has a fixed efficiency independent of design.'},

  {id:4, ch:'ox', art:'cat', name:'Catalytic oxidation', tag:'Concepts',
   tagline:'Lower temperature, more conditions',
   brief:'A vendor offers a catalytic oxidizer: oxidation at a lower temperature than a thermal unit, so a smaller fuel bill. Before you sign, check the catalyst will actually suit this gas.',
   facts:[['lower','operating temperature'],['?','gas compatibility'],['?','vendor guarantee']],
   steps:[
    {type:'multi', key:'catinfo', title:'Before you trust the promise',
     prompt:'What information would you ask for before accepting a catalyst performance promise? Select all that apply.',
     options:[
      {t:'The full VOC mixture composition', ok:true}, {t:'Particulates in the gas', ok:true},
      {t:'Compounds that could poison the catalyst', ok:true}, {t:'The inlet temperature range', ok:true},
      {t:'How much the loading varies', ok:true},
      {t:'Nothing, since catalysts work for every VOC', ok:false, lab:'Assumed a catalyst suits every VOC'}],
     okMsg:'Good list. Activity depends on the catalyst, the VOC and the rest of the gas composition.',
     missLab:'Missed information needed before trusting a catalyst',
     hint:'What could block the surface, change its chemistry, or push it outside its working window?'},
    {type:'match', key:'catfault', title:'Name the fault',
     prompt:'Match each symptom to the cause of performance loss.',
     choices:['Fouling or masking','Poisoning','Thermal aging'],
     items:[
      {t:'Dust coats the surface and blocks access to active sites', ans:'Fouling or masking'},
      {t:'A compound in the gas chemically changes the catalyst’s activity', ans:'Poisoning'},
      {t:'Repeated overheating slowly degrades the catalyst', ans:'Thermal aging'}],
     okMsg:'Correct. Fouling obstructs access, poisoning changes activity, and thermal aging degrades the catalyst over time.',
     lab:'Confused fouling, poisoning and thermal aging'},
    {type:'choice', key:'hotter', title:'Just turn up the heat?',
     prompt:'Conversion has dropped. An operator suggests raising the bed temperature. Will that always fix it?',
     options:[
      {t:'No. Overheating can damage the catalyst, and it does not remove every poison', r:'ok', msg:'Right. Diagnose the cause first.'},
      {t:'Yes. More heat always restores activity', r:'bad', lab:'Thought raising temperature always fixes a catalyst', msg:'Extra heat can cause thermal aging and will not undo chemical poisoning.'}]}],
   debrief:'A catalyst lowers the operating temperature, but only if it suits the gas. Ask about composition, particulates, poisons, inlet temperature and loading before you promise performance.'},

  {id:5, ch:'ox', art:'cat', name:'Space velocity', tag:'Calculation',
   tagline:'Q = 12,000 std m³/h · SV = 30,000 h⁻¹',
   brief:'Size a catalyst bed for a 12,000 std m³/h vent, then check what happens when the plant grows. Finish by choosing what to monitor.',
   facts:[['12,000','Q, std m³/h'],['30,000 h⁻¹','space velocity'],['?','bed volume']],
   steps:[
    {type:'num', key:'vcat', title:'Catalyst bed volume', unit:'m³',
     prompt:'Use the space velocity definition to size the catalyst bed.',
     eq:'SV = Q<sub>standard</sub> / V<sub>catalyst</sub> &nbsp;→&nbsp; V<sub>catalyst</sub> = Q / SV', answer:0.4, rel:0.006,
     traps:[{id:'svInvert', v:2.5, lab:'Inverted the space velocity equation', msg:'That is SV/Q. Rearrange: V = Q / SV = 12,000 / 30,000.'},
            {id:'svUnits', v:400, lab:'Unit slip in the space velocity calculation', msg:'Check the units: (m³/h) ÷ (h⁻¹) gives m³ directly.'}],
     hint:'Divide the standard flow by the space velocity. The hours cancel.'},
    {type:'num', key:'vcat2', title:'The plant expands', unit:'m³',
     prompt:'Flow rises to 18,000 standard m³/h. Keeping SV = 30,000 h⁻¹, what bed volume do you need now?',
     eq:'V<sub>catalyst</sub> = Q / SV', answer:0.6, rel:0.006,
     traps:[{id:'svInvert', v:30000/18000, lab:'Inverted the space velocity equation', msg:'That is SV/Q. Rearrange: V = Q / SV = 18,000 / 30,000.'}],
     hint:'Same equation, new flow.'},
    {type:'choice', key:'svdouble', title:'Flow doubles, same bed',
     prompt:'Back to the 0.400 m³ bed. If the gas flow doubles, what happens?',
     options:[
      {t:'SV doubles, so the gas has less contact with the catalyst', r:'ok', msg:'Correct. SV and contact are inversely related.'},
      {t:'SV halves, so contact increases', r:'bad', lab:'Thought higher flow lowers space velocity', msg:'SV = Q/V. Double Q at fixed V and SV doubles.'},
      {t:'Nothing changes, because the bed is the same size', r:'bad', lab:'Thought space velocity is set by the bed alone', msg:'SV depends on both the flow and the bed volume.'}]},
    {type:'choice', key:'res', title:'Is 1/SV the residence time?',
     prompt:'Is 1/SV the actual residence time of the hot gas in the bed?',
     options:[
      {t:'No. It is based on standard flow; hot gas expands, and void fraction and contact conventions matter', r:'ok', msg:'Right. 1/SV is a standard-flow convention, not the true hot-gas residence time.'},
      {t:'Yes. 1/SV is always the true residence time', r:'bad', lab:'Took 1/SV as the true hot-gas residence time', msg:'Actual gas flow changes with temperature and pressure, so 1/SV is only a proxy.'}]},
    {type:'multi', key:'oxmon', title:'Prove it is working',
     prompt:'Which measurements show how a catalytic oxidizer is actually performing? Select all that apply.',
     options:[
      {t:'Outlet VOC concentration', ok:true}, {t:'Catalyst bed inlet temperature', ok:true},
      {t:'Temperature rise across the bed, as a sign of activity', ok:true},
      {t:'Chamber temperature alone, as proof of compliance', ok:false, lab:'Treated temperature alone as proof of compliance'}],
     okMsg:'Good. Outlet VOC is the direct evidence; bed temperatures help diagnose why it changes.',
     missLab:'Missed key oxidizer monitoring variables',
     hint:'One measurement is direct evidence of treatment. The others help explain it.'}],
   debrief:'SV = Q/V, so V = 12,000/30,000 = 0.400 m³, and 0.600 m³ at 18,000 m³/h. More flow through the same bed means higher SV and less contact. Outlet VOC is the direct performance evidence; temperature alone does not prove compliance.'},

  // ===== 2. Condensation (existing levels) =====
  {id:6, ch:'cond', art:'cond', kind:'cond', name:'The worked case', tag:'Guided', yin:0.100, eta:0.900, P:P0, gas:'Dry air', flow:'12,000 m³/h',
   brief:'A coating line vents toluene in dry air. The permit requires 90% of the toluene to be recovered as liquid. This is the guided worked example.',
   debrief:'Flow rate sets the cooling duty and exchanger size, but not this equilibrium target. That is why it never entered your calculation.'},
  {id:7, ch:'cond', art:'cond', kind:'cond', name:'Warmer target', tag:'Practice', yin:0.150, eta:0.850, P:P0, gas:'Dry air', flow:'8,000 m³/h',
   brief:'A richer solvent stream with a looser target. See whether you still need the expensive coolant.',
   debrief:'A richer inlet and a looser target raise the allowable P<sub>sat</sub>, so a warmer and cheaper coolant does the job.'},
  {id:8, ch:'cond', art:'cond', kind:'cond', variant:'wall', name:'The validity wall', tag:'Challenge', yin:0.100, eta:0.990, P:P0, gas:'Dry air', flow:'12,000 m³/h',
   brief:'The regulator tightens the target to 99% recovery. Same stream as the worked case. Do the numbers still hold up?',
   debrief:'Recovering the last few percent needs much colder operation, and these coefficients cannot support a result below 273.13 K. Report the limit, then find valid data or add a polishing step.'},
  {id:9, ch:'cond', art:'cond', kind:'cond', variant:'wet', name:'Wet gas', tag:'Challenge', yin:0.100, eta:0.915, P:P0, gas:'Humid air (near saturated)', flow:'12,000 m³/h',
   brief:'The exhaust now comes from a wet scrubbing step and carries a lot of water vapour. The target is 91.5% recovery.',
   debrief:'Brine walls run below 0 °C. Water freezes on the tubes, blocks the gas path and kills heat transfer. A warmer first stage removes most of the water before the deep-cooling stage.'},
  {id:10, ch:'cond', art:'cond', kind:'cond', variant:'dilute', name:'Right tool?', tag:'Selection', yin:0.0003, eta:0.950, P:P0, gas:'Dry air, 300 ppmv toluene', flow:'40,000 m³/h',
   brief:'A large, dilute ventilation exhaust with 300 ppmv toluene needs 95% removal. Before you design a condenser, check whether one makes sense.',
   debrief:'At low concentration the required vapour pressure is tiny. Condensation would need cryogenic temperatures on a huge flow. Adsorption or oxidation fits this stream far better.'},

  // ===== 3. Biological treatment =====
  {id:11, ch:'bio', art:'bio', name:'Biofilter', tag:'Diagnosis',
   tagline:'Media dries, outlet VOC rises',
   brief:'A dilute, biodegradable VOC stream passes through a packed biofilter. After a hot, dry week, outlet VOC is creeping up.',
   facts:[['dilute','biodegradable VOC'],['rising','outlet VOC'],['hot, dry','last week']],
   steps:[
    {type:'choice', key:'biodiff', title:'What makes biology different?',
     prompt:'Which limitation applies to biological treatment but not to thermal oxidation?',
     options:[
      {t:'It relies on living microbes: acclimation, inhibition and transfer of VOC into the moist biofilm', r:'ok', msg:'Right. Performance depends on microbial activity and on getting the VOC into the biofilm.'},
      {t:'It needs a very high combustion temperature', r:'bad', lab:'Confused biological treatment with combustion', msg:'That describes thermal oxidation, not biology.'},
      {t:'It can only treat inorganic gases', r:'bad', lab:'Thought biological systems only treat inorganic gases', msg:'Biological systems treat many biodegradable VOCs. Don’t confuse VOC treatment with H₂S odour control.'}]},
    {type:'multi', key:'bfcheck', title:'Diagnose before you fix',
     prompt:'The media may have dried. What should you check? Select all that apply.',
     options:[
      {t:'Inlet humidification', ok:true}, {t:'Media moisture content', ok:true},
      {t:'Gas distribution and channeling', ok:true}, {t:'Pressure drop across the bed', ok:true},
      {t:'VOC loading and temperature', ok:true},
      {t:'Replace all the media straight away', ok:false, lab:'Jumped to a corrective action before diagnosing'}],
     okMsg:'Good. Those are diagnostic checks. Replacing media is a corrective action, and you decide on it only after confirming the fault.',
     missLab:'Missed biofilter diagnostic checks',
     hint:'One of these is a fix, not a check.'},
    {type:'choice', key:'bfnext', title:'Fault confirmed',
     prompt:'Moisture readings confirm the media has dried out. What is the defensible next step?',
     options:[
      {t:'Restore humidification and media moisture, then track outlet VOC and pressure drop as activity recovers', r:'ok', msg:'Yes. Fix the confirmed cause, then verify with outlet VOC.'},
      {t:'Double the gas flow to push more VOC through', r:'mid', lab:'Increased loading on a stressed biofilter', msg:'More loading on stressed microbes will push outlet VOC higher.'},
      {t:'Feed hotter gas to speed the microbes up', r:'bad', lab:'Proposed heating a dried-out biofilter', msg:'Hotter gas dries the media further and can harm the microbes.'}]}],
   debrief:'Moisture keeps a biofilter alive. Drying, channeling and high pressure drop impair treatment. Diagnose with humidification, moisture, distribution, pressure drop and loading before changing anything.'},

  {id:12, ch:'bio', art:'bio', name:'Biotrickling filter', tag:'Concepts',
   tagline:'Recirculating liquid, more control',
   brief:'The site is considering a biotrickling filter instead: biofilm on packing, with a recirculating liquid trickling over it.',
   facts:[['packing','biofilm support'],['recirculating','liquid'],['?','what you can control']],
   steps:[
    {type:'multi', key:'btfvars', title:'More knobs to turn',
     prompt:'Compared with a simple biofilter, which variables become easier to control? Select all that apply.',
     options:[
      {t:'Liquid recirculation flow', ok:true}, {t:'pH', ok:true}, {t:'Nutrient dosing', ok:true},
      {t:'Combustion temperature', ok:false, lab:'Picked combustion temperature for a biological reactor'},
      {t:'Catalyst space velocity', ok:false, lab:'Picked catalyst space velocity for a biological reactor'}],
     okMsg:'Right. The recirculating liquid supplies moisture and nutrients and helps control chemistry.',
     missLab:'Missed controllable variables in a biotrickling filter',
     hint:'Everything you can change arrives in the liquid.'},
    {type:'choice', key:'btfrisk', title:'Typical problem',
     prompt:'Which operating problem is more typical of a biotrickling filter?',
     options:[
      {t:'Excess biomass build-up and liquid management', r:'ok', msg:'Yes. Biomass can clog the packing, and the liquid has to be managed.'},
      {t:'Catalyst poisoning', r:'bad', lab:'Expected catalyst poisoning in a biological reactor', msg:'There is no catalyst here. The biology is the active part.'},
      {t:'Ice forming on cold tubes', r:'bad', lab:'Expected icing in a biological reactor', msg:'That is a condenser problem.'}]},
    {type:'choice', key:'btfrange', title:'Universal limits?',
     prompt:'Some references quote 16–29 °C and pH 6–8 for biological treatment. Are these universal limits for every biological system?',
     options:[
      {t:'No. They are illustrative for some mesophilic systems; conditions depend on the organisms and the pollutant', r:'ok', msg:'Correct. Treat them as examples, not rules.'},
      {t:'Yes. Every biological system must stay inside that range', r:'bad', lab:'Treated illustrative pH and temperature ranges as universal', msg:'Conditions depend on the organisms and the pollutant.'}]}],
   debrief:'A biotrickling filter keeps the biofilm on packing but adds a recirculating liquid, so liquid flow, pH and nutrients become controllable. Excess biomass and liquid management are its typical problems.'},

  {id:13, ch:'bio', art:'bio', name:'Bioscrubber', tag:'Concepts',
   tagline:'Where does the biology happen?',
   brief:'A third option: a bioscrubber. Pin down where the biological activity happens in each of the three reactor types.',
   facts:[['3','reactor types'],['absorber','gas–liquid contact'],['separate','bioreactor']],
   steps:[
    {type:'match', key:'bioloc', title:'Locate the biology',
     prompt:'Where does the main biological activity happen in each reactor?',
     choices:['In moist packed media','In biofilm on packing wetted by recirculating liquid','In a separate liquid-phase bioreactor'],
     items:[
      {t:'Biofilter', ans:'In moist packed media'},
      {t:'Biotrickling filter', ans:'In biofilm on packing wetted by recirculating liquid'},
      {t:'Bioscrubber', ans:'In a separate liquid-phase bioreactor'}],
     okMsg:'All three located. In a bioscrubber, the absorber transfers VOC into liquid, and a separate vessel does the biodegradation.',
     lab:'Misplaced the biological activity in the three reactor types'},
    {type:'choice', key:'hydro', title:'A poorly soluble VOC',
     prompt:'A bioscrubber is proposed for a hydrophobic, poorly water-soluble VOC. What is the main concern?',
     options:[
      {t:'Gas-to-liquid transfer in the absorber may limit removal', r:'ok', msg:'Right. If the VOC barely dissolves, the microbes never see it.'},
      {t:'Microbes cannot survive in a separate vessel', r:'bad', lab:'Thought microbes cannot live in a separate bioreactor', msg:'The separate bioreactor is designed for them. The problem is upstream.'},
      {t:'None. Solubility does not matter', r:'bad', lab:'Ignored solubility in a bioscrubber', msg:'Solubility controls how much VOC reaches the liquid.'}]}],
   debrief:'Biofilter: activity in moist media. Biotrickling filter: biofilm on packing with recirculating liquid. Bioscrubber: absorber plus a separate liquid-phase bioreactor, so poorly soluble VOCs can be transfer-limited.'},

  // ===== 4. Choosing a technology =====
  {id:14, ch:'sel', art:'select', name:'Case A', tag:'Decision',
   tagline:'Recoverable solvent, high and steady',
   brief:'Case A: a recoverable solvent at high, steady concentration, with limited water in the gas.',
   facts:[['high, steady','concentration'],['valuable','solvent'],['limited','water']],
   steps:[
    {type:'choice', key:'caseA', title:'Recommend a control',
     prompt:'Which control or treatment train fits Case A best?',
     options:[
      {t:'Condensation for bulk recovery, with adsorption polishing the outlet', r:'ok', msg:'Good choice. Favourable vapour pressure means you can recover the solvent, and polishing meets a tight outlet target.'},
      {t:'Thermal oxidation', r:'mid', lab:'Chose to destroy a recoverable solvent (Case A)', msg:'It would work, but it burns a solvent you could recover, and the fuel bill follows.'},
      {t:'A biofilter', r:'bad', lab:'Chose a biofilter for a concentrated solvent (Case A)', msg:'High concentration risks inhibiting the microbes, and you lose the solvent.'}]},
    {type:'multi', key:'monA', title:'Monitoring plan',
     prompt:'Which variables would you monitor for the condenser plus polishing train? Select all that apply.',
     options:[
      {t:'Outlet VOC after the polishing stage', ok:true}, {t:'Condenser outlet temperature', ok:true},
      {t:'Coolant performance: supply temperature and flow', ok:true},
      {t:'Biofilter media moisture', ok:false, lab:'Picked monitoring from the wrong technology'}],
     okMsg:'Right. Outlet VOC is the evidence; condenser temperature and coolant explain changes.',
     missLab:'Missed condenser monitoring variables',
     hint:'Pick the direct evidence, plus what explains a change in it.'},
    {type:'choice', key:'missA', title:'What could change your mind?',
     prompt:'Which missing information would most change this recommendation?',
     options:[
      {t:'Vapour-pressure data valid at the target temperature, and the real water content', r:'ok', msg:'Yes. Without valid property data and water content, you can’t confirm the condenser target or the icing risk.'},
      {t:'The brand of the coolant pump', r:'bad', lab:'Named irrelevant missing information (Case A)', msg:'That doesn’t change the technology choice.'}]}],
   debrief:'Recovery and a favourable vapour pressure point to condensation, with polishing for the last part of the target. Back the choice with stream data and verify it by measuring outlet VOC.'},

  {id:15, ch:'sel', art:'select', name:'Case B', tag:'Decision',
   tagline:'Dilute, biodegradable, humid',
   brief:'Case B: a dilute, biodegradable VOC in humid air, with steady, moderate loading.',
   facts:[['dilute','concentration'],['biodegradable','VOC'],['humid','air']],
   steps:[
    {type:'choice', key:'caseB', title:'Recommend a control',
     prompt:'Which control fits Case B best?',
     options:[
      {t:'Biological treatment: a biofilter or a biotrickling filter', r:'ok', msg:'Good fit. Biodegradable, steady, moderate loading and humid air suit biology.'},
      {t:'Carbon adsorption', r:'mid', lab:'Chose adsorption for a humid stream (Case B)', msg:'Possible, but humidity competes for carbon capacity, and there is nothing worth recovering.'},
      {t:'Condensation', r:'bad', lab:'Chose condensation for a dilute stream (Case B)', msg:'The required vapour pressure would be tiny, and the humidity would ice the exchanger.'}]},
    {type:'multi', key:'monB', title:'Monitoring plan',
     prompt:'Which variables would you monitor for the biological system? Select all that apply.',
     options:[
      {t:'Outlet VOC', ok:true}, {t:'Media or liquid conditions: moisture, pH, nutrients', ok:true}, {t:'Pressure drop', ok:true},
      {t:'Combustion chamber temperature', ok:false, lab:'Picked monitoring from the wrong technology'}],
     okMsg:'Right. Outlet VOC, media or liquid conditions and pressure drop.',
     missLab:'Missed biological monitoring variables',
     hint:'What keeps microbes working, and what shows clogging?'}],
   debrief:'A dilute, biodegradable, humid, steady stream is where biological treatment shines. Monitor outlet VOC, media or liquid conditions and pressure drop.'},

  {id:16, ch:'sel', art:'select', name:'Case C', tag:'Decision',
   tagline:'Variable mixed solvents, poisons suspected',
   brief:'Case C: a variable mixed-solvent vent, and catalyst poisons are suspected.',
   facts:[['variable','flow and loading'],['mixed','solvents'],['suspected','catalyst poisons']],
   steps:[
    {type:'choice', key:'caseC', title:'Recommend a control',
     prompt:'Which control fits Case C best?',
     options:[
      {t:'Thermal oxidation, or pretreatment plus catalytic oxidation only after compatibility checks', r:'ok', msg:'Defensible. Thermal oxidation tolerates a mixed, variable feed; a catalyst needs its compatibility confirmed first.'},
      {t:'Catalytic oxidation as it stands', r:'bad', lab:'Chose catalytic oxidation despite suspected poisons (Case C)', msg:'Suspected poisons could kill the catalyst. Check compatibility or pretreat first.'},
      {t:'A biofilter', r:'mid', lab:'Chose a biofilter for a variable mixed vent (Case C)', msg:'Variable loading and mixed solvents make stable biology hard to keep.'}]},
    {type:'multi', key:'monC', title:'Monitoring plan',
     prompt:'Which variables would you monitor for a thermal oxidizer on this vent? Select all that apply.',
     options:[
      {t:'Outlet VOC', ok:true}, {t:'Combustion chamber temperature', ok:true}, {t:'Inlet composition and loading variability', ok:true},
      {t:'Condenser coolant flow', ok:false, lab:'Picked monitoring from the wrong technology'}],
     okMsg:'Good. Outlet VOC is the evidence; chamber temperature and inlet variability explain changes.',
     missLab:'Missed oxidizer monitoring variables',
     hint:'Direct evidence, the operating condition, and what makes this vent difficult.'}],
   debrief:'With a variable, mixed vent and suspected poisons, thermal oxidation is the robust choice. A catalytic route needs compatibility checks or pretreatment first. Other answers can be defended if the assumptions are stated.'},

  {id:17, ch:'sel', art:'cond', kind:'orig99', name:'The 99% challenge', tag:'Critical thinking',
   yin:0.005, eta:0.99, P:P0, gas:'Air, 1 atm', flow:'1,000 scfm',
   brief:'A classic textbook-style problem: y<sub>in</sub> = 0.005, η = 0.99, P = 1 atm. Work it through, then decide what you can honestly claim.',
   debrief:'The balance gives about 50 ppmv at the outlet and a required P<sub>sat</sub> near 5.1 × 10⁻⁵ bar. The NIST coefficient range cannot validate that low temperature, so you need valid low-temperature data plus mixture, icing and heat-duty checks.'},

  // ===== 5. Exit ticket =====
  {id:18, ch:'exit', art:'select', name:'Final check', tag:'Review',
   tagline:'Three questions across the course',
   brief:'Three quick questions that bring the course together. Answer on your own.',
   facts:[['3','questions'],['LO1–LO4','covered'],['on your own','no notes']],
   steps:[
    {type:'choice', key:'ex1', title:'Question 1',
     prompt:'Why can a high removal fraction require a very low condenser temperature?',
     options:[
      {t:'The allowed VOC partial pressure at the outlet falls, so P<sub>sat</sub> must be lower, which needs a colder temperature', r:'ok', msg:'Exactly. A tighter target means a lower outlet partial pressure.'},
      {t:'Because the gas flow rate increases', r:'bad', lab:'Linked condenser temperature to flow rate', msg:'Flow sets the duty and size, not the equilibrium temperature.'},
      {t:'Because the coolant warms up', r:'bad', lab:'Linked condenser temperature to coolant warming', msg:'The target comes from the outlet vapour pressure, not the coolant.'}]},
    {type:'choice', key:'ex2', title:'Question 2',
     prompt:'Give one reason a catalyst may fail despite a suitable inlet temperature.',
     options:[
      {t:'Poisoning, masking, fouling or thermal aging', r:'ok', msg:'Right. Temperature is necessary but not sufficient.'},
      {t:'The space velocity was too low', r:'bad', lab:'Blamed low space velocity for catalyst failure', msg:'A low SV means more contact, which helps conversion.'},
      {t:'It can’t fail if the temperature is suitable', r:'bad', lab:'Believed a suitable temperature prevents catalyst failure', msg:'Poisons and fouling act regardless of temperature.'}]},
    {type:'choice', key:'ex3', title:'Question 3',
     prompt:'Which monitoring set fits a biofilter?',
     options:[
      {t:'Outlet VOC, media moisture or liquid conditions, and pressure drop', r:'ok', msg:'Correct.'},
      {t:'Chamber temperature only', r:'bad', lab:'Picked oxidizer monitoring for a biofilter', msg:'That is for oxidizers, and temperature alone never proves compliance.'},
      {t:'Coolant flow and outlet temperature', r:'bad', lab:'Picked condenser monitoring for a biofilter', msg:'That is for condensers.'}]}],
   debrief:'Tighter targets mean lower outlet vapour pressure, catalysts fail through poisoning, fouling or aging, and every technology is verified by outlet VOC plus the variables that explain it.'},
];

const LEVELS = [...DESIGN_LEVELS, ...VOC_LEVELS];

function buildSteps(L){
  if (Array.isArray(L.steps)) return L.steps;
  const base = numSteps(L.yin, L.eta, L.P);
  const yo = yOut(L.yin, L.eta), T = Tof(yo*L.P);
  if (L.kind === 'orig99') return [base[0], base[1],
    {type:'choice', key:'orig99', title:'What can you claim?',
     prompt:`Your target P<sub>sat</sub> is about ${fmt(yo*L.P)} bar, far below the ${fmt(Psat(TMIN))} bar at the bottom of the NIST range. What do you need before stating a condenser temperature?`,
     options:[
      {t:'Validated low-temperature vapour-pressure data, plus mixture, icing and heat-duty checks', r:'ok', msg:'Right. This is a data-validity answer, and it’s the honest one.'},
      {t:'Extrapolate the NIST equation, since it’s close enough', r:'bad', lab:'Extrapolated Antoine beyond its range', msg:'It isn’t close: the target is far outside the fitted range.'},
      {t:'Use the dilute shortcut instead', r:'bad', lab:'Thought the dilute shortcut fixes data validity', msg:'The shortcut changes the balance slightly; it doesn’t fix the property data.'}]}];
  if (!L.variant) return [...base, coolantStep(false)];
  if (L.variant === 'wall'){
    const etaMax = (() => { const y = Psat(TMIN)/L.P; return (L.yin - y)/(L.yin*(1 - y)); })();
    return [...base,
      {type:'choice', key:'valid', title:'Check the property data',
       prompt:`You got about ${T.toFixed(1)} K. The NIST coefficient set is valid from 273.13 to 297.89 K. Can you report this temperature?`,
       options:[
         {t:'Yes. The equation gives a number, so it is fine.', r:'bad', lab:'Accepted an extrapolated Antoine result', msg:'The equation will always return a number. Outside its fitted range the result has no support, so this temperature cannot be defended.'},
         {t:'No. The result is below the valid range, so it is an extrapolation.', r:'ok', msg:'Correct. 244 K is about 29 K below the lowest temperature these coefficients were fitted for.'},
         {t:'Yes, as long as I convert it to °C first.', r:'bad', lab:'Thought unit conversion fixes validity', msg:'Units don’t change the validity range. It is still an extrapolation.'}]},
      {type:'num', key:'etamax', title:'What can you defend?', unit:'–',
       prompt:'At the bottom of the valid range (273.13 K), what is the highest recovery fraction η you can defend with these coefficients?',
       eq:'P<sub>sat</sub>(273.13 K) → y<sub>out</sub> = P<sub>sat</sub>/P → η = (y<sub>in</sub> − y<sub>out</sub>) / [y<sub>in</sub>(1 − y<sub>out</sub>)]',
       answer:etaMax, rel:0.006, traps:[],
       hint:'P<sub>sat</sub> = 10^(A − B/(T + C)) with T = 273.13 K. Then rearrange the balance for η.'},
      {type:'choice', key:'next', title:'Your recommendation',
       prompt:'The condenser alone cannot be shown to reach 99% with this data. What do you recommend?',
       options:[
         {t:'Design for 244 K anyway and add a safety margin.', r:'bad', lab:'Added margin to an unsupported number', msg:'A margin on an unsupported number is still unsupported. Fix the data first.'},
         {t:'Find coefficients valid at lower temperature and recheck, or use the condenser for bulk recovery with an adsorber polishing the outlet.', r:'ok', msg:'That is the defensible route. A condenser plus a polishing stage is a common treatment train.'},
         {t:'Drop the condenser and vent the stream.', r:'bad', lab:'Proposed venting the stream', msg:'The permit still applies. Venting does not meet the target.'}]}
    ];
  }
  if (L.variant === 'wet'){
    return [...base, coolantStep(true),
      {type:'choice', key:'arrange', title:'Exchanger arrangement',
       prompt:'Your brine-cooled tube walls will sit below 0 °C, and the gas is full of water vapour. How do you arrange the condenser?',
       options:[
         {t:'One surface condenser on brine, straight in.', r:'bad', frost:true, lab:'Ignored icing with wet gas', msg:'Ice builds on the tubes within hours. Pressure drop climbs and recovery falls. Watch the schematic.'},
         {t:'Two stages: a chilled-water pre-cooler knocks out water, then the brine condenser, with a spare train to defrost.', r:'ok', msg:'Staged cooling removes most of the water above freezing, and the second train lets you defrost without stopping.'},
         {t:'Direct contact: spray brine into the gas.', r:'mid', lab:'Chose direct contact (mixed liquid)', msg:'It avoids icing on tubes, but now toluene, water and brine leave as one mixed liquid. Recovering clean solvent gets hard.'}]}
    ];
  }
  if (L.variant === 'dilute'){
    return [base[0], base[1],
      {type:'choice', key:'feasible', title:'Is condensation sensible?',
       prompt:`Your target P<sub>sat</sub> is about ${fmt(yo*L.P)} bar. The lowest value inside the valid range is ${fmt(Psat(TMIN))} bar at 273.13 K. What does that tell you?`,
       options:[
         {t:'Fine. Use cryogenic cooling and condense it.', r:'mid', lab:'Chose cryogenic cooling for a dilute stream', msg:'Physically possible, but cooling 40,000 m³/h of air to cryogenic temperatures to catch a trace of solvent is enormously expensive.'},
         {t:'The required P<sub>sat</sub> is hundreds of times below the valid range. Condensation is a poor fit as the main control.', r:'ok', msg:'Right. The stream is too dilute for condensation to be practical.'},
         {t:'Use chilled water. It should be cold enough.', r:'bad', lab:'Thought chilled water suits a dilute stream', msg:'Chilled water gets to roughly 283 K. The required vapour pressure is far below anything near that.'}]},
      {type:'choice', key:'tech', title:'Choose the technology',
       prompt:'Which primary control fits a large, dilute, dry toluene stream best?',
       options:[
         {t:'Carbon adsorption, with solvent recovery on regeneration', r:'ok', msg:'Good fit. Adsorption works well on dilute streams and still recovers solvent.'},
         {t:'Regenerative or catalytic oxidation', r:'ok', msg:'Good fit. Heat recovery keeps fuel use low at this concentration.'},
         {t:'A refrigerated condenser', r:'bad', lab:'Picked a condenser for a dilute stream', msg:'See the previous step. It cannot reach the target at a sensible cost.'}]}
    ];
  }
}

// ---- State ----

window.COURSES = window.COURSES || {};
window.COURSES['air-quality'] = {
  id:'air-quality', title:'Air Quality Engineering', field:'Environmental engineering',
  blurb:'Design calculations for air pollution control: control basics, combustion, meteorology and dispersion, particulate control, VOC measurement, and VOC control from adsorption to choosing a technology.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, coolants:COOLANTS, art:ART,
  labels:{
    dilute:'Used the dilute shortcut (1 − η)·y_in', noP:'Forgot to multiply y_out by total pressure', kPa:'Gave P_sat in kPa instead of bar',
    degC:'Gave temperature in °C instead of K', ln:'Used ln instead of log10', signC:'Wrong sign on Antoine constant C',
    'coolant-weak':'Picked a coolant too warm for the target', 'coolant-overkill':'Over-specified the coolant (extra cost)'
  },
  physics:{A, B, C, TMIN, TMAX, P0, yOut, Tof, Psat}
};
})();
