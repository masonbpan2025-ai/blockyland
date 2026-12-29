import { explosionPuffs, explosionFlash, explosionPictures } from './explosion.js';
import { LEVELS, createCourse } from '../levels.js';
import { levelPalette, isLightLevel } from './theme.js';
const fract=n=>n-Math.floor(n),rand=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);
// Drawing at the display's rate is the whole job, so nothing here is built per frame that can be built once: glows are
// pre-drawn sprites (a radial gradient per call, and canvas shadowBlur, were most of a frame's cost), the sky, the light
// beam and the vignette are pre-drawn layers, the canvas is sized by a ResizeObserver rather than a layout read each
// frame, its backing store is bounded, and only the stretch of course on screen is visited.
/** The most pixels per CSS pixel the canvas is drawn at, and the widest backing store: past these, nobody sees a difference. */
export const MAX_DPR = 1.5, MAX_BACKING_WIDTH = 1920;
function layer(w, h) {
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  return [c, c.getContext('2d')];
}
export function createPainter(canvas) {
  // Opaque, and desynchronized: Chrome's low-latency canvas, which puts a frame on screen without waiting on the page's compositor.
  const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true}),trails=[];let width=960,height=540,lastX=-1,lastLevel=-1,course=[],cameraY=0,lastTime=0;
  let firstIndex=0,maxObjectWidth=0,usedSource=null,usedSet=new Set(),sky=null,skyLevel=-1,palette=null,paletteLevel=-1;
  // The canvas's size, from a ResizeObserver: reading getBoundingClientRect every frame forced a layout every frame.
  let pictures=null;
  let cssWidth=canvas.clientWidth||960,cssHeight=canvas.clientHeight||540;
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(([entry])=>{cssWidth=entry.contentRect.width;cssHeight=entry.contentRect.height;}):null;
  resize?.observe(canvas);
  // Glows: one white-to-clear radial sprite per colour, drawn scaled and faded. createRadialGradient per glow per
  // frame cost more than the rest of the course together.
  const glowSprites=new Map();
  function glowSprite(color){
    let sprite=glowSprites.get(color);if(sprite)return sprite;
    const [c,g]=layer(64,64);const grad=g.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,color);grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(0,0,64,64);
    glowSprites.set(color,c);return c;
  }
  // The light beam and the vignette never change: drawn once.
  const [beamLayer,beamCtx]=layer(960,540);
  {const beam=beamCtx.createLinearGradient(0,0,900,400);beam.addColorStop(0,'transparent');beam.addColorStop(.5,'#ffffff07');beam.addColorStop(1,'transparent');beamCtx.fillStyle=beam;beamCtx.beginPath();beamCtx.moveTo(600,0);beamCtx.lineTo(770,0);beamCtx.lineTo(430,540);beamCtx.lineTo(90,540);beamCtx.fill();}
  const [vignetteLayer,vignetteCtx]=layer(960,540);
  {const v=vignetteCtx.createRadialGradient(480,270,180,480,270,640);v.addColorStop(0,'transparent');v.addColorStop(1,'#0008');vignetteCtx.fillStyle=v;vignetteCtx.fillRect(0,0,960,540);}
  // The player's outline for this frame: light on a dark level, dark on a light one (theme.js). Null for trails.
  let outline=null;
  const outlineWidth=3;
  function stroke(){if(!outline)return;ctx.strokeStyle=outline;ctx.lineWidth=outlineWidth;ctx.lineJoin='round';ctx.stroke();}
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
  function glow(x,y,r,color,alpha=1){const a=ctx.globalAlpha;ctx.globalAlpha=a*alpha;ctx.drawImage(glowSprite(color),x-r,y-r,r*2,r*2);ctx.globalAlpha=a;}
  function block(x,y,w,h,color){rect(x,y,w,h,color);rect(x,y,w,5,'#ffffff30');rect(x+w-6,y,6,h,'#0003');for(let i=0;i<w/12;i++)rect(x+5+i*12,y+10+rand(i+x)*Math.max(1,h-20),5,4,'#0002');}
  // The chosen character's face (characters.js), or null for the default creeper cube in the level's colour.
  let face=null,plain=false;
  function drawFace(x,y,w,h){ctx.imageSmoothingEnabled=false;ctx.drawImage(face,x,y,w,h);ctx.imageSmoothingEnabled=true;}
  function cube(px,py,angle,color){ctx.save();ctx.translate(px+15,py+15);ctx.rotate(angle);if(outline)glow(0,0,34,color,.55);
    if(face){drawFace(-15,-15,30,30);ctx.beginPath();ctx.rect(-16,-16,32,32);stroke();ctx.restore();return;}
    block(-15,-15,30,30,color);
    ctx.beginPath();ctx.rect(-16,-16,32,32);stroke();rect(-10,-7,7,7,'#17372b');rect(3,-7,7,7,'#17372b');rect(-4,0,8,9,'#17372b');rect(-8,5,4,8,'#17372b');rect(4,5,4,8,'#17372b');ctx.restore();}
  function ship(px,py,angle,color,inverted=false){
    ctx.save();ctx.translate(px+15,py+15);ctx.rotate(angle);if(inverted)ctx.scale(1,-1);
    glow(-25,6,24,'#ffcc7b',.6);rect(-31,3,12,6,'#ffcb76');rect(-25,5,9,3,'#fff7ce');
    glow(0,8,32,color,.45);
    // A forward-pointing Minecraft rocket hull; the cockpit does not inherit
    // a cube's spinning animation. Only the flight path supplies its pitch.
    ctx.fillStyle='#d7c6ff';ctx.beginPath();ctx.moveTo(-22,5);ctx.lineTo(11,5);ctx.lineTo(25,11);ctx.lineTo(10,16);ctx.lineTo(-17,16);ctx.closePath();ctx.fill();
    stroke();rect(-18,13,26,4,'#8765c1');if(face)drawFace(-8,-12,19,19);else block(-8,-12,19,19,color);ctx.beginPath();ctx.rect(-9,-13,21,21);stroke();
    if(!face){rect(-5,-7,4,4,'#17372b');rect(3,-7,4,4,'#17372b');rect(-1,-2,5,6,'#17372b');}
    rect(13,7,7,4,'#9cfbff');ctx.restore();
  }
  // The ball: a slime block rolled round, its face turning with it.
  function ball(px,py,angle,color){
    ctx.save();ctx.translate(px+15,py+15);ctx.rotate(angle);glow(0,0,32,color,.5);
    if(face){ctx.save();ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.clip();drawFace(-15,-15,30,30);ctx.restore();}
    else{
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.arc(-4,-5,9,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#17372b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.stroke();
      rect(-8,-6,5,5,'#17372b');rect(3,-6,5,5,'#17372b');rect(-4,3,8,3,'#17372b');
    }
    ctx.beginPath();ctx.arc(0,0,16.5,0,Math.PI*2);stroke();ctx.restore();
  }
  // The UFO: a minecart under a glass dome, with the cube riding in it.
  function ufo(px,py,angle,color,inverted=false){
    ctx.save();ctx.translate(px+15,py+15);ctx.rotate(angle);if(inverted)ctx.scale(1,-1);
    glow(0,14,26,'#9cfbff',.35);ctx.fillStyle='#bfe9ff66';ctx.beginPath();ctx.arc(0,-1,12,Math.PI,0);ctx.fill();
    if(face)drawFace(-7,-11,14,14);else{block(-7,-10,14,12,color);rect(-4,-7,3,3,'#17372b');rect(2,-7,3,3,'#17372b');}
    block(-18,1,36,9,'#7d7d7d');
    rect(-18,1,36,3,'#a9a9a9');rect(-13,9,6,5,'#3a3a3a');rect(7,9,6,5,'#3a3a3a');
    ctx.beginPath();ctx.arc(0,-1,13,Math.PI,0);ctx.lineTo(19,0);ctx.lineTo(19,11);ctx.lineTo(-19,11);ctx.lineTo(-19,0);ctx.closePath();stroke();ctx.restore();
  }
  /** The player in whatever form it is in, drawn mini (0.6) about its middle when it has been shrunk. */
  function player(px,py,p,color){
    const scale=p.scale??1;ctx.save();
    if(scale!==1){ctx.translate(px+15,py+30);ctx.scale(scale,scale);ctx.translate(-px-15,-py-30);}
    if(p.mode==='ship')ship(px,py,p.angle,color,p.gravity===-1);
    else if(p.mode==='ball')ball(px,py,p.angle,color);
    else if(p.mode==='ufo')ufo(px,py,p.angle,color,p.gravity===-1);
    else cube(px,py,p.angle,color);
    ctx.restore();
  }
  // The backdrop details of the biomes after the first five, on the nearest hill layer: what makes a jungle a jungle.
  function scenery(kind,px,top,size,world,t) {
    const r=rand(world*7.3);
    if(kind==='jungle'){block(px+size*.4,top-70,12,75,'#5b3b1e');block(px+size*.1,top-108,size*.8,42,'#2f7d2a');block(px+size*.2,top-128,size*.55,24,'#3f9a35');for(let v=0;v<3;v++)rect(px+size*(.2+v*.25),top-66,3,20+rand(world+v)*40,'#2c6b26');if(r>.6){rect(px+size*.62,top-84,7,7,'#c4632d');rect(px+size*.3,top-90,7,7,'#c4632d');}}
    if(kind==='sculk'){rect(px,top,size,6,'#0b3b47');for(let k=0;k<3;k++){const sx=px+8+rand(world+k)*(size-16);rect(sx,top-10,10,10,'#123b45');glow(sx+5,top-12,14+6*Math.sin(t*2+k+world),'#3fe0e8',.45);rect(sx+3,top-16,4,6,'#5ff6ff');}if(r>.7){block(px+size*.3,top-60,size*.4,60,'#1b2a33');rect(px+size*.3,top-60,size*.4,6,'#3a5562');}}
    if(kind==='nether'){if(r>.45){block(px+size*.35,top-55-r*40,16,60+r*40,'#5c1a14');rect(px+size*.35,top-58-r*40,16,10,'#f6c35b');glow(px+size*.35+8,top-55-r*40,30,'#ffcf6b',.4);}rect(px,top,size,4,'#a4402f');}
    if(kind==='mushroom'){const big=r>.5,stemH=big?70:45,capW=big?size*.9:size*.6,cap=r>.75?'#b8432f':'#9b7656';block(px+size*.45,top-stemH,12,stemH,'#d9cfc0');block(px+size*.45+6-capW/2,top-stemH-22,capW,24,cap);if(cap==='#b8432f')for(let k=0;k<4;k++)rect(px+size*.45+6-capW/2+6+k*capW/4.5,top-stemH-16,6,6,'#f3e7d6');rect(px,top,size,5,'#8f6b95');}
    if(kind==='mineshaft'){block(px+4,top-80,8,80,'#6b4a26');block(px+size-12,top-80,8,80,'#6b4a26');block(px,top-86,size,9,'#8a6432');for(let k=0;k<size;k+=12)rect(px+k,top-3,8,3,'#7d7d7d');if(r>.6){ctx.save();ctx.globalAlpha=.35;ctx.strokeStyle='#ddd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px+12,top-77);ctx.lineTo(px+30,top-60);ctx.moveTo(px+30,top-77);ctx.lineTo(px+12,top-60);ctx.stroke();ctx.restore();}if(r<.3){rect(px+size*.5,top-40,6,8,'#ffcf6b');glow(px+size*.5+3,top-36,22,'#ffb347',.45);}}
    if(kind==='stronghold'){block(px+size*.15,top-90,22,90,'#5d6660');for(let k=0;k<6;k++)rect(px+size*.15,top-90+k*15,22,2,'#3c4440');if(r>.55){block(px+size*.5,top-24,size*.4,10,'#9fb09c');rect(px+size*.5+4,top-30,size*.4-8,6,'#1d5a4a');glow(px+size*.7,top-27,26,'#7cff9e',.35);}}
  }
  // The plain backdrop: no hills, trees, stars, sun or beam -- the level's own background colour, flat, with a faint
  // grid of large squares drifting slowly behind the course, and the same floor and flight corridor. The colour is the
  // lower sky, which the level's palette is already chosen to stand out from (theme.js), so nothing gets harder to read.
  function plainBackground(l,scroll,floor,ceiling,flight,flightFloor){
    rect(0,0,960,540,l.sky[1]);
    const ink=isLightLevel(l)?'#00000012':'#ffffff10',shade=isLightLevel(l)?'#00000008':'#ffffff07',size=120,offset=(scroll*.1)%size;
    for(let i=-1;i<960/size+2;i++)for(let j=0;j<540/size+1;j++){const px=i*size-offset,py=j*size;if((i+j+Math.floor(scroll*.1/size))%2===0)rect(px,py,size,size,shade);}
    ctx.fillStyle=ink;for(let i=-1;i<960/size+2;i++)ctx.fillRect(Math.round(i*size-offset),0,2,540);for(let j=1;j<540/size+1;j++)ctx.fillRect(0,j*size,960,2);
    if(floor<540)for(let xx=-40;xx<1000;xx+=40){const px=xx-(scroll%40);rect(px,floor,40,540-floor,l.stone);rect(px,floor,40,4,l.ground);rect(px,floor+4,1,540-floor,'#0002');}
    if(floor<540)rect(0,floor,960,2,'#ffffffa0');
    if(flight){rect(0,ceiling-10,960,10,l.ground);rect(0,0,960,ceiling-10,l.stone);if(flightFloor<floor){rect(0,flightFloor,960,8,l.ground);rect(0,flightFloor+8,960,Math.max(0,floor-flightFloor-8),l.stone);}}
  }
  function background(l,index,t,scroll,floor,ceiling,flight=false,flightFloor=floor) {
    if(plain){plainBackground(l,scroll,floor,ceiling,flight,flightFloor);return;}
    if(skyLevel!==index){skyLevel=index;const [c,g]=sky??layer(960,540);const grad=g.createLinearGradient(0,0,0,540);grad.addColorStop(0,l.sky[0]);grad.addColorStop(1,l.sky[1]);g.fillStyle=grad;g.fillRect(0,0,960,540);sky=[c,g];}
    ctx.drawImage(sky[0],0,0);
    glow(index===2?750:680,130,230,l.color,.18);
    if(index===0||index===2){rect(715-scroll*.015%100,88,48,48,index===0?'#fff3b1':'#ffcd8d');glow(739,112,95,'#ffe2a6',.23);}
    else for(let i=0;i<65;i++)rect(rand(i)*960,rand(i+100)*310,rand(i+80)> .8?3:1,2,`rgba(230,255,255,${.2+rand(i+44)*.5})`);
    if(index===1||index===4){ctx.save();ctx.globalCompositeOperation='screen';for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(0,50+k*20);for(let xx=0;xx<=960;xx+=16)ctx.lineTo(xx,75+k*23+Math.sin(xx*.006+t*.3+k)*32);ctx.lineTo(960,180+k*15);ctx.lineTo(0,190+k*10);ctx.closePath();const a=ctx.createLinearGradient(0,40,0,250);a.addColorStop(0,index===1?'#4cf2d626':'#b164ff26');a.addColorStop(1,'transparent');ctx.fillStyle=a;ctx.fill();}ctx.restore();}
    for(let layer=0;layer<3;layer++) {
      const size=layer===0?120:80,offset=(scroll*(.06+layer*.065))%size;
      for(let i=-2;i<960/size+2;i++) {
        const world=i+Math.floor(scroll*(.06+layer*.065)/size),h=65+rand(world+layer*37+index*90)*(index===1?155:95),px=i*size-offset,base=floor-20+layer*30;
        const colors=l.hills??(index===2?['#75544d','#97644d','#bd7750']:index===4?['#29243f','#37304c','#51455b']:['#193e47','#25545a','#336a60']);
        block(px,base-h,size+1,h+100,colors[layer]);
        if(l.scenery&&layer===2)scenery(l.scenery,px,base-h,size,world,t);
        if(index===1)rect(px,base-h,size,13,'#a1c9d0');
        if(index===4){rect(px,base-h,size,10,'#9a97a0');rect(px+25,base-h-55,12,55,'#25213a');glow(px+30,base-h-60,25,'#d4a7ff',.3);}
        if(index===0&&layer===2){block(px+30,base-h-45,11,50,'#563f36');block(px+4,base-h-87,67,30,'#4d8659');block(px+15,base-h-111,45,27,'#72a469');}
        if(index===3&&layer===2){block(px+27,base-h-65,14,68,'#688875');glow(px+34,base-h-60,55,'#70ffc5',.35);rect(px+11,base-h-72,47,15,'#9de9bc');}
      }
    }
    if(index===3)for(let i=0;i<16;i++){const px=(i*79-scroll*.12)%1020;rect(px,0,8,35+rand(i)*85,'#1e554a');rect(px+8,40,10,8,'#538965');}
    for(let i=0;i<42;i++){const px=(rand(i+8)*1080-scroll*.18+t*(index===1?-14:5))%1080;const py=(rand(i+72)*500+t*(index===1?19:-6))%540;ctx.globalAlpha=.2+rand(i)*.5;rect(px,py,index===1?3:2,index===1?3:2,l.color);}ctx.globalAlpha=1;
    ctx.drawImage(beamLayer,0,0);
    if(floor<540)for(let xx=-40;xx<1000;xx+=40){const px=xx-(scroll%40);block(px,floor,40,540-floor,l.stone);rect(px,floor,40,9,l.ground);rect(px+7,floor+16,9,6,'#ffffff0b');}
    if(flight){rect(0,ceiling-10,960,10,l.ground);rect(0,0,960,ceiling-10,l.stone);if(flightFloor<floor){rect(0,flightFloor,960,8,l.ground);rect(0,flightFloor+8,960,Math.max(0,floor-flightFloor-8),l.stone);}}
    glow(380,floor,460,l.color,.07);
  }
  return {render(state,visualTime) {
    const dpr=Math.min(devicePixelRatio||1,MAX_DPR,MAX_BACKING_WIDTH/Math.max(1,cssWidth));
    if(width!==cssWidth||height!==cssHeight||canvas.width!==Math.round(cssWidth*dpr)){width=cssWidth;height=cssHeight;canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));}
    const index=state?.levelIndex??0,l=LEVELS[index],menu=!state||state.phase==='menu';
    if(!menu&&width<700&&height>width){
      // Keep the cube square in portrait; a narrower world view still shows
      // over a second of upcoming track without distorting jump geometry.
      ctx.setTransform(1,0,0,1,0,0);const surround=ctx.createLinearGradient(0,0,0,canvas.height);surround.addColorStop(0,l.sky[0]);surround.addColorStop(1,'#06161b');ctx.fillStyle=surround;ctx.fillRect(0,0,canvas.width,canvas.height);
      const scale=Math.min(canvas.width/600,canvas.height/540);ctx.setTransform(scale,0,0,scale,0,(canvas.height-540*scale)/2);
    }else ctx.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
    // A mirror portal shows the world back to front (Time Machine, Cycles, Clutterfunk, Theory of Everything).
    if(!menu&&state.mirrored)ctx.transform(-1,0,0,1,960,0);
    const flight=!menu&&['ship','ufo','ball'].includes(state.mode);
    if(index!==lastLevel){course=createCourse(index);trails.length=0;lastLevel=index;firstIndex=0;maxObjectWidth=course.reduce((m,o)=>Math.max(m,o.w||0,(o.localW||0)*2,(o.radius||0)*2),0);}
    if(state?.x<lastX||menu){cameraY=0;trails.length=0;}
    const desired=menu?0:flight?Math.max(0,state.floor):Math.max(0,state.y-210);
    cameraY+=(desired-cameraY)*(1-Math.exp(-Math.max(0,visualTime-lastTime)*8));lastTime=visualTime;
    // Between physics ticks (240 a second), drawn where the motion has carried it since the last one: without this a
    // 144 Hz display showed one tick, then two, then one -- an uneven scroll.
    const lag=!menu&&state.phase==='play'?Math.min(state.lag??0,1/240):0,drawX=menu?0:state.x+(state.speed??0)*lag,drawY=menu?0:state.y+(state.vy??0)*lag;
    const floor=440+cameraY,ceiling=floor-(state?.ceiling??300),scroll=menu?visualTime*32:drawX-205,t=visualTime;
    background(l,index,t,scroll,floor,ceiling,flight,floor-(state?.floor??0));
    // The background pushed back (darker on a dark level, lighter on a light one), so the course stands out from it.
    if(paletteLevel!==index){paletteLevel=index;palette=levelPalette(l);}
    const pal=palette;rect(0,0,960,540,pal.veil);
    // A soft pulse keeps the scenery in time with the original synthesized beat.
    if(!menu){const pulse=Math.max(0,1-(state.time*l.bpm/60)%1)*.025;if(pulse>.004){ctx.globalAlpha=pulse;rect(0,0,960,540,l.color);ctx.globalAlpha=1;}}
    if(state?.used!==usedSource){usedSource=state?.used;usedSet=new Set(usedSource??[]);}
    const used=usedSet;
    // The course is in order of x: start at the first object that can reach the screen, stop past its right edge.
    {const from=scroll-100-maxObjectWidth;let lo=0,hi=course.length;while(lo<hi){const mid=(lo+hi)>>>1;if(course[mid].x<from)lo=mid+1;else hi=mid;}firstIndex=lo;}
    for(let i=firstIndex;i<course.length;i++){
      const o=course[i],px=o.x-scroll,py=floor-o.y-o.h;if(px>1060)break;if(px+(o.w||0)<-100||used.has(o.sourceIndex)&&o.type==='coin')continue;
      if(o.type==='block'){block(px,py,o.w,o.h,pal.solid);rect(px,py,o.w,4,pal.solidTop);ctx.strokeStyle=pal.solidEdge;ctx.lineWidth=1.5;ctx.strokeRect(Math.round(px)+.75,Math.round(py)+.75,o.w-1.5,o.h-1.5);}
      // An inner square: the inside of a wall, drawn as stone with no surface edge (it has no collision).
      if(o.type==='fill')block(px,py,o.w,o.h,pal.fill);
      if(o.type==='spike'){ctx.save();ctx.translate(o.cx-scroll,floor-o.cy);ctx.rotate(o.rotation*Math.PI/180);ctx.scale(o.flipX?-1:1,o.flipY?-1:1);ctx.fillStyle=pal.spike;ctx.beginPath();ctx.moveTo(-o.localW/2,o.localH/2);ctx.lineTo(0,-o.localH/2);ctx.lineTo(o.localW/2,o.localH/2);ctx.closePath();ctx.fill();ctx.strokeStyle=pal.spikeEdge;ctx.lineWidth=1.5;ctx.lineJoin='round';ctx.stroke();ctx.restore();}
      if(o.type==='pit'){rect(px,py,o.w,o.h,pal.light?'#141418':'#0a0f12');for(let k=0;k<o.w;k+=6){ctx.fillStyle=pal.spike;ctx.beginPath();ctx.moveTo(px+k,py+o.h);ctx.lineTo(px+k+3,py);ctx.lineTo(px+k+6,py+o.h);ctx.fill();}}
      if(o.type==='pad'){const color=o.pad==='gravity'?pal.padGravity:o.pad==='pink'?pal.padPink:pal.padYellow;glow(o.cx-scroll,floor-o.cy,35,color,.45);rect(px,py,o.w,Math.max(4,o.h),color);ctx.strokeStyle=pal.edge;ctx.lineWidth=1.5;ctx.strokeRect(Math.round(px)-.75,Math.round(py)-.75,o.w+1.5,Math.max(4,o.h)+1.5);}
      if(o.type==='saw'){ctx.save();ctx.translate(o.cx-scroll,floor-o.cy);ctx.rotate(t*6);const r=o.radius;glow(0,0,r*1.6,'#ff5b4a',.18);// Steel that stands out: light on a dark level, dark on a light one.
ctx.fillStyle=pal.light?'#262b30':'#d5dbe1';ctx.beginPath();for(let k=0;k<16;k++){const a=k/16*Math.PI*2,rr=k%2?r*.78:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.strokeStyle=pal.light?'#ffffff':'#0b0d12';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=pal.light?'#6b737b':'#5c646c';ctx.beginPath();ctx.arc(0,0,r*.45,0,Math.PI*2);ctx.fill();rect(-r*.12,-r*.12,r*.24,r*.24,pal.light?'#262b30':'#e8edf2');ctx.restore();}
      if(o.type==='ring'){const color=o.orb==='pink'?pal.orbPink:o.orb==='blue'?pal.orbBlue:pal.orbYellow,spent=used.has(o.sourceIndex);glow(o.cx-scroll,floor-o.cy,34,color,spent?.12:.45);ctx.save();ctx.translate(o.cx-scroll,floor-o.cy);ctx.globalAlpha=spent?.35:1;ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle=color+'99';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=color;ctx.stroke();ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.lineWidth=1.5;ctx.strokeStyle=pal.edge;ctx.stroke();ctx.restore();}
      if(o.type==='coin'){const color='#ffd977';glow(o.cx-scroll,floor-o.cy,32,color,.35);ctx.save();ctx.translate(o.cx-scroll,floor-o.cy);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,o.type==='coin'?10:15,0,Math.PI*2);if(o.type==='coin'){ctx.fillStyle=color;ctx.fill();rect(-2,-6,4,12,'#9e702e');}else{ctx.globalAlpha=used.has(o.sourceIndex)?.3:1;ctx.stroke();}ctx.restore();}
      if(o.type==='portal'){const color=o.mode==='ship'?'#71f9fa':o.mode==='cube'?'#a9f478':o.mode==='ball'?'#ff6a5a':o.mode==='ufo'?'#ffb14a':o.size===1?'#6dff7a':o.size?'#ff7ad9':o.mirror===true?'#ffa040':o.mirror===false?'#48a8ff':o.gravity===-1?'#e1a4ff':'#ffe8a4';glow(o.cx-scroll,floor-o.cy,65,color,.22);ctx.save();ctx.translate(o.cx-scroll,floor-o.cy);ctx.rotate(o.rotation*Math.PI/180);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,18,50,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.35;ctx.lineWidth=9;ctx.stroke();ctx.restore();}
    }
    const px=menu?685:205,py=menu?floor-30:floor-drawY-30;
    if(state?.x!==lastX){trails.unshift({x:px,y:py,a:state?.angle??0,mode:state?.mode,gravity:state?.gravity,scale:state?.scale});if(trails.length>12)trails.pop();lastX=state?.x;}
    outline=null;
    if(!menu&&state.phase==='play'){ctx.fillStyle=l.color;for(let i=trails.length-1;i>0;i--){ctx.globalAlpha=(1-i/trails.length)*.16;const p=trails[i],sz=26*(p.scale??1);ctx.save();ctx.translate(p.x-i*9+15,p.y+30-sz/2);ctx.rotate(p.a);ctx.fillRect(-sz/2,-sz/2,sz,sz);ctx.restore();}ctx.globalAlpha=1;}
    if(state?.phase==='dead'){
      // Blown up (explosion.js): the flash, the puffs, and bits of the player thrown out of them.
      const age=state.lostFor??0,ex=px+15,ey=py+15,flash=explosionFlash(age);pictures??=explosionPictures();
      for(let i=0;i<22;i++){const a=rand(i)*Math.PI*2,v=90+rand(i+70)*230,size=8*(1-age)*(.6+rand(i+30)*.8);if(size>0)rect(ex+Math.cos(a)*v*age-size/2,ey+Math.sin(a)*v*age+260*age*age-60*age-size/2,size,size,i%3?l.color:'#ffffff');}
      ctx.imageSmoothingEnabled=false;for(const p of explosionPuffs(age))ctx.drawImage(pictures[p.shade][p.frame],Math.round(ex+p.x-p.size/2),Math.round(ey-p.y-p.size/2),p.size,p.size);ctx.imageSmoothingEnabled=true;
      if(flash>0)glow(ex,ey,150,'#ffffff',flash);
    }
    else{outline=pal.outline;if(!menu)player(px,py,state,l.color);else cube(px,py,Math.sin(t)*.12,l.color);outline=null;}
    if(state?.checkpoint!==null&&state?.checkpoint!==undefined){const cx=state.checkpoint-scroll;rect(cx,floor-65,3,65,'#76ffd7');rect(cx,floor-65,28,16,'#76ffd7');}
    const finish=l.length-scroll;if(finish<1000){glow(finish,270,150,l.color,.35);rect(finish,ceiling,7,300,l.color);}
    ctx.drawImage(vignetteLayer,0,0);
  },
  /** The player's face: a canvas from characters.js loadFace, or null for the default cube. */
  setCharacter(next){face=next??null;},
  /** 'biome' (the level's scenery) or 'plain' (a flat background with a faint grid). */
  setBackdrop(kind){plain=kind==='plain';},
  dispose(){resize?.disconnect();glowSprites.clear();}};
}
