import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { wavBase64 } from '../../../claudeSound.js';
import { texBox } from '../../../claudeStage.js';
import { createModelArmy } from '../../../cineArmy.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import * as Camera from '../../../cineCrowdShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { createMount, createRideBeast, ridePath } from '../../../cineRide.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { poseFigure } from '../../../ironFigure.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { gripCocoaMug, makeCocoaMug } from './clip11/mug.js';
import { COURT, solid } from './clip11/sets.js';
import { BASIN, GATE_STOP, PELL, makeSets } from './clip13/sets.js';
import { END, E, FPS, FRAMES, LINES, S, SHOTS } from './clip13/timeline.js';
import { MIX, SOUND } from './clip13/sound.js';

export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX, SOUND };

const { stage, scene, at, light } = await makeSets();
const { PI } = Math;
const { lerp, smoothstep } = T.MathUtils;
const p = (...xyz) => new T.Vector3(...at(...xyz));
const ease = (a,b,t) => smoothstep(t,a,b);
const pulse = (a,b,c,d,t) => ease(a,b,t) * (1 - ease(c,d,t));
const fig = (id, name = id) => K.makeFigure(id, null, { name });
const [pell, emperor, selene, maren, vesper, florin, florinDay, george, tusker, mariner, warden] = await Promise.all([
  fig('pell'), fig('emperor'), fig('consort','selene'), fig('maren'), fig('vesper'), fig('florinNight','florin'),
  fig('florin','florinDay'), fig('george'), fig('tusker'), K.makeFigure('qiMariner', null, { faces: false, name: 'qiMariner' }), K.makeFigure('jinWarden', null, { faces: false, name: 'jinWarden' }), // (2026-12-11, flicker fix: a crowd's template keeps the kit's painted face, faces: false, as clip 1's legion does; the full face rig's two coplanar planes fought on every copy)
]);
const cast = [pell, emperor, selene, vesper, florin, florinDay, george, tusker];
const story = { id:'broken-blocks-1-clip13', title:'一而再，再而三', englishTitle:'Again, and Again',
  noTitle:true, noEndCard:true, english:true, fadeIn:0, fadeOut:0, posterTime:15.42,
  duration:END, fps:FPS, lines:LINES, labels:[] };
const director = await createDirector({ story, stage, cast, audioDir:'cinema-broken-g4' });
function hold(actor, pos, yaw, t, pose = {}) {
  const [x,y,z] = at(...pos);
  return director.still(actor,x,z,yaw,t,{y,...pose});
}

const circlet = maren.head.children.find(o => o.isGroup && Math.abs(o.position.y - .625) < .05);
if (circlet) {
  for (const piece of selene.head.children) if (piece.isGroup && piece.position.y > .50) piece.visible = false;
  selene.head.add(circlet.clone(true));
}
for (const actor of [florin, emperor, vesper, selene, mariner, warden]) {
  for (const object of Object.values(actor.props)) {
    if (object?.parent === actor.handR || object?.parent === actor.handL) object.visible = false;
  }
}
if (pell.props.lantern) pell.props.lantern.visible = false;
const torch = pell.props.torch;
if (torch?.userData.light) torch.userData.light.intensity = 0;
const torchLight = new T.PointLight(0xffa953, 0, 8, 2);
scene.add(torchLight);
const cocoa = makeCocoaMug(0xa75e43), pot = new T.Group();
const brass = solid(0x80572b);
texBox(pot,[.34,.31,.31],[0,.155,0],brass);
texBox(pot,[.37,.04,.34],[0,.32,0],brass);
texBox(pot,[.15,.08,.10],[-.21,.20,.02],brass).rotation.z = -.32;
scene.add(cocoa,pot);
const mugAngle = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-.20);

