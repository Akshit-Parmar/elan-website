"""Refresh a dated national-only WDI snapshot. Never infer local values."""
import json, urllib.request, concurrent.futures, datetime
from pathlib import Path
D=Path(__file__).resolve().parents[1]/'data'
catalog=json.loads((D/'indicator-catalog.json').read_text())
snapshot=json.loads((D/'world-profiles.json').read_text())
retrieved=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
def fetch(item):
 url=f"https://api.worldbank.org/v2/country/all/indicator/{item['indicator']}?format=json&mrnev=1&per_page=400&footnote=y"
 for attempt in range(3):
  try:
   payload=json.loads(urllib.request.urlopen(url,timeout=30).read())
   assert len(payload)==2 and isinstance(payload[1],list)
   assert payload[0]['pages']==1
   return item,payload
  except Exception:
   if attempt==2: raise
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 results=list(pool.map(fetch,catalog))
 for item,payload in results:
  rows=payload[1]
  raw=D/'world-raw'/f"{item['indicator']}.json"
  raw.parent.mkdir(exist_ok=True)
  temp=raw.with_suffix('.tmp');temp.write_text(json.dumps(payload,separators=(',',':')));temp.replace(raw)
  count=0
  for country in snapshot['profiles'].values(): country['indicators'].pop(item['key'],None)
  for row in rows:
   c=snapshot['profiles'].get(row['country']['id'])
   if c is not None and isinstance(row['value'],(int,float)):
    c['indicators'][item['key']]={'value':row['value'],'year':row['date'],'indicator':item['indicator'],'footnote':row.get('footnote',''),'retrieved':retrieved,'scope':'national'};count+=1
  print(item['key'],count,flush=True)
snapshot['retrieved']=retrieved
out=D/'world-profiles.json'
tmp=out.with_suffix('.tmp');tmp.write_text(json.dumps(snapshot,separators=(',',':')));tmp.replace(out)
