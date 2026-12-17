import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {World,Chunk} from '../src/world.js';
import {BLOCKS} from '../src/blocks.js';
import {Inventory} from '../src/inventory.js';
import {useBucket,traceBucket} from '../src/buckets.js';
import {ChunkMesher} from '../src/mesher.js';
import {EntityManager} from '../src/entities.js';
import {enableBlockEmission} from '../src/blockGeometry.js';
function world(){const w=new World();for(let cx=-1;cx<=1;cx++)for(let cz=-1;cz<=1;cz++){const c=new Chunk(cx,cz);w.chunks.set(cx+','+cz,c);for(let x=0;x<16;x++)for(let z=0;z<16;z++)c.setVoxel(x,0,z,BLOCKS.STONE);}return w;}
const tick=(w,n=20)=>{for(let i=0;i<n;i++)w.water.update(.25);};
test('lava spreads only every 1.5 seconds, reaches three blocks, and recedes after source removal',()=>{const w=world();w.setVoxel(5,1,5,BLOCKS.LAVA);tick(w,5);assert.equal(w.getLavaLevel(6,1,5),-1);tick(w,1);assert.equal(w.getLavaLevel(6,1,5),2);tick(w,30);assert.equal(w.getLavaLevel(8,1,5),6);assert.equal(w.getLavaLevel(9,1,5),-1);w.setVoxel(5,1,5,BLOCKS.AIR);tick(w,100);assert.equal(w.getLavaLevel(6,1,5),-1);});
test('lava waterfalls spread at the bottom and do not regenerate infinite sources',()=>{const w=world();w.setVoxel(5,4,5,BLOCKS.LAVA);tick(w,60);assert.equal(w.getLavaLevel(5,1,5),8);assert.equal(w.getLavaLevel(8,1,5),6);w.setVoxel(10,1,10,BLOCKS.LAVA);w.setVoxel(12,1,10,BLOCKS.LAVA);tick(w,30);assert.equal(w.getLavaLevel(11,1,10),2);});
test('water makes obsidian from source lava, cobblestone from flowing lava, and stone below falling lava',()=>{for(const [level,result]of [[0,BLOCKS.OBSIDIAN],[2,BLOCKS.COBBLESTONE]]){const w=world();w.setVoxel(5,1,5,BLOCKS.LAVA,level);w.setVoxel(6,1,5,BLOCKS.WATER);tick(w,1);assert.equal(w.getVoxel(5,1,5),result);}const w=world();w.setVoxel(5,1,5,BLOCKS.WATER);w.setVoxel(5,2,5,BLOCKS.LAVA);tick(w,6);assert.equal(w.getVoxel(5,1,5),BLOCKS.STONE);});
test('lava ignites adjacent wood, fire consumes fuel, and sealed covers prevent ignition',()=>{const w=world();w.lava.random=()=>.1;w.setVoxel(5,1,5,BLOCKS.LAVA);w.setVoxel(4,2,5,BLOCKS.OAK_LOG);w.lava.updateFire(1);assert.equal(w.getVoxel(4,2,5),BLOCKS.AIR);const sealed=world();sealed.lava.random=()=>.1;sealed.setVoxel(5,1,5,BLOCKS.LAVA);sealed.setVoxel(5,2,5,BLOCKS.STONE);sealed.setVoxel(4,2,5,BLOCKS.OAK_LOG);for(let i=0;i<20;i++)sealed.lava.updateFire(1);assert.equal(sealed.getVoxel(4,2,5),BLOCKS.OAK_LOG);});
test('water extinguishes fire and reset clears lava/fire scheduler state',()=>{const w=world();w.setVoxel(5,1,5,BLOCKS.FIRE);w.setVoxel(6,1,5,BLOCKS.WATER);tick(w);assert.equal(w.getVoxel(5,1,5),BLOCKS.WATER);w.water.reset();assert.equal(w.lava.fires.size,0);assert.equal(w.lava.pending.size,0);});
test('empty buckets collect source lava only and liquid toolbar icons are square artwork',()=>{const w=world(),inv=new Inventory({});inv.hotbar[0]={id:'bucket',isBlock:false,count:1};w.setVoxel(5,1,5,BLOCKS.LAVA,2);assert.equal(useBucket(w,inv,'survival',{x:5,y:1,z:5}),false);w.setVoxel(5,1,5,BLOCKS.LAVA);const hit=traceBucket(w,new THREE.Vector3(5.5,4,5.5),new THREE.Vector3(0,-1,0),true);assert.ok(useBucket(w,inv,'survival',hit));assert.equal(inv.hotbar[0].id,'lava_bucket');for(const id of [BLOCKS.LAVA,BLOCKS.WATER])assert.ok(inv.getItemMeta({id,isBlock:true}).icon.endsWith('_icon.svg'));});
test('fire and lava mesh together without losing any geometry attributes',()=>{const w=world();w.setVoxel(5,1,5,BLOCKS.LAVA);w.setVoxel(7,1,5,BLOCKS.FIRE);const tm={getFaceUVs:()=>({u0:0,v0:0,u1:1,v1:1})};const geo=new ChunkMesher(tm).meshChunk(w.getChunk(0,0),w).lightGeo;assert.ok(geo);assert.equal(geo.attributes.flame.count,geo.attributes.position.count);const mat=new THREE.MeshLambertMaterial();assert.doesNotThrow(()=>enableBlockEmission(mat));});
// The player's burning rule is playerBurning.js (tests/playerBurning.test.js): lava bites 4 at once and sets the player
// on fire; the fire costs a point every 10/6 s, three hearts in all; water puts it out.
test('lava bites the player at once and sets them on fire; the fire burns on after, and water puts it out',()=>{const w=world(),e=new EntityManager(new THREE.Scene(),w,{});let damage=0;const p={position:new THREE.Vector3(5.5,1,5.5),takeDamage:n=>damage+=n};w.setVoxel(5,1,5,BLOCKS.LAVA);e.updateHeat(.1,p);assert.equal(damage,4);assert.equal(p.isOnFire,true);w.setVoxel(5,1,5,BLOCKS.AIR);e.updateHeat(1,p);assert.equal(damage,4);e.updateHeat(1,p);assert.equal(damage,5);w.setVoxel(5,1,5,BLOCKS.WATER);e.updateHeat(1,p);assert.equal(p.isOnFire,false);e.updateHeat(1,p);assert.equal(damage,5);});