const actors = { pell, emperor, selene, vesper, florin };
const face = faceScript({ cast:actors, duration:END, cuts:SHOTS.slice(1).map(s=>s.at),
  opening:{pell:'resolve', emperor:'joy', selene:'calm', vesper:'calm', florin:'doubt'},
  beats:[
    {who:'pell', t:E.CATCH, emotion:'resolve', amount:.34},
    {who:'selene', t:S.thinSmile+.20, emotion:'calm', amount:.34},
    {who:'emperor', t:S.uncertainToast+.18, emotion:'doubt', amount:.45},
    {who:'florin', t:E.FLORIN, emotion:'fury', amount:.88},
    {who:'emperor', t:S.coldCup+.30, emotion:'doubt', amount:.37},
  ],
  lines:LINES.filter(l=>l.face).map(l=>({...l,emotion:'fury',amount:.83})),
});
function applyFaces(t,names) {
  for (const n of names) actors[n].updateMatrixWorld(true);
  face.apply(t,names,{headShare:.20});
}
function summit(t) {
  const seated = t >= S.pellWaits;
  const touch = pulse(1.40, E.CATCH-.12, E.CATCH+.16, 3.26,t);
  if (torch) torch.visible = !seated;
  hold(pell,seated ? PELL.wait : PELL.light,seated ? -1.95 : PI/2,t,seated
    ? {sitFloor:.86,sitKnee:1.29,headPitch:.18,armL:[.42,-.17],armR:[.38,.19],elbowL:.58,elbowR:.65,
      lean:.11+.024*Math.sin(t*2.2)}
    : {lean:.26*touch,headPitch:-.13-.12*touch,
      ikR:p(lerp(-79.85,-80.62,touch),lerp(45.15,45.52,touch),-81.35),poleR:[.52,-.69,.1],
      armL:[.25,-.17],elbowL:.52});
  applyFaces(t,['pell']);
  if (torch && !seated) {
    torchLight.position.copy(torch.localToWorld(new T.Vector3(0,.54,0)));
    torchLight.intensity=9.4+.8*Math.sin(t*18);
  }
}

const contingents = [mariner,warden].map(template => createSurfacedArmy(scene,createModelArmy,{
  n:32, figures:[()=>template],faceSets:EXPRESSIONS,weapon:null,
}).army);
function halfTheHosts(t) {
  const settle = ease(S.halfTheHosts,S.twoHosts+1,t);
  contingents.forEach((army,i)=>army.draw(Array.from({length:32},(_,n)=>{
    const row=Math.floor(n/8),col=n%8;
    const [x,y,z]=at((i?40.2:17.9)+(col-3.5)*1.16,4,92.5+1.42*row+2.4*(1-settle));
    return {key:n,x,y,z,yaw:i?.32:-.30,phase:t*9+col*.18+row*.41,stride:.33*(1-settle),expr:'stern'};
  })));
  hold(florinDay,[17.8,4,90.97],-.4,t,{headPitch:.13,lean:.018});
  hold(george,[39.26,4,90.8],.32,t,{headPitch:.06,lean:.04});
  hold(tusker,[41.00,4,91.15],.36,t,{headPitch:.15,lean:.054});
}

const pig = createRideBeast({kind:'pig',size:1.5,name:'florinPig'});
scene.add(pig);
const rod = await createMinecraftSword(florin.handL,'carrot_on_a_stick',{length:.98, hand:'L'});
florin.props.carrot = rod;
const [stopX,,stopZ] = GATE_STOP;
const pigRoute = ridePath([
  [S.onlyFlorin-.60,stopX,116.1],[S.carrot,stopX,99.0],[E.STOP-1.20,stopX,93.7],[E.STOP,stopX,stopZ,{stop:true}],
  [E.SWING,stopX,stopZ,{stop:true}],[21.43,28.47,91.09],[21.84,27.86,91.65],
  [22.28,28.03,92.53],[22.71,28.71,93.28],[24.48,29.07,97.26],
].map(([t,x,z,options])=>{const [wx,,wz]=at(x,0,z); return [t,wx,wz,options];}),{horse:pig,groundAt:()=>4,yaw0:0});
const ride = createMount(pig,florin,keys => { poseFigure(florin,keys); florin.visible=true; });
function rider(t) {
  const state = pigRoute.at(t);
  const hurry = t < E.STOP ? ease(2.2,4.3,state.v) : 0;
  const lower = pulse(E.STOP-.05,E.STOP+.33,E.SWING-.20,E.SWING+.36,t);
  const gesture = pulse(E.FLORIN-.10,E.FLORIN+.28,E.FLORIN+1.04,E.FLORIN+1.60,t);
  const turn = pulse(E.SWING-.10,E.SWING+.34,22.08,22.73,t);
  ride.ride(state,{path:pigRoute,hands:'none',steady:.70-.21*hurry,extra:{
    lean:.11*hurry,
    armL:[1.08+.09*hurry-.75*lower-.15*turn,-.28-.52*turn],elbowL:.43+.24*lower,
    armR:[.32+.88*gesture,.17+.26*gesture],elbowR:.62+.18*gesture,
    headPitch:.14-.09*hurry+.30*lower-.18*gesture, headYaw:-.09*gesture,
  }});
  applyFaces(t,['florin']);
  const fwd = new T.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw))
    .applyAxisAngle(new T.Vector3(0,1,0),.64*turn);
  const up = new T.Vector3(0,1,0), y = fwd.clone().addScaledVector(up,1-.73*lower).normalize();
  const x = y.clone().cross(up).negate().normalize(), z = x.clone().cross(y).normalize();
  const transform=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  rod.quaternion.copy(florin.handL.getWorldQuaternion(new T.Quaternion()).invert().multiply(transform));
}

