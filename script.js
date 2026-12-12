document.documentElement.classList.add('js');
const button=document.querySelector('.menu');
const nav=document.querySelector('#site-nav');
if(button && nav){
  const close=()=>{nav.classList.remove('open');button.setAttribute('aria-expanded','false');};
  button.addEventListener('click',()=>{const open=nav.classList.toggle('open');button.setAttribute('aria-expanded',String(open));});
  document.addEventListener('click', e => { if (!button.contains(e.target)) close(); });
  document.addEventListener('focusin', e => { if (!nav.contains(e.target) && e.target !== button) close(); });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();button.focus();}});
  window.matchMedia('(min-width: 801px)').addEventListener('change',close);
}
