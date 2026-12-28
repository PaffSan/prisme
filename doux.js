const H=document.documentElement,f=document.querySelector('iframe'),b=document.querySelector('.fen'),dit=document.querySelector('.dit'),T={r:'Claude commence, ChatGPT reprend au même endroit. Il a déjà lu toute la conversation.',d:'Ils se répondent, puis te disent sur quoi ils sont d’accord et ce qu’ils te conseillent.',a:'Avant de toucher à tes fichiers, l’IA te montre ce qu’elle veut faire. Tu dis oui, ou non.',v:'Tu parles, ta voix devient du texte dans la barre. Elle est comprise sur ton PC, elle n’est jamais envoyée.'};
const dire=m=>f?.contentWindow.postMessage(m,'*');
if(f){const taille=()=>f.style.transform='scale('+b.clientWidth/1240+')';new ResizeObserver(taille).observe(b);taille();dit.textContent=T.r;document.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{document.querySelectorAll('[data-c]').forEach(y=>y.setAttribute('aria-pressed',y==x));dit.textContent=T[x.dataset.c];dire({conv:x.dataset.c})})}
const bt=document.getElementById('look'),look=s=>{H.dataset.look=s?'sombre':'clair';dire({sombre:s});bt.setAttribute('aria-label',s?'Passer en clair':'Passer en sombre')};
let garde=null;try{garde=localStorage.getItem('look')}catch{}
const h=location.hash;if(h.includes('fixe'))H.classList.add('fixe');let s=h.includes('sombre')||!h.includes('clair')&&(garde?garde=='sombre':matchMedia('(prefers-color-scheme:dark)').matches);look(s);
bt.onclick=()=>{look(s=!s);try{localStorage.setItem('look',s?'sombre':'clair')}catch{}};addEventListener('message',e=>{if(e.data=='pret')look(s)});
document.querySelectorAll('[data-pipo]').forEach(e=>e.innerHTML=pipo(e.dataset.pipo));
const bas=document.querySelector('.p-bas .pipo');if(bas)new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();bas.dataset.h='coucou'}},{threshold:.9}).observe(bas);