function court(t) {
  const pale = t < S.onlyFlorin, alone = t >= S.coldCup;
  const toast = pale ? pulse(S.thinSmile,S.thinSmile+.32,S.thinSmile+.77,S.twoHosts+.22,t)
    : pulse(E.TOAST-.23,E.TOAST+.14,E.FLORIN-.05,E.FLORIN+.40,t)*.69;
  hold(emperor,[27.86,14,alone ? 76.91 : 77.47],PI,t,{
    ...(alone ? {sit:true,seat:14.51} : {}),lean:alone ? .13 : .24*(1-.58*toast),
    ikR:p(27.30-.47*toast,alone ? 14.95 : 15.03+.58*toast,alone ? 77.32 : 77.96+.16*toast),
    poleR:[.74,-.60,.08],headPitch:-.11-.09*toast,
  });
  if (pale) hold(selene,COURT.selene,PI,t,{sit:true,seat:14.51,headYaw:.12,headPitch:-.11,armL:[.29,-.11],elbowL:.51});
  if (!alone) hold(vesper,[29.45,14,77.24],PI-.13,t,{lean:.13+.12*toast,headPitch:-.04,armL:[.52,-.19],elbowL:.83});
  applyFaces(t,alone ? ['emperor'] : pale ? ['emperor','selene','vesper'] : ['emperor','vesper']);
  if (pale) selene.face?.set({smile:.18,eyeOpen:.59,browY:-.14,gazeX:-.15});
  if (pale && toast>.30) emperor.face?.set({smile:.85,mouthOpen:.46+.21*Math.sin(t*13),eyeOpen:.5});
  gripCocoaMug(cocoa,emperor,mugAngle);
  if (!alone) {
    pot.visible=true;
    vesper.handL.getWorldPosition(pot.position).add(new T.Vector3(.16,-.16,.12));
  }
}

