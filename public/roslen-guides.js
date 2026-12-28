'use strict';
(()=>{
  const by=id=>document.getElementById(id);
  const t=JSON.parse(by('data').textContent);
  const lang=document.documentElement.lang;
  const locale=(v,d=5)=>Number(v).toLocaleString(lang,{maximumFractionDigits:d,useGrouping:false,numberingSystem:'latn'});
  const round=v=>String(Number(v.toFixed(5)));
  const digits=raw=>raw.trim().normalize('NFKC').replace(/[๐-๙०-९۰-۹٠-٩]/g,c=>{
    const n=c.charCodeAt(0);
    return String(n-[0xe50,0x966,0x6f0,0x660].find(a=>a<=n));
  }).replace(/[٫,]/g,'.');
  function dpi(raw){
    const value=digits(raw);
    return /^\d+$/.test(value)&&+value>=100&&+value<=32000?Number(value):NaN;
  }
  function warn(id,msg){
    by('warn').textContent=msg;
    by('warn').hidden=false;
    const element=by(id);
    element.setAttribute('aria-invalid','true');
    element.focus();
  }
  function clear(){
    by('warn').hidden=true;
    document.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
  }
  const nav=document.querySelector('nav');
  function layout(){
    nav.classList.remove('roomy');
    if(nav.lastElementChild.offsetTop-nav.firstElementChild.offsetTop>16)nav.classList.add('roomy');
  }
  layout();document.fonts.ready.then(layout);
  window.addEventListener('resize',layout);
  const menu=document.querySelector('.languages');
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
  const feedback=document.querySelector('.feedback');
  let revision=0;
  document.addEventListener('click',async e=>{
    const copy=e.target.closest('[data-copy]');
    if(!copy)return;
    const v=copy.dataset.copy;
    const index=++revision;
    by('manual').hidden=true;
    try{
      await navigator.clipboard.writeText(v);
      if(index===revision)feedback.textContent=t.copied;
    } catch{
      if(index!==revision)return;
      feedback.textContent=t.code;
      by('manual').value=v;by('manual').hidden=false;by('manual').select();
    }
  });
  if(by('convert')){
    by('convert').addEventListener('input',()=>{
      const d=dpi(by('convert').value);
      by('dpiWarn').hidden=!!d;
      by('convert').setAttribute('aria-invalid',String(!d));
      by('equiv').textContent=d?locale(189.6/d,6):'—';
    });
  }
  if(by('mouse')){
    const form=by('mouse');
    const art=by('stage').querySelector('.obj');
    const start=by('artName').textContent;
    form.addEventListener('input',()=>{
      clear();by('match').hidden=true;by('buy').removeAttribute('href');
      by('artName').textContent=start;art.src='/mice-dex.webp';
    });
    form.addEventListener('submit',e=>{
      e.preventDefault();clear();
      const raw=digits(by('length').value);
      const n=Number(raw);
      if(!/^\d+(?:\.\d{1,2})?$/.test(raw)||n<10||n>27)return warn('length',t.handError);
      const grip=form.elements.grip.value;
      if(!grip){
        by('warn').hidden=false;by('warn').textContent=t.gripError;
        form.querySelector('input[type="radio"]').focus();return;
      }
      const key=t.picks[n<=17?0:n<19.5?1:2][+grip];
      by('model').textContent=by('artName').textContent=t.names[key];
      by('thumb').src=art.src='/mice-'+key+'.webp';
      by('buy').href='https://link.amazon/'+t.links[key];
      by('match').hidden=false;by('match').focus({preventScroll:true});
      by('match').scrollIntoView({block:'nearest'});
    });
  }
  if(by('psa')){
    const form=by('psa'),options=by('options'),step=by('step'),quiz=by('quiz');
    const factors=[.5,.5,.4,.3,.2,.1,.05];
    let base,d;
    const history=[];
    function btn(text,cls,val){
      const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;
      if(val!==undefined)b.dataset.copy=round(val);
      return b;
    }
    function draw(){
      ++revision;feedback.textContent='';by('manual').hidden=true;
      const i=history.length,done=i===7;
      by('counter').textContent='0'+Math.min(7,i+1);
      document.querySelectorAll('.meter span').forEach((el,k)=>el.classList.toggle('on',k<=i&&form.hidden));
      options.replaceChildren();if(!form.hidden)return;
      step.textContent=done?t.estimate:t.round+' '+(i+1)+' / 7';
      by('guide').textContent=done?t.confirm:t.roundHelp;
      by('back').hidden=i===0;by('back').textContent=done?t.last:t.previous;
      if(done){
        const result=document.createElement('div');result.className='final';
        const n=document.createElement('b');n.textContent=locale(round(base));n.dir='ltr';
        const m=document.createElement('span');m.textContent=d+' DPI · '+locale(base*d,2)+' eDPI';m.dir='ltr';
        result.append(n,m);options.append(result,btn(t.copySens,'primary cp',base));
      }else{
        [-1,1].forEach((sign,k)=>{
          const val=base*(1+sign*factors[i]),box=document.createElement('div');
          const num=document.createElement('b');num.dir='ltr';num.textContent=locale(round(val));
          const pick=btn(k?t.pickHigh:t.pickLow,'primary');
          pick.addEventListener('click',()=>{
            history.push(base);base=(base+val)/2;draw();
          });
          box.className='choice';box.append(num,btn(t.copy,'text cp',val),pick);options.append(box);
        });
      }
      step.focus({preventScroll:true});quiz.scrollIntoView({block:'nearest'});
    }
    form.addEventListener('input',clear);
    form.addEventListener('submit',e=>{
      e.preventDefault();clear();
      const raw=digits(by('sens').value);
      if(!/^(?:\d+|\d*\.\d+)$/.test(raw)||!(+raw>.001&&+raw<=10))return warn('sens',t.sensError);
      d=dpi(by('dpi').value);if(!d)return warn('dpi',t.dpiError);
      base=+raw;history.length=0;form.hidden=true;quiz.hidden=false;draw();
    });
    by('reset').addEventListener('click',()=>{
      history.length=0;quiz.hidden=true;form.hidden=false;draw();by('sens').focus();
    });
    by('back').addEventListener('click',()=>{if(history.length){base=history.pop();draw()}});
  }
})();
