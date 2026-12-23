import {test,expect} from '@playwright/test';
// Test the built site without contacting Supabase, sending mail, or creating accounts.
const pages=['/index.html','/about.html','/next-edition.html','/join-oc-2027.html','/faqs.html','/app.html','/application-status.html','/organisers.html','/admin.html','/portal/login.html','/mission-and-vision.html','/founders-note.html','/contact.html','/schools.html','/flagship.html','/crisis-preview.html','/crisis-command-vs-mun.html','/prepare-for-crisis-command.html','/five-person-cabinet.html'];
for(const width of [320,390,768,1440])for(const path of pages){
 test(`${width}px ${path}`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.route('**/*',route=>{const url=new URL(route.request().url());return url.hostname==='127.0.0.1'?route.continue():route.abort();});
  const response=await page.goto(path);expect(response.status()).toBe(200);await page.locator('body').waitFor();
  const measure=()=>page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  await expect.poll(async()=>{const m=await measure();return Math.max(m.document,m.body)-m.viewport;}).toBeLessThanOrEqual(1);
  if(path==='/next-edition.html'){await expect(page.locator('.cabinet-composition li')).toHaveCount(5);await expect(page.locator('main')).not.toContainText('Three perspectives.');await expect(page.locator('.cabinet-composition a[href="/flagship.html#roles"]')).toHaveAttribute('href','/flagship.html#roles');}
  const menu=page.locator('.menu-button');if(await menu.isVisible()){await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');const m=await measure();expect(Math.max(m.document,m.body)-m.viewport).toBeLessThanOrEqual(1);}
  if(path==='/app.html'){await page.locator('#show-reset').click();await expect(page.locator('#password-help')).toBeVisible();const m=await measure();expect(Math.max(m.document,m.body)-m.viewport).toBeLessThanOrEqual(1);}
 });
}
