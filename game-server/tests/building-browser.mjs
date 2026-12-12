import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
import {chromium} from '@playwright/test';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {initial} from '../lib/game/engine.ts';
const server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),server:{host:'127.0.0.1',port:4177}});await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const page=await browser.newPage({viewport:{width:1400,height:1000}});const errors=[];let discoveries=0;page.on('request',r=>{if(r.url().endsWith('/map/planet'))discoveries++});page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
await page.addInitScript(()=>{let leaflet;Object.defineProperty(window,'L',{configurable:true,get:()=>leaflet,set:v=>{leaflet=v;v.Map.addInitHook(function(){window.__testMap=this})}})});
await page.route('**/map/**',async r=>{const path=new URL(r.request().url()).pathname.split('/map/')[1];let upstream=path==='planet'?'https://tiles.openfreemap.org/planet':path.startsWith('elevation/')?'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+path.slice(10):'https://tiles.openfreemap.org/'+path.replace(/^vector\//,'');try{const {stdout}=await run('curl',['-sSf','--max-time','25',upstream],{encoding:'buffer',maxBuffer:10000000});if(path==='planet'){const d=JSON.parse(stdout);d.tiles=d.tiles.map(u=>u.replace('https://tiles.openfreemap.org/','http://127.0.0.1:4177/crisis-command/map/vector/'));await r.fulfill({json:d})}else await r.fulfill({body:stdout,contentType:path.startsWith('elevation/')?'image/png':'application/x-protobuf'})}catch{await r.fulfill({status:502,body:'Map provider unavailable'})}});
await page.route('**/api/game*',r=>r.fulfill({json:{room:'TEST',country:'IN',admin:true,humans:['IN'],state:initial()}}));
await page.goto('http://127.0.0.1:4177/crisis-command/');await page.getByLabel('City location',{exact:true}).selectOption('Pune');
await page.waitForFunction(()=>Boolean(window.__testMap));
await page.evaluate(()=>window.__testMap.setView([18.5204,73.8567],18));
let target;
for(let attempt=0;attempt<12&&!target;attempt++){
 await page.waitForTimeout(2000);
 target=await page.evaluate(()=>{const m=window.__testMap;let layer;m.eachLayer(l=>{if(l.queryTileFeaturesDebug)layer=l});if(!layer)return null;const size=m.getSize();for(let y=120;y<size.y-100;y+=15)for(let x=80;x<size.x-50;x+=15){const ll=m.containerPointToLatLng([x,y]);for(const features of layer.queryTileFeaturesDebug(ll.lng,ll.lat,1).values())if(features.some(f=>f.layerName==='building'))return {x,y}}return null});
}
if(!target)throw Error('No loaded building footprint found');
await page.locator('.street-map').scrollIntoViewIfNeeded();const box=await page.locator('.street-map').boundingBox();await page.mouse.click(box.x+target.x,box.y+target.y);
await page.getByLabel('Mapped facility details',{exact:true}).waitFor({timeout:10000}).catch(async e=>{console.log('Click target',target,box);console.log((await page.locator('.country-dossier').innerText()).slice(0,1800));throw e});
console.log('PASS: clicked actual building footprint in street-map tiles and opened facility details');
await page.getByLabel('Mapped facility details',{exact:true}).screenshot({path:'/tmp/elan-building-check.png'});
if(discoveries!==0)throw new Error('Map must not wait for TileJSON discovery');
}finally{await browser.close();await server.close()}
