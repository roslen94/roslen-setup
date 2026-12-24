'use strict';
// A network failure must never disable the menu or the two tools.
const siteReady=localeRequest.data.then(dictionary=>{
  const t=dictionary || {"lang":"fr","home":"Accueil","networks":"Réseaux","kit":"Mon setup","gear":"Mon matériel","mouseNav":"Ta souris","sensNav":"Ta sensi","settings":"Réglages","contact":"Contact","menu":"Menu","open":"Ouvrir le menu","close":"Fermer le menu","language":"Langue","auto":"Auto","player":"Joueur Valorant","streamer":"Streamer","focus":"Mode focus","scroll":"Défiler","followers":"14,3 k abonnés","allGear":"Tout le matériel","focusHelp":"Survole le portrait ou fais glisser ton doigt pour révéler Roslen concentré, avec ses écouteurs. Ce bouton fixe la zone sur son visage.","alt":"Roslen en noir et blanc à son bureau, devant les tours de Francfort et un soleil orange.","all":"Tout","devices":"Périphériques","pc":"PC","furniture":"Mobilier","disclosure":"Liens affiliés Amazon. En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.","view":"Voir","newTab":"Nouvel onglet","products":"Produits affichés","screen":"Écran","mouse":"Souris","keyboard":"Clavier","pad":"Tapis","ears":"Écouteurs","mic":"Micro","chair":"Fauteuil","desk":"Bureau","cpu":"Processeur","gpu":"Carte graphique","ram":"RAM","mouseTitle":"Trouve ta~souris","hand":"Longueur de ta main","measure":"Pose ta main à plat et mesure du pli du poignet au bout du majeur.","grip":"Comment tiens-tu ta souris ?","palm":"Paume posée","claw":"Doigts courbés","tip":"Bout des doigts","find":"Trouver ma souris","handError":"Indique la longueur de ta main de 10 à 27 cm, avec deux décimales maximum.","gripError":"Choisis ta prise en main pour obtenir ta recommandation.","sensTitle":"Trouve ta~sensi","intro":"En 7 manches, compare deux sensibilités sur les bots du stand de tir de Valorant. Garde le même DPI tout au long du test.","how":"Comment faire le test ?","test1":"Dans le stand de tir, lance l’entraînement sur les bots. Vise les têtes pendant 30 à 60 secondes avec la sensi basse. Passe à la haute et refais le même exercice, avec la même arme et depuis le même endroit.","test2":"Choisis celle qui te permet d’arrêter le viseur sur la cible le plus souvent. Le calcul se base sur tes choix. Il ne mesure pas tes tirs.","psa":"Test PSA","rounds":"7 manches","inGame":"Sensi Valorant","startHelp":"Entre la sensibilité affichée en jeu et le DPI de ta souris.","start":"Commencer le test","roundHelp":"Teste chaque valeur pendant 30 à 60 secondes sur les mêmes bots. Garde celle que tu contrôles le mieux.","low":"Sensi basse","high":"Sensi haute","pickLow":"Choisir la basse","pickHigh":"Choisir la haute","copy":"Copier","copySens":"Copier ma sensi","previous":"Manche précédente","reset":"Recommencer","last":"Dernière manche","estimate":"Ta sensi estimée","round":"Manche","base":"Base","sensError":"Entre une sensibilité supérieure à 0,001 et inférieure ou égale à 10.","dpiError":"Entre un DPI entier entre 100 et 32 000.","manual":"Copie cette valeur dans Valorant.","settingsTitle":"Mes~réglages","seeGear":"Voir mon matériel","sens":"Sensibilité","hz":"Fréquence","resolution":"Résolution","cross":"Copier le viseur","keys":"Copier le profil clavier","copied":"Copié !","code":"Code à copier","left":"Gauche","right":"Droite","center":"Centre","position":"Position de la vue du bureau","filter":"Filtrer mon matériel","follow":"Suivre Roslen","backTop":"Retour en haut","signature":"Signature de Roslen","desc":"Retrouve Roslen, joueur Valorant Radiant et streamer Twitch. Découvre son setup, ses réglages et ses outils pour choisir ta souris et trouver ta sensibilité.","affiliate":"Lien affilié","poster":"Setup","city":"Frankfurt am Main","mouseTool":"Outil souris","sensTool":"Outil sensi","confirm":"Confirme cette estimation sur les bots puis en partie. Garde le réglage avec lequel tu es le plus régulier."};
  const root=document.documentElement;
  const rtl=['ar','ur'].includes(t.lang);
  root.lang=t.lang;
  root.dir=rtl?'rtl':'ltr';
  const one=selector=>document.querySelector(selector);
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const attr=(selector,value,key='aria-label')=>all(selector).forEach(el=>el.setAttribute(key,value));
  // Replace only direct text nodes. The icons, inputs, wordmark and signature
  // keep their original elements, positions, paths and aspect ratios.
  function write(el,value){
    const text=Array.from(el.childNodes).filter(node=>node.nodeType===3 && node.data.trim());
    const parts=Array.isArray(value)?value:[value];
    text.forEach((node,i)=>{if(parts[i]!==undefined)node.data=parts[i]});
  }
  function set(selector,value){for(const el of all(selector))write(el,value)}
  function series(selector,keys){all(selector).forEach((el,i)=>write(el,t[keys[i]]))}
  document.title='Roslen — '+t.player+' · '+t.streamer;
  attr('meta[name=description]',t.desc,'content');
  attr('.brand','Roslen · '+t.home);
  attr('#open-menu',t.open);
  attr('.hero',t.home);
  attr('.desktop-scene',t.kit);
  attr('.studio-photo',t.alt,'alt');
  set('.role',[t.player,t.streamer]);
  set('#focus-switch span',t.focus);
  attr('#focus-switch',t.focus);
  set('#focus-help',t.focusHelp);
  set('.scroll',t.scroll);
  attr('.scroll,.socials',t.networks);
  attr('.networks',t.follow);
  set('.north span',t.followers);
  attr('.studio-pan,.studio-pan input',t.position);
  attr('.studio-pan button:first-child',t.left);
  attr('.studio-pan button:last-child',t.right);
  attr('.studio-pan input',t.center,'aria-valuetext');
  set('.studio-kit',t.allGear);
  if(t.city!=='Frankfurt am Main')all('.studio-imprint>span,.studio-word>span').forEach(el=>el.textContent=t.city);
  if(t.poster.toLowerCase()!=='setup'){
    const type=one('#setup-type');
    const label=document.createElementNS('http://www.w3.org/2000/svg','text');
    for(const [key,val] of Object.entries({x:412,y:112,'font-weight':900,'font-size':120,'text-anchor':'middle',direction:root.dir,textLength:790,lengthAdjust:'spacingAndGlyphs'})){
      label.setAttribute(key,val);
    }
    label.textContent=t.poster.toLocaleUpperCase(t.lang);
    type.replaceChildren(label);
  }
  set('#kit-title,.gear-title .eyebrow',t.kit);
  attr('.kit-filters',t.filter);
  series('.kit-filters button',['all','devices','pc','furniture']);
  set('#kit-info',t.disclosure);
  attr('#kit-list',t.gear);
  set('.mouse-finder .finder-kicker','Roslen · '+t.mouseTool);
  set('#mf-title',t.mouseTitle.split('~'));
  set('label[for=mf-length]',t.hand);
  set('#mf-help',t.measure);
  set('.grips legend',t.grip);
  series('.grip-choice small',['palm','claw','tip']);
  set('#mf-submit',t.find);
  set('#mf-amazon-link,.mouse-display .btn',t.view);
  attr('#mf-amazon-link,#mf-photo-link',t.view+' · '+t.mouse+' · '+t.newTab);
  set('.sens-guide .finder-kicker','Roslen · '+t.sensTool);
  set('#psa-title',t.sensTitle.split('~'));
  set('.sens-guide>p:not(.finder-kicker)',t.intro);
  set('.sens-guide summary',t.how);
  series('.sens-guide details p',['test1','test2']);
  set('#psa-round-label',t.psa);
  set('#psa-current-base',t.rounds);
  set('label[for=psa-start-sens]',t.inGame);
  set('#psa-start-help',t.startHelp);
  set('#psa-start-form button',t.start);
  set('#psa-round-panel>p',t.roundHelp);
  series('.sens-option>span',['low','high']);
  series('[data-choose]',['pickLow','pickHigh']);
  set('.sens-copy',t.copy);
  for(const key of ['low','high'])attr('[data-sens-copy='+key+']',t.copy+' · '+t[key]);
  set('#psa-finish p:not([id])',t.confirm);
  set('[data-sens-copy=final]',t.copySens);
  set('#psa-back',t.previous);
  set('#psa-reset',t.reset);
  attr('#psa-manual',t.manual);
  set('.gear-title .display',t.settingsTitle.split('~'));
  set('.gear-title .btn',t.seeGear);
  series('.settings dt',['sens','mouse','hz','resolution']);
  series('[data-copy] span',['cross','keys']);
  set('.fallback label',t.code);
  attr('#contact',t.contact);
  set('.signoff-mail span',t.contact);
  attr('.signoff-mark','Roslen · '+t.backTop);
  attr('.signoff-mark img',t.signature,'alt');
  attr('#menu,#menu nav',t.menu);
  attr('#menu [data-close]',t.close);
  series('#menu nav a',['home','networks','kit','gear','mouseNav','sensNav','settings','contact']);
  const number=new Intl.NumberFormat(t.lang,{useGrouping:false,maximumFractionDigits:5,numberingSystem:'latn'});
  t.format=value=>number.format(value);
  attr('#mf-length',t.format(18.5),'placeholder');
  attr('#psa-start-sens',t.format(.237),'placeholder');
  set('.settings dl>div:first-child dd',t.format(.237));
  if(t.lang==='ar'||t.lang==='hi'||t.lang==='th')set('.measure-line .tool-input span',({ar:'سم',hi:'सेमी',th:'ซม.'})[t.lang]);
  const select=one('#language');
  attr('#language',t.language);
  const auto=new Option(localeRequest.manual?t.auto:t.auto+' · '+localeRequest.names[t.lang],'auto');
  select.add(auto);
  for(const [code,name] of Object.entries(localeRequest.names)){
    const opt=new Option(name,code);
    opt.lang=code;
    opt.dir=['ar','ur'].includes(code)?'rtl':'ltr';
    select.add(opt);
  }
  select.value=localeRequest.manual||'auto';
  select.addEventListener('change',()=>{
    const url=new URL(location.href);
    const auto=select.value==='auto';
    try{
      if(auto)localStorage.removeItem('roslen.language');
      else localStorage.setItem('roslen.language',select.value);
    }catch{}
    if(auto)url.searchParams.delete('lang');
    else url.searchParams.set('lang',select.value);
    location.replace(url.href);
  });
  // Fit the longest line within its own column, after the selected font
  // loads and on width changes. No measurements while scrolling.
  const headings=all('.section .display,.hero-title .role');
  function fit(){
    for(const el of headings)el.style.removeProperty('font-size');
    const sizes=headings.map(el=>{
      const available=el.clientWidth;
      const used=el.scrollWidth;
      if(available && used>available+1)return parseFloat(getComputedStyle(el).fontSize)*available/used*.985;
    });
    sizes.forEach((size,i)=>{if(size)headings[i].style.fontSize=size+'px'});
  }
  if(t.lang!=='fr'){
    let width=innerWidth;
    fit();
    document.fonts?.ready.then(fit);
    addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;requestAnimationFrame(fit)}});
  }
  // The browser may have jumped before the translated catalogue existed.
  // Re-align direct links once the rows and fonts are in place, unless
  // the visitor has already begun to navigate.
  const anchor=location.hash.slice(1);
  if(['gear','materiel','mouse-finder','psa-finder','settings','setup','contact'].includes(anchor)){
    const target=document.getElementById(anchor);
    const navigation=new AbortController();
    const stop=()=>navigation.abort();
    for(const event of ['pointerdown','wheel','touchstart','keydown','hashchange']){
      addEventListener(event,stop,{once:true,passive:true,signal:navigation.signal});
    }
    const align=()=>{
      if(!navigation.signal.aborted && target && location.hash==='#'+anchor)
        target.scrollIntoView({block:'start',behavior:'instant'});
    };
    const restore=()=>requestAnimationFrame(()=>{
      align();
      Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(()=>{align();stop()}));
    });
    t.restoreAnchor=restore;
  }
  return t;
}).finally(()=>document.documentElement.classList.remove('translating'));
