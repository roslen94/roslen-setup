'use strict';
siteReady.then(t=>{
  const normalize=value=>value.trim()
    .replace(/[٠-٩۰-۹०-९๐-๙]/g,c=>String(c.charCodeAt(0)-[0x0e50,0x966,0x6f0,0x660].find(n=>c.charCodeAt(0)>=n)))
    .replace(/[٫,]/g,'.');
  const get=id=>document.getElementById(id);
  const decimal=value=>{
    const clean=normalize(value);
    return /^(?:\d+|\d*\.\d+)$/.test(clean)?Number(clean):NaN;
  };
  // Match the nine size/grip combinations and the product links on roslen.live.
  const profiles={
    small:{palm:'xlite',claw:'op1',fingertip:'beast'},
    medium:{palm:'deathadder',claw:'x2-medium',fingertip:'x2-mini'},
    large:{palm:'dex',claw:'viper',fingertip:'op1'}
  };
  const links={
    dex:'B0az86eOg', viper:'B0gD748WD', op1:'B03xSRLzf', deathadder:'B03h3cp2G',
    'x2-medium':'B059582yh', 'x2-mini':'B04rr7D6U', xlite:'B02EPK6zB', beast:'B08QKplcP'
  };
  const photo=get('mf-product-photo');
  const mouseForm=get('mf-form'),hand=get('mf-length'),mouseError=get('mf-error');
  const submit=get('mf-submit'),recommendation=get('mf-amazon-link'),photoLink=get('mf-photo-link');
  function showMouse(choice){
    const ready=Boolean(choice);
    photo.src='mice-'+(choice||'dex')+'.webp';
    photo.classList.toggle('recommended',ready);
    for(const link of [recommendation,photoLink]){
      if(ready)link.href='https://link.amazon/'+links[choice];
      else link.removeAttribute('href');
    }
    photoLink.setAttribute('aria-hidden',String(!ready));
    submit.hidden=ready;
    recommendation.hidden=!ready;
  }
  function clearMouse(){
    mouseError.hidden=true;
    hand.removeAttribute('aria-invalid');
    if(!recommendation.hidden)showMouse(null);
  }
  mouseForm.addEventListener('input',clearMouse);
  mouseForm.addEventListener('submit',event=>{
    event.preventDefault();
    const length=decimal(hand.value);
    const grip=mouseForm.elements.grip.value;
    if(!(length>=10 && length<=27) || !/^\d+(?:[.]\d{1,2})?$/.test(normalize(hand.value))){
      mouseError.textContent=t.handError;
      mouseError.hidden=false;
      hand.setAttribute('aria-invalid','true');
      hand.focus();
      return;
    }
    if(!grip){
      mouseError.textContent=t.gripError;
      mouseError.hidden=false;
      mouseForm.querySelector('input[type=radio]').focus();
      return;
    }
    mouseError.hidden=true;
    const size=length<=17?'small':length<19.5?'medium':'large';
    showMouse(profiles[size][grip]);
    recommendation.focus({preventScroll:true});
    // Keep the result in view even after scrolling down to the form on mobile.
    const art=photoLink.getBoundingClientRect();
    const action=recommendation.getBoundingClientRect();
    if(art.top<84 || art.bottom>innerHeight){
      photoLink.scrollIntoView({block:art.height+96>innerHeight?'end':'start'});
    }else if(action.bottom>innerHeight || action.top<60){
      recommendation.scrollIntoView({block:'nearest'});
    }
  });

  // Preserve the full-precision base between rounds. Only format for display and copying.
  const factors=[[.5,1.5],[.5,1.5],[.6,1.4],[.7,1.3],[.8,1.2],[.9,1.1],[.95,1.05]];
  const format=value=>value.toFixed(5).replace(/0+$/,'').replace(/\.$/,'');
  const display=value=>t.format(Number(format(value)));
  const start=get('psa-start-form'),sens=get('psa-start-sens'),dpiInput=get('psa-dpi');
  const title=get('psa-round-label'),round=get('psa-round-panel'),finish=get('psa-finish');
  const sensTool=get('psa-finder').querySelector('.sens-tool');
  const back=get('psa-back'),reset=get('psa-reset'),error=get('psa-error');
  const feedback=get('psa-copy-feedback'),manual=get('psa-manual');
  let base=null, dpi=0, values={}, revision=0;
  const previous=[];
  function render(){
    revision++;
    const index=previous.length;
    const active=base!==null, complete=index===factors.length;
    start.hidden=active;
    round.hidden=!active||complete;
    finish.hidden=!complete;
    reset.parentElement.hidden=!active;
    back.hidden=index===0;
    back.textContent=complete?t.last:t.previous;
    feedback.textContent='';
    manual.hidden=true;
    error.hidden=true;
    [...get('psa-progress').children].forEach((tick,i)=>{
      tick.classList.toggle('done',i<index);
      tick.classList.toggle('current',active&&i===index);
    });
    if(!active){
      title.textContent=t.psa;
      get('psa-current-base').textContent=t.rounds;
      sens.focus({preventScroll:true});
      return;
    }
    if(complete){
      values={final:base};
      title.textContent=t.estimate;
      get('psa-current-base').textContent='7 / 7';
      get('psa-final-value').textContent=display(base);
      get('psa-final-dpi').textContent=dpi+' DPI · '+(base*dpi).toLocaleString(t.lang,{maximumFractionDigits:2,numberingSystem:'latn'})+' eDPI';
    }else{
      const [low,high]=factors[index];
      values={low:base*low,high:base*high};
      title.textContent=t.round+' '+(index+1)+' / 7';
      get('psa-current-base').textContent=t.base+' '+display(base);
      get('psa-low').textContent=display(values.low);
      get('psa-high').textContent=display(values.high);
    }
    title.focus({preventScroll:true});
    const rect=sensTool.getBoundingClientRect();
    if(rect.top<75 || rect.bottom>innerHeight) sensTool.scrollIntoView({block:'start'});
  }
  start.addEventListener('input',()=>{
    error.hidden=true;
    sens.removeAttribute('aria-invalid');
    dpiInput.removeAttribute('aria-invalid');
  });
  start.addEventListener('submit',event=>{
    event.preventDefault();
    const digits=normalize(dpiInput.value);
    const initial=decimal(sens.value),nextDpi=/^\d+$/.test(digits)?Number(digits):NaN;
    const invalidSens=!(initial>.001 && initial<=10);
    if(invalidSens || !Number.isInteger(nextDpi) || nextDpi<100 || nextDpi>32000){
      const field=invalidSens?sens:dpiInput;
      error.hidden=false;
      error.textContent=invalidSens?t.sensError:t.dpiError;
      field.setAttribute('aria-invalid','true');
      field.focus();
      return;
    }
    base=initial;
    dpi=nextDpi;
    previous.length=0;
    render();
  });
  round.querySelectorAll('[data-choose]').forEach(button=>{
    button.addEventListener('click',()=>{
      if(round.hidden)return;
      previous.push(base);
      base=(base+values[button.dataset.choose])/2;
      render();
    });
  });
  back.addEventListener('click',()=>{
    if(!previous.length)return;
    base=previous.pop();
    render();
  });
  reset.addEventListener('click',()=>{
    previous.length=0;
    base=null;
    render();
  });
  get('psa-finder').querySelectorAll('[data-sens-copy]').forEach(button=>{
    button.addEventListener('click',async()=>{
      const snapshot=revision;
      const value=format(values[button.dataset.sensCopy]);
      try{
        await navigator.clipboard.writeText(value);
        if(snapshot!==revision)return;
        manual.hidden=true;
        feedback.textContent=t.copied+' ('+display(Number(value))+')';
      }catch{
        if(snapshot!==revision)return;
        feedback.textContent=t.manual;
        manual.value=value;
        manual.hidden=false;
        manual.select();
      }
    });
  });
});
