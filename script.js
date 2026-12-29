const root=document.documentElement;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function readSetting(name) {
  try { return localStorage.getItem(name); } catch { return null; }
}
function remember(name,value) {
  try { localStorage.setItem(name,value); } catch { /* This visit only. */ }
}
if (readSetting('theme') === 'light') root.dataset.theme='light';

function navigation() {
  const theme=document.querySelector('#theme');
  const menu=document.querySelector('.menu');
  const nav=document.querySelector('#primary');
  const mode=()=>{
    const dark=root.dataset.theme==='dark';
    theme.setAttribute('aria-pressed',String(dark));
    theme.title=dark?'Switch to light mode':'Switch to dark mode';
  };
  mode();
  theme.hidden=false;
  theme.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='light'?'dark':'light';
    remember('theme',root.dataset.theme);
    mode();
  });
  menu.hidden=false;
  const close=()=>{
    menu.setAttribute('aria-expanded','false');
    nav.classList.remove('open');
  };
  menu.addEventListener('click',()=>{
    menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
  });
  document.addEventListener('click',event=>{if(!menu.contains(event.target))close()});
  function dismissOutside(event) {
    if(nav.classList.contains('open')&&!menu.contains(event.target)&&!nav.contains(event.target))close();
  }
  // WebKit may not dispatch click when a finger taps a non-interactive surface.
  document.addEventListener('pointerdown',dismissOutside);
  document.addEventListener('focusin',dismissOutside);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.classList.contains('open')) {
      close();
      menu.focus();
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change',close);
}

function caseStudies() {
  const preview=document.querySelector('.preview');
  if(!preview) return;
  const picture=preview.querySelector('img');
  const caption=preview.querySelector('.figure');
  const labels=preview.querySelectorAll('.flow span');
  document.querySelectorAll('.card').forEach((link,i)=>{
    const update=()=>{
      if (window.innerWidth<=760) return;
      const path='/assets/'+link.dataset.preview+'.svg';
      if(picture.getAttribute('src')===path) return;
      const stages=link.dataset.flow.split('|');
      labels.forEach((el,index)=>{el.textContent=stages[index]});
      caption.textContent='Fig. '+String(i+1).padStart(2,'0');
      picture.src=path;
      if(!reduced.matches)picture.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240});
    };
    link.addEventListener('pointerenter',update);
    link.addEventListener('focus',update);
  });
}

function robot() {
  const stage=document.querySelector('.portrait');
  if(!stage||!('IntersectionObserver' in window)||!('ResizeObserver' in window))return;
  const {connection,deviceMemory,hardwareConcurrency}=window.navigator;
  if (connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType)
      ||deviceMemory<=2||hardwareConcurrency<=2) return;
  const canvas=stage.querySelector('canvas');
  const motion=document.querySelector('.motion');
  let loading=false, stop, nearby=false, failed=false;
  // On phones, keep the lightweight portrait until the visitor requests 3D.
  const savedMotion=readSetting('robot');
  const touchFirst=window.matchMedia('(hover: none), (pointer: coarse), (max-width: 760px)').matches;
  let paused=savedMotion==='paused'||(savedMotion!=='playing'&&touchFirst);
  function syncButton() {
    motion.classList.toggle('paused',paused);
    motion.setAttribute('aria-label',paused?'Play robot':'Pause robot');
    motion.title=motion.getAttribute('aria-label');
    motion.hidden=failed||reduced.matches||(!stop&&!paused);
  }
  async function start() {
    if(stop||loading||!nearby||paused||reduced.matches||failed)return;
    loading=true;
    try{
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
      if(!gl) {failed=true;return;}
      const {animate}=await import('/assets/robot.js');
      if(!nearby||paused||reduced.matches)return;
      stop=animate(canvas,gl,()=>{
        if(!paused&&!reduced.matches)failed=true;
        stop=null;
        syncButton();
      });
    } catch {
      failed=true;
      stage.classList.remove('rendered');
    } finally {
      loading=false;
      syncButton();
    }
  }
  function update() {
    if(paused||reduced.matches)stop?.();
    else if('requestIdleCallback' in window)window.requestIdleCallback(start,{timeout:1800});
    else window.setTimeout(start,250);
    syncButton();
  }
  motion.addEventListener('click',()=>{
    paused=!paused;
    remember('robot',paused?'paused':'playing');
    update();
  });
  reduced.addEventListener('change',update);
  new IntersectionObserver(([entry])=>{
    nearby=entry.isIntersecting;
    if(nearby)update();
  }).observe(stage);
}

function reveal() {
  if(!('IntersectionObserver' in window)||reduced.matches)return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      const heading=entry.target;
      observer.unobserve(heading);
      if(!reduced.matches) heading.animate(
        [{opacity:.6,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
        {duration:490,easing:'cubic-bezier(.22,.8,.25,1)'});
    }
  });
  document.querySelectorAll('.section-heading').forEach(el=>observer.observe(el));
}
document.addEventListener('DOMContentLoaded',()=>{
  navigation();
  caseStudies();
  reveal();
});
window.addEventListener('load',()=>{
  robot();
  if('serviceWorker' in window.navigator)window.navigator.serviceWorker.register('/service-worker.js').catch(()=>{});
});
