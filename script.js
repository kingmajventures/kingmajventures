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

const motion = matchMedia('(prefers-reduced-motion: reduce)');
for (const gallery of document.querySelectorAll('.gallery')) {
  const slides = gallery.querySelectorAll('img');
  const [previous, next, toggle] = gallery.querySelectorAll('button');
  const counter = gallery.querySelector('.controls span');
  let index = 0, timer, visible = true, start;
  let playing = !motion.matches;

  function schedule() {
    clearInterval(timer);
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    counter.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !document.hidden) {
      timer = setInterval(() => advance(1), 6500);
    }
  }
  function advance(step, manual = false) {
    if (manual) {
      playing = false;
      schedule();
    }
    index = (index + step + slides.length) % slides.length;
    slides.forEach((slide,i) => {
      slide.classList.toggle('current', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    counter.textContent = [index + 1, slides.length].map(n => String(n).padStart(2,'0')).join(' / ');
  }
  previous.onclick = () => advance(-1,true);
  next.onclick = () => advance(1,true);
  toggle.onclick = () => { playing = !playing; schedule(); };
  gallery.onkeydown = e => {
    if (['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      advance(e.key === 'ArrowLeft' ? -1 : 1,true);
    }
  };
  gallery.onpointerdown = e => {
    start = e.pointerType === 'touch' && !e.target.closest('.controls') ? e.clientX : null;
  };
  gallery.onpointerup = e => {
    if (start != null && Math.abs(e.clientX-start)>45) advance(e.clientX < start ? 1 : -1,true);
    start = null;
  };
  motion.addEventListener('change', () => { playing = !motion.matches; schedule(); });
  document.addEventListener('visibilitychange',schedule);
  advance(0);
  schedule();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, {threshold:0.2}).observe(gallery);
  }
}
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('arrive');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.intro,.services,.split').forEach(el => reveal.observe(el));
}

// Only reveal venue images once the actual asset has loaded.
for (const figure of document.querySelectorAll('.photo-pending')) {
  const img = figure.querySelector('img');
  if (!img) continue;
  // Hidden lazy images may not start loading; explicitly request these assets.
  img.loading = 'eager';
  const show = () => { if (img.naturalWidth > 0) { figure.hidden = false; if (figure.classList.contains('venue-photo')) { const status = document.getElementById('venue-photo-status'); if (status) status.hidden = true; } } };
  img.addEventListener('load', show, {once:true});
  if (img.complete) show();
}
