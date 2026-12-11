"""Extract source-defined administrative totals from Census PCA, never sums of towns.
Usage: python build-india-regions.py /path/to/2011-IndiaStateDistSbDistTwn-0000.xlsx
Requires pandas and openpyxl.
"""
import pandas as pd,json,hashlib,sys,datetime
from pathlib import Path
src=Path(sys.argv[1]);x=pd.read_excel(src,dtype=str).fillna('')
states={r.State:r.Name for _,r in x[(x.Level=='STATE')&(x.TRU=='Total')].iterrows()}
fields={'population':'TOT_P','male':'TOT_M','female':'TOT_F','children':'P_06','households':'No_HH','literate':'P_LIT','workers':'TOT_WORK_P'}
rows=[]
for _,r in x[x.Level.isin(['STATE','DISTRICT','SUB-DISTRICT'])&(x.TRU=='Total')].iterrows():
 rows.append({'id':r.Level+'-'+r.State+'-'+r.District+'-'+r['Subdistt'],'name':r.Name,'state':states[r.State],'level':r.Level.lower(),'year':2011,**{k:int(r[v]) for k,v in fields.items()}})
assert len(rows)>6000 and len({r['id'] for r in rows})==len(rows)
for r in rows:assert r['population']==r['male']+r['female']
out=Path(__file__).resolve().parents[1]/'data'/'india-regions.json'
payload={'source':'Census of India · Primary Census Abstract 2011','url':'https://censusindia.gov.in/nada/index.php/catalog/42559','retrieved':datetime.datetime.now(datetime.timezone.utc).date().isoformat(),'sourceSha256':hashlib.sha256(src.read_bytes()).hexdigest(),'note':'Observed 2011 source-defined administrative boundaries. Historical states and districts may differ from current maps. Not aggregated from town records. Workers are census work-status counts, not unemployment rates.','records':rows}
tmp=out.with_suffix('.tmp');tmp.write_text(json.dumps(payload,separators=(',',':')));tmp.replace(out)
