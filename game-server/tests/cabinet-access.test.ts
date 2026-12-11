import test from 'node:test';
import assert from 'node:assert/strict';
import {database} from './sqlite-adapter.ts';
import {handleGET} from '../lib/game/server.ts';
test('five accounts share their assigned cabinet without foreign private data',async()=>{
 const db=database();const base='https://game.test/api/game';const created=await (await handleGET(new Request(base),db,'owner',true)).json() as any;
 for(const seat of ['head','finance','foreign','science','media']){
  const access={room:created.room,country:'US',admin:false,seat,humans:['US']};
  const response=await handleGET(new Request(base+'?room='+created.room),db,'delegate-'+seat,false,access);
  assert.equal(response.status,200);const data=await response.json() as any;
  assert.equal(data.country,'US');assert.equal(data.access.seat,seat);assert.equal(data.admin,false);assert.equal(data.state.countries.IN.public,true);assert.notEqual(data.state.countries.US.public,true);
 }
 const observer=await (await handleGET(new Request(base+'?room='+created.room),db,'staff',false,{room:created.room,country:'IN',admin:false,observer:true,humans:['US']})).json() as any;
 assert.equal(observer.admin,false);assert.equal(observer.access.observer,true);assert.notEqual(observer.state.countries.US.public,true);
});
