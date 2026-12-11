import {test,expect} from '@playwright/test';
for(const width of [390,1440])test(`Crisis Command preview fits ${width}px and responds without signing in`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto('/crisis-preview.html');
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://elansummit.com/crisis-preview');
 await page.getByRole('button',{name:'Dispatch relief',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Mobilise the response.'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await expect(page.locator('#staff')).toBeHidden();
});

for(const signedIn of [false,true])test(`Public preview has no management controls with admin session=${signedIn}`,async({page})=>{
 const actions=[];
 await page.route('**/assets/vendor/supabase.js',r=>r.fulfill({contentType:'text/javascript',body:`export function createClient(){return {auth:{getSession:async()=>({data:{session:${signedIn?"{access_token:'test-only'}":"null"}}})}}}`}));
 await page.route('**/functions/v1/elan-crisis-access',r=>{actions.push(r.request().postDataJSON().action);return r.fulfill({json:{manager:true,admin:true,room:null,opened:false}})});
 await page.goto('/crisis-preview.html');
 await expect(page.locator('#status')).toHaveText('Check your access to enter the event.');
 await expect(page.locator('#staff, #admin, #event-form, #assign-form, #grant-form')).toHaveCount(0);
 expect(actions).toEqual([]);
 await page.getByRole('button',{name:'Check my access ↗',exact:true}).click();
 await expect(page.locator('#status')).toHaveText(signedIn?'Configure the event from your admin portal.':'Please sign in on the Élan website, then return to this page.');
 expect(actions).toEqual(signedIn?['access']:[]);
});
