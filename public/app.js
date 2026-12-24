'use strict';
const q = (selector) => document.querySelector(selector);
const qa = (selector) => [...document.querySelectorAll(selector)];
const hero = q('.hero'), header = q('.header');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = q('#portrait'), frame = q('.frame'), focusSwitch = q('#focus-switch');
const menu = q('#menu');
const networks = q('.networks'), scrollLink = q('.scroll');
const sky=q('.sky'), opening=q('.opening');
const networkStop = q('#reseaux'), track = q('.hero-track');
const deskStop=q('#studio'), desk=q('.desktop-scene'), bar=q('.hero-bar');

// Only the desktop cover blends into the unprinted desk before the tear.
// On phones the first gesture leaves a full stop to fetch and decode it.
const phoneCover=matchMedia('(max-width:760px) and (orientation:portrait) and (min-height:465px)');
const plate=desk.querySelector('.studio-photo');
let preparing=false,deskReady=false;
function loadPlate(){
  if(!plate.hasAttribute('src'))plate.src=plate.dataset.src;
}
function prepareDesk(){
  if(preparing)return;
  preparing=true;
  loadPlate();
  const detail=desk.querySelector('.desk-detail');
  detail.src=detail.dataset.src;
  const layers=[plate,detail];
  for(const src of ['francfort.webp','desk-corner.webp','studio-cut.svg']){
    const image=new Image();
    image.src=src;
    layers.push(image);
  }
  hero.classList.add('prepare-desk');
  Promise.all(layers.map(img=>img.decode?.().catch(()=>{}))).then(()=>{
    deskReady=true;
    onScroll();
  });
}
if(!phoneCover.matches)loadPlate();
phoneCover.addEventListener('change',()=>{if(!phoneCover.matches)loadPlate()});
if(['#reseaux','#focus','#studio'].includes(location.hash))prepareDesk();

// Read the sticky track on layout changes, never between animation writes.
const metrics={};
function measureIntro(){
  metrics.top=track.getBoundingClientRect().top+scrollY;
  metrics.social=networkStop.offsetTop;
  metrics.studio=deskStop.offsetTop;
  metrics.height=hero.clientHeight;
  metrics.width=hero.clientWidth;
  metrics.end=opening.clientHeight;
}
measureIntro();
const trackPosition=()=>Math.max(0,scrollY-metrics.top);

// The two stills have the same camera framing. Only the reveal mask moves.
let pinned = false, touchStart = null, following = false;
function revealAt(x, y) {
  frame.style.setProperty('--x', x + '%');
  frame.style.setProperty('--y', y + '%');
  portrait.classList.add('active');
}
function pinFocus(next) {
  pinned = next;
  following = false;
  focusSwitch.setAttribute('aria-pressed',String(next));
  if (next) revealAt(53.5,50);
  else portrait.classList.remove('active');
}
function endHover() {
  following=false;
  if(!pinned) portrait.classList.remove('active');
}
function follow(e) {
  if (pinned || bar.inert || !desk.inert || (e.pointerType === 'touch' && !touchStart)) return;
  const r = frame.getBoundingClientRect();
  const x = 100*(e.clientX-r.left)/r.width;
  const y = 100*(e.clientY-r.top)/r.height;
  // Keep the effect on the subject and leave the outer backdrop quiet.
  if (Math.hypot((x-52)/24,(y-40)/40)>1.05) {endHover();return}
  following=true;
  revealAt(x,y);
}
portrait.addEventListener('pointermove',follow);
portrait.addEventListener('pointerleave',endHover);
portrait.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch' || !e.isPrimary || bar.inert) return;
  touchStart={x:e.clientX,y:e.clientY};
  follow(e);
});
portrait.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch' || !touchStart) return;
  const tap=Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)<10;
  touchStart=null;
  if(tap) pinFocus(!pinned);
  else endHover();
});
portrait.addEventListener('pointercancel',()=>{touchStart=null;endHover()});
focusSwitch.addEventListener('click',()=>pinFocus(!pinned));
window.addEventListener('keydown',e=>{if(e.key==='Escape' && !q('dialog[open]'))pinFocus(false)});
window.addEventListener('blur',endHover);
window.addEventListener('resize',endHover);
// A single long gesture can reach the social frame or the desk, never
// skip across them. From the desk onward scrolling is completely native.
function createIntroStops() {
  let position=trackPosition();
  let destination=null, parkedAt=null, lastWheel=-Infinity;
  function brake(e) {
    if(e.deltaY>0 && !e.ctrlKey && e.cancelable && !q('dialog[open]')) e.preventDefault();
  }
  function release() {
    if(parkedAt!==null) window.removeEventListener('wheel',brake);
    parkedAt=null;
    destination=null;
    lastWheel=-Infinity;
  }
  function begin() {
    release();
    if(position<metrics.social-1)destination='social';
    else if(position<metrics.studio-1)destination='studio';
  }
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY) || q('dialog[open]')) return;
    if(e.deltaY<0){release();return}
    const now=performance.now();
    // Inertia can last much longer than the initial swipe. A quiet interval
    // AND a new wheel event are required. No timer ever advances the page.
    if(now-lastWheel>220 && (parkedAt===null || now-parkedAt>=450)) begin();
    lastWheel=now;
  },{passive:true});
  window.addEventListener('touchstart',e=>{
    if(e.touches.length===1 && !q('dialog[open]')) begin();
  },{passive:true});
  window.addEventListener('keydown',e=>{
    if(e.repeat || e.defaultPrevented || q('dialog[open]')) return;
    if(['ArrowDown','PageDown',' '].includes(e.key) && !e.shiftKey) begin();
    else if(['ArrowUp','PageUp','Home','End','Tab',' '].includes(e.key)) release();
  });
  // An explicit link or history navigation always takes priority.
  window.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]')) release()},true);
  window.addEventListener('popstate',release);
  window.addEventListener('hashchange',release);
  window.addEventListener('pageshow',release);
  window.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse') release()},{passive:true});

  return y=>{
    position=y;
    if(!destination)return y;
    const stop=metrics[destination];
    if(y<stop-1)return y;
    if(parkedAt===null){
      parkedAt=performance.now();
      window.addEventListener('wheel',brake,{passive:false});
    }
    // Keep touch momentum and large wheel deltas inside the landing frame.
    if(y>stop+.5) window.scrollTo({top:stop,behavior:'instant'});
    position=stop;
    return stop;
  };
}
const introStop=createIntroStops();

