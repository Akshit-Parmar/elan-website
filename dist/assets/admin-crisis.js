export async function openCrisis({host,editor,status,isCurrent}){
 editor.replaceChildren();
 if(!document.querySelector('link[data-crisis-style]')){const link=document.createElement('link');link.rel='stylesheet';link.href='/assets/crisis-preview.css';link.dataset.crisisStyle='';document.head.append(link);}
 const response=await fetch('/assets/crisis-controls.txt');
 if(!response.ok)throw new Error('Crisis Command controls could not load. Refresh and try again.');
 const html=await response.text();if(!isCurrent())return;
 host.innerHTML=html;
 const {startCrisis}=await import('./crisis-preview.js');if(!isCurrent())return;
 await startCrisis(host);if(isCurrent())status('');
}
