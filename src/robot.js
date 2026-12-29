import {createStudio} from './studio.js';

const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
const ease = (a,b,speed) => a + (b-a)*speed;

export function animate(canvas,context,onStop) {
  const studio=createStudio(canvas,context);
  const region=canvas.parentElement;
  const controls=new AbortController();
  const listen=(target,name,handler)=>target.addEventListener(name,handler,{signal:controls.signal,passive:true});
  const state={yaw:-.44,pitch:.035,blink:1,attention:0,scroll:0};
  let x=0, y=0, attention=0, scroll=0, frame, last=0, blinkTime=3.7;
  let visible=true, elapsed=0, disposed=false;
  let ratio=Math.min(window.devicePixelRatio*1.25,canvas.clientWidth<600?1.55:1.35);
  let costlyFrames=0;
  function resize() {
    const {clientWidth:w,clientHeight:h}=canvas;
    if(w>0&&h>0) studio.resize(w,h,Math.min(ratio,1100/Math.max(w,h)));
  }
  function dispose(){
    if (disposed) return;
    disposed=true;
    cancelAnimationFrame(frame);
    controls.abort();
    observer.disconnect();
    size.disconnect();
    region.classList.remove('rendered');
    studio.dispose();
    onStop();
  }
  function draw(now) {
    if(disposed) return;
    frame=requestAnimationFrame(draw);
    const delta=now-last;
    if (delta < 1000/36) return;
    // Retain the still on devices that cannot sustain a responsive frame rate.
    if (elapsed>1 && delta>90) costlyFrames++;
    else costlyFrames=Math.max(0,costlyFrames-1);
    if(costlyFrames>9) {
      if(ratio<=.81) return dispose();
      ratio=.8;
      costlyFrames=0;
      resize();
    }
    last=now;
    const dt=Math.min(.08,delta*.001);
    elapsed+=dt;
    if (elapsed>blinkTime+.18) blinkTime=elapsed+4+Math.random()*4;
    state.blink=1-.91*Math.sin(clamp((elapsed-blinkTime)/.18,0,1)*Math.PI);
    const move=1-Math.exp(-dt*5.1);
    state.attention=ease(state.attention,attention,move);
    state.yaw=ease(state.yaw,-.44+x*.5+.023*Math.sin(elapsed*.69),move);
    state.pitch=ease(state.pitch,.035+y*.228+.016*Math.sin(elapsed*1.19),move);
    state.scroll=ease(state.scroll,scroll,move);
    studio.render(state);
    region.classList.add('rendered');
  }
  function resume() {
    cancelAnimationFrame(frame);
    last=performance.now();
    if(visible && !document.hidden && !disposed) frame=requestAnimationFrame(draw);
  }
  const size=new ResizeObserver(resize);
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    resume();
  });
  function look(clientX,clientY) {
    const rect=region.getBoundingClientRect();
    x=clamp((clientX-rect.left-rect.width*.22)/(rect.width*.72),-1,1);
    y=clamp((clientY-rect.top-rect.height*.43)/(rect.height*.53),-1,1);
  }
  listen(window,'pointermove',e=>{if(visible&&e.pointerType!=='touch')look(e.clientX,e.clientY)});
  listen(document.documentElement,'pointerleave',()=>{x=y=attention=0});
  listen(document,'pointerover',e=>{attention=e.target.closest('.hero a')?1:0});
  listen(document,'focusin',e=>{
    attention=e.target.closest('.hero a')?1:0;
    if(attention){
      const rect=e.target.getBoundingClientRect();
      look(rect.left,rect.top);
    }
  });
  listen(window,'scroll',()=>{scroll=clamp(window.scrollY/window.innerHeight,0,1)});
  listen(document,'visibilitychange',resume);
  listen(canvas,'webglcontextlost',dispose);
  listen(window,'pagehide',event=>{if(!event.persisted)dispose()});
  size.observe(region);
  observer.observe(region);
  resize();
  resume();
  return dispose;
}
