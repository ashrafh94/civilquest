// Course: Transportation Engineering — traffic flow, speed studies and sight distance, signals,
// capacity and queues, geometric design, and planning and pavements.
// Story: you join the city traffic department as a junior engineer while a new ring road opens.
// Yousef, the chief traffic engineer, hands you a fresh problem every week.
// Content is generic and can be used in any first course on transportation engineering.
(function(){
const D2R = Math.PI / 180, f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);
const fmt = v => Math.round(v).toLocaleString('en');

// ---- Numbers for each level ----
// Traffic flow
const TF = {q:1800, v:60};
const TF_K = TF.q / TF.v, TF_H = 3600 / TF.q, TF_S = 1000 / TF_K;
const GS = {vf:100, kj:120, k:40};
const GS_QM = GS.vf * GS.kj / 4, GS_V = GS.vf * (1 - GS.k / GS.kj), GS_Q = GS_V * GS.k;
const SW = {q1:1800, k1:30, q2:1200, k2:100, t:15};
const SW_W = (SW.q2 - SW.q1) / (SW.k2 - SW.k1), SW_L = Math.abs(SW_W) * SW.t / 60;

// Speed and sight distance
const SP = {d:100, t:[4.0, 4.5, 5.0, 3.6, 4.0]};
const SP_TMS = SP.t.reduce((a, t) => a + SP.d / t * 3.6, 0) / SP.t.length;
const SP_SMS = SP.d * SP.t.length / SP.t.reduce((a, t) => a + t, 0) * 3.6;
const SSD = {V:100, t:2.5, a:3.4, G:0.04};
const SSD_R = 0.278 * SSD.V * SSD.t, SSD_B = SSD.V ** 2 / (254 * (SSD.a / 9.81)), SSD_0 = SSD_R + SSD_B;
const SSD_DN = SSD_R + SSD.V ** 2 / (254 * (SSD.a / 9.81 - SSD.G));
const SK = {d:30, f:0.6, vf:20, lim:60};
const SK_V = Math.sqrt(SK.vf ** 2 + 254 * SK.f * SK.d);

// Signals
const PH = {c:[380, 420, 460, 400]};
const PH_V = PH.c.reduce((a, b) => a + b, 0), PH_MAX = Math.max(...PH.c), PH_F = PH_V / (4 * PH_MAX), PH_FR = PH_V / PH_F;
const WB = {y:[0.25, 0.20, 0.15], L:12};
const WB_Y = WB.y.reduce((a, b) => a + b, 0), WB_C = (1.5 * WB.L + 5) / (1 - WB_Y), WB_G1 = (WB_C - WB.L) * WB.y[0] / WB_Y;
const YL = {t:1.0, v:60, a:3.05, W:20, Lv:6};
const YL_VS = YL.v / 3.6, YL_Y = YL.t + YL_VS / (2 * YL.a), YL_AR = (YL.W + YL.Lv) / YL_VS;

// Capacity and queues
const FW = {V:4000, phf:0.92, N:3, PT:0.10, ET:2.0, S:105};
const FW_FHV = 1 / (1 + FW.PT * (FW.ET - 1)), FW_VP = FW.V / (FW.phf * FW.N * FW_FHV), FW_D = FW_VP / FW.S;
const TB = {l1:1200, l2:600, mu:900, t1:0.5};
const TB_Q = (TB.l1 - TB.mu) * TB.t1, TB_T = TB.t1 + TB_Q / (TB.mu - TB.l2), TB_DEL = 0.5 * TB_Q * TB_T;

// Geometric design
const HS = {R:300, S:180};
const HS_M = HS.R * (1 - Math.cos(90 * HS.S / (Math.PI * HS.R) * D2R));
const CR = {g1:3, g2:-2, S:180};
const CR_A = Math.abs(CR.g1 - CR.g2), CR_L = CR_A * CR.S ** 2 / 658;
const SG = {g1:-3, g2:2, S:180};
const SG_A = Math.abs(SG.g1 - SG.g2), SG_L = SG_A * SG.S ** 2 / (120 + 3.5 * SG.S);

// Planning and pavements
const TG = {hh:500, per:4, car:1.5, A:[2000, 3000], t:[10, 20]};
const TG_HH = 0.8 + 1.2 * TG.per + 0.6 * TG.car, TG_P = TG_HH * TG.hh;
const TG_AF = TG.A.map((a, i) => a / TG.t[i] ** 2), TG_T1 = TG_P * TG_AF[0] / (TG_AF[0] + TG_AF[1]);
const ES = {s:50, r:120, std:80, n:400, yrs:20, dir:0.5};
const ES_TF = (ES.s / ES.std) ** 4 + (ES.r / ES.std) ** 4, ES_N = ES.n * 365 * ES.yrs * ES.dir * ES_TF / 1e6;
const PV = {a:[0.44, 0.14, 0.11], D:[4, 8, 10], m:[1, 1.0, 0.9], req:4.2};
const PV_SN = PV.a.reduce((s, a, i) => s + a * PV.D[i] * PV.m[i], 0), PV_ADD = (PV.req - PV_SN) / PV.a[0];

// ---- Chapters ----
const CHAPTERS = [
  {id:'flow', title:'Traffic flow',               lo:'Flow, speed and density, the Greenshields model and shockwaves', icon:'flow'},
  {id:'spd',  title:'Speed and sight distance',   lo:'Time- and space-mean speed, stopping sight distance and skid marks', icon:'spd'},
  {id:'sig',  title:'Traffic signals',            lo:'Peak hour factor, Webster cycle length, green splits and change intervals', icon:'sig'},
  {id:'cap',  title:'Capacity and queues',        lo:'Heavy-vehicle adjustment, density and level of service, and queuing', icon:'cap'},
  {id:'geo',  title:'Geometric design',           lo:'Horizontal sight lines and crest and sag vertical curves', icon:'geo'},
  {id:'plan', title:'Planning and pavements',     lo:'Trip generation and distribution, ESALs and structural number', icon:'plan'},
].map((ch, k) => Object.assign(ch, {n:String(k + 1)}));

// ---- Levels ----
const LEVELS = [
  // ===== 1. Traffic flow =====
  {id:1, ch:'flow', art:'road', name:'Counting cars on the ring road', tag:'Warm-up',
   tagline:'Week 1: flow, speed and density',
   brief:`Welcome to the traffic department. The new ring road opened on Sunday and Yousef, the chief traffic engineer, wants a first look. Your loop detector counts ${fmt(TF.q)} veh/h in one lane, and the space-mean speed is ${TF.v} km/h.`,
   facts:[[`${fmt(TF.q)} veh/h`,'flow q'],[`${TF.v} km/h`,'space-mean speed'],['q = k·v','fundamental relation']],
   steps:[
    {type:'num', key:'tr_tfK', title:'Density', unit:'veh/km',
     prompt:'What is the traffic density in the lane?',
     eq:'k = q / v', answer:TF_K, rel:0.01,
     traps:[{id:'tr_tfKx', v:TF.q * TF.v, lab:'Multiplied flow by speed to get density', msg:'q = k·v, so k = q / v.'}],
     hint:'1800 / 60.'},
    {type:'num', key:'tr_tfH', title:'Average headway', unit:'s',
     prompt:'What is the average time headway between vehicles?',
     eq:'h = 3600 / q', answer:TF_H, abs:0.01,
     traps:[{id:'tr_tfHm', v:60 / TF.q, abs:0.001, lab:'Computed headway in minutes instead of seconds', msg:'There are 3600 seconds in an hour.'}],
     hint:'Seconds per hour divided by vehicles per hour.'},
    {type:'num', key:'tr_tfS', title:'Average spacing', unit:'m',
     prompt:'What is the average spacing between vehicles, front to front?',
     eq:'s = 1000 / k', answer:TF_S, rel:0.01,
     traps:[{id:'tr_tfSkm', v:1 / TF_K, abs:0.001, lab:'Left spacing in kilometres', msg:'Convert to metres: 1000 / k.'}],
     hint:'1000 m divided by 30 vehicles.'}],
   debrief:`${f1(TF_K)} veh/km, a car every ${f1(TF_H)} s and ${f1(TF_S)} m apart. Yousef: “Busy, but flowing. Let’s see how close to capacity that is.”`},

  {id:2, ch:'flow', art:'greenshields', name:'The hump of capacity', tag:'Model',
   tagline:'Greenshields: speed falls as density rises',
   brief:`Yousef fits a Greenshields model to a week of ring road data: free-flow speed ${GS.vf} km/h and jam density ${GS.kj} veh/km per lane.`,
   facts:[[`${GS.vf} km/h`,'free-flow speed'],[`${GS.kj} veh/km`,'jam density'],['v = v_f(1 − k/k_j)','Greenshields']],
   steps:[
    {type:'num', key:'tr_gsQm', title:'Capacity', unit:'veh/h/ln',
     prompt:'What is the maximum flow (capacity) per lane?',
     eq:'q<sub>max</sub> = v<sub>f</sub> k<sub>j</sub> / 4', answer:GS_QM, rel:0.01,
     traps:[{id:'tr_gsQmx', v:GS.vf * GS.kj, lab:'Forgot the factor of 4 in Greenshields capacity', msg:'Capacity is at half the jam density and half the free speed: v_f k_j / 4.'}],
     hint:'Capacity happens at k = 60 and v = 50.'},
    {type:'num', key:'tr_gsV', title:'Speed at 40 veh/km', unit:'km/h',
     prompt:'What speed does the model predict at a density of 40 veh/km?',
     eq:'v = v<sub>f</sub> (1 − k / k<sub>j</sub>)', answer:GS_V, rel:0.01,
     traps:[{id:'tr_gsVr', v:GS.vf * GS.k / GS.kj, lab:'Used k/kj instead of (1 − k/kj) in Greenshields', msg:'Speed falls as density rises: multiply by (1 − k/k_j).'}],
     hint:'100 × (1 − 40/120).'},
    {type:'choice', key:'tr_gsSide', title:'Which side of the hump?',
     prompt:'Flow is 2,667 veh/h both at k = 40 and at k = 80. What is different at k = 80?',
     options:[
      {t:'It’s congested: slow, dense traffic on the unstable side', r:'ok', msg:'Right. Same flow, but half the speed and twice the density.'},
      {t:'Nothing: same flow means the same traffic state', r:'bad', lab:'Thought equal flow means an equal traffic state', msg:'Each flow below capacity has two states: free-flowing and congested.'},
      {t:'It’s faster, because more cars are moving', r:'bad', lab:'Thought higher density means higher speed', msg:'Speed drops as density rises.'}]}],
   debrief:`Capacity is ${fmt(GS_QM)} veh/h/ln at 60 veh/km. At ${GS.k} veh/km traffic moves at ${f1(GS_V)} km/h; push past 60 and the road tips into congestion.`},

  {id:3, ch:'flow', art:'shock', name:'Crash at exit 4', tag:'Calculation',
   tagline:'How fast does the queue grow back?',
   brief:`A crash at exit 4 closes a lane. Upstream traffic arrives at ${fmt(SW.q1)} veh/h with density ${SW.k1} veh/km. Past the crash it squeezes through at ${fmt(SW.q2)} veh/h, and the queue is packed at ${SW.k2} veh/km.`,
   facts:[[`${fmt(SW.q1)} / ${SW.k1}`,'upstream q / k'],[`${fmt(SW.q2)} / ${SW.k2}`,'queue q / k'],[`${SW.t} min`,'until cleared']],
   steps:[
    {type:'num', key:'tr_swW', title:'Shockwave speed', unit:'km/h',
     prompt:'What is the speed of the shockwave at the back of the queue? (Negative means upstream.)',
     eq:'w = (q<sub>2</sub> − q<sub>1</sub>) / (k<sub>2</sub> − k<sub>1</sub>)', answer:SW_W, rel:0.01,
     traps:[{id:'tr_swWsign', v:-SW_W, lab:'Lost the shockwave direction sign', msg:'Flow drops into the queue, so the wave moves upstream: negative.'},
            {id:'tr_swWk', v:(SW.q2 - SW.q1) / SW.k2, lab:'Divided by one density instead of the density change', msg:'Use the change in density across the wave.'}],
     hint:'(1200 − 1800) / (100 − 30).'},
    {type:'num', key:'tr_swL', title:'Queue length', unit:'km',
     prompt:'If the crash takes 15 minutes to clear, how long is the queue by then?',
     eq:'L = |w| × t', answer:SW_L, rel:0.01,
     traps:[{id:'tr_swLmin', v:Math.abs(SW_W) * SW.t, lab:'Multiplied km/h by minutes', msg:'Convert 15 minutes to 0.25 h.'}],
     hint:'8.57 km/h × 0.25 h.'},
    {type:'choice', key:'tr_swMsg', title:'Warn the drivers',
     prompt:'Where should the variable message sign warning drivers be?',
     options:[
      {t:'Upstream of where the queue tail will reach', r:'ok', msg:'Right. Drivers must be warned before they meet the stopped traffic.'},
      {t:'Right at the crash site', r:'bad', lab:'Placed the queue warning at the incident', msg:'By then drivers are already in the queue. The danger is at its tail.'},
      {t:'Downstream of the crash', r:'bad', lab:'Placed the queue warning downstream', msg:'Downstream drivers are past the problem.'}]}],
   debrief:`The queue tail moves upstream at ${f1(Math.abs(SW_W))} km/h, reaching ${f1(SW_L)} km in 15 minutes. The warning sign goes on ${Math.ceil(SW_L + 0.5)} km back.`},

  // ===== 2. Speed and sight distance =====
  {id:4, ch:'spd', art:'speedtrap', name:'Two kinds of average', tag:'Field study',
   tagline:'Time-mean vs space-mean speed',
   brief:`Residents say cars race through a school zone. You set up a ${SP.d} m speed trap and time five cars: ${SP.t.join(', ')} s.`,
   facts:[[`${SP.d} m`,'trap length'],['5','vehicles'],[`${SP.t.join(' · ')} s`,'travel times']],
   steps:[
    {type:'num', key:'tr_spTms', title:'Time-mean speed', unit:'km/h',
     prompt:'What is the time-mean speed (average of the spot speeds)?',
     eq:'TMS = Σ(d/t<sub>i</sub>) / n', answer:SP_TMS, rel:0.005,
     traps:[{id:'tr_spTmsms', v:SP_TMS / 3.6, lab:'Left speeds in m/s when km/h was asked', msg:'Multiply m/s by 3.6.'}],
     hint:'Speeds: 90, 80, 72, 100, 90 km/h.'},
    {type:'num', key:'tr_spSms', title:'Space-mean speed', unit:'km/h',
     prompt:'What is the space-mean speed (total distance / total time)?',
     eq:'SMS = n d / Σt<sub>i</sub>', answer:SP_SMS, rel:0.002,
     traps:[{id:'tr_spSmsT', v:SP_TMS, abs:0.05, lab:'Averaged the spot speeds for space-mean speed', msg:'That’s time-mean speed. Space-mean uses total distance over total time.'}],
     hint:'500 m / 21.1 s.'},
    {type:'choice', key:'tr_spWhich', title:'Which is always smaller?',
     prompt:'Which statement is true in general?',
     options:[
      {t:'Space-mean speed is less than or equal to time-mean speed', r:'ok', msg:'Right. SMS is a harmonic mean, weighted toward slower cars that stay longer on the section.'},
      {t:'Space-mean speed is always greater', r:'bad', lab:'Reversed the TMS–SMS relationship', msg:'Slow vehicles occupy the road longer, so SMS ≤ TMS.'},
      {t:'They are always equal', r:'bad', lab:'Thought TMS and SMS are always equal', msg:'Only if every vehicle has the same speed.'}]}],
   debrief:`TMS ${f1(SP_TMS)} km/h, SMS ${f1(SP_SMS)} km/h, in a 40 km/h school zone. The residents are right. Speed humps and a camera go on the list.`},

  {id:5, ch:'spd', art:'ssd', name:'Can they stop in time?', tag:'Calculation',
   tagline:'Reaction plus braking',
   brief:`The ring road design speed is ${SSD.V} km/h. Use AASHTO values: perception-reaction time ${SSD.t} s and deceleration ${SSD.a} m/s². One section runs down a ${SSD.G * 100}% grade.`,
   facts:[[`${SSD.V} km/h`,'design speed'],[`${SSD.t} s`,'reaction time'],[`${SSD.a} m/s²`,'deceleration']],
   steps:[
    {type:'num', key:'tr_ssdR', title:'Reaction distance', unit:'m',
     prompt:'How far does a car travel before the driver even touches the brake?',
     eq:'d<sub>r</sub> = 0.278 V t', answer:SSD_R, rel:0.01,
     traps:[{id:'tr_ssdRkmh', v:SSD.V * SSD.t, lab:'Used km/h directly in the reaction distance', msg:'Convert km/h to m/s with 0.278.'}],
     hint:'0.278 × 100 × 2.5.'},
    {type:'num', key:'tr_ssd0', title:'SSD on the level', unit:'m',
     prompt:'What is the total stopping sight distance on level road?',
     eq:'SSD = 0.278 V t + V² / (254 (a/g))', answer:SSD_0, rel:0.01,
     traps:[{id:'tr_ssd0b', v:SSD_B, lab:'Left out the reaction distance', msg:'Add the distance covered during reaction.'}],
     hint:'a/g = 3.4 / 9.81 = 0.347.'},
    {type:'num', key:'tr_ssdDn', title:'SSD on the downgrade', unit:'m',
     prompt:'What is the stopping sight distance on the 4% downgrade?',
     eq:'SSD = 0.278 V t + V² / (254 (a/g − G))', answer:SSD_DN, rel:0.01,
     traps:[{id:'tr_ssdDnUp', v:SSD_R + SSD.V ** 2 / (254 * (SSD.a / 9.81 + SSD.G)), lab:'Treated a downgrade as an upgrade', msg:'Going downhill, gravity works against the brakes: subtract G.'}],
     hint:'0.347 − 0.04 = 0.307.'}],
   debrief:`${fmt(SSD_0)} m on the level and ${fmt(SSD_DN)} m downhill. Every crest and curve on the ring road must give drivers at least that much view.`},

  {id:6, ch:'spd', art:'skid', name:'Skid marks don’t lie', tag:'Investigation',
   tagline:'Reconstruct a crash',
   brief:`The police ask for help. A car left ${SK.d} m of skid marks on level asphalt (f = ${SK.f}) before hitting a barrier. From the damage, it was still doing about ${SK.vf} km/h at impact. The limit is ${SK.lim} km/h.`,
   facts:[[`${SK.d} m`,'skid length'],[`f = ${SK.f}`,'friction'],[`${SK.vf} km/h`,'impact speed']],
   steps:[
    {type:'num', key:'tr_skV', title:'Speed at start of skid', unit:'km/h',
     prompt:'How fast was the car going when it started skidding?',
     eq:'V<sub>0</sub>² = V<sub>f</sub>² + 254 f d', answer:SK_V, rel:0.01,
     traps:[{id:'tr_skV0', v:Math.sqrt(254 * SK.f * SK.d), lab:'Ignored the impact speed in skid analysis', msg:'The car didn’t stop on its own. Add the impact speed.'},
            {id:'tr_skVns', v:SK.vf ** 2 + 254 * SK.f * SK.d, lab:'Forgot to take the square root', msg:'The formula gives V². Take the root.'}],
     hint:'20² + 254 × 0.6 × 30 = 4972.'},
    {type:'choice', key:'tr_skVerdict', title:'Your report',
     prompt:'What can you tell the police?',
     options:[
      {t:'At least about 70 km/h, over the 60 limit, and that’s a lower bound', r:'ok', msg:'Right. Any braking before the skid marks started means the true speed was higher.'},
      {t:'Within the limit, since it hit at 20 km/h', r:'bad', lab:'Judged speed by the impact speed', msg:'The question is the speed before braking.'},
      {t:'Exactly 70.5 km/h, beyond doubt', r:'mid', lab:'Overstated the precision of a skid estimate', msg:'Friction is uncertain, and reaction time before the skid isn’t counted. Report it as a minimum.'}]}],
   debrief:`At least ${fmt(SK_V)} km/h at the start of the skid: over the limit. The report goes to the police.`},

  // ===== 3. Traffic signals =====
  {id:7, ch:'sig', art:'counts', name:'The busiest fifteen minutes', tag:'Field study',
   tagline:'Peak hour factor',
   brief:`A new signal is planned at the ring road and Al Salam Street. Your 15-minute counts for the peak hour on the main approach are ${PH.c.join(', ')} vehicles.`,
   facts:[[PH.c.join(' · '),'15-min counts'],[`${fmt(PH_V)}`,'hourly volume'],['PHF','peak hour factor']],
   steps:[
    {type:'num', key:'tr_phF', title:'Peak hour factor', unit:'(–)',
     prompt:'What is the peak hour factor?',
     eq:'PHF = V / (4 × V<sub>15,max</sub>)', answer:PH_F, abs:0.002,
     traps:[{id:'tr_phFinv', v:1 / PH_F, abs:0.002, lab:'Inverted the peak hour factor', msg:'PHF is never more than 1: hourly volume over four times the peak 15 minutes.'}],
     hint:'1660 / (4 × 460).'},
    {type:'num', key:'tr_phFR', title:'Design flow rate', unit:'veh/h',
     prompt:'What flow rate should the signal be designed for?',
     eq:'v = V / PHF', answer:PH_FR, rel:0.01,
     traps:[{id:'tr_phFRv', v:PH_V, lab:'Designed for the hourly volume, not the peak flow rate', msg:'Design for the busiest 15 minutes: V / PHF.'}],
     hint:'Same as 4 × 460.'}],
   debrief:`PHF = ${f2(PH_F)}, so design for ${fmt(PH_FR)} veh/h. If you used the plain hourly volume, queues would spill back every peak.`},

  {id:8, ch:'sig', art:'signal', name:'Webster’s cycle', tag:'Design',
   tagline:'Set the cycle and split the green',
   brief:`The junction has three phases with critical flow ratios ${WB.y.join(', ')}. Total lost time is ${WB.L} s per cycle.`,
   facts:[[WB.y.join(' · '),'critical y'],[`${WB.L} s`,'lost time L'],['Webster','optimum cycle']],
   steps:[
    {type:'num', key:'tr_wbC', title:'Optimum cycle length', unit:'s',
     prompt:'What is Webster’s optimum cycle length?',
     eq:'C<sub>0</sub> = (1.5 L + 5) / (1 − Y)', answer:WB_C, rel:0.01,
     traps:[{id:'tr_wbCnl', v:(WB.L + 5) / (1 - WB_Y), lab:'Forgot the 1.5 factor on lost time in Webster’s formula', msg:'Webster uses 1.5L + 5.'}],
     hint:'Y = 0.60.'},
    {type:'num', key:'tr_wbG1', title:'Green for phase 1', unit:'s',
     prompt:'How much effective green does phase 1 get?',
     eq:'g<sub>1</sub> = (C − L) y<sub>1</sub> / Y', answer:WB_G1, rel:0.01,
     traps:[{id:'tr_wbG1eq', v:(WB_C - WB.L) / 3, lab:'Split green equally instead of by flow ratio', msg:'Give green in proportion to each phase’s critical y.'},
            {id:'tr_wbG1C', v:WB_C * WB.y[0] / WB_Y, lab:'Split the whole cycle instead of the effective green', msg:'Take the lost time out first: C − L.'}],
     hint:'45.5 s of green to share.'},
    {type:'choice', key:'tr_wbOver', title:'Y approaching 1',
     prompt:'Next year, growth pushes Y to 0.95. What happens to Webster’s cycle?',
     options:[
      {t:'It shoots up toward infinity: the junction is near saturation', r:'ok', msg:'Right. As Y → 1 there’s no spare capacity left; time to add lanes or grade-separate.'},
      {t:'It drops, because more flow needs shorter cycles', r:'bad', lab:'Thought higher flow ratio shortens the cycle', msg:'1 − Y gets small, so C₀ gets huge.'},
      {t:'Nothing, Webster doesn’t depend on flows', r:'bad', lab:'Ignored flows in Webster’s formula', msg:'Y is the sum of the critical flow ratios.'}]}],
   debrief:`A ${fmt(WB_C)} s cycle, with ${f1(WB_G1)} s of green for the busiest phase. The controller is programmed for the opening.`},

  {id:9, ch:'sig', art:'yellow', name:'The dilemma zone', tag:'Safety',
   tagline:'Yellow and all-red times',
   brief:`Drivers complain they get caught between stopping and going. Approach speed ${YL.v} km/h, reaction ${YL.t} s, deceleration ${YL.a} m/s², level approach. The junction is ${YL.W} m wide and cars are ${YL.Lv} m long.`,
   facts:[[`${YL.v} km/h`,'approach speed'],[`${YL.a} m/s²`,'deceleration'],[`${YL.W} m`,'junction width']],
   steps:[
    {type:'num', key:'tr_ylY', title:'Yellow interval', unit:'s',
     prompt:'How long should the yellow be?',
     eq:'Y = t + v / (2a)', answer:YL_Y, rel:0.01,
     traps:[{id:'tr_ylYkmh', v:YL.t + YL.v / (2 * YL.a), lab:'Used km/h in the yellow interval formula', msg:'Convert 60 km/h to 16.7 m/s.'}],
     hint:'16.67 / 6.1 = 2.73 s.'},
    {type:'num', key:'tr_ylAR', title:'All-red interval', unit:'s',
     prompt:'How long should the all-red be, so a car entering on yellow clears the junction?',
     eq:'AR = (W + L) / v', answer:YL_AR, rel:0.01,
     traps:[{id:'tr_ylARw', v:YL.W / YL_VS, lab:'Left vehicle length out of the all-red clearance', msg:'The whole car must clear: W + L.'}],
     hint:'26 m / 16.67 m/s.'}],
   debrief:`${f1(YL_Y)} s of yellow and ${f1(YL_AR)} s all-red. The old 3 s yellow was too short, which is why drivers felt trapped.`},

  // ===== 4. Capacity and queues =====
  {id:10, ch:'cap', art:'freeway', name:'Trucks count double', tag:'Calculation',
   tagline:'Convert to passenger cars',
   brief:`The ring road has ${FW.N} lanes each way. The peak-hour volume is ${fmt(FW.V)} veh/h with PHF ${FW.phf}, and ${FW.PT * 100}% are trucks, each equal to ${FW.ET} passenger cars on this terrain.`,
   facts:[[`${fmt(FW.V)} veh/h`,'volume'],[`${FW.PT * 100}% trucks`,`E_T = ${FW.ET}`],[`${FW.N} lanes`,`PHF ${FW.phf}`]],
   steps:[
    {type:'num', key:'tr_fwF', title:'Heavy-vehicle factor', unit:'(–)',
     prompt:'What is the heavy-vehicle adjustment factor?',
     eq:'f<sub>HV</sub> = 1 / (1 + P<sub>T</sub>(E<sub>T</sub> − 1))', answer:FW_FHV, abs:0.001,
     traps:[{id:'tr_fwFinv', v:1 + FW.PT * (FW.ET - 1), abs:0.001, lab:'Inverted the heavy-vehicle factor', msg:'f_HV is below 1: it’s 1 over (1 + P_T(E_T − 1)).'}],
     hint:'1 / (1 + 0.1 × 1).'},
    {type:'num', key:'tr_fwVp', title:'Flow rate per lane', unit:'pc/h/ln',
     prompt:'What is the equivalent passenger-car flow rate per lane?',
     eq:'v<sub>p</sub> = V / (PHF × N × f<sub>HV</sub>)', answer:FW_VP, rel:0.01,
     traps:[{id:'tr_fwVpnf', v:FW.V / (FW.phf * FW.N), lab:'Left out the heavy-vehicle adjustment', msg:'Trucks take more space. Divide by f_HV.'},
            {id:'tr_fwVpN', v:FW.V / (FW.phf * FW_FHV), lab:'Forgot to divide flow by the number of lanes', msg:'Per lane: divide by N = 3.'}],
     hint:'4000 / (0.92 × 3 × 0.909).'}],
   debrief:`${fmt(FW_VP)} pc/h/ln, against a capacity of about 2,400. Comfortable for now.`},

  {id:11, ch:'cap', art:'los', name:'Grading the road', tag:'Concepts',
   tagline:'Density and level of service',
   brief:`The city council wants a simple grade for the ring road. Average passenger-car speed at the ${fmt(FW_VP)} pc/h/ln flow is ${FW.S} km/h. LOS limits (pc/km/ln): A ≤ 7, B ≤ 11, C ≤ 16, D ≤ 22, E ≤ 28.`,
   facts:[[`${fmt(FW_VP)} pc/h/ln`,'flow rate'],[`${FW.S} km/h`,'speed'],['A … F','level of service']],
   steps:[
    {type:'num', key:'tr_losD', title:'Density', unit:'pc/km/ln',
     prompt:'What is the density?',
     eq:'D = v<sub>p</sub> / S', answer:FW_D, rel:0.01,
     traps:[{id:'tr_losDx', v:FW_VP * FW.S, lab:'Multiplied flow by speed to get density', msg:'D = v_p / S.'}],
     hint:'1594 / 105.'},
    {type:'choice', key:'tr_losG', title:'The grade',
     prompt:'What level of service is that?',
     options:[
      {t:'LOS C', r:'ok', msg:'Right. 15.2 sits between 11 and 16.'},
      {t:'LOS B', r:'bad', lab:'Read the LOS threshold one band too high', msg:'B ends at 11 pc/km/ln.'},
      {t:'LOS D', r:'bad', lab:'Read the LOS threshold one band too low', msg:'D starts above 16.'}]},
    {type:'match', key:'tr_losMatch', title:'What drivers feel',
     prompt:'Match each level of service to what drivers experience.',
     choices:['A','C','E','F'],
     items:[
      {t:'Free flow, drivers pick any speed and lane', ans:'A'},
      {t:'Noticeable restrictions when changing lanes', ans:'C'},
      {t:'At capacity, any disturbance causes waves', ans:'E'},
      {t:'Breakdown: stop-and-go queues', ans:'F'}],
     okMsg:'All matched.',
     lab:'Mismatched LOS descriptions'}],
   debrief:`${f1(FW_D)} pc/km/ln: LOS C. The council gets a good grade, with a note that growth will push it to D within a few years.`},

  {id:12, ch:'cap', art:'toll', name:'Rush at the toll plaza', tag:'Queuing',
   tagline:'Deterministic queue',
   brief:`At 7:00 the toll plaza gets ${fmt(TB.l1)} veh/h for ${TB.t1 * 60} minutes, then ${TB.l2} veh/h. The booths can serve ${TB.mu} veh/h.`,
   facts:[[`${fmt(TB.l1)} → ${TB.l2} veh/h`,'arrivals'],[`${TB.mu} veh/h`,'service rate'],['D/D/1','queue model']],
   steps:[
    {type:'num', key:'tr_tbQ', title:'Longest queue', unit:'veh',
     prompt:'What is the longest queue, at 7:30?',
     eq:'Q = (λ<sub>1</sub> − μ) t<sub>1</sub>', answer:TB_Q, rel:0.01,
     traps:[{id:'tr_tbQl', v:TB.l1 * TB.t1, lab:'Counted all arrivals instead of the excess over service', msg:'The booths are serving cars the whole time. Only the excess queues.'}],
     hint:'(1200 − 900) × 0.5 h.'},
    {type:'num', key:'tr_tbT', title:'Queue clears at', unit:'h after 7:00',
     prompt:'How many hours after 7:00 does the queue clear?',
     eq:'t = t<sub>1</sub> + Q / (μ − λ<sub>2</sub>)', answer:TB_T, abs:0.005,
     traps:[{id:'tr_tbTmu', v:TB.t1 + TB_Q / TB.mu, abs:0.005, lab:'Ignored new arrivals while the queue clears', msg:'Cars keep arriving at 600 veh/h. The queue shrinks at 900 − 600.'}],
     hint:'150 / 300 = 0.5 h more.'},
    {type:'num', key:'tr_tbDel', title:'Total delay', unit:'veh·h',
     prompt:'What is the total delay to all vehicles?',
     eq:'area of the queue triangle = ½ Q<sub>max</sub> t<sub>clear</sub>', answer:TB_DEL, rel:0.01,
     traps:[{id:'tr_tbDelr', v:TB_Q * TB_T, lab:'Used the rectangle instead of the triangle for queue delay', msg:'The queue grows and shrinks: take half the rectangle.'}],
     hint:'½ × 150 × 1.0.'}],
   debrief:`A ${fmt(TB_Q)}-car queue at 7:30, gone by ${7 + Math.floor(TB_T)}:${String(Math.round(TB_T % 1 * 60)).padStart(2, '0')}, costing ${fmt(TB_DEL)} vehicle-hours. One more booth would solve it.`},

  // ===== 5. Geometric design =====
  {id:13, ch:'geo', art:'sightline', name:'The wall on the bend', tag:'Design',
   tagline:'Horizontal sight line',
   brief:`A new sound wall is planned on the inside of a ${HS.R} m radius curve. Drivers need ${HS.S} m of stopping sight distance. Yousef asks how far back from the lane centreline the wall must sit.`,
   facts:[[`R = ${HS.R} m`,'curve radius'],[`${HS.S} m`,'SSD needed'],['M','middle ordinate']],
   steps:[
    {type:'num', key:'tr_hsAng', title:'Half-angle of the sight line', unit:'°',
     prompt:'What is the angle 90·S / (π R), in degrees?',
     eq:'θ = 90 S / (π R)  (degrees)', answer:90 * HS.S / (Math.PI * HS.R), rel:0.005,
     traps:[{id:'tr_hsAngR', v:HS.S / (2 * HS.R), abs:0.002, lab:'Gave the sight-line angle in radians', msg:'The formula as written gives degrees.'}],
     hint:'90 × 180 / (π × 300).'},
    {type:'num', key:'tr_hsM', title:'Middle ordinate', unit:'m',
     prompt:'What clearance M is needed from the lane centre to the wall?',
     eq:'M = R (1 − cos θ)', answer:HS_M, rel:0.01,
     traps:[{id:'tr_hsMs', v:HS.R * Math.sin(90 * HS.S / (Math.PI * HS.R) * D2R), lab:'Used sine instead of (1 − cos) for the middle ordinate', msg:'M is the sag of the chord: R(1 − cos θ).'}],
     hint:'cos 17.19° = 0.955.'},
    {type:'choice', key:'tr_hsFix', title:'Not enough room',
     prompt:'The land is only 9 m wide. What’s the best fix?',
     options:[
      {t:'Lower the curve’s speed limit so the needed SSD falls', r:'ok', msg:'Right. Less speed, less SSD, smaller M. Flattening the curve also works, at higher cost.'},
      {t:'Build the wall anyway and add a warning sign', r:'bad', lab:'Accepted a sight-distance deficiency with a sign', msg:'A sign doesn’t give drivers the view they need to stop.'},
      {t:'Make the wall taller', r:'bad', lab:'Thought wall height fixes horizontal sight distance', msg:'Taller blocks even more of the view.'}]}],
   debrief:`The wall must be ${f1(HS_M)} m from the lane centre. With only 9 m available, the curve gets a lower advisory speed.`},

  {id:14, ch:'geo', art:'crest', name:'Over the hill', tag:'Design',
   tagline:'Crest curve for stopping sight',
   brief:`A ring road bridge creates a crest where a +${CR.g1}% grade meets a ${CR.g2}% grade. The curve must give ${CR.S} m of stopping sight distance (driver eye 1.08 m, object 0.6 m).`,
   facts:[[`+${CR.g1}% → ${CR.g2}%`,'grades'],[`${CR.S} m`,'SSD'],['L = AS²/658','when S < L']],
   steps:[
    {type:'num', key:'tr_crA', title:'Grade change A', unit:'%',
     prompt:'What is the algebraic difference in grades?',
     eq:'A = |g<sub>1</sub> − g<sub>2</sub>|', answer:CR_A, abs:0.01,
     traps:[{id:'tr_crAsum', v:Math.abs(CR.g1 + CR.g2), abs:0.01, lab:'Added the grades instead of subtracting', msg:'A = |g₁ − g₂| = |3 − (−2)|.'}],
     hint:'3 − (−2).'},
    {type:'num', key:'tr_crL', title:'Minimum curve length', unit:'m',
     prompt:'What minimum length of crest curve is needed?',
     eq:'L = A S² / 658', answer:CR_L, rel:0.01,
     traps:[{id:'tr_crLsag', v:CR_A * CR.S ** 2 / (120 + 3.5 * CR.S), lab:'Used the sag headlight formula for a crest curve', msg:'Crests are governed by line of sight over the hump: A S² / 658.'}],
     hint:'5 × 180² / 658.'},
    {type:'choice', key:'tr_crCheck', title:'Check the assumption',
     prompt:'The formula assumed S < L. Is it valid?',
     options:[
      {t:'Yes: L = 246 m is longer than S = 180 m', r:'ok', msg:'Right. The assumption holds.'},
      {t:'No: you must always use the S > L formula on crests', r:'bad', lab:'Misapplied the S > L crest formula', msg:'Use whichever case matches the result.'},
      {t:'It doesn’t matter which formula you use', r:'bad', lab:'Ignored the S < L assumption check', msg:'The two cases give different lengths. Always check.'}]}],
   debrief:`A crest curve of at least ${fmt(CR_L)} m, rounded up to 250 m in the drawings.`},

  {id:15, ch:'geo', art:'sag', name:'Down in the dip', tag:'Design',
   tagline:'Sag curve by headlight sight distance',
   brief:`Under the bridge, the road dips: a ${SG.g1}% grade meets a +${SG.g2}% grade. At night, the headlights must light up ${SG.S} m of road.`,
   facts:[[`${SG.g1}% → +${SG.g2}%`,'grades'],[`${SG.S} m`,'SSD'],['headlights','the night-time limit']],
   steps:[
    {type:'num', key:'tr_sgL', title:'Minimum sag length', unit:'m',
     prompt:'What minimum length of sag curve is needed for headlight sight distance?',
     eq:'L = A S² / (120 + 3.5 S)', answer:SG_L, rel:0.01,
     traps:[{id:'tr_sgLcr', v:SG_A * SG.S ** 2 / 658, lab:'Used the crest formula for a sag curve', msg:'Sags are governed by how far the headlights reach: A S² / (120 + 3.5 S).'}],
     hint:'A = 5. 120 + 3.5 × 180 = 750.'},
    {type:'multi', key:'tr_sgCrit', title:'What else matters in a sag?',
     prompt:'Besides headlights, what controls the design of sag curves? Select all that apply.',
     options:[
      {t:'Rider comfort from vertical acceleration', ok:true},
      {t:'Drainage at the low point', ok:true},
      {t:'Clearance under the bridge above', ok:true},
      {t:'Line of sight over the hump', ok:false, lab:'Confused crest sight controls with sag'}],
     okMsg:'Right. Comfort, drainage and overhead clearance; there’s no hump to see over.',
     missLab:'Missed a sag curve design control',
     hint:'Think about what happens at the bottom of a dip.'}],
   debrief:`A sag curve of at least ${fmt(SG_L)} m, with drains at the low point and enough clearance under the bridge.`},

  // ===== 6. Planning and pavements =====
  {id:16, ch:'plan', art:'zones', name:'Where will they go?', tag:'Planning',
   tagline:'Trip generation and the gravity model',
   brief:`A new housing zone of ${TG.hh} households is planned, averaging ${TG.per} people and ${TG.car} cars each. The city’s model: trips/household/day = 0.8 + 1.2 × persons + 0.6 × cars. Two job centres attract ${TG.A.join(' and ')} trips and are ${TG.t.join(' and ')} minutes away; friction falls with 1/t².`,
   facts:[[`${TG.hh}`,'households'],[`${TG.A.join(' / ')}`,'attractions'],[`${TG.t.join(' / ')} min`,'travel times']],
   steps:[
    {type:'num', key:'tr_tgP', title:'Trips produced', unit:'trips/d',
     prompt:'How many trips does the new zone produce per day?',
     eq:'P = households × (0.8 + 1.2·persons + 0.6·cars)', answer:TG_P, rel:0.01,
     traps:[{id:'tr_tgP1', v:TG_HH, abs:0.01, lab:'Gave trips per household, not for the whole zone', msg:'Multiply by 500 households.'}],
     hint:'0.8 + 4.8 + 0.9 = 6.5 per household.'},
    {type:'num', key:'tr_tgT1', title:'Trips to the nearer centre', unit:'trips/d',
     prompt:'Using the gravity model, how many go to the nearer job centre?',
     eq:'T<sub>1</sub> = P × A<sub>1</sub>F<sub>1</sub> / ΣA<sub>j</sub>F<sub>j</sub>', answer:TG_T1, rel:0.01,
     traps:[{id:'tr_tgT1a', v:TG_P * TG.A[0] / (TG.A[0] + TG.A[1]), lab:'Split trips by attractions only, ignoring travel time', msg:'The gravity model weights each destination by its friction: A × F.'}],
     hint:'A·F: 2000/100 = 20 and 3000/400 = 7.5.'}],
   debrief:`${fmt(TG_P)} trips a day, ${fmt(TG_T1)} of them to the nearer centre even though it has fewer jobs. Distance wins. That link gets widened first.`},

  {id:17, ch:'plan', art:'axle', name:'The fourth power', tag:'Pavements',
   tagline:'Why one truck = thousands of cars',
   brief:`The port access road carries ${ES.n} trucks a day each way (${ES.n * 2} in total), and each has an ${ES.s} kN steering axle and a ${ES.r} kN rear single axle. The standard axle is ${ES.std} kN. Design for ${ES.yrs} years, ${ES.dir * 100}% in the design direction.`,
   facts:[[`${ES.s} + ${ES.r} kN`,'axle loads'],[`${ES.std} kN`,'standard axle'],[`${ES.yrs} years`,'design life']],
   steps:[
    {type:'num', key:'tr_esTF', title:'Truck factor', unit:'ESAL/truck',
     prompt:'How many equivalent standard axles does one truck apply?',
     eq:'TF = Σ (P / 80)⁴', answer:ES_TF, rel:0.01,
     traps:[{id:'tr_esTFlin', v:ES.s / ES.std + ES.r / ES.std, lab:'Used a linear load ratio instead of the fourth power', msg:'Damage grows with the fourth power of axle load.'}],
     hint:'(50/80)⁴ + (120/80)⁴.'},
    {type:'num', key:'tr_esN', title:'Design ESALs', unit:'million',
     prompt:'How many ESALs will the design lane carry over 20 years?',
     eq:'N = trucks/d × 365 × years × D × TF', answer:ES_N, rel:0.01,
     traps:[{id:'tr_esNd', v:ES_N / ES.dir, lab:'Forgot the directional split for ESALs', msg:'Only half the trucks use the design direction.'}],
     hint:'800 × 365 × 20 × 0.5 × 5.215, then ÷ 10⁶.'},
    {type:'choice', key:'tr_esOver', title:'Overloading',
     prompt:'A trucker overloads the rear axle by 10%, to 132 kN. Roughly how much more damage does that axle do?',
     options:[
      {t:'About 46% more', r:'ok', msg:'Right. 1.1⁴ = 1.46. Small overloads cost a lot of pavement.'},
      {t:'About 10% more', r:'bad', lab:'Assumed pavement damage is linear in load', msg:'Damage follows the fourth power: 1.1⁴.'},
      {t:'About 21% more', r:'bad', lab:'Used a square law for pavement damage', msg:'Close in spirit, but the law is fourth power.'}]}],
   debrief:`${f2(ES_TF)} ESALs per truck and ${f1(ES_N)} million over 20 years. Weigh stations go on the port road.`},

  {id:18, ch:'plan', art:'layers', name:'Building the layers', tag:'Finale',
   tagline:'Structural number check',
   brief:`For those ESALs, the design needs a structural number of ${PV.req}. The proposed section: ${PV.D[0]} in asphalt (a = ${PV.a[0]}), ${PV.D[1]} in granular base (a = ${PV.a[1]}, m = ${PV.m[1]}) and ${PV.D[2]} in subbase (a = ${PV.a[2]}, m = ${PV.m[2]}).`,
   facts:[[`SN ${PV.req}`,'required'],[PV.D.join(' / ') + ' in','layer thicknesses'],[PV.a.join(' / '),'layer coefficients']],
   steps:[
    {type:'num', key:'tr_pvSN', title:'Structural number provided', unit:'(–)',
     prompt:'What structural number does the proposed section provide?',
     eq:'SN = a<sub>1</sub>D<sub>1</sub> + a<sub>2</sub>D<sub>2</sub>m<sub>2</sub> + a<sub>3</sub>D<sub>3</sub>m<sub>3</sub>', answer:PV_SN, abs:0.005,
     traps:[{id:'tr_pvSNm', v:PV.a.reduce((s, a, i) => s + a * PV.D[i], 0), abs:0.005, lab:'Left out the drainage coefficients', msg:'Multiply the base and subbase terms by their drainage coefficients m.'}],
     hint:'1.76 + 1.12 + 0.99.'},
    {type:'num', key:'tr_pvAdd', title:'Extra asphalt needed', unit:'in',
     prompt:'How much thicker must the asphalt be to reach SN 4.2?',
     eq:'ΔD<sub>1</sub> = (SN<sub>req</sub> − SN) / a<sub>1</sub>', answer:PV_ADD, abs:0.005,
     traps:[{id:'tr_pvAddx', v:(PV.req - PV_SN) * PV.a[0], abs:0.005, lab:'Multiplied instead of dividing by the layer coefficient', msg:'Each inch of asphalt adds 0.44 to SN, so divide.'}],
     hint:'0.33 / 0.44.'},
    {type:'choice', key:'tr_pvAlt', title:'Asphalt is expensive',
     prompt:'Yousef asks for a cheaper way to reach SN 4.2. What could you propose?',
     options:[
      {t:'Thicken the granular base instead, if the cost per unit of SN is lower', r:'ok', msg:'Right. Compare the cost per unit SN of each layer, within minimum-thickness rules.'},
      {t:'Remove the subbase and keep the asphalt the same', r:'bad', lab:'Reduced structure on an already deficient section', msg:'That lowers SN further.'},
      {t:'Ignore the shortfall; 3.87 is close enough', r:'bad', lab:'Accepted a structural number below requirement', msg:'An under-designed pavement fails early under heavy trucks.'}]}],
   debrief:`SN ${f2(PV_SN)} falls short. About ${f2(PV_ADD)} in more asphalt, or a thicker base, does the job. The port road is built to last. Yousef: “Good season. The ring road’s in safe hands.”`},
];

// ---- Pictures ----
const arrow = (x1, y1, x2, y2, col = 'var(--hot)', w = 3) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>
    <path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.4)} ${y2 - h * Math.sin(a - 0.4)} L${x2 - h * Math.cos(a + 0.4)} ${y2 - h * Math.sin(a + 0.4)} Z" fill="${col}"/>`;
};
const car = (x, y, col = 'var(--cold)') => `<rect x="${x}" y="${y}" width="22" height="10" rx="3" fill="${col}"/>`;
const truck = (x, y) => `<rect x="${x}" y="${y - 4}" width="40" height="14" rx="2" fill="var(--hot)"/>`;
const lanes = (y0, n, x0 = 10, x1 = 350) => Array.from({length:n + 1}, (_, i) => `<line x1="${x0}" y1="${y0 + i * 22}" x2="${x1}" y2="${y0 + i * 22}" stroke="var(--line)" ${i && i < n ? 'stroke-dasharray="10 8"' : 'stroke-width="2"'}/>`).join('');
const axes = (x0, y0, w, h, xl, yl) => `<line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0}" stroke="var(--ink)"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - h}" stroke="var(--ink)"/><text x="${x0 + w - 40}" y="${y0 + 14}" class="svgmuted">${xl}</text><text x="${x0 + 4}" y="${y0 - h + 2}" class="svgmuted">${yl}</text>`;

