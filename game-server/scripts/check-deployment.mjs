import fs from 'node:fs';
const config=fs.readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8');
const expectedName=JSON.parse(config).name;
if(process.env.WRANGLER_CI_OVERRIDE_NAME && process.env.WRANGLER_CI_OVERRIDE_NAME!==expectedName)throw Error('Deployment target mismatch: this game must deploy as '+expectedName+', not '+process.env.WRANGLER_CI_OVERRIDE_NAME+'. Set the game-only CI override before deploying.');
if(config.includes('00000000-0000-4000-8000-000000000000'))throw Error('Create the production Cloudflare D1 database and set its database_id in wrangler.jsonc before deploying.');
if(!/"WEBSITE_GATE"\s*:\s*"enabled"/.test(config))throw Error('Production deployment requires WEBSITE_GATE=enabled.');
if(!/"run_worker_first"\s*:\s*true/.test(config))throw Error('Protected assets must run through the access gateway.');
console.log('Deployment configuration checks passed.');

const parsed=JSON.parse(config);if(!parsed.durable_objects?.bindings?.some(b=>b.name==='ROOMS'&&b.class_name==='RoomCoordinator'))throw Error('Production requires the room coordinator binding.');
