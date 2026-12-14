'use strict';
const langs = ['en','zh','es','ca','zh-Hant'];
const query = new URLSearchParams(location.search);
function preferredLanguage(q) {
 const requested=q.get('lang') || q.get('fbl');
 if(langs.includes(requested)) return requested;
 try{
  const saved=localStorage.getItem('fbl_lang') || localStorage.getItem('wm_preferred_lang');
  if(langs.includes(saved))return saved;
 }catch{}
 return 'en';
}
let lang = preferredLanguage(query);
function requestedMode(q) {
 if(['#night','#nearby','#g=f'].includes(location.hash))return 'night';
 if(location.hash==='#day')return 'day';
 return q.get('view')==='night'?'night':'day';
}
let mode = requestedMode(query);
let group = 'all', term = '', expanded = false;
let current = '', step = 0;
const baseJournal = 'https://wei-meng.org/journal/';
const storyURL = 'https://wei-meng.org/story/';
const root = document.getElementById('main');
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const t = key => copy[key][langs.indexOf(lang)];
const label = key => esc(t(key));
function glyph(value){
 const angle={'↗':-45,'←':180,'↓':90,'↑':-90}[value]||0;
 return '<svg aria-hidden="true" class="direction" width="18" height="18" viewBox="0 0 20 20"><path transform="rotate('+angle+' 10 10)" d="M2 10H18M12 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
}
function urlFor(hash, options = {}) {
  const url = new URL(location.href);
  const locale = options.lang || lang, view = options.mode || mode;
  url.search = '';
  if(locale !== 'en') url.searchParams.set('lang',locale);
  if(view === 'night') url.searchParams.set('view','night');
  url.hash = hash;
  return url.href;
}
function link(href, text, className = 'textlink', icon = '↗') {
  return '<a class="'+className+'" href="'+esc(href)+'">'+esc(text)+' '+glyph(icon)+'</a>';
}
function img(file, alt='', cls='', lazy=true) {
  return '<img class="'+cls+'" src="assets/'+file+'" alt="'+esc(alt)+'" '+(lazy?'loading="lazy"':'loading="eager"')+' decoding="async">';
}
function markIcon(which){
 const paths = which === 'day' ? '<circle cx="12" cy="12" r="3.7"/><path d="M12 1.8v2.5m0 15.4v2.5M1.8 12h2.5m15.4 0h2.5M4.8 4.8l1.8 1.8m10.8 10.8 1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8"/>' : '<path d="M19.9 15.5A8.4 8.4 0 0 1 8.5 4.1 8.5 8.5 0 1 0 19.9 15.5Z"/>';
 return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
}
function modeSwitch(compact=false){
 return '<div id="'+(compact?'dn2':'md')+'" class="switch" role="group" aria-label="'+label('perspectives')+'">'+['day','night'].map(v=>
 '<button type="button" data-mode="'+v+'" aria-label="'+label(v)+'" aria-pressed="'+(mode===v)+'">'+markIcon(v)+(compact?'':label(v))+'</button>').join('')+'</div>';
}
function peerPrint(){
 return '<div class="peer-print" aria-hidden="true"><canvas width="650" height="380"></canvas></div>';
}
function drawPrints(){
 for(const cv of document.querySelectorAll('.peer-print canvas')){
  const g=cv.getContext('2d');if(!g)continue;
  g.clearRect(0,0,650,380);
  g.save();
  g.fillStyle='#252f35';g.fillRect(0,0,650,380);
  // Three threads meet at a common table, then continue in new directions.
  const inks=['#dc9767','#e7d6a9','#8ab5ad'];
  for(let band=0;band<inks.length;band++){
   g.strokeStyle=inks[band];g.lineWidth=1.8;
   for(let i=0;i<13;i++){
    const dy=i*4;
    g.beginPath();g.moveTo(-5,25+band*88+dy);
    g.bezierCurveTo(155,22+band*88+dy,175,170+dy,318,170+dy);
    g.bezierCurveTo(472,170+dy,486,340-band*100+dy,658,328-band*112+dy);
    g.stroke();
   }
  }
  g.fillStyle='#f1dcc0';g.beginPath();g.arc(325,193,58,0,2*Math.PI);g.fill();
  g.fillStyle='#303c3d';g.beginPath();g.ellipse(325,193,29,17,0,0,Math.PI*2);g.fill();
  for(const [x,y] of [[300,170],[325,165],[350,170],[299,215],[325,221],[351,215]]){
   g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();
  }
  g.restore();
 }
}
const projects = {
 onboarding:{titleKey:'onboardingTitle',category:'dcat',short:'dshort',action:'openCase',art:'workshop.webp',question:'dq',intro:'dintro',walk:'dwalk',guide:'dguide',notes:'ddecision',role:'drole',open:'dopen',refs:['ls03','delivery'],steps:[
 ['participant','dpTitle','dpBody'],['facilitator','dfTitle','dfBody'],['projection','dsTitle','dsBody']]},
 nearby:{name:'Nearby — Coming Home',category:'ncat',short:'nshort',action:'openNight',art:'family.png',question:'nq',intro:'nintro',walk:'nwalk',guide:'nguide',notes:'ndecision',role:'nrole',open:'nopen',refs:['ls01','ls07','ls02'],steps:[
 ['chain','chainT','chainB','paper-chain.png'],['suitcase','suitT','suitB','suitcase-cat.png'],['chair','chairT','chairB','empty-chair.png']]},
 literacies:{category:'learning',short:'litshort',action:'experiment',get art(){return 'reader-'+mode+'.webp'},question:'lq',intro:'lintro',walk:'lwalk',guide:'lguide',notes:'ldecision',role:'lrole',open:'lopen',refs:['l0001','ls04','ls03'],steps:[
 ['tech','ltTitle','ltBody'],['human','lhTitle','lhBody'],['creative','lcTitle','lcBody']]},
 community:{titleKey:'communityTitle',category:'acat',short:'ashort',action:'openProposal',art:'community-welcome.webp',question:'aq',intro:'aintro',walk:'awalk',refs:['ls03'],steps:[
 ['arrival','at1','ab1'],['community','at2','ab2'],['graduation','at3','ab3']]},
 drama:{name:'Corporate Survival Drama',category:'dramacat',short:'dramashort',action:'openDrama',art:'drama.webp',question:'drq',intro:'drintro',notes:'drdecision',refs:['ls02','ls03']}
};
function projectName(id) {return id==='literacies'?t('lit'):projects[id].titleKey?t(projects[id].titleKey):projects[id].name;}
function tileArt(id) {
 if(id==='nearby')return '<div class="album-strip">'+['paper-chain','suitcase-cat','empty-chair'].map(file=>img(file+'.png')).join('')+'</div>';
 return img(projects[id].art);
}
function tile(id, cls=''){
 const p=projects[id], url=urlFor('case/'+id);
 return '<article class="tile '+cls+'"><div class="tile-art">'+tileArt(id)+'</div><div class="tile-copy"><p class="kicker">'+label(p.category)+'</p><h3><a href="'+url+'">'+label(p.question)+'</a></h3><p class="tile-caption">'+esc(projectName(id))+' '+glyph('→')+'</p></div></article>';
}
function hero(){
 const night=mode==='night';
 const secondLine = night?'<em>'+label('night2')+'</em>':label('hero2').replace(label('heroAccent'),'<em>'+label('heroAccent')+'</em>');
 const heading = '<h1>'+label(night?'night1':'hero1')+' <span>'+secondLine+'</span></h1>';
 const intro = '<p class="lead">'+label(night?'nightintro':'intro')+'</p>';
 const action = night?'<div class="actions">'+link(urlFor('case/nearby'),t('openNight'),'primary','→')+'</div>':'';
 const family = night?'<figure class="family-portrait">'+img('family.png',t('familyalt'),'',false)+'<figcaption>'+label('nightcaption')+'</figcaption></figure>':'';
 return '<section class="wrap hero '+(night?'night-hero':'day-hero')+'"><div class="perspective-row"><p class="kicker">'+label(night?'nightline':'dayline')+'</p>'+modeSwitch()+'</div><div class="hero-spread"><div class="hero-copy">'+heading+intro+action+'</div>'+family+'</div></section>';
}
function selected(){
 const night=mode==='night';
 return '<section class="wrap selected" id="selected" tabindex="-1"><h2>'+label(night?'nightselected':'selected')+'</h2>'+
 (night?'<div class="night-story">'+tile('nearby','night-lead')+'<aside class="ritual"><div class="ritual-art">'+img('candles.webp')+img('jar.webp')+'</div><div><p class="kicker">'+label('ahcat')+'</p><h3>After Hours</h3><p>'+label('ahshort')+'</p>'+link('#collections',t('browse'),'textlink','↓')+'</div></aside></div>':
 '<div class="gallery">'+tile('onboarding','feature')+tile('community','community-tile')+'</div>'+tile('drama','strip'))+'</section>';
}
function shelf(){
 const night=mode==='night';
 return '<section class="shelf" id="collections" tabindex="-1"><div class="wrap"><p class="kicker accent">'+label('collections')+'</p><div class="shelf-head"><div><h2>'+(night?'After Hours':'FREE//BUILDER')+'</h2><p>'+label(night?'ahshort':'flead')+'</p></div>'+link(night?'https://www.after-hours.work/':'https://www.freebuilder.net/',t('visit'))+'</div><details class="collection-drawer" '+(location.hash==='#collections'||group!=='all'||term?'open':'')+'><summary>'+label('browse')+' · '+collections[mode].length+'</summary><div class="tools"><label class="search">'+'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>'+'<input type="search" id="search" aria-label="'+label('search')+'" placeholder="'+label('search')+'" value="'+esc(term)+'"></label>'+
 (night?'':'<div class="filters" role="group" aria-label="'+label('collections')+'">'+['all','diag','pair','room','ai','play'].map(k=>'<button type="button" data-group="'+k+'" aria-pressed="'+(group===k)+'">'+label(k)+'</button>').join('')+'</div>')+'</div><p class="result-count" role="status" id="count"></p><div id="results"></div></details></div></section>';
}
function updateShelf(){
 const box=document.getElementById('results');if(!box)return;
 const idx=langs.indexOf(lang), word=term.trim().toLocaleLowerCase();
 const list=collections[mode].filter(x=>(mode==='night'||group==='all'||group===x.group)&&[x.name[idx],x.description[idx],x.name[0]].join(' ').toLocaleLowerCase().includes(word));
 document.getElementById('count').textContent=t('matches')+' · '+list.length;
 box.innerHTML=(list.length?'<ul class="result-grid">'+list.slice(0,expanded?Infinity:4).map(x=>'<li><a href="'+esc(x.url)+'"><strong>'+esc(x.name[idx])+'</strong>'+glyph(x.url.startsWith('#')?'→':'↗')+'<small>'+esc(x.description[idx])+'</small></a></li>').join('')+'</ul>':'<p>'+label('empty')+'</p>')+(list.length>4?'<button class="more" data-more aria-expanded="'+expanded+'">'+label(expanded?'less':'more')+' '+glyph(expanded?'−':'+')+'</button>':'');
}
function journalBlock(){
 return '<section id="learning" class="wrap journal-block" tabindex="-1"><figure>'+img(projects.literacies.art,t(mode==='night'?'readerNight':'journalart'))+'</figure><div><p class="kicker accent">'+label('learning')+'</p><h2>'+label('lit')+'</h2><p>'+label('learningExample')+'</p><div class="actions">'+link(urlFor('case/literacies'),t('experiment'),'textlink','→')+link(baseJournal,t('journal'))+'</div></div></section>';
}
function home(){
 return hero()+selected()+shelf()+journalBlock()+'<section class="closing"><div class="wrap"><div><h2>'+label('closeTitle')+'</h2><p>'+label('closeCopy')+'</p></div>'+link(storyURL,t('story'),'textlink')+'</div></section>';
}
function artifact(id){
 if(id==='onboarding'){
  return '<div class="roles"><p class="kicker">'+label('studyModel')+'</p>'+['phoneCue','roomCue','sharedCue'].map((key,i)=>'<div class="role-line '+(i===step?'lit-role':'')+'"><span>'+label(projects.onboarding.steps[i][0])+'</span>'+glyph('→')+'<strong>'+label(key)+'</strong></div>').join('')+'</div>';
 }
 if(id==='community')return peerPrint();
 if(id==='literacies')return '<div class="messages"><p class="kicker">'+label('sample')+'</p>'+['Claire','Marcus'].map(n=>'<div><small>'+n+'</small><p>'+label('request')+'</p></div>').join('')+'</div>';
 const p=projects[id];
 return img(p.steps[step][3],t(p.steps[step][0]),id==='nearby'?'pixel':'',false);
}
function reader(id){
 const p=projects[id],s=p.steps[step];
 return '<section class="interaction" aria-labelledby="walktitle"><p class="kicker accent">'+label(id==='nearby'?'album':p.category)+'</p><h2 id="walktitle">'+label(p.walk)+'</h2>'+(p.guide?'<p>'+label(p.guide)+'</p>':'')+
 '<div class="steps" role="group" aria-label="'+label(p.walk)+'">'+p.steps.map((s,i)=>'<button data-step="'+i+'" aria-pressed="'+(i===step)+'"><span aria-hidden="true">0'+(i+1)+'</span>'+label(s[0])+'</button>').join('')+'</div><div class="study-panel"><div class="study-art">'+artifact(id)+'</div><div class="response" aria-live="polite" aria-atomic="true"><h3>'+label(s[1])+'</h3>'+(id==='nearby'?'<details><summary>'+label('behind')+'</summary><p>'+label(s[2])+'</p></details>':'<p>'+label(s[2])+'</p>')+'</div></div></section>';
}
function bridge(id){
 if(id!=='onboarding'&&id!=='nearby')return '';
 const home=id==='onboarding', next=home?'nearby':'onboarding';
 return '<aside class="bridge"><div><p class="kicker accent">'+label('belonging')+'</p><h2>'+label(projects[next].question)+'</h2>'+
 link(urlFor('case/'+next,{mode:home?'night':'day'}),projectName(next),'textlink','→')+
 '</div>'+img(home?'empty-chair.png':'workshop.webp','',home?'pixel':'')+'</aside>';
}
function casePage(id){
 const p=projects[id];
 const altKey={onboarding:'campusalt',nearby:'familyalt',literacies:mode==='night'?'readerNight':'journalart',community:'communityArt',drama:'still'}[id];
 const heroArt=img(p.art,t(altKey),id==='nearby'?'pixel':'',false);
 return '<article class="wrap case"><div class="case-back">'+link(urlFor('selected'),t('back'),'textlink','←')+'</div><header class="case-hero" data-project="'+id+'"><div><p class="kicker accent">'+label(p.category)+'</p><h1>'+esc(projectName(id))+'</h1><p class="case-tag">'+label(p.short)+'</p>'+'</div><figure>'+heroArt+'</figure></header><section class="question"><p class="kicker accent">'+label('question')+'</p><div><h2>'+label(p.question)+'</h2><p>'+label(p.intro)+'</p></div></section>'+
 (p.steps?'<div id="reader">'+reader(id)+'</div>':'')+
 '<div class="notes">'+[['practice',p.notes],['contribution',p.role],['revised',id==='onboarding'?'curtainLesson':null],['openq',p.open]].filter(x=>x[1]).map(([k,b])=>'<section><h2>'+label(k)+'</h2><p>'+label(b)+'</p></section>').join('')+'</div>'+
 (id==='drama'?'<div class="actions case-links">'+link('https://media.wei-meng.org/corporate-survival-drama-trailer.mp4',t('trailer'),'primary')+link('https://www.freebuilder.net/cases/',t('cases'))+'</div>':'')+
 (id==='nearby'?'<div class="case-links">'+link('https://www.after-hours.work/nearby/',t('visitNearby'),'primary')+'</div>':'')+
 '<section class="ref-list"><p class="kicker accent">'+label('reflection')+'</p>'+p.refs.map(key=>link(baseJournal+'#'+key,t('ref_'+key))).join('')+'</section>'+bridge(id)+'</article>';
}
let fullPerspective, compactPerspective, scrollFrame;
function updateCompactSwitch(){
 scrollFrame=0;
 if(!compactPerspective)return;
 const header=document.querySelector('.mast').getBoundingClientRect();
 const offset=Math.ceil(header.height+14)+'px';
 if(document.documentElement.style.getPropertyValue('--mast-offset')!==offset)
  document.documentElement.style.setProperty('--mast-offset',offset);
 compactPerspective.hidden=!fullPerspective || fullPerspective.getBoundingClientRect().bottom>=header.bottom;
 document.querySelector(".mast").classList.toggle("compact",!compactPerspective.hidden);
}
function scheduleCompactSwitch(){
 if(!scrollFrame)scrollFrame=requestAnimationFrame(updateCompactSwitch);
}
window.addEventListener('scroll',scheduleCompactSwitch,{passive:true});
window.addEventListener('resize',scheduleCompactSwitch);
function render(reset=true){
 document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
 const match=location.hash.match(/^#case\/(\w+)$/);
 const id=match&&Object.prototype.hasOwnProperty.call(projects,match[1])?match[1]:'';
 if(current!==id){current=id;step=0;}
 document.documentElement.dataset.mode=(id==='nearby'?'night':id&&id!=='literacies'?'day':mode);
 document.title=(id?projectName(id):t('selected'))+' — Wei Meng';
 document.querySelector('.skip').textContent=t('skip');
 document.querySelector('.identity').href='https://wei-meng.org/';
 document.getElementById('portfolio-label').textContent=t('portfolio');
 document.getElementById('nav').innerHTML=[['selected','navwork'],['collections','collections'],['learning','journal']].map(([a,k])=>'<a href="'+urlFor(a)+'">'+label(k)+'</a>').join('');
 const picker=document.getElementById('lang');
 for(const option of picker.querySelectorAll('[data-language]')){
  const selected=option.dataset.language===lang;
  option.setAttribute('aria-pressed',String(selected));
  if(selected){
   document.getElementById('lang-code').textContent=option.textContent;
   picker.querySelector('summary').setAttribute('aria-label',t('language')+' · '+option.textContent);
  }
 }
 const keepDrawer=document.querySelector('.collection-drawer[open]');
 root.innerHTML=id?casePage(id):home();
 if(!id&&keepDrawer&&location.hash!=='#top')document.querySelector('.collection-drawer').open=true;
 drawPrints();updateShelf();
 const topLink=document.querySelector('[data-top]');
 if(topLink)topLink.innerHTML=label('top')+' '+glyph('↑');
 const quick=document.getElementById('quick-mode');
 quick.innerHTML=id?'':modeSwitch(true);
 fullPerspective=document.getElementById('md');
 compactPerspective=quick;
 updateCompactSwitch();
 if(reset){const target=document.getElementById(location.hash.slice(1));if(target){target.scrollIntoView();target.focus({preventScroll:true});}else{window.scrollTo(0,0);root.focus({preventScroll:true});}}
}
function route(){
 if(['#day','#night','#nearby','#g=f'].includes(location.hash))mode=requestedMode(new URLSearchParams(location.search));
 render();
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{
 const item=e.target.closest('[data-step]');
 if(!item||e.altKey||e.metaKey||e.ctrlKey)return;
 const items=[...item.parentElement.querySelectorAll('[data-step]')];
 const i=items.indexOf(item), n=items.length;
 const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
 if(!Number.isInteger(next))return;
 e.preventDefault();
 items[next].focus();
 items[next].click();
});
document.addEventListener('click',e=>{
 const anchor=e.target.closest('a[href]');
 if(anchor&&anchor.hash==='#collections'&&location.hash==='#collections'){
  const drawer=document.querySelector('.collection-drawer');
  if(drawer)drawer.open=true;
 }
 const jump=e.target.closest('a[href="#main"]');
 if(jump){e.preventDefault();root.scrollIntoView();root.focus({preventScroll:true});return;}
 const button=e.target.closest('button');
 if(!button)return;
 if(button.dataset.mode){
  const next=button.dataset.mode;if(next===mode)return;
  mode=next;group='all';term='';expanded=false;
  history.pushState(null,'',urlFor('top'));render(false);window.scrollTo(0,0);document.querySelector('#md [aria-pressed=true]')?.focus({preventScroll:true});return;
 }
 if(button.dataset.group){group=button.dataset.group;expanded=false;document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b===button));updateShelf();}
 if(button.hasAttribute('data-more')){expanded=!expanded;updateShelf();if(expanded)document.querySelector('#results li:nth-child(5) a')?.focus();else document.querySelector('[data-more]')?.focus();}
 if(button.hasAttribute('data-step')){
  if(step===Number(button.dataset.step))return;
  step=Number(button.dataset.step);
  const selected=projects[current].steps[step];
  document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',b===button));
  document.querySelector('.study-art').innerHTML=artifact(current);
  const response=document.querySelector('.response');
  if(current==='nearby')response.querySelector('details').open=false;
  response.querySelector('h3').textContent=t(selected[1]);
  response.querySelector('p:last-child').textContent=t(selected[2]);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   response.animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180});
  }
  drawPrints();
 }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){term=e.target.value;expanded=false;updateShelf();}});
