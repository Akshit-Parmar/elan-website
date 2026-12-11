// Fixed public geographic providers only. No user-controlled upstream URL or credentials.
export async function mapFetch(path:string,base:string,origin:string):Promise<Response|null>{
 let upstream='';
 if(path==='/map/planet')upstream='https://tiles.openfreemap.org/planet';
 else if(/^\/map\/vector\/[A-Za-z0-9_/-]+\.pbf$/.test(path))upstream='https://tiles.openfreemap.org/'+path.slice('/map/vector/'.length);
 else if(/^\/map\/fonts\/[A-Za-z0-9% _,.-]+\/\d+-\d+\.pbf$/.test(path))upstream='https://tiles.openfreemap.org/fonts/'+path.slice('/map/fonts/'.length);
 else if(/^\/map\/elevation\/(?:\d{1,2})\/\d+\/\d+\.png$/.test(path))upstream='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+path.slice('/map/elevation/'.length);
 else return null;
 try{
  const response=await fetch(upstream,{signal:AbortSignal.timeout(12000),cf:{cacheEverything:true,cacheTtl:86400}} as RequestInit);
  if(!response.ok)return new Response('Map provider unavailable',{status:502,headers:{'Cache-Control':'no-store'}});
  const h={'Content-Type':response.headers.get('Content-Type')||'application/octet-stream','Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'};
  if(path==='/map/planet'){
   const data:any=await response.json();data.tiles=(data.tiles||[]).filter((u:unknown)=>typeof u==='string'&&u.startsWith('https://tiles.openfreemap.org/')&&u.endsWith('.pbf')).map((u:string)=>origin+base+'/map/vector/'+u.slice('https://tiles.openfreemap.org/'.length));
   if(!data.tiles.length)throw Error('Invalid tile configuration');return Response.json(data,{headers:h});
  }
  return new Response(response.body,{headers:h});
 }catch{return new Response('Map service timed out. Retry the map.',{status:504,headers:{'Cache-Control':'no-store'}})}
}
