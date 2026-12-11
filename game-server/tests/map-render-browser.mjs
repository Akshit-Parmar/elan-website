import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
import {chromium} from '@playwright/test';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {initial} from '../lib/game/engine.ts';
const server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),server:{host:'127.0.0.1',port:4175}});await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const page=await browser.newPage({viewport:{width:1400,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
await page.route('**/map/**',async r=>{const path=new URL(r.request().url()).pathname.split('/map/')[1];let upstream=path==='planet'?'https://tiles.openfreemap.org/planet':path.startsWith('elevation/')?'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+path.slice(10):'https://tiles.openfreemap.org/'+path.replace(/^vector\//,'');try{const {stdout}=await run('curl',['-sSf','--max-time','25',upstream],{encoding:'buffer',maxBuffer:10000000});if(path==='planet'){const d=JSON.parse(stdout);d.tiles=d.tiles.map(u=>u.replace('https://tiles.openfreemap.org/','http://127.0.0.1:4175/crisis-command/map/vector/'));await r.fulfill({json:d})}else await r.fulfill({body:stdout,contentType:path.startsWith('elevation/')?'image/png':'application/x-protobuf'})}catch{await r.fulfill({status:502,body:'Map provider unavailable'})}});
await page.route('**/api/game*',r=>r.fulfill({json:{room:'TEST',country:'IN',admin:true,humans:['IN'],state:initial()}}));
await page.goto('http://127.0.0.1:4175/crisis-command/');await page.getByLabel('City location',{exact:true}).selectOption('Pune');
await page.getByRole('button',{name:'3D terrain',exact:true}).click();await page.waitForTimeout(50000);
console.log(JSON.stringify({errors:errors.slice(0,12),terrain:await page.locator('.terrain-notice').allTextContents(),loading:await page.locator('.map-status').allTextContents(),canvas:await page.locator('.maplibregl-canvas').count()}));
await page.locator('.atlas-canvas').screenshot({path:'/tmp/elan-3d-check.png'});
}finally{await browser.close();await server.close()}
