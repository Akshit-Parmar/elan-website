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
