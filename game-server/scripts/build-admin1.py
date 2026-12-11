"""Bundle light, attributed first-order boundary snapshots for playable countries."""
import json,urllib.request,concurrent.futures
from pathlib import Path
from shapely.geometry import shape,mapping
countries={'IN':'IND','US':'USA','GB':'GBR','JP':'JPN','CN':'CHN','AE':'ARE','SA':'SAU','BR':'BRA','ZA':'ZAF','AU':'AUS'}
root=Path('data/admin1-sources');root.mkdir(exist_ok=True)
def run(item):
 code,iso=item;prefix=f'https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/{iso}/ADM1/geoBoundaries-{iso}-ADM1'
 try:
  meta=json.loads(urllib.request.urlopen(prefix+'-metaData.json',timeout=45).read())
  data=json.loads(urllib.request.urlopen(prefix+'_simplified.geojson',timeout=60).read())
  (root/(code+'-metadata.json')).write_text(json.dumps(meta,indent=2))
  features=[]
  for f in data['features']:
   g=shape(f['geometry']).simplify(.012,preserve_topology=True);p=f['properties']
   features.append({'type':'Feature','properties':{'name':p.get('shapeName','Unnamed region'),'id':p.get('shapeID',''),'country':code},'geometry':mapping(g)})
  result={'type':'FeatureCollection','features':features,'metadata':{'year':meta['boundaryYear'],'source':meta['boundarySource'],'license':meta['boundaryLicense'],'buildDate':meta['buildDate'],'url':prefix+'_simplified.geojson','citation':'Runfola et al. (2020), geoBoundaries, PLOS ONE 15(4):e0231866','simplificationDegrees':.012}}
  print(code,len(features),len(json.dumps(result)),flush=True);return code,result
 except Exception as e:print(code,'FAILED',str(e),flush=True);return code,None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:out={k:v for k,v in pool.map(run,countries.items()) if v}
Path('data/admin1.json').write_text(json.dumps(out,separators=(',',':')))
assert len(out)==10, 'Incomplete boundary bundle'
