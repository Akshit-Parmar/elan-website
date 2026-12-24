// One-use, document-local bootstrap. Never persist an authorised view across visits.
type InitialRoom={started:number;response:Promise<Response|null>};
export async function takeInitialRoomResponse(host:any=typeof window==='undefined'?{}:window,now=Date.now()):Promise<Response|null>{
 const initial:InitialRoom|undefined=host.__elanRoomLoad;
 delete host.__elanRoomLoad;
 if(!initial)return null;
 const response=await initial.response.catch(()=>null);
 if(now-initial.started>15000){await response?.body?.cancel();return null}
 return response;
}
