import {LEVELS,COURSES,COURSE_META} from '../levels.js';
import {createSimulation} from './simulation.js';
/** A lost run blows up for this long; then the level starts again by itself, as the next attempt. */
export const RESTART_SECONDS=1;
export function createGame(options={}) {
  let levelIndex=0,phase='menu',run=createSimulation(COURSES[0],COURSE_META[0]),attempt=0,practice=false,checkpoint=null,lostFor=0;
  const best=LEVELS.map(()=>0),completed=LEVELS.map(()=>false);
  function start(retry=false){if(!retry){attempt=0;checkpoint=null;}attempt++;phase='play';lostFor=0;run=createSimulation(COURSES[levelIndex],COURSE_META[levelIndex],retry&&practice?checkpoint:null);}
  function input(slot,intent){
    if(slot!==0||!intent||typeof intent!=='object')return false;
    if(intent.type==='select'&&Number.isInteger(intent.level)&&LEVELS[intent.level]){levelIndex=intent.level;run=createSimulation(COURSES[levelIndex],COURSE_META[levelIndex]);phase='menu';checkpoint=null;return true;}
    if(intent.type==='jump'&&typeof intent.down==='boolean'){if(phase==='play')run.jump(intent.down);return true;}
    if(intent.type!=='button')return false;
    switch(intent.id){
      case 'start':start();return true;
      case 'retry':if(phase==='menu')return false;start(true);return true;
      case 'menu':phase='menu';run.release();return true;
      // Paused while blown up: the next attempt waits at its start.
      case 'pause':if(phase==='dead')start(true);if(phase==='play'){phase='paused';run.release();}else if(phase==='paused')phase='play';return true;
      case 'practice':if(phase!=='menu')return false;practice=!practice;checkpoint=null;return true;
      case 'checkpoint':if(!practice||phase!=='play')return false;checkpoint=run.snapshot();return true;
      default:return false;
    }
  }
  return {input,release(slot){if(slot===0)run.release();},update(dt){
    if(phase==='dead'&&Number.isFinite(dt)&&dt>0){lostFor+=dt;if(lostFor>=RESTART_SECONDS)start(true);return;}
    if(phase!=='play')return;run.advance(dt);const s=run.snapshot();phase=s.phase;
    if(phase==='dead')best[levelIndex]=Math.max(best[levelIndex],Math.floor(s.x/COURSE_META[levelIndex].length*100));
    if(phase==='complete'){best[levelIndex]=100;if(!practice)completed[levelIndex]=true;}
  },
  /** Carry on from `saved`, a place in the level. For the Inspector, which shows what is there without a run up to it. */
  place(saved){if(phase==='play')run=createSimulation(COURSES[levelIndex],COURSE_META[levelIndex],saved);},
  snapshot(){return {...run.snapshot(),lostFor:phase==='dead'?lostFor:null,seed:options.seed??534796017,scene:[],terrain:[],phase,levelIndex,attempt,practice,checkpoint:checkpoint?.x??null,best:[...best],completed:[...completed],length:COURSE_META[levelIndex].length,speed:COURSE_META[levelIndex].speed};}};
}
