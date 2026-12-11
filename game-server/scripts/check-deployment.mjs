import fs from 'node:fs';
const config=fs.readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8');
if(config.includes('00000000-0000-4000-8000-000000000000'))throw Error('Create the production Cloudflare D1 database and set its database_id in wrangler.jsonc before deploying.');
if(!/"WEBSITE_GATE"\s*:\s*"enabled"/.test(config))throw Error('Production deployment requires WEBSITE_GATE=enabled.');
if(!/"run_worker_first"\s*:\s*true/.test(config))throw Error('Protected assets must run through the access gateway.');
console.log('Deployment configuration checks passed.');
