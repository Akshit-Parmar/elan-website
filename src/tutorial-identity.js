import {createClient} from './protected-client.js';
let client;
export async function getTutorialToken(){
 if(!client){const r=await fetch('/assets/public-config.json');if(!r.ok)throw Error('Could not read website account settings.');const c=await r.json();client=createClient(c.supabaseUrl,c.publishableKey,{auth:{detectSessionInUrl:false}})}
 const {data,error}=await client.auth.getSession();if(error)throw error;return data.session?.access_token||'';
}
