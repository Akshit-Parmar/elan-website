// One public origin; the game Worker still enforces every session and cabinet permission.
export default {async fetch(request,env,ctx){
 const url=new URL(request.url);
 if(url.pathname==='/crisis-command'||url.pathname.startsWith('/crisis-command/')){
  if(!env.GAME)return new Response('The game connection is being updated. Please try again shortly.',{status:503,headers:{'Cache-Control':'no-store'}});
  // Only public geographic resources use the edge cache. Never cache game state,
  // profiles, local records, access tokens or HTML here. Strip arbitrary query
  // strings/cookies from the cache key, not from the authority request.
  const geographic=request.method==='GET'&&/^\/crisis-command\/map\/(?:vector|fonts|elevation)\//.test(url.pathname);
  const cache=geographic&&typeof caches!=='undefined'?caches.default:null;
  const key=cache?new Request(url.origin+url.pathname+'?geo-cache=2'):null;
  if(cache&&key){try{const hit=await cache.match(key);if(hit)return hit;}catch{ /* Cache failure must not prevent loading. */ }}
  const response=await env.GAME.fetch(request);
  if(cache&&key&&response.ok&&/^public,/.test(response.headers.get('Cache-Control')||'')){
   const write=cache.put(key,response.clone()).catch(()=>{});
   if(ctx?.waitUntil)ctx.waitUntil(write);else await write;
  }
  return response;
 }
 return env.ASSETS.fetch(request);
}};
