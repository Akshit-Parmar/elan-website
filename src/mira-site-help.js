import {availableTopics,searchTopics} from './mira-site-topics.js';
// Keep the game’s existing role-aware Mira. Never mount two assistants.
if(!location.pathname.startsWith('/crisis-command/')&&!document.querySelector('elan-prepared-help'))mount();
function mount(){
 const host=document.createElement('elan-prepared-help');document.body.append(host);const root=host.attachShadow({mode:'open'});
 const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/mira-site-help.css';root.append(css);
 const make=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
 const launcher=make('button','Ask Mira');launcher.className='launcher';launcher.type='button';launcher.setAttribute('aria-haspopup','dialog');root.append(launcher);
 const dialog=make('dialog');dialog.setAttribute('aria-label','Mira website help');const header=make('header'),identity=make('div');identity.append(make('strong','Mira'),make('small','ÉLAN · PREPARED HELP'));const close=make('button','Close');close.type='button';close.setAttribute('aria-label','Close Mira');header.append(identity,close);
 const title=make('h2','Where to go. What to do.');const label=make('label','Find a page or task'),input=make('input');input.type='search';input.maxLength=200;input.placeholder='Try “interviews” or “reset password”';label.append(input);const content=make('div');content.className='content';const status=make('p');status.setAttribute('role','status');const foot=make('footer','Prepared instructions · Search stays in this browser.');dialog.append(header,title,label,content,status,foot);root.append(dialog);
 let selected=null,last='',highlight=null,timeout;
 const list=()=>{const all=availableTopics(document);return [...all.filter(t=>t.selector),...all.filter(t=>!t.selector)]};
 function clearHighlight(){clearTimeout(timeout);if(highlight){highlight.style.outline=highlight.dataset.miraOldOutline||'';delete highlight.dataset.miraOldOutline;highlight=null}}
 function shut(){dialog.close();launcher.focus()}
 function render(){const allowed=list();last=allowed.map(t=>t.id).join('|');if(selected&&!allowed.some(t=>t.id===selected.id))selected=null;content.replaceChildren();status.textContent='';
 if(selected){const t=selected,back=make('button','← Back to topics');back.onclick=()=>{selected=null;render()};content.append(back,make('small',t.area),make('h3',t.title));const steps=make('ol');for(const step of t.steps)steps.append(make('li',step));content.append(steps);
 if(t.selector){const show=make('button','Show me');show.className='primary';show.onclick=()=>{const nav=document.querySelector(t.selector);if(!nav){selected=null;render();status.textContent='Your workspace access has changed. Sign in or reopen your workspace.';return}shut();clearHighlight();nav.click();nav.scrollIntoView({block:'nearest'});nav.focus();highlight=nav;nav.dataset.miraOldOutline=nav.style.outline;nav.style.outline='3px solid #b16e39';timeout=setTimeout(clearHighlight,8000)};content.append(show)}else{const link=make('a','Open this page →');link.className='primary';link.href=t.url;content.append(link)}
 }else{const results=searchTopics(allowed,input.value);content.append(make('small',input.value?'MATCHING TOPICS':'HELP FOR THIS AREA'));for(const t of results){const b=make('button');b.className='topic';b.append(make('strong',t.title),make('small',t.area+' →'));b.onclick=()=>{selected=t;render();content.scrollTop=0};content.append(b)}if(!results.length){content.append(make('p','No matching prepared answer. Try “application”, “tasks”, “photos”, “password” or “tutorial”.'));const browse=make('button','Browse all topics');browse.onclick=()=>{input.value='';render()};content.append(browse)}}
 }
 launcher.onclick=()=>{render();dialog.showModal();input.focus()};close.onclick=shut;dialog.addEventListener('cancel',e=>{e.preventDefault();shut()});input.oninput=()=>{selected=null;render()};
 const observer=new MutationObserver(()=>{if(dialog.open&&list().map(t=>t.id).join('|')!==last)render()});observer.observe(document.body,{subtree:true,childList:true});
 window.addEventListener('pagehide',()=>{observer.disconnect();clearHighlight()},{once:true});
}
