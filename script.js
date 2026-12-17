document.documentElement.classList.add('js');
const button=document.querySelector('.menu');
const nav=document.querySelector('#site-nav');
if(button && nav){
  const menuLabel=button.querySelector('span');
  const close=()=>{nav.classList.remove('open');button.setAttribute('aria-expanded','false');if(menuLabel)menuLabel.textContent='Menu';};
  button.addEventListener('click',()=>{const open=nav.classList.toggle('open');button.setAttribute('aria-expanded',String(open));if(menuLabel)menuLabel.textContent=open?'Close':'Menu';});
  document.addEventListener('click', e => { if (!button.contains(e.target)&&!nav.contains(e.target)) close(); });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
  document.addEventListener('focusin', e => { if (!nav.contains(e.target) && !button.contains(e.target)) close(); });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();button.focus();}});
  window.matchMedia('(min-width: 1001px)').addEventListener('change',close);
}

// In-page photo viewer: retain ordinary links as a fallback without JavaScript.
(()=>{
 const dialog=document.querySelector('#photo-viewer');
 if(!dialog||typeof dialog.showModal!=='function')return;
 const links=Array.from(document.querySelectorAll('.original-gallery .venue-photo a'));
 if(!links.length)return;
 const image=dialog.querySelector('#viewer-image'),stage=dialog.querySelector('.viewer-stage'),title=dialog.querySelector('#photo-title'),count=dialog.querySelector('#viewer-count');
 const close=dialog.querySelector('.viewer-close'),out=dialog.querySelector('[data-viewer=out]'),inside=dialog.querySelector('[data-viewer=in]');
 let index=0,zoom=1,origin=null,startX=null,startY=null;
 function resize(){if(!image.naturalWidth||!dialog.open)return;const style=getComputedStyle(stage);const w=Math.max(1,stage.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight));const h=Math.max(1,stage.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom));const low=image.naturalWidth<600||image.naturalHeight<400;const fit=Math.min(w/image.naturalWidth,h/image.naturalHeight,low?2:Infinity);const quality=dialog.querySelector('#viewer-quality');if(quality)quality.hidden=!low;image.style.width=Math.floor(image.naturalWidth*fit*zoom)+'px';image.style.height=Math.floor(image.naturalHeight*fit*zoom)+'px';stage.classList.toggle('is-zoomed',zoom>1);out.disabled=zoom<=1;inside.disabled=zoom>=3;}
 function setZoom(value){zoom=Math.max(1,Math.min(3,value));resize();stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;}
 function show(i){index=(i+links.length)%links.length;zoom=1;image.hidden=true;dialog.querySelector('#viewer-error').hidden=true;image.removeAttribute('src');image.style.width='';image.style.height='';const link=links[index];const thumbnail=link.querySelector('img');title.textContent=link.closest('figure').querySelector('figcaption strong')?.textContent||thumbnail.alt;count.textContent=(index+1)+' / '+links.length;image.alt=thumbnail.alt;image.src=link.href;stage.scrollTo(0,0);if(image.complete&&image.naturalWidth){image.hidden=false;resize();}}
 image.addEventListener('load',()=>{image.hidden=false;setZoom(1);});image.addEventListener('error',()=>{image.hidden=true;dialog.querySelector('#viewer-error').hidden=false;});
 links.forEach((link,i)=>link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();origin=link;dialog.showModal();document.documentElement.classList.add('viewer-open');show(i);close.focus();}));
 close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.documentElement.classList.remove('viewer-open');origin?.focus({preventScroll:true});});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.querySelector('[data-viewer=prev]').onclick=()=>show(index-1);dialog.querySelector('[data-viewer=next]').onclick=()=>show(index+1);out.onclick=()=>setZoom(zoom-.5);inside.onclick=()=>setZoom(zoom+.5);dialog.querySelector('[data-viewer=fit]').onclick=()=>setZoom(1);image.addEventListener('click',()=>setZoom(zoom>1?1:2));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(zoom>1&&e.target===stage)return;e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}else if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoom+.5);}else if(e.key==='-'){e.preventDefault();setZoom(zoom-.5);}});
 stage.addEventListener('touchstart',e=>{if(e.touches.length===1&&zoom===1){startX=e.touches[0].clientX;startY=e.touches[0].clientY;}else startX=null;},{passive:true});stage.addEventListener('touchend',e=>{if(startX===null)return;const t=e.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;startX=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)show(index+(dx<0?1:-1));},{passive:true});
 window.addEventListener('resize',resize);if('ResizeObserver'in window)new ResizeObserver(resize).observe(stage);
})();