function setPortfolioLanguage(next){
 if(!langs.includes(next)||next===lang)return;
 lang=next;
 history.replaceState(null,'',urlFor(location.hash));
 try{localStorage.setItem('wm_preferred_lang',lang);localStorage.setItem('fbl_lang',lang);}catch{}
 render(false);
}
window.FBL_SET=setPortfolioLanguage;
const languagePicker=document.getElementById('lang');
const languageTrigger=languagePicker.querySelector('summary');
languagePicker.addEventListener('click',e=>{
 const option=e.target.closest('[data-language]');
 if(!option)return;
 setPortfolioLanguage(option.dataset.language);
 window.FBL?.set(lang);
 languagePicker.open=false;
 languageTrigger.focus({preventScroll:true});
});
languagePicker.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!languagePicker.open)return;
 e.preventDefault();
 languagePicker.open=false;
 languageTrigger.focus({preventScroll:true});
});
document.addEventListener('pointerdown',e=>{
 if(!languagePicker.contains(e.target))languagePicker.open=false;
});
languagePicker.addEventListener('focusout',e=>{
 if(e.relatedTarget&&!languagePicker.contains(e.relatedTarget))languagePicker.open=false;
});
window.addEventListener('fbl:lang',()=>{if(window.FBL)setPortfolioLanguage(window.FBL.get());});
window.addEventListener('popstate',()=>{
 const q=new URLSearchParams(location.search);mode=requestedMode(q);lang=preferredLanguage(q);render();
});
const filterAnchor=location.hash.match(/^#g=(diag|pair|room|ai|play)$/);
if(filterAnchor){
 group=filterAnchor[1];mode='day';
 history.replaceState(null,'',urlFor('collections'));
}
render(false);
if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
