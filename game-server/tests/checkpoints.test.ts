import {test} from 'node:test';import assert from 'node:assert/strict';
import {initial} from '../lib/game/engine.ts';import {checkpoints,persistWithCheckpoint,saveKey,backupKey} from '../lib/game/checkpoints.ts';
const memory=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)||null,setItem:(k:string,v:string)=>{m.set(k,v)}}};
test('save checkpoints rotate to three valid previous worlds',()=>{const s=memory();for(let i=0;i<5;i++){const w=initial();w.version=i;persistWithCheckpoint(s,w)}assert.deepEqual(checkpoints(s).map(w=>w.version),[3,2,1]);assert.equal(JSON.parse(s.getItem(saveKey)!).version,4)});
test('corrupted current save never displaces usable recovery data',()=>{const s=memory();persistWithCheckpoint(s,initial());persistWithCheckpoint(s,initial());s.setItem(saveKey,'not JSON');persistWithCheckpoint(s,initial());assert.equal(checkpoints(s).length,1);s.setItem(backupKey,'{}');assert.deepEqual(checkpoints(s),[])});
test('storage write failures propagate instead of reporting a durable save',()=>{const s={getItem:()=>null,setItem:()=>{throw Error('quota')}};assert.throws(()=>persistWithCheckpoint(s,initial()),/quota/)});
