import {launchBrowser} from './browser-engine.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{host:'127.0.0.1',port:4182}});await server.listen();
const browser=await launchBrowser();const issues=[];
try{for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,900],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(6000);
 await page.route('**/assets/tutorial-identity.js*',r=>r.fulfill({contentType:'text/javascript',body:'export async function getTutorialToken(){return ""}'}));await page.route('**/tutorial-responses/*',r=>r.fulfill({json:{ok:true}}));await page.goto('http://127.0.0.1:4182/crisis-command/tutorial');await page.getByLabel('Training role').waitFor();
 async function check(state){const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,bodyOverflow:document.querySelector('dialog.academy')?.scrollWidth>innerWidth+2,coach:(()=>{const e=document.querySelector('.academy-coach');if(!e)return null;const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}})()}));if(result.overflow||result.bodyOverflow||result.coach&&(result.coach.left<0||result.coach.right>width+2||result.coach.top<0||result.coach.bottom>height+2))issues.push({width,height,state,result});}
 await check('entry');await page.getByRole('button',{name:'Enter practice command room',exact:false}).click();await page.locator('.training-stage .nav[aria-label="National record"]').click();await page.getByRole('button',{name:'Next assignment',exact:false}).click();await page.locator('.training-stage .nav[aria-label="Crisis centre"]').click();await page.locator('.world-operations').waitFor();await page.waitForTimeout(400);await check('directive');await page.screenshot({path:`/tmp/mira-layout-${width}.png`});
 try{await page.locator('.training-stage').getByRole('button',{name:'Submit directive',exact:true}).click();const modal=page.locator('.training-stage .modal');await modal.waitFor();await modal.getByLabel('Title',{exact:true}).fill('Response priorities');await modal.getByLabel('Your message',{exact:true}).fill('Coordinate resources and protect residents.');await modal.getByRole('button',{name:'Submit',exact:true}).click();await page.getByRole('heading',{name:'Action recorded.',exact:true}).waitFor();await check('result')}catch(e){issues.push({width,height,state:'form',message:e.message.slice(0,200)})}
 await page.close();}
 console.log(JSON.stringify(issues,null,2));assert.equal(issues.length,0);console.log('PASS responsive entry, guidance and directive forms at seven viewport sizes');
}finally{await browser.close();await server.close()}
