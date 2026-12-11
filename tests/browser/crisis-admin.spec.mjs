import {test,expect} from '@playwright/test';
for(const width of [390,1440])test(`Admin game controls show hosting blocker and preserve setup at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.route('**/assets/crisis-config.json',r=>r.fulfill({json:{gameOrigin:''}}));
 await page.route('**/assets/vendor/supabase.js',r=>r.fulfill({contentType:'text/javascript',body:`export function createClient(){return {auth:{getSession:async()=>({data:{session:{access_token:'test-only'}}})}}}` }));
 await page.route('**/functions/v1/elan-crisis-access',r=>{
  const action=r.request().postDataJSON().action;
  r.fulfill({json:action==='access'?{manager:true,admin:true,room:null,opened:false}:{event:{opened:false},registrations:[],assignments:[],managers:[]}});
 });
 await page.goto('/crisis-preview.html');
 await page.evaluate(async()=>{
  document.querySelector('main').remove();
  const host=document.createElement('main');host.id='test-admin';document.body.append(host);
  const editor=document.createElement('div');document.body.append(editor);
  const {openCrisis}=await import('/assets/admin-crisis.js');
  await openCrisis({host,editor,status:()=>{},isCurrent:()=>true});
 });
 await expect(page.locator('#test-admin #staff')).toBeVisible();
 await expect(page.locator('#test-admin #admin')).toBeVisible();
 await expect(page.locator('#check')).toBeDisabled();
 await expect(page.locator('#check')).toHaveText('Game server not connected');
 await expect(page.locator('#create-room')).toBeDisabled();
 await expect(page.locator('#opened')).toBeDisabled();
 await expect(page.getByRole('button',{name:'Save assignment',exact:true})).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
