import urllib.request,json,concurrent.futures,datetime
from pathlib import Path
base=Path('data/raw');base.mkdir(exist_ok=True)
items={'towns2011.xlsx':'https://censusindia.gov.in/nada/index.php/catalog/42559/download/46185/2011-IndiaStateDistSbDistTwn-0000.xlsx'}
for code in ['SP.POP.0014.TO.ZS','SP.POP.1564.TO.ZS','SP.POP.65UP.TO.ZS','VC.IHR.PSRC.P5']:
 items[code+'.json']=f'https://api.worldbank.org/v2/country/IN/indicator/{code}?format=json&mrnev=1&per_page=100&footnote=y'
def get(item):
 name,url=item
 for attempt in range(3):
  try:
   b=urllib.request.urlopen(url,timeout=45).read();(base/name).write_bytes(b);print(name,len(b),flush=True);return
  except Exception:
   if attempt==2:raise
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:list(ex.map(get,items.items()))
