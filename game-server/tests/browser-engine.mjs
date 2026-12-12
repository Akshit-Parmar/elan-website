import {chromium,firefox,webkit} from '@playwright/test';
export async function launchBrowser(){
 const name=process.env.TEST_BROWSER||'chromium';
 if(!['chromium','firefox','webkit'].includes(name))throw Error(`Unknown browser: ${name}`);
 return {chromium,firefox,webkit}[name].launch(name==='chromium'?{executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',headless:true,args:['--no-sandbox']}:{headless:true});
}
