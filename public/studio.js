'use strict';
siteReady.then(t=>{
  const find = s => document.querySelector(s);
  const scene = find('.desktop-scene');
  // The browser's native lazy threshold can include almost the entire
  // catalogue. Stage only the rows approaching the viewport.
  const upcoming=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      upcoming.unobserve(target);
      if(target.dataset.src){
        if(!target.hasAttribute('src'))target.src=target.dataset.src;
      }
      else target.classList.add('in-range');
    }
  },{rootMargin:'480px 0px'});
  upcoming.observe(find('.gear'));
  upcoming.observe(find('#mf-product-photo'));
  const W=1536,H=1024;
  function amazon(code){
    return {href:'https://link.amazon/'+code,affiliate:true};
  }
  function amazonFR(asin){
    return {href:'https://www.amazon.fr/dp/'+asin+'?tag=roslen-21',affiliate:true};
  }
  // Coordinates use the original photograph. The pins and catalogue share destinations.
  const items = [
    {id:'ecran', label:'Écran', name:'Mon écran', spot:[1380,392,170,490], product:amazon('B07JUanSp')},
    {id:'souris', label:'Souris', name:'Ma souris', spot:[1082,898,142,76], product:amazonFR('B0DBZG6SR6')},
    {id:'clavier', label:'Clavier', name:'Mon clavier', spot:[1094,765,157,92], product:amazon('B0fxov3S1')},
    {id:'tapis', label:'Tapis', name:'Mon tapis', spot:[877,941,210,90], product:amazon('B0g4w4l5m')},
    {id:'ecouteurs', label:'Écouteurs', name:'Mes écouteurs', spot:[564,301,100,104], product:amazon('B0drjTwd3')},
    {id:'micro', label:'Micro', name:'Mon micro', spot:[969,448,205,98], product:amazon('B04YTrjlH')},
    {id:'pc', label:'PC', name:'Mon PC', spot:[1171,574,104,181], product:{href:'?setup=pc#materiel'},
     parts:[
       {id:'processeur',name:'Mon processeur',url:amazon('B079Pqpvu')},
       {id:'graphique',name:'Ma carte graphique',url:amazon('B0iw6Wtoz')},
       {id:'memoire',name:'Ma RAM',url:amazon('B0j0vfmRh')}
     ]},
    {id:'fauteuil', label:'Fauteuil', name:'Mon fauteuil', spot:[215,435,166,290], product:amazon('A0abS6N28')},
    {id:'bureau', label:'Bureau', name:'Mon bureau', spot:[1385,883,156,100], product:amazon('B0bAMxvRl')}
  ];
  const keys={ecran:'screen',souris:'mouse',clavier:'keyboard',tapis:'pad',ecouteurs:'ears',
    micro:'mic',pc:'pc',fauteuil:'chair',bureau:'desk',processeur:'cpu',graphique:'gpu',memoire:'ram'};
  for(const item of items){
    item.label=t[keys[item.id]];
    if(t.lang!=='fr'){
      item.name=item.label;
      for(const part of item.parts||[])part.name=t[keys[part.id]];
    }
    if(item.parts)item.product.href='?setup=pc&lang='+t.lang+'#materiel';
  }
  function productLink({href,affiliate}){
    const link=document.createElement('a');
    link.href=href;
    link.target='_blank';
    link.rel=affiliate?'sponsored noopener':'noopener';
    return link;
  }
  function setupCatalogue(){
    const list=find('#kit-list');
    const filters=find('.kit-filters');
    const status=find('.kit-status');
    const byId=Object.fromEntries(items.map(item=>[item.id,item]));
    const products=['souris','clavier','ecran','tapis','ecouteurs','micro','pc','fauteuil','bureau'].flatMap(id=>{
      const item=byId[id];
      if(item.parts)return item.parts.map(part=>({...part,group:'pc'}));
      return [{id,name:item.name,url:item.product,
        group:id==='bureau'||id==='fauteuil'?'mobilier':'peripheriques'}];
    });
    const entries=products.map(({id,name,url,group})=>{
      const li=document.createElement('li');
      li.dataset.group=group;
      li.dataset.gear=id;
      const link=productLink(url);
      link.className='kit-product';
      const action=t.view;
      link.setAttribute('aria-label',action+' — '+name+' ('+t.newTab+')');
      const photo=document.createElement('img');
      photo.alt='';
      photo.decoding='async';
      const svg=['processeur','memoire','bureau'].includes(id);
      photo.dataset.src='gear-'+id+(svg?'.svg':'.webp')+(id==='fauteuil'?'?v=42':'');
      upcoming.observe(photo);
      const visual=document.createElement('div');
      visual.className='kit-visual';
      visual.append(photo);
      const heading=document.createElement('h3');
      heading.textContent=name;
      const cta=document.createElement('span');
      cta.className='btn kit-action';
      cta.textContent=action;
      link.append(visual,heading,cta);
      li.append(link);
      return li;
    });
    list.append(...entries);
    function showGroup(group){
      for(const b of filters.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.filter===group));
      let count=0;
      for(const row of entries){
        row.hidden=group!=='tout'&&row.dataset.group!==group;
        if(!row.hidden)count++;
      }
      status.textContent=t.products+' · '+count;
    }
    filters.addEventListener('click',event=>{
      const button=event.target.closest('button[data-filter]');
      if(button && button.getAttribute('aria-pressed')!=='true')showGroup(button.dataset.filter);
    });
    if(new URLSearchParams(location.search).get('setup')==='pc')showGroup('pc');
  }
  setupCatalogue();
  t.restoreAnchor?.();
  if(['settings','setup','contact'].includes(location.hash.slice(1)))find('.gear').classList.add('in-range');
  items.forEach(item => {
    const [x,y,w,h]=item.spot;
    const pin=productLink(item.product);
    pin.className='pin';
    pin.dataset.item=item.id;
    const hint=item.parts?t.view+' · '+t.pc:t.affiliate+' Amazon';
    pin.setAttribute('aria-label',item.name+' · '+hint+' · '+t.newTab);
    pin.innerHTML='<span class="pin-core"></span><span class="pin-label">'+item.label+'</span>';
    for (const [k,v] of Object.entries({x:x/W,y:y/H,w:w/W,h:h/H})) pin.style.setProperty('--'+k,(v*100)+'%');
    scene.append(pin);
  });

  // Horizontal framing only for portrait displays. The native page keeps the
  // vertical gesture. Taps on products are left alone until a drag is certain.
  const viewport=scene.closest('.portrait');
  const controls=find('.studio-pan');
  const range=controls.querySelector('input');
  const [prev,next]=controls.querySelectorAll('button');
  const narrow=matchMedia('(max-aspect-ratio:7/10) and (min-height:465px)');
  const centre=.484;
  let drag=null, suppressClick=false,panFrame=0;

  function bounds(){
    const width=scene.offsetWidth, half=viewport.clientWidth/2;
    return {left:Math.max(1,(centre-.04)*width-half),right:Math.max(1,(.96-centre)*width-half)};
  }
  function pan(value,animate=false,{left,right}=bounds()){
    range.value=String(value);
    const ratio=range.valueAsNumber/100;
    viewport.classList.toggle('is-sliding',animate);
    viewport.style.setProperty('--pan-x',(-ratio*(ratio<0?left:right))+'px');
    prev.disabled=ratio===-1;
    next.disabled=ratio===1;
    range.setAttribute('aria-valuetext',ratio===0?t.center:(ratio<0?t.left:t.right)+' '+Math.round(Math.abs(ratio)*100)+' %');
  }
  function reset(){
    cancelAnimationFrame(panFrame);
    panFrame=0;
    drag=null;
    viewport.classList.remove('is-dragging','is-sliding');
    viewport.style.removeProperty('--pan-x');
    range.value='0';
    range.setAttribute('aria-valuetext',t.center);
    prev.disabled=next.disabled=false;
  }
  prev.addEventListener('click',()=>pan(range.valueAsNumber>0?0:-100,true));
  next.addEventListener('click',()=>pan(range.valueAsNumber<0?0:100,true));
  range.addEventListener('input',()=>pan(range.valueAsNumber));
  viewport.addEventListener('pointerdown',e=>{
    suppressClick=false;
    if(!narrow.matches || scene.inert || !e.isPrimary || e.button!==0)return;
    const {left,right}=bounds();
    const offset=range.valueAsNumber/100*(range.valueAsNumber<0?left:right);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset,left,right};
  });
  scene.addEventListener('dragstart',e=>{if(drag)e.preventDefault()});
  viewport.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId || scene.inert)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!suppressClick){
      if(Math.abs(dx)<7)return;
      if(Math.abs(dx)<Math.abs(dy)){drag=null;return}
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('is-dragging');
      suppressClick=true;
    }
    const offset=drag.offset-dx;
    drag.value=100*offset/(offset<0?drag.left:drag.right);
    if(!panFrame)panFrame=requestAnimationFrame(flushPan);
  });
  function flushPan(){
    panFrame=0;
    if(drag && !scene.inert)pan(drag.value,false,drag);
  }
  function finish(e){
    if(drag?.id!==e.pointerId)return;
    if(panFrame){cancelAnimationFrame(panFrame);flushPan()}
    viewport.classList.remove('is-dragging');
    drag=null;
  }
  viewport.addEventListener('pointerup',finish);
  viewport.addEventListener('pointercancel',finish);
  viewport.addEventListener('click',e=>{
    if(suppressClick && e.detail){e.preventDefault();suppressClick=false}
  },true);
  // Tabbing to a product outside the crop must also bring its marker into view.
  scene.addEventListener('focusin',e=>{
    if(!narrow.matches || !e.target.matches('.pin:focus-visible'))return;
    const x=parseFloat(e.target.style.getPropertyValue('--x'))/100;
    const {left,right}=bounds();
    const distance=(x-centre)*scene.offsetWidth;
    pan(100*distance/(distance<0?left:right));
  });
  // Keep the side offset through the pullback. CSS blends it away as the
  // camera returns to the face, so reversing a swipe cannot snap the image.
  const socials=find('.networks');
  new MutationObserver(()=>{if(!socials.inert)reset()}).observe(socials,{attributes:true,attributeFilter:['inert']});
  // Don't leave a half-visible, tappable marker on the edge of the crop.
  const edgeObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      entry.target.closest('.pin').classList.toggle('is-cropped',entry.intersectionRatio<.8);
    }
  },{root:viewport,rootMargin:'0px -6px',threshold:.8});
  function watchPins(){
    edgeObserver.disconnect();
    if(!narrow.matches){reset();return}
    if(!scene.inert)scene.querySelectorAll('.pin-core').forEach(core=>edgeObserver.observe(core));
  }
  watchPins();
  narrow.addEventListener('change',watchPins);
  new MutationObserver(watchPins).observe(scene,{attributes:true,attributeFilter:['inert']});
  function resizePan(){
    if(narrow.matches && !scene.inert && range.valueAsNumber)pan(range.valueAsNumber);
  }
  if('ResizeObserver' in window)new ResizeObserver(resizePan).observe(viewport);
  else window.addEventListener('resize',resizePan);
});