const actions = {
  summit, pellLights:summit, secondBeacon:summit, thirdBeacon:summit,
  halfTheHosts, thinSmile:court, twoHosts:halfTheHosts,
  onlyFlorin:rider, carrot:rider, pigStops:rider, uncertainToast:court, anotherPrank:rider, pigTurns:rider,
  emptyPlain() {}, coldCup:court, pellWaits:summit,
};
const views = {
  summit:[[-68.6,52.4,-65.0],[-81.5,45.3,-81.5],53,[-69.9,51.8,-66.6],[-81.2,45.3,-81.5],51],
  pellLights:[[-77.7,46.5,-83.7],[-80.25,45.55,-81.51],42,[-77.96,46.52,-83.54],[-80.30,45.53,-81.50],41],
  secondBeacon:[[-64.70,52.2,-59.0],[-81.5,47.2,-81.5],55,[-66.48,53.25,-61.6],[-81.5,48.2,-81.5],55],
  thirdBeacon:[[-74.3,37.2,-70.0],[-81.3,45.9,-81.3],49,[-74.65,37.6,-70.75],[-81.3,46.4,-81.3],49],
  halfTheHosts:[[51.0,14.30,108.5],[27.8,6.65,89.92],61,[49.9,13.5,108.0],[28.1,6.65,90.0],59],
  thinSmile:[[30.35,16.75,81.21],[27.55,15.40,77.24],50,[30.04,16.65,80.84],[27.45,15.45,77.21],50],
  twoHosts:[[29.3,14.6,83.25],[29.35,5.24,94.8],69,[29.0,14.1,83.65],[29.35,5.20,95.0],68],
  pigStops:[[32.42,6.98,93.91],[28.95,5.68,91.12],57,[32.24,6.74,93.77],[28.95,5.68,91.12],55],
  uncertainToast:[[31.1,16.73,81.12],[28.03,15.61,77.40],52,[30.96,16.71,80.98],[28.09,15.63,77.34],51],
  anotherPrank:[[30.85,6.04,89.17],[28.98,5.88,91.31],45,[30.77,6.06,89.29],[28.92,5.85,91.39],44],
  pigTurns:[[33.55,7.19,94.02],[28.49,5.55,92.05],55,[33.7,7.22,95.45],[28.85,5.52,93.43],54],
  emptyPlain:[[52.37,12.65,114.11],[28.50,10.6,79.40],68,[50.41,12.49,113.26],[28.42,10.5,79.35],67],
  coldCup:[[29.41,16.38,80.15],[27.31,15.12,77.1],44,[29.23,16.35,79.84],[27.30,15.20,77.1],43],
  pellWaits:[[-76.46,45.96,-78.94],[-79.80,45.06,-80.38],38,[-76.78,45.88,-78.90],[-79.85,45.06,-80.37],36],
};
function approachCamera(t, close) {
  const { x, z, G } = pigRoute.at(t);
  const gain = ease(S.onlyFlorin, S.carrot, t);
  const pos = close ? new T.Vector3(x+3.55,G+2.05,z-3.25) : new T.Vector3(x+3.67-.44*gain,G+2.55-.32*gain,z-5.9+.94*gain);
  const look = new T.Vector3(x,G+1.24,z-.30);
  return Camera.deepLens({pos,look,fov:close?51:53},pos.distanceTo(look),8);
}
const shots = SHOTS.map((shot,i)=>{
  if (shot.name === 'onlyFlorin' || shot.name === 'carrot') {
    return {...shot,cam:t=>approachCamera(t,shot.name === 'carrot')};
  }
  const [pos,look,fov,endPos,endLook,endFov] = views[shot.name];
  const path = Camera.flight([{t:shot.at,pos:at(...pos),look:at(...look),fov},
    {t:SHOTS[i+1]?.at??END,pos:at(...endPos),look:at(...endLook),fov:endFov}]);
  return {...shot,cam(t){const c=path(t);return Camera.deepLens(c,c.pos.distanceTo(c.look),8);}};
});
compactCast(cast,{skipHidden:true});
const soundtrack = (opts={}) => mixClip({frames:FRAMES,fps:FPS,lines:LINES,sound:SOUND,seed:113,...MIX,...opts});
await director.mount({
  shots, light, directors:{citadel(t){ actions[SHOTS.findLast(s=>s.at<=t+1e-6).name](t); }}, soundtrack, wavBase64,
  reset(){ pig.visible=cocoa.visible=pot.visible=false; torchLight.intensity=0; for(const army of contingents)army.hide(); },
  overlay(ctx,t){ K.chapterCard(ctx,t,{at:E.CARD,len:END-E.CARD+.27,fade:.27,
    en:'VII · The Obsidian Door & The Siege',zh:'七 · 黑曜石之门与镐京之围',band:[.24,.45]}); },
});
K.glareGuard(stage, { pellLights: { exposure: 0.6, bloom: { threshold: 3 } } }); // (2026-12-11, the glare fix: pellLights washed white by the Cinema bloom and the exposure; common.js glareGuard)
Object.assign(window.pilot,{cast,fps:FPS,sound:SOUND,compact:compactPilot(),debug:{stage}});