const ART = {
  road(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Cars on a lane over a loop detector">
    ${lanes(50, 2)}${[20, 75, 130, 185, 240, 295].map(x => car(x, 56)).join('')}${[40, 120, 220].map(x => car(x, 78, 'var(--muted)')).join('')}
    <rect x="160" y="52" width="30" height="18" fill="none" stroke="var(--hot)" stroke-width="2" stroke-dasharray="3 2"/><text x="146" y="44" class="svgmuted">loop detector</text>
    ${arrow(140, 120, 220, 120, 'var(--ink)', 2)}<text x="150" y="140" class="svgmuted">s = 1000 / k</text></svg>`; },
  greenshields(){ const X = k => 40 + k * 2.4, Y = q => 130 - q / 30;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Greenshields flow-density parabola">
    ${axes(40, 130, 300, 120, 'k (veh/km)', 'q')}<path d="M${Array.from({length:41}, (_, i) => { const k = i * 3; return `${X(k)} ${Y(GS.vf * k * (1 - k / GS.kj))}`; }).join(' L')}" fill="none" stroke="var(--hot)" stroke-width="3"/>
    <circle cx="${X(60)}" cy="${Y(GS_QM)}" r="5" fill="var(--cold)"/><text x="${X(60) - 24}" y="${Y(GS_QM) - 8}" class="svgtext">capacity</text>
    <circle cx="${X(40)}" cy="${Y(GS_Q)}" r="4" fill="var(--ink)"/><circle cx="${X(80)}" cy="${Y(GS_Q)}" r="4" fill="var(--ink)"/><text x="${X(80) + 8}" y="${Y(GS_Q) + 4}" class="svgmuted">congested</text></svg>`; },
  shock(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Queue behind a crash with a shockwave moving upstream">
    ${lanes(50, 2)}${[20, 70, 120].map(x => car(x, 56)).join('')}${[170, 194, 218, 242, 266].map(x => car(x, 56, 'var(--muted)')).join('')}${[170, 194, 218, 242, 266].map(x => car(x, 78, 'var(--muted)')).join('')}
    <path d="M300 74 l12 -14 l12 14 l-12 14 Z" fill="var(--hot)"/><text x="294" y="110" class="svgtext">crash</text>
    ${arrow(166, 120, 100, 120, 'var(--hot)', 3)}<text x="60" y="140" class="svgmuted">shockwave moves upstream</text></svg>`; },
  speedtrap(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Speed trap between two lines">
    ${lanes(60, 1)}<line x1="80" y1="50" x2="80" y2="92" stroke="var(--hot)" stroke-width="3"/><line x1="280" y1="50" x2="280" y2="92" stroke="var(--hot)" stroke-width="3"/>
    ${car(140, 66)}${arrow(84, 110, 276, 110, 'var(--ink)', 2)}<text x="160" y="128" class="svgtext">100 m</text>
    <text x="40" y="30" class="svgmuted">SCHOOL ZONE 40</text><circle cx="320" cy="34" r="14" fill="none" stroke="var(--hot)" stroke-width="3"/><text x="310" y="39" class="svgtext">40</text></svg>`; },
  ssd(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Reaction and braking distance">
    <line x1="10" y1="100" x2="350" y2="100" stroke="var(--ink)" stroke-width="2"/>${car(14, 88)}
    <rect x="40" y="110" width="100" height="10" fill="var(--cold)" opacity="0.6"/><rect x="140" y="110" width="170" height="10" fill="var(--hot)" opacity="0.6"/>
    <text x="54" y="138" class="svgmuted">reaction</text><text x="200" y="138" class="svgmuted">braking</text>
    <path d="M318 100 v-20 l12 6 l-12 6" fill="var(--hot)" stroke="var(--ink)"/><text x="120" y="60" class="svgtext">SSD = d_r + d_b</text></svg>`; },
  skid(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Skid marks ending at a barrier">
    <line x1="10" y1="110" x2="350" y2="110" stroke="var(--line)"/><path d="M40 82 L280 82 M40 98 L280 98" stroke="var(--ink)" stroke-width="4" opacity="0.7"/>
    ${car(270, 84)}<rect x="300" y="60" width="12" height="60" fill="var(--hot)"/>${arrow(40, 130, 276, 130, 'var(--muted)', 2)}<text x="140" y="146" class="svgmuted">30 m of skid</text>
    <text x="40" y="60" class="svgtext">f = 0.6</text></svg>`; },
  counts(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Bar chart of fifteen-minute counts">
    ${axes(40, 130, 290, 120, 'time', 'veh / 15 min')}${PH.c.map((c, i) => `<rect x="${60 + i * 66}" y="${130 - c / 4}" width="46" height="${c / 4}" fill="${c === PH_MAX ? 'var(--hot)' : 'var(--cold)'}" opacity="0.8"/><text x="${66 + i * 66}" y="${124 - c / 4}" class="svgmuted">${c}</text>`).join('')}</svg>`; },
  signal(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Signal phases on a cycle bar">
    <rect x="20" y="20" width="36" height="96" rx="8" fill="var(--ink)"/>${['var(--hot)', '#e0b000', 'var(--cold)'].map((c, i) => `<circle cx="38" cy="${40 + i * 28}" r="10" fill="${c}"/>`).join('')}
    ${(() => { let x = 80; return WB.y.map((y, i) => { const w = 240 * y / WB_Y * (WB_C - WB.L) / WB_C, s = `<rect x="${x}" y="60" width="${w}" height="26" fill="var(--cold)" opacity="${0.9 - i * 0.25}"/><text x="${x + 4}" y="78" class="svgtext">φ${i + 1}</text><rect x="${x + w}" y="60" width="${240 * 4 / WB_C}" height="26" fill="var(--muted)" opacity="0.5"/>`; x += w + 240 * 4 / WB_C; return s; }).join(''); })()}
    <text x="140" y="110" class="svgmuted">one cycle, C₀</text></svg>`; },
  yellow(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Car approaching a junction on yellow">
    ${lanes(60, 1, 10, 200)}<rect x="200" y="20" width="80" height="110" fill="var(--hot-soft)"/>${lanes(60, 1, 280, 350)}
    ${car(130, 66)}<circle cx="190" cy="40" r="8" fill="#e0b000"/>${arrow(200, 110, 280, 110, 'var(--ink)', 2)}<text x="224" y="128" class="svgmuted">W = 20 m</text>
    <text x="30" y="40" class="svgtext">stop or go?</text></svg>`; },
  freeway(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Three-lane freeway with trucks">
    ${lanes(30, 3)}${car(20, 36)}${truck(80, 40)}${car(150, 36)}${car(220, 36)}${car(40, 58)}${car(120, 58)}${truck(200, 62)}${car(290, 58)}${car(60, 80)}${car(170, 80)}${car(260, 80)}
    <text x="40" y="130" class="svgmuted">1 truck ≈ 2 passenger cars</text></svg>`; },
  los(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Level of service scale">
    ${['A', 'B', 'C', 'D', 'E', 'F'].map((l, i) => `<rect x="${20 + i * 54}" y="50" width="50" height="40" fill="${i < 2 ? 'var(--cold)' : i < 4 ? 'var(--hot-soft)' : 'var(--hot)'}" opacity="${i === 2 ? 1 : 0.6}" stroke="${i === 2 ? 'var(--ink)' : 'none'}" stroke-width="2"/><text x="${40 + i * 54}" y="76" class="svgtext">${l}</text>`).join('')}
    ${[7, 11, 16, 22, 28].map((d, i) => `<text x="${64 + i * 54}" y="106" class="svgmuted">${d}</text>`).join('')}<text x="110" y="130" class="svgmuted">density, pc/km/ln</text></svg>`; },
  toll(){ const X = t => 40 + t * 260, Y = n => 130 - n / 12;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Cumulative arrivals and departures at a toll plaza">
    ${axes(40, 130, 300, 120, 'time (h)', 'cumulative veh')}
    <path d="M${X(0)} ${Y(0)} L${X(0.5)} ${Y(600)} L${X(1.1)} ${Y(960)}" fill="none" stroke="var(--hot)" stroke-width="3"/><path d="M${X(0)} ${Y(0)} L${X(1)} ${Y(900)} L${X(1.1)} ${Y(960)}" fill="none" stroke="var(--cold)" stroke-width="3"/>
    <text x="${X(0.3)}" y="${Y(600) - 6}" class="svgmuted">arrivals</text><text x="${X(0.6)}" y="${Y(450) + 18}" class="svgmuted">departures</text></svg>`; },
  sightline(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Sight line across the inside of a curve">
    <path d="M20 140 A260 260 0 0 1 340 140" fill="none" stroke="var(--ink)" stroke-width="16" opacity="0.3"/><path d="M20 140 A260 260 0 0 1 340 140" fill="none" stroke="var(--ink)" stroke-dasharray="8 6"/>
    <line x1="70" y1="78" x2="290" y2="78" stroke="var(--hot)" stroke-width="2" stroke-dasharray="4 3"/><line x1="180" y1="44" x2="180" y2="78" stroke="var(--cold)" stroke-width="3"/><text x="186" y="66" class="svgtext">M</text>
    <rect x="130" y="92" width="100" height="8" fill="var(--muted)"/><text x="140" y="118" class="svgmuted">sound wall</text></svg>`; },
  crest(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Crest vertical curve with sight line">
    <path d="M10 110 L120 70 Q180 48 240 74 L350 118" fill="none" stroke="var(--ink)" stroke-width="4"/>${car(40, 90)}<path d="M330 112 v-10" stroke="var(--hot)" stroke-width="4"/>
    <line x1="56" y1="84" x2="330" y2="104" stroke="var(--hot)" stroke-dasharray="4 3"/><text x="140" y="30" class="svgtext">+3% → −2%</text><text x="150" y="140" class="svgmuted">L = AS² / 658</text></svg>`; },
  sag(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Sag curve with headlight beam">
    <path d="M10 40 L120 90 Q180 116 240 92 L350 50" fill="none" stroke="var(--ink)" stroke-width="4"/>${car(70, 60)}
    <path d="M92 66 L260 100 L250 70 Z" fill="#e0b000" opacity="0.35"/><rect x="100" y="10" width="160" height="12" fill="var(--muted)" opacity="0.5"/><text x="150" y="36" class="svgmuted">bridge</text><text x="140" y="140" class="svgmuted">headlights light the road</text></svg>`; },
  zones(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Trips from a zone to two job centres">
    <circle cx="60" cy="80" r="30" fill="var(--hot-soft)" stroke="var(--ink)"/><text x="40" y="84" class="svgtext">homes</text>
    <rect x="200" y="20" width="60" height="40" fill="var(--cold)" opacity="0.6"/><text x="206" y="44" class="svgtext">jobs 1</text><rect x="280" y="96" width="70" height="44" fill="var(--cold)" opacity="0.6"/><text x="290" y="122" class="svgtext">jobs 2</text>
    ${arrow(90, 70, 196, 42, 'var(--hot)', 5)}${arrow(90, 90, 276, 116, 'var(--hot)', 2)}<text x="120" y="40" class="svgmuted">10 min</text><text x="160" y="128" class="svgmuted">20 min</text></svg>`; },
  axle(){ return `<svg viewBox="0 0 360 150" role="img" aria-label="Truck with axle loads">
    <rect x="70" y="40" width="190" height="50" fill="var(--hot-soft)" stroke="var(--ink)"/><rect x="260" y="54" width="50" height="36" fill="var(--hot)" opacity="0.6" stroke="var(--ink)"/>
    <circle cx="290" cy="98" r="12" fill="var(--ink)"/><circle cx="110" cy="98" r="12" fill="var(--ink)"/><line x1="10" y1="110" x2="350" y2="110" stroke="var(--line)"/>
    ${arrow(290, 116, 290, 140, 'var(--cold)', 2)}${arrow(110, 116, 110, 140, 'var(--hot)', 4)}<text x="300" y="138" class="svgmuted">50 kN</text><text x="120" y="138" class="svgtext">120 kN</text>
    <text x="110" y="30" class="svgtext">damage ∝ load⁴</text></svg>`; },
  layers(){ const L = [['asphalt', 'var(--ink)', 0.8, 24], ['base', 'var(--hot-soft)', 1, 36], ['subbase', 'var(--muted)', 0.4, 40], ['subgrade', 'var(--line)', 0.3, 30]]; let y = 14;
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Pavement layers">
    ${L.map(([n, c, o, h]) => { const s = `<rect x="40" y="${y}" width="220" height="${h}" fill="${c}" opacity="${o}"/><text x="270" y="${y + h / 2 + 4}" class="svgmuted">${n}</text>`; y += h; return s; }).join('')}</svg>`; },
};

// ==== EXTENSION LEVELS START ====
{
// ---- Extra levels (19–36): three more per chapter ----
const fx = (v, d = 2) => (+v).toFixed(d);
const HW = {q:1800, k:30};
const GS = {v1:80, k1:20, v2:40, k2:60};
const GS_b = (GS.v1 - GS.v2) / (GS.k2 - GS.k1), GS_vf = GS.v1 + GS_b * GS.k1, GS_kj = GS_vf / GS_b, GS_q = GS_vf * GS_kj / 4;
const SD = {V:90, t:2.5, f:0.35, G:0.04};
const SD_r = 0.278 * SD.V * SD.t, SD_b = SD.V ** 2 / (254 * (SD.f - SD.G)), SD_bl = SD.V ** 2 / (254 * SD.f);
const SPD = [52, 55, 58, 60, 61, 63, 64, 66, 70, 75];
const SPD_m = SPD.reduce((a, b) => a + b, 0) / SPD.length, SPD_s = Math.sqrt(SPD.reduce((s, x) => s + (x - SPD_m) ** 2, 0) / (SPD.length - 1));
const PED = {W:18, Sp:1.2, N:10};
const PED_w = PED.W / PED.Sp, PED_G = 3.2 + PED_w + 0.27 * PED.N;
const UD = {C:90, g:40, X:0.8};
const UD_gC = UD.g / UD.C, UD_d = 0.5 * UD.C * (1 - UD_gC) ** 2 / (1 - Math.min(1, UD.X) * UD_gC);
const LC = {D:3000, c1:1800, T:1, c2:4000};
const LC_Q = (LC.D - LC.c1) * LC.T, LC_tc = LC_Q / (LC.c2 - LC.D), LC_del = 0.5 * LC_Q * (LC.T + LC_tc);
const DH = {AADT:40000, K:0.10, D:0.6, PHF:0.92, fHV:0.95, cap:1800};
const DH_v = DH.AADT * DH.K * DH.D, DH_vp = DH_v / (DH.PHF * DH.fHV);
const MQ = {lam:300, mu:360};
const MQ_r = MQ.lam / MQ.mu, MQ_Lq = MQ_r ** 2 / (1 - MQ_r), MQ_Wq = MQ_Lq / MQ.lam * 3600;
const RM = {V:100, e:0.08, f:0.12, R2:300};
const RM_R = RM.V ** 2 / (127 * (RM.e + RM.f)), RM_V = Math.sqrt(127 * (RM.e + RM.f) * RM.R2);
const RO = {w:3.6, n:1, e:8, d:0.5, nc:2};
const RO_L = RO.w * RO.n * RO.e / RO.d, RO_t = RO.nc / RO.e * RO_L;
const KV = {K:52, g1:3, g2:-2};
const KV_A = Math.abs(KV.g2 - KV.g1), KV_L = KV.K * KV_A, KV_x = KV.g1 * KV_L / KV_A;
const LG = {Uc:-1.2, Ub:-2.0, T:5000};
const LG_pc = Math.exp(LG.Uc) / (Math.exp(LG.Uc) + Math.exp(LG.Ub));
const ES = {N0:0.5, g:0.03, n:20};                                         // million ESAL in year 1
const ES_GF = ((1 + ES.g) ** ES.n - 1) / ES.g;
const BC = {B:12, i:0.06, n:20, C:100};                                     // M/yr, -, yr, M
const BC_PA = (1 - (1 + BC.i) ** -BC.n) / BC.i;

LEVELS.push(
  // ===== Traffic flow =====
  {id:19, ch:'flow', art:'road', name:'Headway and spacing', tag:'Calculation',
   tagline:'Time gaps and space gaps',
   brief:`On the inner ring road, loop detectors report ${HW.q} veh/h per lane at a density of ${HW.k} veh/km per lane. Yousef wants the gaps between cars.`,
   facts:[[`${HW.q} veh/h/ln`,'flow'],[`${HW.k} veh/km/ln`,'density']],
   steps:[
    {type:'num', key:'tr2_hwh', title:'Average headway', unit:'s',
     prompt:'What is the average time headway?', eq:'h = 3600 / q', answer:3600 / HW.q, rel:0.01,
     traps:[{id:'tr2_hwhq', v:HW.q / 3600, lab:'Inverted the headway formula', msg:'Headway is seconds per vehicle: 3600/q.'}],
     hint:'3600 / 1800.'},
    {type:'num', key:'tr2_hws', title:'Average spacing', unit:'m',
     prompt:'What is the average spacing between front bumpers?', eq:'s = 1000 / k', answer:1000 / HW.k, rel:0.01,
     traps:[{id:'tr2_hwskm', v:1 / HW.k, lab:'Gave spacing in km when metres were asked', msg:'1000/k gives metres.'}],
     hint:'1000 / 30.'},
    {type:'num', key:'tr2_hwv', title:'Space-mean speed', unit:'km/h',
     prompt:'What is the space-mean speed?', eq:'v = q / k = s / h', answer:HW.q / HW.k, rel:0.01,
     traps:[{id:'tr2_hwvx', v:HW.q * HW.k, lab:'Multiplied flow by density instead of dividing', msg:'q = k v, so v = q/k.'}],
     hint:'1800 / 30.'}],
   debrief:`Cars are ${3600 / HW.q} s and ${fx(1000 / HW.k, 1)} m apart at ${HW.q / HW.k} km/h. q = k v ties them all together.`},

  {id:20, ch:'flow', art:'greenshields', name:'Calibrate the model', tag:'Model',
   tagline:'Two observations fix the line',
   brief:`Yousef’s team observed the ring road at two times: ${GS.v1} km/h at ${GS.k1} veh/km, and ${GS.v2} km/h at ${GS.k2} veh/km. Fit a Greenshields line through them.`,
   facts:[[`${GS.v1} km/h at ${GS.k1}`,'observation 1'],[`${GS.v2} km/h at ${GS.k2}`,'observation 2']],
   steps:[
    {type:'num', key:'tr2_gsvf', title:'Free-flow speed', unit:'km/h',
     prompt:'What is the free-flow speed v<sub>f</sub>?', eq:'v = v<sub>f</sub> − (v<sub>f</sub>/k<sub>j</sub>) k', answer:GS_vf, rel:0.01,
     traps:[{id:'tr2_gsvmax', v:GS.v1, lab:'Took the highest observed speed as free-flow speed', msg:'Extend the line to zero density.'}],
     hint:'Slope = (80 − 40)/(20 − 60) = −1.'},
    {type:'num', key:'tr2_gskj', title:'Jam density', unit:'veh/km',
     prompt:'What is the jam density k<sub>j</sub>?', eq:'k<sub>j</sub> = v<sub>f</sub> / |slope|', answer:GS_kj, rel:0.01,
     traps:[{id:'tr2_gskmax', v:GS.k2, lab:'Took the highest observed density as jam density', msg:'Extend the line to zero speed.'}],
     hint:'Where the line meets v = 0.'},
    {type:'num', key:'tr2_gsq', title:'Capacity', unit:'veh/h',
     prompt:'What is the capacity per lane?', eq:'q<sub>max</sub> = v<sub>f</sub> k<sub>j</sub> / 4', answer:GS_q, rel:0.01,
     traps:[{id:'tr2_gsq2', v:GS_vf * GS_kj / 2, lab:'Divided by 2 instead of 4 for Greenshields capacity', msg:'Capacity is at half v<sub>f</sub> and half k<sub>j</sub>: v<sub>f</sub>k<sub>j</sub>/4.'}],
     hint:'100 × 100 / 4.'}],
   debrief:`v<sub>f</sub> = ${GS_vf} km/h, k<sub>j</sub> = ${GS_kj} veh/km, capacity ${fmt(GS_q)} veh/h. Two good observations calibrate the whole model.`},

  {id:21, ch:'flow', art:'shock', name:'Reading the fundamental diagram', tag:'Concepts',
   tagline:'Congested or free?',
   brief:'A council member asks why the same flow can mean a smooth drive or a jam. Yousef asks you to explain.',
   facts:[['q = k v','fundamental relation']],
   steps:[
    {type:'choice', key:'tr2_fdsame', title:'Same flow, two states',
     prompt:'A detector reads 1500 veh/h. Which is true?',
     options:[{t:'It could be light, fast traffic or dense, slow traffic', r:'ok', msg:'Right. Every flow below capacity has two densities.'},
      {t:'It must be free-flowing', r:'bad', lab:'Thought a flow value fixes the traffic state', msg:'Flow alone can’t tell free from congested.'},
      {t:'It must be congested', r:'bad', lab:'Thought a flow value fixes the traffic state', msg:'You need speed or density as well.'}]},
    {type:'match', key:'tr2_fdmatch', title:'Where on the curve?',
     prompt:'Match each situation to its part of the flow–density curve.', choices:['Uncongested branch','Capacity','Congested branch'],
     items:[{t:'3 a.m., few cars, high speed', ans:'Uncongested branch'},{t:'Maximum throughput', ans:'Capacity'},{t:'Stop-and-go at rush hour', ans:'Congested branch'}],
     okMsg:'Right.', lab:'Misplaced traffic states on the fundamental diagram'},
    {type:'multi', key:'tr2_fdtrue', title:'True statements',
     prompt:'Which are true?',
     options:[{t:'At jam density, flow is zero', ok:true},{t:'At zero density, flow is zero', ok:true},{t:'Speed is highest at capacity', ok:false, lab:'Thought speed peaks at capacity'},{t:'Shockwaves form where two traffic states meet', ok:true}],
     okMsg:'Right. Speed is highest at low density; flow peaks in the middle.', missLab:'Missed facts about the fundamental diagram'}],
   debrief:'Flow peaks at medium density. Below it, traffic is free; above it, congested. Measure speed or density to know which.'},

  // ===== Speed and sight distance =====
  {id:22, ch:'spd', art:'ssd', name:'Stopping on the downgrade', tag:'Calculation',
   tagline:'Grades change braking distance',
   brief:`The new off-ramp descends at ${SD.G * 100}% toward a junction. Design speed ${SD.V} km/h, reaction time ${SD.t} s, friction (deceleration ratio) ${SD.f}.`,
   facts:[[`${SD.V} km/h`,'speed'],[`${SD.t} s`,'reaction'],[`${SD.f}`,'f'],[`−${SD.G * 100}%`,'grade']],
   steps:[
    {type:'num', key:'tr2_sdr', title:'Reaction distance', unit:'m',
     prompt:'How far does a car travel during the reaction time?', eq:'d<sub>r</sub> = 0.278 V t', answer:SD_r, rel:0.01,
     traps:[{id:'tr2_sdrkm', v:SD.V * SD.t, lab:'Used km/h without converting to m/s', msg:'Multiply by 0.278 to turn km/h into m/s.'}],
     hint:'0.278 × 90 × 2.5.'},
    {type:'num', key:'tr2_sdb', title:'Braking distance', unit:'m',
     prompt:'What is the braking distance on the downgrade?', eq:'d<sub>b</sub> = V² / (254 (f − G))', answer:SD_b, rel:0.01,
     traps:[{id:'tr2_sdbup', v:SD.V ** 2 / (254 * (SD.f + SD.G)), lab:'Added the grade on a downhill', msg:'Downhill, gravity works against braking: use f − G.'},
            {id:'tr2_sdblev', v:SD_bl, lab:'Ignored the grade in braking distance', msg:'Include the −4% grade.'}],
     hint:'8100 / (254 × 0.31).'},
    {type:'num', key:'tr2_sdt', title:'Stopping sight distance', unit:'m',
     prompt:'What stopping sight distance is needed?', eq:'SSD = d<sub>r</sub> + d<sub>b</sub>', answer:SD_r + SD_b, rel:0.01,
     traps:[{id:'tr2_sdtb', v:SD_b, lab:'Left out reaction distance', msg:'Add the distance travelled before braking starts.'}],
     hint:'Add the two.'}],
   debrief:`On the downgrade, SSD is ${fx(SD_r + SD_b, 0)} m versus ${fx(SD_r + SD_bl, 0)} m on the level. Downgrades need longer sight lines.`},

  {id:23, ch:'spd', art:'road', name:'Setting the speed limit', tag:'Field study',
   tagline:'The 85th percentile',
   brief:`A radar spot-speed study on a new link road recorded these speeds (km/h): ${SPD.join(', ')}.`,
   facts:[[`${SPD.length}`,'vehicles'],[`${Math.min(...SPD)}–${Math.max(...SPD)} km/h`,'range']],
   steps:[
    {type:'num', key:'tr2_spm', title:'Mean speed', unit:'km/h',
     prompt:'What is the mean spot speed?', eq:'x̄ = Σx / n', answer:SPD_m, rel:0.005,
     traps:[{id:'tr2_spmed', v:(SPD[4] + SPD[5]) / 2, lab:'Gave the median instead of the mean', msg:'The mean is the sum divided by the count.'}],
     hint:'Sum = 624.'},
    {type:'num', key:'tr2_sps', title:'Standard deviation', unit:'km/h',
     prompt:'What is the sample standard deviation?', eq:'s = √(Σ(x − x̄)² / (n − 1))', answer:SPD_s, rel:0.01,
     traps:[{id:'tr2_spsn', v:Math.sqrt(SPD.reduce((s, x) => s + (x - SPD_m) ** 2, 0) / SPD.length), lab:'Divided by n instead of n − 1 for a sample', msg:'A sample standard deviation uses n − 1.'}],
     hint:'Σ(x − x̄)² = 422.4.'},
    {type:'num', key:'tr2_sp85', title:'85th percentile speed', unit:'km/h',
     prompt:'Assuming a normal distribution, estimate the 85th percentile speed.', eq:'V<sub>85</sub> ≈ x̄ + 1.04 s', answer:SPD_m + 1.04 * SPD_s, rel:0.01,
     traps:[{id:'tr2_sp85m', v:SPD_m - 1.04 * SPD_s, lab:'Subtracted the deviation for the 85th percentile', msg:'The 85th percentile is above the mean.'}],
     hint:'62.4 + 1.04 s.'}],
   debrief:`Mean ${fx(SPD_m, 1)} km/h, V<sub>85</sub> ≈ ${fx(SPD_m + 1.04 * SPD_s, 0)} km/h. Limits are often set near V<sub>85</sub>, rounded to the nearest 10.`},

  {id:24, ch:'spd', art:'ssd', name:'Which speed is which?', tag:'Concepts',
   tagline:'Design, operating, posted',
   brief:'A journalist is writing about speeding on the ring road and keeps mixing up speed terms. Yousef asks you to set the record straight.',
   facts:[['V<sub>85</sub>','operating speed']],
   steps:[
    {type:'match', key:'tr2_spdmatch', title:'Match the term',
     prompt:'Match each speed to its meaning.', choices:['Design speed','Operating speed','Posted speed'],
     items:[{t:'Chosen to set curve radius and sight distance', ans:'Design speed'},{t:'The speed most drivers actually choose (often V<sub>85</sub>)', ans:'Operating speed'},{t:'The legal limit on the sign', ans:'Posted speed'}],
     okMsg:'Right.', lab:'Mixed up design, operating and posted speeds'},
    {type:'choice', key:'tr2_spdgap', title:'Too fast for the sign',
     prompt:'Most drivers go 20 km/h over the posted limit on a wide, straight road. What usually works best?',
     options:[{t:'Redesign cues (narrower lanes, trees, crossings) so the road feels slower', r:'ok', msg:'Right. Drivers respond to road design more than signs.'},
      {t:'Lower the limit further', r:'bad', lab:'Thought lower limits alone slow drivers', msg:'If the road feels fast, a lower sign changes little.'},
      {t:'Do nothing', r:'bad', lab:'Ignored a speeding problem', msg:'A big gap between design and limit is a safety issue.'}]},
    {type:'multi', key:'tr2_spdsafe', title:'Speed and safety',
     prompt:'Which are true?',
     options:[{t:'Crash severity rises steeply with speed', ok:true},{t:'Large speed differences between cars raise crash risk', ok:true},{t:'Braking distance grows with speed squared', ok:true},{t:'Higher speed limits always reduce crashes', ok:false, lab:'Thought higher limits reduce crashes'}],
     okMsg:'Right.', missLab:'Missed facts about speed and safety'}],
   debrief:'Design speed shapes the road, operating speed is what drivers do, posted speed is the law. Good design brings them together.'},

  // ===== Signals =====
  {id:25, ch:'sig', art:'signal', name:'Time to cross', tag:'Safety',
   tagline:'Pedestrian minimum green',
   brief:`The new junction has an ${PED.W} m crosswalk. Pedestrians walk at ${PED.Sp} m/s, and up to ${PED.N} people cross per cycle on a 3 m wide crosswalk.`,
   facts:[[`${PED.W} m`,'crossing length'],[`${PED.Sp} m/s`,'walking speed'],[`${PED.N}`,'pedestrians per cycle']],
   steps:[
    {type:'num', key:'tr2_pdw', title:'Walking time', unit:'s',
     prompt:'How long does it take to walk across?', eq:'t = L / S<sub>p</sub>', answer:PED_w, rel:0.01,
     traps:[{id:'tr2_pdwx', v:PED.W * PED.Sp, lab:'Multiplied length by speed for time', msg:'Time = distance ÷ speed.'}],
     hint:'18 / 1.2.'},
    {type:'num', key:'tr2_pdG', title:'Minimum pedestrian green', unit:'s',
     prompt:'What minimum green time is needed?', eq:'G<sub>p</sub> = 3.2 + L/S<sub>p</sub> + 0.27 N<sub>ped</sub>', answer:PED_G, rel:0.01,
     traps:[{id:'tr2_pdGw', v:PED_w, lab:'Left out start-up time and platoon time', msg:'Add 3.2 s start-up and time for the group to step off.'}],
     hint:'3.2 + 15 + 2.7.'},
    {type:'choice', key:'tr2_pdslow', title:'Older pedestrians',
     prompt:'The crossing is beside a hospital. What should change?',
     options:[{t:'Use a slower walking speed, such as 0.9–1.0 m/s', r:'ok', msg:'Right. Older and disabled pedestrians walk slower.'},
      {t:'Nothing; 1.2 m/s works for everyone', r:'bad', lab:'Ignored slower pedestrians in signal timing', msg:'1.2 m/s leaves slower walkers stranded.'},
      {t:'Remove the crossing', r:'bad', lab:'Removed a pedestrian crossing instead of adjusting timing', msg:'People will still cross; give them time.'}]}],
   debrief:`Pedestrians need at least ${fx(PED_G, 1)} s of green. Near hospitals and schools, use a slower walking speed.`},

  {id:26, ch:'sig', art:'signal', name:'How long do drivers wait?', tag:'Calculation',
   tagline:'Uniform delay and level of service',
   brief:`At a signalised approach, the cycle is ${UD.C} s, effective green ${UD.g} s, and the volume-to-capacity ratio X = ${UD.X}.`,
   facts:[[`${UD.C} s`,'cycle'],[`${UD.g} s`,'green'],[`${UD.X}`,'X']],
   steps:[
    {type:'num', key:'tr2_udgC', title:'Green ratio', unit:'(no units)',
     prompt:'What is g/C?', eq:'g/C', answer:UD_gC, abs:0.005,
     traps:[{id:'tr2_udgr', v:(UD.C - UD.g) / UD.C, abs:0.005, lab:'Gave the red ratio instead of the green ratio', msg:'Green over cycle.'}],
     hint:'40/90.'},
    {type:'num', key:'tr2_udd', title:'Uniform delay', unit:'s/veh',
     prompt:'What is the uniform control delay?', eq:'d₁ = 0.5C(1 − g/C)² / (1 − X·g/C)', answer:UD_d, rel:0.01,
     traps:[{id:'tr2_udnoX', v:0.5 * UD.C * (1 - UD_gC) ** 2 / (1 - UD_gC), lab:'Left X out of the uniform delay formula', msg:'The denominator is 1 − X·g/C.'}],
     hint:'0.5 × 90 × 0.556² / (1 − 0.8 × 0.444).'},
    {type:'choice', key:'tr2_udLOS', title:'Level of service',
     prompt:'Signal LOS bands: B 10–20 s, C 20–35 s, D 35–55 s. Which LOS is this (ignoring random delay)?',
     options:[{t:'C', r:'ok', msg:'Right. About 21.5 s.'},
      {t:'B', r:'bad', lab:'Misread a level-of-service band', msg:'21.5 s is just above the B limit.'},
      {t:'D', r:'bad', lab:'Misread a level-of-service band', msg:'D starts at 35 s.'}]}],
   debrief:`Uniform delay is ${fx(UD_d, 1)} s per vehicle, LOS C. More green or a shorter cycle would bring it down.`},

  {id:27, ch:'sig', art:'counts', name:'Signal or roundabout?', tag:'Concepts',
   tagline:'Choosing junction control',
   brief:'Residents want a signal at a busy suburban junction. Yousef asks you to lay out the options.',
   facts:[['warrants','tests for a signal']],
   steps:[
    {type:'multi', key:'tr2_srwarr', title:'Signal warrants',
     prompt:'Which conditions can justify (warrant) a traffic signal?',
     options:[{t:'High vehicle volumes over several hours', ok:true},{t:'Heavy pedestrian demand', ok:true},{t:'A record of crashes that signals could prevent', ok:true},{t:'Residents asking for one', ok:false, lab:'Treated a request as a signal warrant'}],
     okMsg:'Right. Requests start the study; data decide it.', missLab:'Missed which conditions warrant a signal'},
    {type:'choice', key:'tr2_srround', title:'Roundabout safety',
     prompt:'Why do modern roundabouts usually have fewer serious crashes than signals?',
     options:[{t:'Lower speeds and no right-angle or head-on conflicts', r:'ok', msg:'Right. Fewer, slower, glancing conflicts.'},
      {t:'Drivers pay more attention to signs', r:'bad', lab:'Gave a behavioural reason instead of the geometric one', msg:'The geometry slows drivers and removes severe conflict types.'},
      {t:'They carry less traffic', r:'bad', lab:'Thought roundabouts are safer because they carry less traffic', msg:'Roundabouts can carry a lot; the safety comes from geometry.'}]},
    {type:'match', key:'tr2_srmatch', title:'Conflict points',
     prompt:'Match each four-leg junction type to its number of vehicle conflict points.', choices:['32','8'],
     items:[{t:'Normal crossroads', ans:'32'},{t:'Single-lane roundabout', ans:'8'}],
     okMsg:'Right. 32 versus 8, and no crossing conflicts at a roundabout.', lab:'Mixed up conflict point counts'}],
   debrief:'Use warrants and data, not requests. Roundabouts cut conflict points from 32 to 8 and lower speeds.'},

  // ===== Capacity and queues =====
  {id:28, ch:'cap', art:'toll', name:'Lane closure for an hour', tag:'Queuing',
   tagline:'Input–output queue',
   brief:`A crash closes one lane for ${LC.T} hour. Demand is ${fmt(LC.D)} veh/h, but the open lane passes only ${fmt(LC.c1)} veh/h. Once cleared, both lanes can discharge ${fmt(LC.c2)} veh/h.`,
   facts:[[`${fmt(LC.D)} veh/h`,'demand'],[`${fmt(LC.c1)} veh/h`,'during closure'],[`${fmt(LC.c2)} veh/h`,'after clearing']],
   steps:[
    {type:'num', key:'tr2_lcQ', title:'Longest queue', unit:'veh',
     prompt:'How many vehicles are queued when the lane reopens?', eq:'Q = (D − c₁) T', answer:LC_Q, rel:0.01,
     traps:[{id:'tr2_lcD', v:LC.D * LC.T, lab:'Took total demand as the queue', msg:'Only the excess over capacity queues.'}],
     hint:'3000 − 1800 for an hour.'},
    {type:'num', key:'tr2_lctc', title:'Time to clear', unit:'h',
     prompt:'How long after reopening until the queue is gone?', eq:'t = Q / (c₂ − D)', answer:LC_tc, rel:0.01,
     traps:[{id:'tr2_lctcc', v:LC_Q / LC.c2, lab:'Divided by full capacity instead of spare capacity', msg:'New arrivals keep coming, so only c₂ − D clears the queue.'}],
     hint:'1200 / 1000.'},
    {type:'num', key:'tr2_lcdel', title:'Total delay', unit:'veh·h',
     prompt:'What is the total delay (area between arrival and departure curves)?', eq:'Delay = ½ Q (T + t)', answer:LC_del, rel:0.01,
     traps:[{id:'tr2_lcdelT', v:0.5 * LC_Q * LC.T, lab:'Counted delay only during the closure', msg:'The queue lasts until it clears: 2.2 h in total.'}],
     hint:'Triangle: ½ × 1200 × 2.2.'}],
   debrief:`${fmt(LC_Q)} vehicles queue, clearing ${fx(LC_tc, 1)} h after reopening, for ${fmt(LC_del)} veh·h of delay. A one-hour closure costs over two hours of queue.`},

  {id:29, ch:'cap', art:'freeway', name:'How many lanes?', tag:'Calculation',
   tagline:'From AADT to lanes',
   brief:`A new radial road is forecast to carry an AADT of ${fmt(DH.AADT)} vehicles. Use K = ${DH.K}, directional split D = ${DH.D}, PHF = ${DH.PHF}, heavy-vehicle factor ${DH.fHV}, and ${fmt(DH.cap)} pc/h/ln at the target level of service.`,
   facts:[[`${fmt(DH.AADT)}`,'AADT'],[`${DH.K} / ${DH.D}`,'K / D'],[`${DH.PHF} / ${DH.fHV}`,'PHF / f<sub>HV</sub>']],
   steps:[
    {type:'num', key:'tr2_dhv', title:'Directional design hour volume', unit:'veh/h',
     prompt:'What is the directional design hour volume?', eq:'DDHV = AADT × K × D', answer:DH_v, rel:0.01,
     traps:[{id:'tr2_dhvnoD', v:DH.AADT * DH.K, lab:'Left out the directional split', msg:'Design for the heavier direction: multiply by D.'}],
     hint:'40 000 × 0.10 × 0.6.'},
    {type:'num', key:'tr2_dhvp', title:'Equivalent flow rate', unit:'pc/h',
     prompt:'What is the peak 15-minute flow rate in passenger cars?', eq:'v<sub>p</sub> = V / (PHF × f<sub>HV</sub>)', answer:DH_vp, rel:0.01,
     traps:[{id:'tr2_dhvpx', v:DH_v * DH.PHF * DH.fHV, lab:'Multiplied by PHF and f<sub>HV</sub> instead of dividing', msg:'Both factors raise the equivalent flow: divide.'}],
     hint:'2400 / (0.92 × 0.95).'},
    {type:'num', key:'tr2_dhN', title:'Lanes needed', unit:'lanes',
     prompt:'How many lanes per direction (round up)?', eq:'N = ⌈v<sub>p</sub> / capacity⌉', answer:Math.ceil(DH_vp / DH.cap), abs:0.01,
     traps:[{id:'tr2_dhNdn', v:Math.floor(DH_vp / DH.cap), abs:0.01, lab:'Rounded the number of lanes down', msg:'Always round lanes up.'}],
     hint:'2746 / 1800.'}],
   debrief:`${fmt(DH_vp)} pc/h needs ${Math.ceil(DH_vp / DH.cap)} lanes per direction. Peaks, trucks and direction all matter.`},

  {id:30, ch:'cap', art:'toll', name:'Random arrivals at the booth', tag:'Queuing',
   tagline:'An M/M/1 queue',
   brief:`A parking garage exit booth serves ${MQ.mu} veh/h on average. Cars arrive randomly at ${MQ.lam} veh/h.`,
   facts:[[`${MQ.lam} veh/h`,'arrival rate λ'],[`${MQ.mu} veh/h`,'service rate μ']],
   steps:[
    {type:'num', key:'tr2_mqr', title:'Utilisation', unit:'(no units)',
     prompt:'What is the traffic intensity ρ?', eq:'ρ = λ / μ', answer:MQ_r, abs:0.005,
     traps:[{id:'tr2_mqrinv', v:MQ.mu / MQ.lam, abs:0.005, lab:'Inverted the traffic intensity', msg:'ρ = λ/μ, which must be below 1 for a stable queue.'}],
     hint:'300/360.'},
    {type:'num', key:'tr2_mqLq', title:'Average queue length', unit:'veh',
     prompt:'How many cars are waiting in the queue on average (not counting the one being served)?', eq:'L<sub>q</sub> = ρ² / (1 − ρ)', answer:MQ_Lq, rel:0.01,
     traps:[{id:'tr2_mqL', v:MQ_r / (1 - MQ_r), lab:'Gave the number in the system instead of in the queue', msg:'ρ/(1 − ρ) includes the car at the booth.'}],
     hint:'0.694 / 0.167.'},
    {type:'num', key:'tr2_mqWq', title:'Average wait', unit:'s',
     prompt:'What is the average waiting time in the queue?', eq:'W<sub>q</sub> = L<sub>q</sub> / λ', answer:MQ_Wq, rel:0.01,
     traps:[{id:'tr2_mqWh', v:MQ_Lq / MQ.lam, lab:'Left the waiting time in hours', msg:'Multiply hours by 3600 for seconds.'}],
     hint:'Little’s law.'}],
   debrief:`At ρ = ${fx(MQ_r)}, about ${fx(MQ_Lq, 1)} cars wait ${fx(MQ_Wq, 0)} s on average. Random arrivals cause queues even below capacity.`},

  // ===== Geometric design =====
  {id:31, ch:'geo', art:'sightline', name:'How tight can the bend be?', tag:'Design',
   tagline:'Minimum radius',
   brief:`The ring road’s design speed is ${RM.V} km/h with maximum superelevation ${RM.e} and side friction ${RM.f}. An old link has a ${RM.R2} m radius.`,
   facts:[[`${RM.V} km/h`,'design speed'],[`${RM.e}`,'e<sub>max</sub>'],[`${RM.f}`,'f']],
   steps:[
    {type:'num', key:'tr2_rmR', title:'Minimum radius', unit:'m',
     prompt:'What is the minimum radius at 100 km/h?', eq:'R = V² / (127 (e + f))', answer:RM_R, rel:0.01,
     traps:[{id:'tr2_rmRf', v:RM.V ** 2 / (127 * RM.f), lab:'Left superelevation out of the radius formula', msg:'Use e + f.'},
            {id:'tr2_rmRg', v:RM.V ** 2 / (9.81 * (RM.e + RM.f)), lab:'Used g with speed in km/h', msg:'With V in km/h, use 127; with m/s, use g.'}],
     hint:'10 000 / (127 × 0.20).'},
    {type:'num', key:'tr2_rmV', title:'Safe speed on the old link', unit:'km/h',
     prompt:'What is the highest design speed for the 300 m curve?', eq:'V = √(127 R (e + f))', answer:RM_V, rel:0.01,
     traps:[{id:'tr2_rmVsq', v:127 * RM.R2 * (RM.e + RM.f), lab:'Forgot the square root', msg:'Take the square root to get speed.'}],
     hint:'√(127 × 300 × 0.2).'},
    {type:'choice', key:'tr2_rmwet', title:'Why not more friction?',
     prompt:'Why do designers use side friction values far below what dry tyres can give?',
     options:[{t:'For comfort and a margin on wet or worn surfaces', r:'ok', msg:'Right. Design f is about comfort, not the limit of grip.'},
      {t:'Friction tests are unreliable', r:'bad', lab:'Gave a testing reason for low design friction', msg:'It’s about comfort and safety margin.'},
      {t:'Higher friction wears tyres', r:'bad', lab:'Gave a tyre-wear reason for low design friction', msg:'The reason is driver comfort and wet-road margin.'}]}],
   debrief:`R<sub>min</sub> = ${fx(RM_R, 0)} m. The 300 m link suits about ${fx(RM_V, 0)} km/h, so sign it down.`},

  {id:32, ch:'geo', art:'sightline', name:'Tilt the road gradually', tag:'Design',
   tagline:'Superelevation runoff',
   brief:`A two-lane road is rotated about its centreline into a curve with ${RO.e}% superelevation. Each lane is ${RO.w} m wide, and the edge may rise relative to the centreline at no more than ${RO.d}% (relative gradient). Normal crown is ${RO.nc}%.`,
   facts:[[`${RO.w} m`,'lane width'],[`${RO.e}%`,'e'],[`${RO.d}%`,'relative gradient'],[`${RO.nc}%`,'normal crown']],
   steps:[
    {type:'num', key:'tr2_roL', title:'Runoff length', unit:'m',
     prompt:'What superelevation runoff length is needed?', eq:'L<sub>r</sub> = w n e / Δ', answer:RO_L, rel:0.01,
     traps:[{id:'tr2_ro2', v:RO.w * 2 * RO.e / RO.d, lab:'Counted both lanes when rotating about the centreline', msg:'Rotating about the centre, each edge moves by one lane width × e.'}],
     hint:'3.6 × 1 × 8 / 0.5.'},
    {type:'num', key:'tr2_rot', title:'Tangent runout', unit:'m',
     prompt:'What tangent runout length removes the 2% adverse crown?', eq:'L<sub>t</sub> = (e<sub>NC</sub> / e) L<sub>r</sub>', answer:RO_t, rel:0.01,
     traps:[{id:'tr2_rotinv', v:RO.e / RO.nc * RO_L, lab:'Inverted the crown ratio', msg:'Runout covers only 2% of rotation, so it is shorter: 2/8 of L<sub>r</sub>.'}],
     hint:'2/8 × 57.6.'},
    {type:'choice', key:'tr2_rowhere', title:'Where does it go?',
     prompt:'Where is the runoff usually placed?',
     options:[{t:'Mostly on the tangent before the curve, partly on the curve (or on the spiral)', r:'ok', msg:'Right. Typically about two thirds on the tangent without spirals.'},
      {t:'Entirely inside the circular curve', r:'bad', lab:'Placed superelevation runoff inside the curve', msg:'Drivers would enter the curve without enough tilt.'},
      {t:'At the end of the curve', r:'bad', lab:'Placed superelevation runoff after the curve', msg:'Superelevation must be in place before the tight part.'}]}],
   debrief:`Runoff ${fx(RO_L, 1)} m plus ${fx(RO_t, 1)} m tangent runout. Tilt gradually so drivers barely notice.`},

  {id:33, ch:'geo', art:'crest', name:'K values for a crest', tag:'Design',
   tagline:'Length from rate of curvature',
   brief:`A crest curve joins grades of +${KV.g1}% and ${KV.g2}%. For the design speed, the minimum K for stopping sight distance is ${KV.K}.`,
   facts:[[`+${KV.g1}% / ${KV.g2}%`,'grades'],[`${KV.K}`,'K (m per %)']],
   steps:[
    {type:'num', key:'tr2_kvL', title:'Curve length', unit:'m',
     prompt:'What is the minimum curve length?', eq:'L = K A', answer:KV_L, rel:0.01,
     traps:[{id:'tr2_kvA', v:KV.K * (KV.g1 + KV.g2), lab:'Added grades with their signs to get A', msg:'A is the algebraic difference: +3 − (−2) = 5.'}],
     hint:'A = 5%.'},
    {type:'num', key:'tr2_kvx', title:'High point', unit:'m',
     prompt:'How far from the start of the curve is the high point?', eq:'x = g₁ L / A', answer:KV_x, rel:0.01,
     traps:[{id:'tr2_kvxm', v:KV_L / 2, lab:'Put the high point at mid-curve for unequal grades', msg:'The high point shifts toward the flatter grade.'}],
     hint:'3 × 260 / 5.'},
    {type:'choice', key:'tr2_kvwhy', title:'What K means',
     prompt:'What does a larger K mean?',
     options:[{t:'A flatter, longer curve with more sight distance', r:'ok', msg:'Right. K is metres of curve per 1% change in grade.'},
      {t:'A sharper curve', r:'bad', lab:'Read a larger K as a sharper curve', msg:'More metres per 1% change means a gentler curve.'},
      {t:'A steeper grade', r:'bad', lab:'Confused K with grade', msg:'K is about curvature, not grade.'}]}],
   debrief:`L = ${KV_L} m with the high point ${fx(KV_x, 0)} m in. K turns sight-distance needs into one handy number.`},

  // ===== Planning and pavements =====
  {id:34, ch:'plan', art:'zones', name:'Car or bus?', tag:'Planning',
   tagline:'A binary logit model',
   brief:`For trips from the new suburb to downtown, the calibrated utilities are U<sub>car</sub> = ${LG.Uc} and U<sub>bus</sub> = ${LG.Ub}. There are ${fmt(LG.T)} peak trips.`,
   facts:[[`${LG.Uc}`,'U<sub>car</sub>'],[`${LG.Ub}`,'U<sub>bus</sub>'],[`${fmt(LG.T)}`,'trips']],
   steps:[
    {type:'num', key:'tr2_lgP', title:'Car share', unit:'(no units)',
     prompt:'What is the probability a traveller drives?', eq:'P<sub>car</sub> = e<sup>U<sub>car</sub></sup> / Σe<sup>U</sup>', answer:LG_pc, abs:0.005,
     traps:[{id:'tr2_lglin', v:LG.Uc / (LG.Uc + LG.Ub), abs:0.005, lab:'Used utilities directly instead of exponentials in the logit', msg:'The logit uses e<sup>U</sup>.'}],
     hint:'e<sup>−1.2</sup> = 0.301, e<sup>−2.0</sup> = 0.135.'},
    {type:'num', key:'tr2_lgB', title:'Bus trips', unit:'trips',
     prompt:'How many trips go by bus?', eq:'T<sub>bus</sub> = T (1 − P<sub>car</sub>)', answer:LG.T * (1 - LG_pc), rel:0.01,
     traps:[{id:'tr2_lgBc', v:LG.T * LG_pc, lab:'Gave car trips instead of bus trips', msg:'Use 1 − P<sub>car</sub>.'}],
     hint:'5000 × (1 − P<sub>car</sub>).'},
    {type:'choice', key:'tr2_lgimp', title:'Raise bus share',
     prompt:'Which change raises bus share most directly in this model?',
     options:[{t:'Anything that raises U<sub>bus</sub>, like shorter travel or wait time', r:'ok', msg:'Right. Shares depend on utility differences.'},
      {t:'Adding more trips', r:'bad', lab:'Thought total trips change mode shares in a logit', msg:'More trips scale both modes equally.'},
      {t:'Renaming the bus service', r:'bad', lab:'Thought branding alone changes the model', msg:'Only changes in the utility variables shift shares.'}]}],
   debrief:`About ${fx(LG_pc * 100, 0)}% drive and ${fmt(LG.T * (1 - LG_pc))} take the bus. Utilities, not totals, set the split.`},

  {id:35, ch:'plan', art:'axle', name:'Twenty years of trucks', tag:'Pavements',
   tagline:'Design ESALs with growth',
   brief:`The ring road’s heavy lane takes ${ES.N0} million ESALs in its first year, growing ${ES.g * 100}% a year. Design life is ${ES.n} years.`,
   facts:[[`${ES.N0} M`,'first-year ESALs'],[`${ES.g * 100}%`,'growth'],[`${ES.n} yr`,'life']],
   steps:[
    {type:'num', key:'tr2_esGF', title:'Growth factor', unit:'(no units)',
     prompt:'What is the total growth factor?', eq:'GF = ((1 + g)ⁿ − 1) / g', answer:ES_GF, rel:0.01,
     traps:[{id:'tr2_esGFn', v:ES.n, lab:'Ignored traffic growth in the design period', msg:'With growth, the factor is larger than the number of years.'},
            {id:'tr2_esGFc', v:(1 + ES.g) ** ES.n, lab:'Used the compound factor instead of the growth series', msg:'That is the final year’s multiplier. Sum all years with ((1 + g)ⁿ − 1)/g.'}],
     hint:'(1.03²⁰ − 1)/0.03.'},
    {type:'num', key:'tr2_esN', title:'Design ESALs', unit:'million',
     prompt:'What is the total design ESAL count?', eq:'N = N₀ × GF', answer:ES.N0 * ES_GF, rel:0.01,
     traps:[{id:'tr2_esNn', v:ES.N0 * ES.n, lab:'Multiplied first-year ESALs by years without growth', msg:'Include growth.'}],
     hint:'0.5 × GF.'},
    {type:'choice', key:'tr2_esover', title:'Overloaded trucks',
     prompt:'A survey finds many trucks 20% over the legal axle load. What does that do to ESALs?',
     options:[{t:'Roughly doubles each one’s damage (1.2⁴ ≈ 2.1)', r:'ok', msg:'Right. The fourth-power law punishes overloads.'},
      {t:'Adds 20% damage', r:'bad', lab:'Treated pavement damage as linear in axle load', msg:'Damage goes with load to about the fourth power.'},
      {t:'No effect', r:'bad', lab:'Ignored overloads in pavement damage', msg:'Overloads are a big share of pavement wear.'}]}],
   debrief:`Design for ${fx(ES.N0 * ES_GF, 1)} million ESALs. Enforcement of axle limits protects the pavement more than thicker layers.`},

  {id:36, ch:'plan', art:'layers', name:'Was the ring road worth it?', tag:'Finale',
   tagline:'Benefit–cost ratio',
   brief:`Finale. The ring road cost ${BC.C} million. It saves travellers about ${BC.B} million a year in time, fuel and crashes over ${BC.n} years. Use a ${BC.i * 100}% discount rate.`,
   facts:[[`${BC.C} M`,'cost'],[`${BC.B} M/yr`,'benefits'],[`${BC.i * 100}%`,'discount rate'],[`${BC.n} yr`,'period']],
   steps:[
    {type:'num', key:'tr2_bcPA', title:'Present worth factor', unit:'(no units)',
     prompt:'What is the uniform-series present worth factor (P/A)?', eq:'P/A = (1 − (1 + i)⁻ⁿ) / i', answer:BC_PA, rel:0.01,
     traps:[{id:'tr2_bcPAn', v:BC.n, lab:'Ignored discounting of future benefits', msg:'Future money is worth less today; the factor is below n.'}],
     hint:'(1 − 1.06⁻²⁰)/0.06.'},
    {type:'num', key:'tr2_bcPV', title:'Present value of benefits', unit:'million',
     prompt:'What is the present value of the benefits?', eq:'PV = B × P/A', answer:BC.B * BC_PA, rel:0.01,
     traps:[{id:'tr2_bcPVn', v:BC.B * BC.n, lab:'Added benefits without discounting', msg:'Discount with the P/A factor.'}],
     hint:'12 × P/A.'},
    {type:'num', key:'tr2_bcR', title:'Benefit–cost ratio', unit:'(no units)',
     prompt:'What is the benefit–cost ratio?', eq:'B/C = PV<sub>benefits</sub> / cost', answer:BC.B * BC_PA / BC.C, rel:0.01,
     traps:[{id:'tr2_bcRinv', v:BC.C / (BC.B * BC_PA), lab:'Inverted the benefit–cost ratio', msg:'Benefits over costs.'}],
     hint:'PV / 100.'}],
   debrief:`B/C ≈ ${fx(BC.B * BC_PA / BC.C)}, so the ring road pays off. You’ve worked the whole system, from traffic flow to economics. Well done.`}
);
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
window.COURSES['transportation'] = {
  id:'transportation', title:'Transportation Engineering', field:'Transportation engineering',
  blurb:'Keep a new city ring road moving: traffic flow and shockwaves, speed studies and stopping distance, signal timing, capacity and queues, curve design, trip planning and pavements.',
  chapters:CHAPTERS, levels:LEVELS, buildSteps, art:ART, labels:{}
};
})();
