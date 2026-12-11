import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,command} from '../lib/game/engine.ts';
import {parseSave} from '../lib/game/save.ts';
test('exported worlds round-trip after decisions and settlement',()=>{
 let w=initial();for(const a of [{type:'loan',amount:50},{type:'project',project:'clinic'},{type:'tick'}])w=command(w,'IN',{...a,requestId:crypto.randomUUID()},true,['IN']);
 assert.deepEqual(parseSave(JSON.stringify(w)),w);
});
test('incomplete country and malformed nested records are rejected',()=>{
 for(const mutate of [(w:any)=>delete w.countries.US,(w:any)=>w.countries.IN.loans.push({principal:'bad'}),(w:any)=>w.news[0].title={x:1},(w:any)=>w.goals=[]]){const w=initial();mutate(w);assert.throws(()=>parseSave(JSON.stringify(w)))}
});
test('invalid budgets and non-game exports cannot replace a save',()=>{
 const w=initial();w.countries.IN.budget=[1];assert.throws(()=>parseSave(JSON.stringify(w)));assert.throws(()=>parseSave(JSON.stringify({country:'IN',tick:1,receipts:[]})));
});
