// One public origin; the game Worker still enforces every session and cabinet permission.
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/crisis-command'||url.pathname.startsWith('/crisis-command/')){
  if(!env.GAME)return new Response('The game connection is being updated. Please try again shortly.',{status:503,headers:{'Cache-Control':'no-store'}});
  return env.GAME.fetch(request);
 }
 return env.ASSETS.fetch(request);
}};
