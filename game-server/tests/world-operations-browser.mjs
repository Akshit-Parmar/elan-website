import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {initial,command,settle} from '../lib/game/engine.ts';
import {view} from '../lib/game/server.ts';
const server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),server:{host:'127.0.0.1',port:4175}});await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']});
let state=initial();const errors=[];const base='http://127.0.0.1:4175/crisis-command/';
async function routes(page,admin=true,country='IN'){
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/game*',async r=>{if(r.request().method()==='POST'){try{state=command(state,country,r.request().postDataJSON(),admin,['IN','JP','CN']);return r.fulfill({json:{ok:true}})}catch(e){return r.fulfill({status:400,json:{error:e.message}})}}return r.fulfill({json:{room:'OPS-TEST',country,admin,access:{manager:admin,observer:false,seat:'science'},humans:['IN','JP','CN'],state:view(state,country,admin)}})});
 await page.route('**/api/teams',r=>r.fulfill({json:{event:{edition_slug:'test'},assignments:[],registrations:[]}}));
 await page.route('**/map/**',r=>r.fulfill({status:503,body:''}));
 await page.route('https://photon.komoot.io/**',r=>r.fulfill({json:{features:[{type:'Feature',geometry:{type:'Point',coordinates:[73.857,18.52]},properties:{name:'Pune construction site',countrycode:'IN',osm_key:'place',osm_value:'city'}}]}}));
}
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(20000);await routes(page);await page.goto(base);await page.getByRole('button',{name:'Admin control room',exact:true}).click();const ops=page.locator('.world-operations');console.log('admin loaded');await ops.getByRole('button',{name:'Enable shared world clock',exact:true}).click();console.log('clock enabled');await ops.getByText('Create a crisis',{exact:true}).waitFor();
 await ops.getByLabel('Title',{exact:true}).fill('Browser oil warning');await ops.getByRole('button',{name:'Preview crisis effects',exact:true}).click();await ops.getByRole('button',{name:'Schedule crisis',exact:true}).click();await ops.getByRole('heading',{name:'Browser oil warning · Scheduled',exact:true}).waitFor();assert.equal(state.globalIncidents.length,1);
 await ops.getByLabel('Search map places',{exact:true}).fill('Pune');await ops.getByRole('button',{name:'Go',exact:true}).click();await ops.locator('.map-search-results button').first().click();await ops.getByRole('button',{name:'Review construction',exact:true}).click();await ops.getByRole('button',{name:'Approve construction',exact:true}).click();await page.getByRole('button',{name:'Confirm commitment',exact:true}).click();await ops.locator('.construction-card').waitFor();assert.equal(state.structures.length,1);assert.equal(state.structures[0].status,'Building');
 await page.getByRole('button',{name:'World overview',exact:true}).click();await page.locator('.site-map-marker').first().waitFor();assert.match(await page.locator('.site-map-marker').first().innerText(),/Temporary flood barrier/);
 for(let i=0;i<3;i++)settle(state,['IN']);await page.reload();await page.locator('.site-map-marker.complete').waitFor();
 const mobile=await browser.newPage({viewport:{width:390,height:844}});mobile.setDefaultTimeout(20000);await routes(mobile,false,'IN');await mobile.goto(base);await mobile.getByRole('button',{name:'Crisis centre',exact:true}).click();await mobile.locator('.world-operations').waitFor();assert.equal(await mobile.getByText('Create a crisis',{exact:true}).count(),0);await mobile.locator('.construction-card').waitFor();assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await mobile.screenshot({path:'/tmp/elan-world-operations-mobile.png',fullPage:true});
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS clock setup, crisis preview/publication, place search, building approval, live map completion, participant controls and mobile width');
}catch(e){console.log('BROWSER ERRORS',errors);for(const p of browser.contexts().flatMap(c=>c.pages()))console.log((await p.locator('body').innerText()).slice(-12000));throw e}finally{await browser.close();await server.close()}