// General enquiry: messages are reviewed and sent in the visitor's own messaging app.
const enquiryForm=document.querySelector('#enquiry-form');
if(enquiryForm){enquiryForm.hidden=false;enquiryForm.addEventListener('submit',event=>{event.preventDefault();const values=new FormData(enquiryForm);const status=document.querySelector('#enquiry-status');if(String(values.get('name')).trim().length<2||String(values.get('message')).trim().length<5){status.textContent='Please enter your name and a message of at least five characters.';status.classList.add('error');return;}status.classList.remove('error');status.textContent='Opening your messaging app. Review and send your message there; delivery has not yet been confirmed.';const message=['Hello KINGMAJ VENTURES,','', 'Name: '+values.get('name'),'Contact: '+(values.get('contact')||'Not provided'),'Topic: '+values.get('topic'),'','Message: '+values.get('message')].join('\n');if(event.submitter?.value==='email'){location.href='mailto:owusukonadu1992@gmail.com?subject='+encodeURIComponent('KINGMAJ VENTURES general enquiry')+'&body='+encodeURIComponent(message);}else{location.href='https://wa.me/4917662063758?text='+encodeURIComponent(message);}});}

// Keep the mobile contact bar clear of the on-screen keyboard.
if(enquiryForm){enquiryForm.addEventListener('focusin',e=>{if(e.target.matches('input,textarea,select'))document.documentElement.classList.add('form-keyboard');});enquiryForm.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!enquiryForm.contains(document.activeElement)||!document.activeElement.matches('input,textarea,select'))document.documentElement.classList.remove('form-keyboard');}));}

// Native anchor scrolling preserves browser history; reveal the selected section when it arrives.
(()=>{
 const navLinks=Array.from(document.querySelectorAll('#site-nav a[href^="#"]'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hero=document.querySelector('.hero');
 const sections=navLinks.map(link=>({link,section:link.hash==='#top'?hero:document.getElementById(link.hash.slice(1))})).filter(x=>x.section);
 let requested=null,frame=0;
 function mark(link){navLinks.forEach(a=>{if(a===link)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 function update(){frame=0;const line=(document.querySelector('.header')?.getBoundingClientRect().bottom||0)+Math.min(100,innerHeight*.18);let current=sections[0];for(const item of sections){if(item.section.getBoundingClientRect().top<=line)current=item;}if(innerHeight+scrollY>=document.documentElement.scrollHeight-3){current=sections.find(x=>x.link.hash==='#enquiry')||current;}if(current)mark(current.link);if(requested){const r=requested.getBoundingClientRect();if(r.top<innerHeight*.55&&r.bottom>line){if(!reduced.matches){requested.classList.remove('section-arrival');void requested.offsetWidth;requested.classList.add('section-arrival');}requested=null;}}}
 function schedule(){if(!frame)frame=requestAnimationFrame(update);}
 navLinks.forEach(link=>link.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;requested=sections.find(x=>x.link===link)?.section||null;schedule();}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('hashchange',schedule);document.addEventListener('animationend',e=>{if(e.animationName==='section-arrive')e.target.closest('.section-arrival')?.classList.remove('section-arrival');});schedule();
 const art=document.querySelector('.hero-art-wrap'),toggle=art?.querySelector('.motion-toggle');if(!art||!toggle)return;
 let paused=false,visible=true;function sync(){const playing=!paused&&!reduced.matches&&visible&&!document.hidden;art.classList.toggle('is-playing',playing);toggle.hidden=reduced.matches;toggle.textContent=paused?'Play animation':'Pause animation';toggle.setAttribute('aria-pressed',String(paused));}toggle.addEventListener('click',()=>{paused=!paused;sync();});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.1}).observe(art);sync();
})();
