"""Build official local snapshots from downloaded source files; no aggregation."""
import csv,json,sys,hashlib
from pathlib import Path
D=Path(__file__).resolve().parents[1]/'data'
src=Path(sys.argv[1]);rows=list(csv.DictReader(src.open(encoding='cp1252')));out=[]
for r in rows:
 if r['SUMLEV'] not in ['162','040','050']:continue
 series=[{'year':y,'value':int(r['POPESTIMATE'+str(y)])} for y in range(2020,2026) if r['POPESTIMATE'+str(y)] and int(r['POPESTIMATE'+str(y)])>=0]
 out.append({'id':r['SUMLEV']+'-'+r['STATE']+'-'+r['COUNTY']+'-'+r['PLACE'],'name':r['NAME'],'state':r['STNAME'],'level':{'162':'incorporated place','040':'state','050':'county'}[r['SUMLEV']],'population':series[-1]['value'],'year':2025,'series':series})
assert len({r['id'] for r in out})==len(out)
(D/'us-local.json').write_text(json.dumps({'source':'U.S. Census Bureau · Vintage 2025 Population Estimates','url':'https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/cities/totals/sub-est2025.csv','sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'retrieved':'2026-12-11','note':'July 1 estimates, same 2025 vintage. Source-defined administrative boundaries. Census-designated places are not included.','records':out},separators=(',',':')))
print('US local records',len(out))
