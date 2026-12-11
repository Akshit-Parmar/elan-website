import test from 'node:test';
import assert from 'node:assert/strict';
import {decodeElevation,shadeTerrain} from '../lib/terrain.ts';
import {terrainStyle} from '../app/terrainStyle.ts';
import {validateStyleMin} from '@maplibre/maplibre-gl-style-spec';
function rgba(heights:number[]){const out=new Uint8ClampedArray(heights.length*4);heights.forEach((h,i)=>{const n=h+32768;out.set([Math.floor(n/256),Math.floor(n%256),Math.round((n%1)*256),255],i*4)});return out}
test('Terrarium decoder preserves sea level, negative heights and Mount Everest scale',()=>{assert.equal(decodeElevation(128,0,0),0);assert.equal(decodeElevation(127,255,0),-1);assert.equal(decodeElevation(162,144,128),8848.5)});
test('Hillshade varies with terrain slope; below-sea-level cells stay transparent',()=>{const low=shadeTerrain(rgba(Array(9).fill(-10)),3,3,30);assert(low.every((v,i)=>i%4!==3||v===0));const east=shadeTerrain(rgba([200,300,400,200,300,400,200,300,400]),3,3,30);const west=shadeTerrain(rgba([400,300,200,400,300,200,400,300,200]),3,3,30);assert.notEqual(east[19],west[19])});
test('3D style validates with a correctly decoded real elevation source',()=>{const style=terrainStyle();assert.deepEqual(validateStyleMin(style),[]);const dem=style.sources.elevation as any;assert.equal(dem.type,'raster-dem');assert.equal(dem.encoding,'terrarium');assert.equal(dem.maxzoom,12);assert(style.layers.some(l=>l.type==='hillshade'))});
