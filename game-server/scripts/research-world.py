"""Build dated public country profiles from World Bank WDI + Natural Earth polygons."""
import json,urllib.request,concurrent.futures
from pathlib import Path
D=Path('data'); raw=D/'world-raw';raw.mkdir(exist_ok=True)
url='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'
source=json.loads(urllib.request.urlopen(url,timeout=60).read())
features=[]
for f in source['features']:
 p=f['properties'];code=p.get('ISO_A2_EH') or p['ISO_A2'];code=code if code!='-99' else p['ADM0_A3']
 if code=='AU' and p['NAME_EN']!='Australia':code=p['ADM0_A3']
 features.append({'type':'Feature','properties':{'code':code,'name':p['NAME_EN'],'region':p['CONTINENT'],'iso3':p.get('ISO_A3_EH',p['ADM0_A3'])},'geometry':f['geometry']})
(D/'world-boundaries.json').write_text(json.dumps({'type':'FeatureCollection','features':features},separators=(',',':')))
ind={'population':'SP.POP.TOTL','gdp':'NY.GDP.MKTP.CD','gdpPerCapita':'NY.GDP.PCAP.CD','growth':'NY.GDP.MKTP.KD.ZG','inflation':'FP.CPI.TOTL.ZG','life':'SP.DYN.LE00.IN','unemployment':'SL.UEM.TOTL.ZS','homicide':'VC.IHR.PSRC.P5','militarySpend':'MS.MIL.XPND.CD','militaryShare':'MS.MIL.XPND.GD.ZS','personnel':'MS.MIL.TOTL.P1','urban':'SP.URB.TOTL.IN.ZS'}
profiles={f['properties']['code']:{**f['properties'],'indicators':{}} for f in features}
def run(item):
 key,code=item;u=f'https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&mrnev=1&per_page=400&footnote=y'
 for attempt in range(3):
  try:
   b=urllib.request.urlopen(u,timeout=60).read();j=json.loads(b);assert isinstance(j[1],list);break
  except Exception:
   if attempt==2:raise
 (raw/(code+'.json')).write_bytes(b)
 return key,code,j
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 for key,code,j in pool.map(run,ind.items()):
  n=0
  for row in j[1]:
   c=row['country']['id']
   if c in profiles and row['value'] is not None:
    profiles[c]['indicators'][key]={'value':row['value'],'year':row['date'],'indicator':code,'footnote':row.get('footnote','')};n+=1
  print(key,n,flush=True)
(D/'world-profiles.json').write_text(json.dumps({'retrieved':'2026-12-09','source':'World Bank WDI','profiles':profiles},separators=(',',':')))
print('Countries / territories:',len(profiles))