// The paper and the interactive setup share one final camera position.
const paper=typeof createPaper==='function' ? createPaper(q('.paper'),portrait,networks) : null;
const mobileStudio=q('.studio-mobile');
const ramp=(v,start,end)=>{
  const t=Math.max(0,Math.min(1,(v-start)/(end-start)));
  return t*t*(3-2*t);
};
const signoff=q('.signoff'),stage=signoff.querySelector('.signoff-stage');
let lastScale='',nearSignoff=false;
new IntersectionObserver(([entry])=>{
  nearSignoff=entry.isIntersecting;
  if(nearSignoff)onScroll();
  else header.classList.remove('signing-off');
},{rootMargin:'320px 0px'}).observe(signoff);
function updateSignoff(){
  const {top,height}=signoff.getBoundingClientRect();
  const screen=stage.clientHeight;
  header.classList.toggle('signing-off',top<=1);
  if(top>=innerHeight)return;
  // Start as the ink enters view. The extra scroll ends at the page bottom.
  const start=screen*.62;
  const progress=reduce.matches?1:ramp(start-top,0,start+height-screen-1);
  const scale=(.3+.7*progress).toFixed(5);
  if(lastScale!==scale){
    signoff.style.setProperty('--signature-scale',scale);
    lastScale=scale;
  }
}
let lastFrame='',pending=false;
let motion=null, phase=0, inDesk=false;
let beyondIntro=false;
function updateScroll(time=0) {
  const y=introStop(trackPosition());
  if(nearSignoff)updateSignoff();
  if(following && !touchStart) endHover();
  if(y>0 && y<metrics.end+metrics.height && !preparing)prepareDesk();
  if(y>metrics.end && beyondIntro && !motion)return;
  beyondIntro=y>metrics.end;
  const a=metrics.social-1,b=metrics.studio-1;
  const p=reduce.matches?Number(y>=a*.52):ramp(y,0,a);
  const snap=!time || !paper || reduce.matches || document.hidden || y>b+metrics.height*.08 || y<a*.46;
  const enter=inDesk ? y>a+2 : y>=b && (snap || deskReady);
  if(snap){
    motion=null;
    inDesk=enter;
    phase=Number(enter);
  }else if(enter!==inDesk){
    inDesk=enter;
    // Run back along the same tear when a swipe reverses mid-transition.
    const to=Number(enter);
    const duration=(enter?960:690)*Math.abs(to-phase);
    motion=duration?{from:phase,to,start:time,duration}:null;
  }
  if(motion){
    const t=Math.min(1,(time-motion.start)/motion.duration);
    phase=motion.from+(motion.to-motion.from)*t;
    if(t>=1){phase=motion.to;motion=null}
    else onScroll();
  }
  if(!motion)paper?.stop();

  // The seam can finish closing over the real, clickable wide shot.
  const busy=motion!==null;
  const setup=busy ? phase>=paper.joined : inDesk;
  const progress=p.toFixed(5);
  const state=progress+':'+setup+':'+busy;
  header.classList.toggle('framed',p>.32 && y<metrics.end-metrics.height*.18);
  if(lastFrame===state){
    if(motion)paper.draw(phase);
    return;
  }
  lastFrame=state;
  header.classList.toggle('compact', p>.32);
  hero.classList.toggle('zooming',progress>0 && progress<1 && !setup);
  hero.style.setProperty('--progress',progress);
  hero.style.setProperty('--expand',Number(setup));
  sky.style.setProperty('--progress',progress);
  sky.style.setProperty('--desk-in',Number(setup));
  const links=p>.68 && !setup && !busy;
  hero.classList.toggle('framed',p>.4);
  hero.classList.toggle('auto-focus',setup);
  hero.classList.toggle('opening-desk',setup);
  scrollLink.classList.toggle('transitioning',p>.30 && p<.96);
  if(networks.inert===links)networks.inert=!links;
  if(desk.inert===setup)desk.inert=!setup;
  if(mobileStudio.inert===setup)mobileStudio.inert=!setup;
  if(bar.inert!==(setup || busy))bar.inert=setup || busy;
  if(bar.inert)touchStart=null;
  if(motion)paper.draw(phase);
  else if(links && !reduce.matches)paper?.warm();
  const next=p>.68?'#studio':'#reseaux';
  if(scrollLink.getAttribute('href')!==next){
    scrollLink.href=next;
    scrollLink.setAttribute('aria-label',p>.68?'Afficher le setup':'Défiler vers les réseaux');
  }
}
function onScroll(){
  if (pending) return;
  pending=true;
  requestAnimationFrame(time=>{pending=false;updateScroll(time)});
}
window.addEventListener('scroll',onScroll,{passive:true});
function layoutChanged(){
  const {width,height}=metrics;
  measureIntro();
  if(width!==metrics.width || height!==metrics.height)paper?.resize();
  if(motion)onScroll();
  else updateScroll();
}
if('ResizeObserver' in window){
  const observer=new ResizeObserver(layoutChanged);
  observer.observe(hero);
  observer.observe(track);
}else window.addEventListener('resize',layoutChanged);
reduce.addEventListener('change',()=>updateScroll());
updateScroll();

