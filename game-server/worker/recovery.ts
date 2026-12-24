// Retry only operations that the caller has established are read-only or
// protected by the room's atomic request-id receipt. Never cache permissions.
export async function recover(operation:()=>Promise<Response>, attempts=2):Promise<Response> {
 for(let attempt=0;;attempt++){
  try {
   const response=await operation();
   if(![500,502,503,504].includes(response.status)||attempt+1>=attempts)return response;
   await response.body?.cancel();
  }catch(error){if(attempt+1>=attempts||(error as any)?.overloaded||((error as any)?.remote&&!(error as any)?.retryable))throw error;}
  await new Promise(resolve=>setTimeout(resolve,120+Math.floor(Math.random()*180)));
 }
}
export class AccessFailure extends Error {
 status:number;
 constructor(status:number){super(status===401?'Your session expired. Please sign in again.':status===403?'Access is not permitted.':'Access verification is temporarily unavailable. Please retry.');this.name='AccessFailure';this.status=status===401||status===403?status:503;}
}
