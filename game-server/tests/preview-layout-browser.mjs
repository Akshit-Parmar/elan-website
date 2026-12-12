import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('../dist');
const server=createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!extname(pathname))pathname+='.html';const file=resolve(root,'.'+pathname);if(!file.startsWith(root+'/'))throw Error();const body=await readFile(file);res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'})[extname(file)]||'application/octet-stream');res.end(body)}catch{res.statusCode=404;res.end('Not found')}});await new Promise(r=>server.listen(4183,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
try{for(const [width,height]of[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,900],[1920,1080]]){const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});await page.goto('http://127.0.0.1:4183/crisis-preview.html');await page.getByRole('link',{name:'Try the interactive tutorial',exact:false}).waitFor();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,`Preview overflow at ${width}`);assert.equal(await page.locator('.crisis-admin').count(),0,'Public preview must not render staff controls');await page.screenshot({path:`/tmp/preview-layout-${width}.png`,fullPage:true});await page.close()}console.log('PASS preview layouts at seven viewport sizes; no admin panel')}finally{await browser.close();await new Promise(r=>server.close(r))}
