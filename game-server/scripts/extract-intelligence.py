import pandas as pd,json
from pathlib import Path
p=Path('data/raw');out={}
for code,key in [('SP.POP.0014.TO.ZS','children'),('SP.POP.1564.TO.ZS','workingAge'),('SP.POP.65UP.TO.ZS','older'),('VC.IHR.PSRC.P5','homicide')]:
 j=json.loads((p/(code+'.json')).read_text());r=j[1][0];out[key]={'value':r['value'],'year':r['date'],'indicator':code,'url':f'https://data.worldbank.org/indicator/{code}?locations=IN','retrieved':'2026-12-09'}
x=pd.read_excel(p/'age2011.xls',header=None);rows=x[x[3]=='India'];out['ageBands']=[{'age':r[4],'total':int(r[5]),'male':int(r[6]),'female':int(r[7])} for _,r in rows.iterrows()];out['ageSource']='https://censusindia.gov.in/nada/index.php/catalog/1541';out['townSource']='https://censusindia.gov.in/nada/index.php/catalog/42559';out['peace']={'rank':127,'year':2026,'url':'https://www.visionofhumanity.org/wp-content/uploads/2026/06/Global-Peace-Index-2026-Report.pdf','note':'IEP composite national index; not a city crime rate.'}
Path('data/india-intelligence.json').write_text(json.dumps(out))
x=pd.read_excel(p/'towns2011.xlsx',dtype=str).fillna('');states={r.State:r.Name for _,r in x[(x.Level=='STATE')&(x.TRU=='Total')].iterrows()};districts={(r.State,r.District):r.Name for _,r in x[(x.Level=='DISTRICT')&(x.TRU=='Total')].iterrows()}
fields={'population':'TOT_P','male':'TOT_M','female':'TOT_F','children':'P_06','households':'No_HH','literate':'P_LIT','workers':'TOT_WORK_P'}
towns=[]
for _,r in x[x.Level=='TOWN'].iterrows():
 towns.append({'id':r['Town/Village'],'name':r.Name,'state':states[r.State],'district':districts[(r.State,r.District)],**{k:int(r[v]) for k,v in fields.items()}})
towns.sort(key=lambda r:-r['population']);Path('data/india-towns.json').write_text(json.dumps(towns,separators=(',',':')))
print('Extracted',len(towns),'town-level records; includes outgrowths and source-defined parts. No geographic aggregation performed.')