q('#open-menu').addEventListener('click',()=>{endHover();menu.showModal()});
qa('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
qa('#menu a').forEach(a=>a.addEventListener('click',()=>menu.close()));

const codes={
  aim:'0;P;c;8;b;1;t;1;o;0.9;z;1;a;1;0t;0;0l;1;0v;1;0o;0;0a;0;0s;1;0e;1;1t;0;1l;1;1v;1;1o;10;1a;0;1s;1;1e;1;u;FFFFFF;d;1;h;1;0g;0;1g;0;0f;0;1f;1;0m;0;1m;1;0b;1;1b;0;m;0;f;0',
  keys:'cf302955b21d035691cc0c3052d496c2a5e8'
};
qa('[data-copy]').forEach(button=>{
  const label=button.querySelector('span'),initial=label.textContent;
  label.setAttribute('aria-live','polite');
  let reset;
  button.addEventListener('click',async()=>{
    const code=codes[button.dataset.copy];
    try{
      await navigator.clipboard.writeText(code);
      q('.fallback').hidden=true;
      label.textContent='Copié !';
      clearTimeout(reset);
      reset=setTimeout(()=>{label.textContent=initial},2100);
    }catch{
      q('.fallback').hidden=false;
      q('#code').value=code;
      q('#code').select();
    }
  });
});
const reveal=new IntersectionObserver(entries=>{
  entries.filter(item=>item.isIntersecting).forEach(item=>{
    item.target.classList.add('visible');
    reveal.unobserve(item.target);
  });
},{rootMargin:'0px 0px -3% 0px'});
qa('.reveal').forEach(el=>reveal.observe(el));
document.documentElement.classList.add('js');
onScroll();
