import json,urllib.request,concurrent.futures,time,csv,datetime
from pathlib import Path
retrieved=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
Path('data/raw').mkdir(parents=True,exist_ok=True)
codes=['IN','US','GB','JP','CN','AE','SA','BR','ZA','AU']
indicators={'gdp':('NY.GDP.MKTP.CD','Nominal GDP','current US$'),'population':('SP.POP.TOTL','Population','people'),'growth':('NY.GDP.MKTP.KD.ZG','Real GDP growth','% annual'),'inflation':('FP.CPI.TOTL.ZG','Consumer price inflation','% annual'),'unemployment':('SL.UEM.TOTL.ZS','Unemployment (ILO modelled estimate)','% of labour force'),'electricity':('EG.ELC.ACCS.ZS','Access to electricity','% of population'),'life':('SP.DYN.LE00.IN','Life expectancy at birth','years'),'health':('SH.XPD.CHEX.GD.ZS','Current health expenditure','% of GDP'),'military':('MS.MIL.XPND.GD.ZS','Military expenditure','% of GDP'),'urban':('SP.URB.TOTL.IN.ZS','Urban population','% of population'),'internet':('IT.NET.USER.ZS','Internet use','% of population'),'agriculture':('NV.AGR.TOTL.ZS','Agriculture, forestry and fishing value added','% of GDP'),'exports':('NE.EXP.GNFS.ZS','Exports of goods and services','% of GDP'),'imports':('NE.IMP.GNFS.ZS','Imports of goods and services','% of GDP'),'gdpPerCapita':('NY.GDP.PCAP.CD','GDP per capita','current US$')}
result={c:{} for c in codes}
def fetch(item):
 key,(indicator,label,unit)=item
 url=f'https://api.worldbank.org/v2/country/{";".join(codes)}/indicator/{indicator}?format=json&mrnev=1&per_page=100&footnote=y'
 for attempt in range(3):
  try:
   raw=urllib.request.urlopen(url,timeout=45).read();j=json.loads(raw);assert len(j)>1 and isinstance(j[1],list);break
  except Exception:
   if attempt==2:raise
   time.sleep(1)
 Path('data/raw/'+indicator+'.json').write_bytes(raw)
 return key,label,unit,url,j
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
 for key,label,unit,url,j in ex.map(fetch,indicators.items()):
  for row in j[1]:
   if row['country']['id'] in result:result[row['country']['id']][key]={'value':row['value'],'year':row['date'],'unit':unit,'label':label,'indicator':row['indicator']['id'],'source':'World Bank WDI','sourceUrl':f"https://data.worldbank.org/indicator/{row['indicator']['id']}?locations={row['country']['id']}",'apiUrl':url,'sourceUpdated':j[0].get('lastupdated'),'observationStatus':row.get('obs_status'),'footnote':row.get('footnote',''),'retrieved':retrieved}
  print(key,'retrieved',flush=True)
for c in codes:
 for key,(indicator,label,unit) in indicators.items():
  result[c].setdefault(key,{'value':None,'year':None,'unit':unit,'label':label,'indicator':indicator,'source':'World Bank WDI','sourceUrl':f'https://data.worldbank.org/indicator/{indicator}?locations={c}','retrieved':retrieved})
Path('data/country-baselines.json').write_text(json.dumps(result,indent=2))
Path('public/country-baselines.json').write_text(json.dumps(result))
with open('data/country-baselines.csv','w') as f:
 w=csv.writer(f);w.writerow(['country','indicator','label','value','unit','year','source_url','retrieved'])
 for c,rows in result.items():
  for r in rows.values():w.writerow([c,r['indicator'],r['label'],r['value'],r['unit'],r['year'],r['sourceUrl'],r['retrieved']])
print('Complete:',sum(r['value'] is not None for rows in result.values() for r in rows.values()),'of 150 observations')
