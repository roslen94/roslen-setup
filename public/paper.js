'use strict';

// The edge and the ink share the same tear. Draw the paper fibres once,
// then let the compositor move two rigid prints, never the pixels of a face.
function createPaper(host,portrait,networks){
  // Both sheets reach their final positions before the last bit of
  // torn edge disappears. The real links take over at that instant.
  const joined=.8;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(x,a,b)=>{
    const t=clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  };
  function piece(){
    const node=document.createElement('div');
    node.className='paper-piece';
    node.innerHTML='<div class="paper-cut"><div class="paper-print"></div></div><canvas></canvas>';
    const cut=node.firstChild,print=cut.firstChild,edge=node.lastChild;
    const art=portrait.cloneNode(true);
    art.removeAttribute('id');
    art.removeAttribute('style');
    art.className='portrait';
    art.querySelectorAll('.pin,.lens,.rest').forEach(el=>el.remove());
    print.append(art);
    if(!host.firstChild){
      // Include the mobile lettering in the print, without copying controls.
      const title=document.querySelector('.studio-word').cloneNode(true);
      title.querySelector('svg').innerHTML='<use href="#setup-type"/>';
      print.append(title);
    }
    host.append(node);
    return {node,cut,print,edge};
  }

  // Multi-scale noise gives the long folds, short breaks and fine lint
  // different wavelengths. The seed stays fixed, including in reverse.
  function tear({edge,cut},lower,w,h){
    let seed=lower?2603:7153;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const unit=Math.max(6,Math.min(22,w*.024,h*.018));
    const profile=lower
      ? [.63,.629,.596,.591,.574,.58,.585,.615,.612,.635,.657,.641,.642]
          .map(v=>.61+(v-.61)*Math.min(1,w/h))
      : [.15,.13,.119,.124,.092,.094,.077,.081,.072,.042,.044,.035];
    const sample=(values,u)=>{
      const p=u*(values.length-1),i=Math.floor(p);
      return values[i]+(values[Math.min(i+1,values.length-1)]-values[i])*(p-i);
    };
    const rough=(span,depth)=>{
      const points=Array.from({length:Math.ceil(w/span)+1},()=>random()*2-1);
      return u=>depth*sample(points,u);
    };
    const broad=rough(unit*4.4,unit*.8), medium=rough(unit,unit*.21);
    const fine=rough(2,unit*.085),tuft=rough(.75,.78);
    const split=rough(unit*6,unit*.61), scuff=rough(unit*.5,unit*.2);
    const steps=Math.ceil(w*1.35);
    const spine=[],paper=[],ink=[],outline=[];
    const stride=Math.ceil(steps/230);
    for(let i=0;i<=steps;i++){
      const u=i/steps,x=u*w,y=h*sample(profile,u)+broad(u)+medium(u);
      const rim=unit*(lower ? .55 : 1.13)+split(u)+scuff(u);
      spine.push([x,y+fine(u)+tuft(u)]);
      paper.push([x,y-Math.max(unit*.22,rim)+tuft(u)*1.2+random()]);
      ink.push([x,y-unit*.31+scuff(u)*1.85+tuft(u)]);
      if(i%stride===0||i===steps)outline.push(100*u+'% '+(100*y/h)+'%');
    }
    cut.style.clipPath='polygon('+outline.join(',')+',100% 100%,0 100%)';

    // Only the narrow torn margin is rasterised, never a full screen.
    const top=Math.floor(Math.min(...profile)*h-unit*5);
    const height=Math.ceil(Math.max(...profile)*h+unit*2.6-top);
    const dpr=Math.min(window.devicePixelRatio||1,2,3000/w);
    edge.width=Math.round(w*dpr);
    edge.height=Math.round(height*dpr);
    edge.style.top=top+'px';
    edge.style.height=height+'px';
    const ctx=edge.getContext('2d');
    ctx.setTransform(edge.width/w,0,0,edge.height/height,0,-top*edge.height/height);
    function band(outer,inner,delta,color){
      ctx.beginPath();
      for(const [x,y] of outer)ctx.lineTo(x,y);
      for(let i=steps;i>=0;i--)ctx.lineTo(inner[i][0],inner[i][1]+delta);
      ctx.closePath();
      ctx.fillStyle=color;
      ctx.fill();
    }
    ctx.shadowColor='#080603ab';
    ctx.shadowBlur=unit*.7*dpr;
    ctx.shadowOffsetY=-unit*.31*dpr;
    band(paper,spine,unit*.36,'#dbcdb6');
    ctx.shadowColor='transparent';
    band(paper,spine,unit*.14,'#f8f3e5');
    // Remnants of orange ink and ragged, individual strands.
    for(let i=0;i<=steps;i++){
      const [x,y]=spine[i], outer=paper[i][1];
      if(ink[i][1]<outer){
        ctx.fillStyle='#ff5a16';
        ctx.fillRect(x,ink[i][1],1.2,outer-ink[i][1]+.5);
      }
      for(let j=0;j<4;j++){
        ctx.fillStyle=random()>.36?'#62483034':'#fffdf4bb';
        ctx.fillRect(x,outer+random()*(y-outer),random()*2+.4,random()+.25);
      }
      if(random()>.9){
        ctx.strokeStyle=random()>.4?'#faf5e5e6':'#d6cdbbc7';
        ctx.lineWidth=.25+random()*.65;
        ctx.beginPath();
        ctx.moveTo(x,outer+1);
        ctx.lineTo(x+(random()-.45)*unit*.55,outer-random()**3*unit*.44);
        ctx.stroke();
      }
    }
  }

  let upper,lower,width=0,height=0,registration=null,queued=false,lastJoin=-1;
  function warm(){
    if(width || queued)return;
    queued=true;
    const render=()=>{
      queued=false;
      if(host.hidden && !width)prepare();
    };
    if('requestIdleCallback' in window)window.requestIdleCallback(render,{timeout:350});
    else setTimeout(render,0);
  }
  function resize(){
    releaseFrame();
    width=0;
  }
  function prepare(){
    if(!upper){upper=piece();lower=piece()}
    if(!width){
      width=host.parentElement.clientWidth;
      height=host.parentElement.clientHeight;
      if(!width||!height){width=0;return}
      tear(upper,false,width,height);
      tear(lower,true,width,height);
    }
  }
  // Match the source frame to the printed portrait at the cut. The frame
  // and its four social rails move as a single rigid square about the same
  // centre. No part of the face or the equipment is warped independently.
  function align(t,travel){
    if(!registration){
      shift(upper.node,0);
      shift(upper.print,0);
      host.style.removeProperty('--pan-x');
      portrait.style.removeProperty('transform');
      const a=portrait.querySelector('.frame').getBoundingClientRect();
      const b=upper.print.querySelector('.frame').getBoundingClientRect();
      const bounds=host.getBoundingClientRect();
      const x=bounds.left+bounds.width/2,y=bounds.top+bounds.height/2;
      const scale=b.height/a.height;
      registration={scale,x:b.left-x-(a.left-x)*scale,y:b.top-y-(a.top-y)*scale};
    }
    const m=registration,k=ease(t,.065,.42);
    // On the way back, start both pieces at the exact mobile crop.
    // Ease the whole print and the colour portrait back to centre together.
    const pan=parseFloat(portrait.style.getPropertyValue('--pan-x'))||0;
    const slide=pan*ease(t,.33,joined);
    if(pan)host.style.setProperty('--pan-x',slide+'px');
    const tx=m.x*k+slide,ty=(m.y+height*travel*.01)*k;
    const transform='translate3d('+tx+'px,'+ty+'px,0) scale('+(1+k*(m.scale-1))+')';
    portrait.style.transform=networks.style.transform=transform;
    // Let the rails disappear before they would cross the phone's bezel.
    networks.style.opacity=1-ease(t,.045,m.scale>1.3 ? .18 : .31);
  }
  function shift(el,y){
    el.style.transform='translate3d(0,'+y.toFixed(3)+'%,0)';
  }
  function releaseFrame(){
    if(!registration)return;
    registration=null;
    host.style.removeProperty('--pan-x');
    portrait.style.removeProperty('transform');
    networks.style.removeProperty('transform');
    networks.style.removeProperty('opacity');
  }
  function draw(t){
    if(host.hidden)host.hidden=false;
    if(!width)prepare();
    // The lower fragment leads. The second slides beneath it and takes
    // up the last few millimetres of overlap as their torn edges meet.
    const bottom=52.6*Math.pow(1-ease(t,0,joined),2.65);
    const top=104-126*ease(t,.045,.84);
    const travel=8*(1-ease(t,0,.72));
    if(t<joined)align(t,travel);
    else releaseFrame();
    shift(lower.node,bottom);
    shift(upper.node,top);
    shift(upper.print,travel-top);
    // Press the seam down from left to right as the two prints align.
    const join=126*ease(t,.69,.97);
    if(join!==lastJoin){
      lower.edge.style.maskImage='linear-gradient(to right,transparent '+(join-25)+'%,black '+join+'%)';
      lastJoin=join;
    }
  }
  function stop(){
    if(host.hidden)return;
    host.hidden=true;
    releaseFrame();
  }
  return {draw,stop,resize,warm,joined};
}
