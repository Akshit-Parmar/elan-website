import test from 'node:test';
import assert from 'node:assert/strict';
import {helpTopics,searchHelp} from '../lib/game/miraHelp.ts';
test('natural questions find prepared controls',()=>{for(const [q,id] of [['where do I change taxes','tax'],['evacuation','evacuate'],['how can I borrow money','loan'],['where is map search','map'],['winning score','score'],['publish correction','correction']])assert.equal(searchHelp(q)[0]?.id,id,q)});
test('unknown questions do not invent answers',()=>{assert.deepEqual(searchHelp('asdfxyz'),[]);assert.deepEqual(searchHelp('how do I'),[])});
test('current screen suggestions and catalogue integrity',()=>{assert.equal(searchHelp('','economy','finance')[0].tab,'economy');assert.equal(new Set(helpTopics.map(t=>t.id)).size,helpTopics.length);for(const t of helpTopics){assert.ok(t.steps.length>1);assert.ok(!t.tab.includes('admin'));}});
