import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,'data',f),'utf8'));
const snapshot=read('world-profiles.json');
const destination=path.join(root,'public','atlas-data');fs.mkdirSync(destination,{recursive:true});
for(const [code,country] of Object.entries(snapshot.profiles)){
 if(!/^[A-Z]{2,3}$/.test(code))continue;
 fs.writeFileSync(path.join(destination,code+'.json'),JSON.stringify({...country,retrieved:snapshot.retrieved}));
}
fs.writeFileSync(path.join(root,'data','country-directory.json'),JSON.stringify(Object.fromEntries(Object.entries(snapshot.profiles).map(([k,{indicators,...v}])=>[k,v]))));
for(const [file,code] of [['us-local.json','US'],['india-regions.json','IN']])if(fs.existsSync(path.join(root,'data',file)))fs.copyFileSync(path.join(root,'data',file),path.join(destination,'local-'+code+'.json'));
const catalog=read('indicator-catalog.json');
const report={retrieved:snapshot.retrieved,generated:new Date().toISOString(),countries:Object.fromEntries(Object.entries(snapshot.profiles).map(([code,c])=>[code,{available:catalog.filter(f=>c.indicators[f.key]).length,total:catalog.length,olderThanFiveYears:catalog.filter(f=>c.indicators[f.key]&&new Date().getUTCFullYear()-Number(c.indicators[f.key].year)>=5).length}]))};
fs.writeFileSync(path.join(destination,'coverage.json'),JSON.stringify(report));
console.log('Built on-demand country data and coverage report');

for(const [code,regions] of Object.entries(read('admin1.json')))fs.writeFileSync(path.join(destination,'regions-'+code+'.json'),JSON.stringify(regions));
