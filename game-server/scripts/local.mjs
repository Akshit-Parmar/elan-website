import {spawn,spawnSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));process.chdir(root);
const check=process.argv.includes('--check');
const [major,minor]=process.versions.node.split('.').map(Number);
if(major<22||(major===22&&minor<13)){console.error('Install Node.js 22.13 or later, then launch again.');process.exit(1)}
const env={...process.env,WRANGLER_SEND_METRICS:'false',CLOUDFLARE_CF_FETCH_ENABLED:'false'};
function run(args){const r=spawnSync(process.platform==='win32'?'npm.cmd':'npm',args,{cwd:root,stdio:'inherit',windowsHide:!!process.env.ELAN_DESKTOP_MODE,shell:process.platform==='win32',env});if(r.error)throw r.error;if(r.status!==0)throw Error('Setup failed: npm '+args.join(' '));}
try{
 console.log('\nÉLAN CRISIS COMMAND — LOCAL EDITION\nNo GitHub upload or Cloudflare account required.\n');
 const hash=createHash('sha256').update(readFileSync('package-lock.json')).digest('hex');
 if(!existsSync('node_modules')||!existsSync('.local-install-hash')||readFileSync('.local-install-hash','utf8')!==hash){console.log('Installing dependencies (internet needed for the first setup)…');run(['ci']);writeFileSync('.local-install-hash',hash)}
 if(!existsSync('.dev.vars'))writeFileSync('.dev.vars','ORGANISER_KEY='+JSON.stringify(randomUUID())+'\n',{mode:0o600});
 const key=readFileSync('.dev.vars','utf8').match(/^ORGANISER_KEY\s*=\s*"([^"]+)"/m)?.[1];if(!key)throw Error('Set ORGANISER_KEY="your-private-key" in .dev.vars.');
 function sources(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?sources(dir+'/'+e.name):[dir+'/'+e.name])}
 const buildHash=createHash('sha256');for(const f of [...sources('app'),...sources('src'),...sources('lib'),...sources('public'),...sources('data'),'package-lock.json','vite.config.ts','index.html'])buildHash.update(readFileSync(f));const stamp=buildHash.digest('hex');
 if(!existsSync('dist/index.html')||!existsSync('.local-build-hash')||readFileSync('.local-build-hash','utf8')!==stamp){run(['run','build']);writeFileSync('.local-build-hash',stamp)}else console.log('Using your existing game build.');
 const migration=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','DB','--local'],{cwd:root,windowsHide:!!process.env.ELAN_DESKTOP_MODE,env:{...env,CI:'true'},stdio:['ignore','inherit','inherit']});if(migration.status!==0)throw Error('Local database setup failed.');
 const url='http://127.0.0.1:8787';
 console.log('\nStarting '+url+'\nKeep this window open while playing. Your game saves stay in this folder.');
 if(!check&&!process.env.ELAN_DESKTOP_MODE)console.log('\nYour LOCAL organiser key (use the Organiser tab):\n'+key+'\n');
 const child=spawn(process.execPath,['node_modules/wrangler/bin/wrangler.js','dev','--local','--config','wrangler.jsonc','--ip','127.0.0.1','--port','8787','--inspector-port','0'],{cwd:root,env,windowsHide:!!process.env.ELAN_DESKTOP_MODE,stdio:['inherit','pipe','pipe']});
 let ready=false;const timeout=setTimeout(()=>{console.error('Local server startup timed out. Check the messages above and whether port 8787 is occupied.');child.kill();process.exitCode=1},60000);
 child.stderr.pipe(process.stderr);child.stdout.on('data',async chunk=>{process.stdout.write(chunk);if(ready||!String(chunk).includes('Ready on'))return;ready=true;clearTimeout(timeout);
  if(check){try{const r=await fetch(url);if(!r.ok||!(await r.text()).includes('Élan'))throw Error('Homepage check failed');const api=await fetch(url+'/api/game');if(api.status!==401)throw Error('API authentication check failed');console.log('LOCAL LAUNCHER CHECK PASSED: page and protected backend served together.')}catch(e){console.error(e.message);process.exitCode=1}finally{child.kill('SIGTERM')}return;}
  if(process.env.ELAN_DESKTOP_MODE)return;
  const opener=process.platform==='win32'?spawn('cmd',['/c','start','',url],{stdio:'ignore'}):spawn(process.platform==='darwin'?'open':'xdg-open',[url],{stdio:'ignore'});opener.on('error',()=>console.log('Open '+url+' in your browser.'));
 });
 child.on('error',e=>{clearTimeout(timeout);console.error(e.message);process.exitCode=1});child.on('exit',code=>{clearTimeout(timeout);if(code&&!check)process.exitCode=code});process.on('SIGINT',()=>child.kill('SIGTERM'));process.on('SIGTERM',()=>child.kill('SIGTERM'));
}catch(e){console.error('\n'+e.message+'\nFix the issue above and start again.');process.exitCode=1}