test('a new chunk queues only the lava that can change; lava at rest is recorded but not ticked', () => {
  // Every lava cell was queued: a world's first 121 chunks put 41,000 cells in the queue, half a minute of lava
  // ticks for about a hundred changes, all from the few cells that could move.
  const world = new World();
  for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 1; cz++) world.chunks.set(`${cx},${cz}`, new Chunk(cx, cz));
  const chunk = world.getChunk(0, 0);
  for (let x = 2; x <= 12; x++) for (let z = 2; z <= 12; z++) for (let y = 0; y <= 6; y++) chunk.setVoxel(x, y, z, BLOCKS.STONE);
  // A sealed lava pool (stone all round and over it), a pool open to air on top beside an air pocket, and one by water.
  for (let x = 4; x <= 6; x++) for (let z = 4; z <= 6; z++) chunk.setVoxel(x, 3, z, BLOCKS.LAVA);
  chunk.setVoxel(9, 6, 9, BLOCKS.LAVA); chunk.setVoxel(10, 6, 9, BLOCKS.AIR);
  chunk.setVoxel(9, 6, 11, BLOCKS.LAVA); chunk.setVoxel(9, 6, 12, BLOCKS.WATER);
  world.lava.pending.clear(); world.lava.lavaCells.clear();
  world.lava.initChunk(chunk);
  const queued = (x, y, z) => world.lava.pending.has(`${x},${y},${z}`);
  assert.equal(world.lava.lavaCells.size, 11, 'every lava cell is recorded (fire spread reads them)');
  for (let x = 4; x <= 6; x++) for (let z = 4; z <= 6; z++) assert.equal(queued(x, 3, z), false, 'sealed lava is not queued');
  assert.ok(queued(9, 6, 9) && queued(10, 6, 9), 'lava beside an open block, and the block, are queued');
  assert.ok(queued(9, 6, 11) && queued(9, 6, 12), 'lava beside water, and the water, are queued');
  // And ticking what was queued gives the world the full queue would have: the lava by the water turns to obsidian.
  for (let i = 0; i < 20 && world.lava.pending.size; i++) world.lava.tick();
  assert.equal(world.getVoxel(9, 6, 11), BLOCKS.OBSIDIAN);
  for (let x = 4; x <= 6; x++) for (let z = 4; z <= 6; z++) assert.equal(world.getVoxel(x, 3, z), BLOCKS.LAVA, 'the sealed pool is unchanged');
});

// Java's damage types, which pick the death message and Fire Protection: lava "tried to swim in lava", burning "burned
// to death". Standing in fire or on magma no longer has a damage of its own: it sets the player on fire, and the fire's
// points are the burn's (on_fire), three hearts however long the player stays.
test('lava and fire damage reach the player with their kind, for the death message', () => {
  const w = world(), e = new EntityManager(new THREE.Scene(), w, {}), kinds = [];
  const p = { position: new THREE.Vector3(5.5, 1, 5.5), takeDamage: (n, source, type) => kinds.push(type) };
  w.setVoxel(5, 1, 5, BLOCKS.LAVA); e.updateHeat(.1, p);
  w.setVoxel(5, 1, 5, BLOCKS.AIR); e.updateHeat(2, p);
  w.setVoxel(5, 1, 5, BLOCKS.FIRE); e.updateHeat(1, p);
  assert.deepEqual(kinds, ['lava', 'on_fire']);
});
