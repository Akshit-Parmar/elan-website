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
for(const [file,code] of [['us-local.json','US'],['india-regions.json','IN']]){
 const {records,...meta}=read(file);const states=[...new Set(records.map(r=>r.state))].sort();
 fs.rmSync(path.join(destination,'local-'+code+'.json'),{force:true});
 fs.writeFileSync(path.join(destination,`local-${code}-index.json`),JSON.stringify({...meta,total:records.length,states:states.map((name,i)=>({name,key:String(i),count:records.filter(r=>r.state===name).length}))}));
 for(const [i,state] of states.entries())fs.writeFileSync(path.join(destination,`local-${code}-${i}.json`),JSON.stringify({records:records.filter(r=>r.state===state)}));
}
fs.writeFileSync(path.join(destination,'towns-IN.json'),JSON.stringify(read('india-towns.json')));
const catalog=read('indicator-catalog.json');
const report={retrieved:snapshot.retrieved,generated:new Date().toISOString(),countries:Object.fromEntries(Object.entries(snapshot.profiles).map(([code,c])=>[code,{available:catalog.filter(f=>c.indicators[f.key]).length,total:catalog.length,olderThanFiveYears:catalog.filter(f=>c.indicators[f.key]&&new Date().getUTCFullYear()-Number(c.indicators[f.key].year)>=5).length}]))};
fs.writeFileSync(path.join(destination,'coverage.json'),JSON.stringify(report));
console.log('Built on-demand country data and coverage report');

for(const [code,regions] of Object.entries(read('admin1.json')))fs.writeFileSync(path.join(destination,'regions-'+code+'.json'),JSON.stringify(regions));

fs.copyFileSync(path.join(root,'data','world-boundaries.json'),path.join(destination,'world-boundaries.json'));
