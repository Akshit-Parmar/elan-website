export type SaveState={text:string;failed:boolean;pending:boolean};
export class TutorialRecorder{
 readonly id=crypto.randomUUID();readonly secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
 private queue:any[]=[];private ready=false;private sequence=0;private working=false;private token='';private identified=false;
 constructor(private role:string,private notify:(s:SaveState)=>void){}
 private async post(path:string,data:any){const r=await fetch('/crisis-command/tutorial-responses/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...(this.token?{Authorization:'Bearer '+this.token}:{})},body:JSON.stringify({id:this.id,secret:this.secret,...data}),signal:AbortSignal.timeout(12000),keepalive:true});if(!r.ok){const b:any=await r.json().catch(()=>({}));throw Error(b.error||'Saving is unavailable.')}return r.json()}
 add(lesson:number,answer:any){this.queue.push({sequence:++this.sequence,lesson,answer:JSON.parse(JSON.stringify(answer))});void this.flush()}
 async flush(){if(this.working)return;this.working=true;this.notify({text:'Saving tutorial responses…',failed:false,pending:true});try{
  if(!this.identified){
   // The main website owns its Supabase session. Do not parse or trust localStorage identity.
   const path='/assets/tutorial-identity.js';const bridge=await import(/* @vite-ignore */ path);this.token=await bridge.getTutorialToken();this.identified=true;
  }
  if(!this.ready){await this.post('start',{role:this.role,notice:'tutorial-review-v1'});this.ready=true}
  while(this.queue.length){await this.post('event',this.queue[0]);this.queue.shift()}
  this.notify({text:'Submitted tutorial responses saved for Akshit’s review.',failed:false,pending:false});
 }catch(e:any){this.identified=false;this.notify({text:'Responses have not all been saved. Keep this tab open and select Retry saving. '+e.message,failed:true,pending:!!this.queue.length})}finally{this.working=false}}
 hasPending(){return this.queue.length>0}
}
