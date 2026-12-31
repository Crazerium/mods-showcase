'use strict';
const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const text = {
  title:pair('Карта модов Minecraft','Minecraft mod map'),
  map:pair('Карта','Map'), list:pair('Список','List'), catalog:pair('Все проекты','All projects'),
  all:pair('Все','All'), move:pair('Перемещение','Pan'), zoom:pair('Масштаб','Zoom'), open:pair('Открыть мод','Open mod'),
  in:pair('Приблизить','Zoom in'),out:pair('Отдалить','Zoom out'),actual:pair('Масштаб 100%','Set zoom to 100%'),
  center:pair('Вернуть карту в центр','Center the map'),full:pair('На весь экран','Full screen'),exit:pair('Выйти из полноэкранного режима','Exit full screen'),
  close:pair('Закрыть','Close'),next:pair('Следующий кадр','Next image'),prev:pair('Предыдущий кадр','Previous image'),
  source:pair('Исходники','Source code'), version:pair('Код для других версий','Other source branches'),
  example:pair('Интерактивный пример','Interactive example'),reset:pair('Начать заново','Reset'),
  shot:pair('Увеличить изображение','Enlarge image'), fit:pair('Вписать в экран','Fit to screen'),
  help:pair('Перемещай карту стрелками. Плюс и минус меняют масштаб, 0 возвращает карту в центр.','Use arrow keys to pan, plus and minus to zoom, and 0 to center the map.')
};
let lang = 'ru';
try { if (localStorage.getItem('crazer-lang') === 'en') lang = 'en'; } catch {}
const t = value => typeof value === 'string' ? text[value][lang] : value[lang];
const find = id => projects.find(p=>p.id===id);
const imageFor = p => '<img src="assets/islands/'+p.id+'.webp" alt="" draggable="false">';
const label = (el,key) => { el.title = t(key); el.setAttribute('aria-label',t(key)); };
const square = (id, key, symbol=key) => '<button class="square" id="'+id+'" title="'+t(key)+'" aria-label="'+t(key)+'">'+icon(symbol)+'</button>';
const external = (link,content,cls='') => '<a href="'+link+'" target="_blank" rel="noopener noreferrer" class="'+cls+'">'+content+'</a>';
const field = $('field'), world = $('world'), detail = $('detail'), viewer = $('viewer');
let view = 'map', filter = '', current = null, shot = 0, previousFocus = null;

function translate(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-text]').forEach(el=>el.textContent=t(el.dataset.text));
  document.querySelectorAll('[data-label]').forEach(el=>label(el,el.dataset.label));
  document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.lang===lang));
  for (const key of ['map','list']){
    const btn=$(key==='map'?'toMap':'toList');
    btn.setAttribute('aria-label', t(key));
    $(key).setAttribute('aria-label',t(key));
  }
  field.setAttribute('aria-label',t('help'));
  document.querySelectorAll('.island').forEach(el=>{
    const p=find(el.dataset.id);
    el.setAttribute('aria-label', p.name+' · '+t(p.tagline));
  });
  document.title='Crazer Mods · '+t('title');
  renderList();
}
function renderList(){
  const versions=[...new Set(projects.flatMap(p=>p.versions.map(v=>v[0])))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  $('filters').innerHTML=['',...versions].map(v=>'<button data-version="'+v+'" aria-pressed="'+(filter===v)+'">'+(v||t('all'))+'</button>').join('');
  $('rows').innerHTML=projects.filter(p=>!filter||p.versions.some(v=>v[0]===filter)).map(p=>
    '<button class="row" style="--accent:'+p.color+'" data-id="'+p.id+'">'+imageFor(p)+
    '<span class="copy"><span class="name">'+p.name+'</span><span>'+t(p.tagline)+'</span></span>'+
    '<span class="versions">'+p.versions.map(([v,l])=>'<span>'+l+' '+v+'</span>').join('')+'</span></button>'
  ).join('');
}
$('filters').onclick=e=>{
  const item=e.target.closest('button');
  if (!item) return;
  filter=item.dataset.version;
  renderList();
  $('filters').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
  lang=b.dataset.lang;
  try{localStorage.setItem('crazer-lang',lang)}catch{}
  translate();
});
function setView(next){
  hideTip();
  view=next;
  $('map').hidden=next!=='map';
  $('list').hidden=next!=='list';
  $('toMap').setAttribute('aria-pressed',view==='map');
  $('toList').setAttribute('aria-pressed',view==='list');
  if(view==='map')layout();
}
$('toMap').onclick=()=>setView('map');
$('toList').onclick=()=>setView('list');
$('home').onclick=()=>{setView('map');resetMap()};

// Star coordinates stay fixed across visits. Only opacity changes during idle time.
let seed=365;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
for(let i=0;i<155;i++){
  const el=document.createElement('i'),large=i<19;
  el.className='star'+(large?' shine':'');
  el.style.cssText='--x:'+rand()*100+'%;--y:'+rand()*100+'%;--period:'+(rand()*3+2.2)+'s;--delay:-'+rand()*5+'s;--s:'+
    (large?Math.round(rand()*6+6):rand()<.65?1:2)+'px;--tint:'+['#8ebeff','#abb6ff','#d7e8ff','#69c4ff'][i%4];
  document.querySelector('.sky').append(el);
}

// Coordinates describe the sprite centres in the space between the header and controls.
// A separate portrait arrangement keeps all names readable before the first gesture.
const landscape = {
  'personal-space':[23.5,17.5,1.02],nightmare:[76.5,17.5,1.04],
  lagfinder:[10.7,49,.96],waymark:[37.3,49,1.22],dimensium:[62.7,49,1.17],observable:[89.3,49,.97],
  infohud:[23.5,80,.99],emi:[76.5,80,1.01]
};
const portrait = {
  'personal-space':[27,11.5,.98],nightmare:[73,11.5,.98],
  lagfinder:[21,36,.93],observable:[79,36,.93],
  waymark:[28,60.5,1.07],dimensium:[72,60.5,1.05],
  infohud:[22,85,.96],emi:[78,85,.96]
};
const shortLandscape = {
  lagfinder:[11,21,.93],'personal-space':[34.5,21,.96],nightmare:[60.5,21,.97],observable:[87.5,21,.93],
  infohud:[11,70,.93],waymark:[34.5,70,1.04],dimensium:[60.5,70,1.03],emi:[87.5,70,.94]
};
const routes = [
  ['personal-space','nightmare',-.06],['personal-space','lagfinder',.1],
  ['lagfinder','infohud',.11],['infohud','emi',.06],
  ['emi','observable',.11],['observable','nightmare',.1],
  ['waymark','personal-space',.1],['dimensium','nightmare',-.1],
  ['waymark','lagfinder',-.08],['dimensium','observable',.08],
  ['waymark','infohud',.04],['dimensium','emi',-.04],
  ['waymark','dimensium',-.1]
];
const nodes=new Map();
let W=0,H=0,zoom=1,dx=0,dy=0,active=null,tipTimer,allowHover=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
for(const [i,p] of projects.entries()){
  const el=document.createElement('button');
  el.className='island';
  el.dataset.id=p.id;
  el.style.cssText='--accent:'+p.color+';--delay:-'+i*1.8+'s';
  el.innerHTML='<span class="figure">'+imageFor(p)+'</span><span class="plate">'+p.name+'</span>';
  el.onpointerenter=e=>{if(e.pointerType==='mouse' && allowHover && !pointers.size)showTip(el,p)};
  el.onpointerleave=()=>{if(active===el)hideTip()};
  el.onfocus=()=>{if(el.matches(':focus-visible')){reveal(el);showTip(el,p)}};
  el.onblur=()=>{if(active===el)hideTip()};
  nodes.set(p.id,el);
  $('islands').append(el);
}
function layout(){
  if(view!=='map')return;
  W=field.clientWidth;H=field.clientHeight;
  const mobile=W/H<.91 || (W<530 && W<H*1.16);
  const short=!mobile && H<388;
  const coords=mobile?portrait:short?shortLandscape:landscape;
  const height=H-(short?48:W<670?56:60);
  const width=Math.min(W, height*(mobile?.92:short?3.2:2.48));
  const unit=mobile?Math.min(width*.322,height*.184):
    short?Math.min(width*.158,height*.364):Math.min(width*.156,height*.294);
  const labelSize=mobile?clamp(width*.044,16,24):clamp(unit*.135,17,30);
  world.style.setProperty('--label',labelSize+'px');
  const points={};
  for(const [id,[x,y,scale]] of Object.entries(coords)){
    let px=(W-width)/2+x*width/100;
    let py=y*height/100;
    const w=unit*scale;
    const el=nodes.get(id);
    el.querySelector('.plate').classList.toggle('small',mobile||W<800||short);
    const margin=el.querySelector('.plate').offsetWidth/2+7;
    px=clamp(px,margin,W-margin);
    py=clamp(py,w/2+8,height-w*.43-(mobile?18:12));
    points[id]=[px,py];
    el.style.setProperty('--x',px+'px');
    el.style.setProperty('--y',py+'px');
    el.style.setProperty('--w',w+'px');
  }
  $('paths').innerHTML=routes.map(([from,to,bend],i)=>{
    if(short && from==='infohud' && to==='emi')return '';
    const [x,y]=points[from],[a,b]=points[to];
    if(mobile && ['personal-space','nightmare'].includes(to) && ['waymark','dimensium'].includes(from))bend*=1.6;
    const curve='M'+x+' '+y+' Q'+((x+a)/2-(b-y)*bend*2)+' '+((y+b)/2+(a-x)*bend*2)+' '+a+' '+b;
    return '<path class="route" d="'+curve+'"/>'+
      '<path class="glint" d="M0 -5L1.4 -1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4 -1.4Z"><animateMotion path="'+curve+'" dur="'+(6.8+i%5*1.3)+'s" begin="-'+(i*2.3)+'s" repeatCount="indefinite"/></path>';
  }).join('');
  hideTip();camera();
}
function camera(){
  const boundX=Math.max(0,W*(zoom-.68)),boundY=Math.max(0,H*(zoom-.68));
  dx=clamp(dx,-boundX,W*(1-zoom)+boundX);
  dy=clamp(dy,-boundY,H*(1-zoom)+boundY);
  world.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
  $('percent').textContent=Math.round(zoom*100)+'%';
  $('zoomOut').disabled=zoom<=.72;$('zoomIn').disabled=zoom>=2.8;
}
function zoomAt(z,x=W/2,y=H/2){
  hideTip();
  const next=clamp(z,.72,2.8);
  dx=x-(x-dx)*next/zoom;dy=y-(y-dy)*next/zoom;
  zoom=next;camera();
}
function resetMap(){hideTip();zoom=1;dx=dy=0;camera()}
function reveal(el){
  const r=el.getBoundingClientRect(),f=field.getBoundingClientRect();
  if(r.left<f.left+10||r.right>f.right-10||r.top<f.top||r.bottom>f.bottom-50){
    dx+=W/2-r.left-r.width/2;dy+=H/2-r.top+f.top-r.height/2-25;camera();
  }
}
function hideTip(){
  clearTimeout(tipTimer);$('tip').hidden=true;
  if(active)active.classList.remove('over');
  active=null;
}
function showTip(el,p){
  if(active===el||detail.open)return;
  hideTip();active=el;el.classList.add('over');
  tipTimer=setTimeout(()=>{
    const tip=$('tip');
    tip.style.setProperty('--accent',p.color);
    tip.innerHTML='<strong>'+t(p.kind)+'</strong><p>'+t(p.tagline)+'</p><small>Minecraft '+p.versions.map(v=>v[0]).join(' · ')+'</small>';
    tip.hidden=false;
    const r=el.getBoundingClientRect(),f=field.getBoundingClientRect();
    const right=r.left+r.width/2<W*.54;
    const left=right?r.right+20:r.left-20-tip.offsetWidth;
    tip.style.left=clamp(left,10,W-tip.offsetWidth-10)+'px';
    tip.style.top=clamp(r.top-f.top+(r.height-tip.offsetHeight)/2,12,H-tip.offsetHeight-55)+'px';
  },230);
}
$('zoomIn').onclick=()=>zoomAt(zoom+.2);
$('zoomOut').onclick=()=>zoomAt(zoom-.2);
$('percent').onclick=()=>zoomAt(1);
$('center').onclick=resetMap;
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('full').hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
  const key=document.fullscreenElement?'exit':'full';
  label($('full'),key);$('full').dataset.label=key;$('full').innerHTML=icon(key==='exit'?'exit':'expand');
});
field.onwheel=e=>{
  e.preventDefault();
  const change=clamp(e.deltaY*(e.deltaMode?18:1),-130,130);
  zoomAt(zoom*Math.exp(-change*.00165),e.clientX,e.clientY-field.getBoundingClientRect().top);
};
const pointers=new Map();
let moved=false,initial=null,last=null;
function centerPoint(){
  const [a,b]=[...pointers.values()];
  if(!b)return a;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
}
function coord(e){return {x:e.clientX,y:e.clientY-field.getBoundingClientRect().top}}
field.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  hideTip();
  pointers.set(e.pointerId,coord(e));
  initial=last=centerPoint();moved=pointers.size>1;
  const target=e.target.closest('.island')||field;
  target.setPointerCapture(e.pointerId);
};
field.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){
    if(e.pointerType==='mouse' && !pointers.size){
      allowHover=true;
      const el=e.target.closest('.island');
      if(el)showTip(el,find(el.dataset.id));else if(active)hideTip();
    }
    return;
  }
  pointers.set(e.pointerId,coord(e));
  const next=centerPoint();
  if(!moved&&Math.hypot(next.x-initial.x,next.y-initial.y)<6)return;
  moved=true;field.classList.add('dragging');
  if(next.d&&last.d)zoomAt(zoom*next.d/last.d,last.x,last.y);
  dx+=next.x-last.x;dy+=next.y-last.y;last=next;camera();
};
function releasePointer(e){
  pointers.delete(e.pointerId);
  if(pointers.size)last=centerPoint();
  else field.classList.remove('dragging');
}
field.onpointerup=field.onpointercancel=field.onlostpointercapture=releasePointer;
function choose(e){
  const item=e.target.closest('[data-id]');
  if(!item || (view==='map'&&e.detail&&moved))return;
  previousFocus=item;
  const hash='#'+item.dataset.id;
  try{history.pushState({fromAtlas:true},'',hash)}
  catch{location.hash=hash;return}
  route();
}
$('rows').onclick=field.onclick=choose;
window.addEventListener('resize',layout);

// Hash links work on static hosts and directly from a local folder.
function route(){
  const p=find(location.hash.slice(1));
  if(viewer.open)viewer.close();
  hideTip();
  if(!p){
    current=null;
    if(detail.open)detail.close();
    document.title='Crazer Mods · '+t('title');
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    previousFocus=null;
    return;
  }
  current=p;shot=0;
  document.title=p.name+' · Crazer Mods';
  detail.style.setProperty('--accent',p.color);
  detail.innerHTML='<div class="detail-head">'+imageFor(p)+'<h2 id="project-title">'+p.name+'</h2><span class="kind">'+t(p.kind)+'</span>'+
    square('back','close')+'</div><div class="spread"><div class="show" id="show"></div><div class="description">'+
    '<div class="tags"><span class="kind">'+t(p.kind)+'</span>'+p.versions.map(([v,l])=>'<span class="tag">'+l+' '+v+'</span>').join('')+'</div>'+
    '<p>'+t(p.intro)+'</p><ul>'+p.features.map(f=>'<li>'+t(f)+'</li>').join('')+'</ul><p class="note">'+t(p.note)+'</p>'+
    '<div class="actions">'+(p.release?external(p.release[1],icon('box')+t(p.release[0]),'action primary'):'')+
    external(p.versions[0][2],icon('github')+t('source')+(p.versions.length>1?' '+p.versions[0][0]:''),'action'+(p.release?'':' primary'))+'</div>'+
    (p.versions.length>1?'<div class="choice">'+t('version')+p.versions.slice(1).map(([v,l,link])=>external(link,v)).join('')+'</div>':'')+'</div></div>';
  if(p.shots)buildGallery();else renderDemo(p.demo);
  $('back').onclick=closeProject;
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
}
function closeProject(){
  if(history.state?.fromAtlas)history.back();
  else {
    try { history.replaceState(null,'',location.href.split('#')[0]); }
    catch { location.hash='';return; }
    route();
  }
}
window.addEventListener('hashchange',route);
detail.oncancel=e=>{e.preventDefault();closeProject()};
detail.onclick=e=>{
  const b=detail.getBoundingClientRect();
  if(e.target===detail && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))closeProject();
};
function slider(prefix){
  return '<div class="gallery-controls">'+square(prefix+'Prev','prev')+
    '<div class="caption" aria-live="polite"><span id="'+prefix+'Name"></span><small id="'+prefix+'Index"></small></div>'+
    square(prefix+'Next','next')+'</div>';
}
function bindSlider(id){
  $(id+'Prev').onclick=()=>step(-1);$(id+'Next').onclick=()=>step(1);
}
function swipe(node){
  let start;
  node.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
  node.ontouchend=e=>{
    if(!start||$('viewport')?.classList.contains('large'))return;
    const end=e.changedTouches[0],delta=end.clientX-start.clientX;
    if(Math.abs(delta)>40&&Math.abs(delta)>Math.abs(end.clientY-start.clientY)*1.6){
      e.preventDefault();step(delta>0?-1:1);
    }
  };
}
function buildGallery(){
  $('show').innerHTML='<button class="shot" id="photo" aria-label="'+t('shot')+'"><img id="miniImage" alt=""><span class="square">'+icon('expand')+'</span></button>'+slider('mini');
  $('photo').onclick=openImage;swipe($('photo'));bindSlider('mini');step(0);
}
function step(delta){
  const n=current.shots.length;
  shot=(shot+delta+n)%n;
  const [defaultFile,caption,englishFile]=current.shots[shot];
  const file=lang==='en' && englishFile ? englishFile : defaultFile;
  for(const size of viewer.open?['mini','big']:['mini']){
    const img=$(size+'Image');
    img.src='assets/gallery/'+file+'.webp';img.alt=t(caption);
    $(size+'Name').textContent=t(caption);
    $(size+'Index').textContent=(shot+1)+' / '+n;
  }
  if(viewer.open)large(false);
}
function large(value){
  const viewport=$('viewport');
  viewport.classList.toggle('large',value);
  viewport.style.setProperty('--natural',$('bigImage').naturalWidth+'px');
  $('size').innerHTML=icon(value?'minus':'plus');label($('size'),value?'fit':'shot');
  viewport.scrollLeft=0;viewport.scrollTop=0;
}
function openImage(){
  viewer.innerHTML='<div class="photo-bar"><strong id="shot-name">'+current.name+'</strong>'+square('size','shot','plus')+square('closeImage','close')+
    '</div><div id="viewport"><img id="bigImage" alt=""></div>'+slider('big');
  $('closeImage').onclick=()=>viewer.close();
  $('size').onclick=$('bigImage').onclick=()=>large(!$('viewport').classList.contains('large'));
  swipe($('viewport'));bindSlider('big');viewer.showModal();step(0);
}
viewer.onclose=()=>{if(!viewer.open)viewer.replaceChildren()};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(detail.open){
    if(current?.shots && ['ArrowLeft','ArrowRight'].includes(e.key) && !$('viewport')?.classList.contains('large')){
      step(e.key==='ArrowLeft'?-1:1);e.preventDefault();
    }
    return;
  }
  if(view!=='map')return;
  switch(e.key){
    case '=':case '+':zoomAt(zoom+.2);break;
    case '-':zoomAt(zoom-.2);break;
    case '0':resetMap();break;
    case 'ArrowLeft':dx+=54;break;
    case 'ArrowRight':dx-=54;break;
    case 'ArrowUp':dy+=54;break;
    case 'ArrowDown':dy-=54;break;
    default:return;
  }
  hideTip();camera();e.preventDefault();
});
translate();layout();route();
document.fonts.ready.then(layout);

// The examples below run entirely in this document. Measurements are illustrative.
function renderDemo(type){
  const stage=$('show');
  stage.innerHTML='<div class="demo-title"><span>'+t('example')+'</span>'+square('restart','reset')+'</div>'+
    '<div class="demo '+type+'" id="demo"></div><p class="demo-note" id="legend" aria-live="polite"></p>';
  $('restart').onclick=()=>renderDemo(type);
  ({quest:questDemo,bag:bagDemo,network:networkDemo,hud:hudDemo,blueprint:blueprintDemo})[type]();
}
function blueprintDemo(){
  const stage=$('demo');
  const ru=lang==='ru';
  let count=3,turn=0,placed=false;
  stage.innerHTML='<div class="blueprint-tools"><span>'+(ru?'Пролёты':'Spans')+'</span>'+
    square('lessSpan',pair('Убрать пролёт','Remove a span'),'minus')+
    '<output id="spanCount"></output>'+square('moreSpan',pair('Добавить пролёт','Add a span'),'plus')+
    '<button id="turnSpan">'+icon('reset')+'90°</button></div>'+
    '<svg id="bridge" role="img" viewBox="0 0 460 262"></svg><button class="action primary" id="placeSpan"></button>';
  label($('turnSpan'),pair('Повернуть на 90°','Rotate by 90°'));
  function draw(){
    $('spanCount').textContent=count;
    $('lessSpan').disabled=placed||count===1;
    $('moreSpan').disabled=placed||count===4;
    $('turnSpan').disabled=placed;
    $('placeSpan').textContent=placed?t(pair('Отменить установку','Undo placement')):t(pair('Поставить мост','Place bridge'));
    $('legend').textContent=placed
      ? t(pair('Мост установлен. Отмени установку, чтобы изменить чертёж.', 'Bridge placed. Undo placement to edit the blueprint.'))
      : t(pair('Подбери длину моста и поверни чертёж. Фиолетовый контур показывает будущую постройку.', 'Choose the length and rotate the blueprint. The purple outline shows where the bridge will go.'));
    $('bridge').setAttribute('aria-label',t(pair('Мост из блоков','Block bridge'))+' · '+count+' × 6 · '+turn*90+'°');

    // Project a repeatable arch on a voxel grid. Only the exposed faces are drawn.
    const blocks=new Map(), length=count*6;
    function block(x,y,z,material){
      for(let i=0;i<turn;i++) [x,z]=[-z,x];
      blocks.set([x,y,z].join(),{x,y,z,material});
    }
    for(let i=0;i<=length;i++){
      const x=i-length/2, d=Math.min(i%6,6-i%6);
      for(let z=-2;z<=2;z++){
        block(x,4,z,Math.abs(z)===2?'slate':(i%2?'pine':'oak'));
        if(!d) for(let y=0;y<4;y++) block(x,y,z,y===0?'slate':'stone');
        if(Math.abs(z)!==2)continue;
        if(d===1)block(x,2,z,'stone');
        if(d<=2)block(x,3,z,'stone');
        block(x,5,z,d?'rail':'stone');
        if(!d){block(x,6,z,'lamp');block(x,7,z,'cap')}
      }
    }
    const palette={
      stone:['#c3cfea','#7d90b4','#505f84'],slate:['#8798be','#495577','#303952'],
      oak:['#fac082','#af6744','#81472c'],pine:['#dd985b','#965133','#703c2d'],
      rail:['#f2ac60','#92592f','#75401e'],lamp:['#fff5b6','#ffcc5a','#ff9f36'],
      cap:['#6282aa','#345476','#29374e']
    };
    const scale=Math.min(25,408/(length+6),228/((length+6)*.48+8));
    const point=(x,y,z)=>[230+(x-z)*scale,131+((x+z)*.48+4-y)*scale];
    let scene='<g fill="none" stroke="#505b98" stroke-width="0.7" opacity=".47">';
    for(let i=-24;i<=24;i++){
      scene+=' <path d="M'+point(i,0,-26)+'L'+point(i,0,26)+'M'+point(-26,0,i)+'L'+point(26,0,i)+'"/>';
    }
    scene+='</g><g stroke-linejoin="round" stroke="'+(placed?'#101c31':'#b694f7')+'" stroke-width=".7">';
    for(const {x,y,z,material} of [...blocks.values()].sort((a,b)=>(a.x+a.z+a.y)-(b.x+b.z+b.y))){
      const [top,right,left]=palette[material];
      const v=(dx,dy,dz)=>point(x+dx-.5,y+dy,z+dz-.5).join(',');
      const a=v(0,1,0),b=v(1,1,0),c=v(1,1,1),d=v(0,1,1);
      const face=(fill,pts)=>'<polygon fill="'+fill+'" points="'+pts.join(' ')+'"/>';
      if(!blocks.has([x,y+1,z].join()))scene+=face(top,[a,b,c,d]);
      if(!blocks.has([x+1,y,z].join()))scene+=face(right,[b,c,v(1,0,1),v(1,0,0)]);
      if(!blocks.has([x,y,z+1].join()))scene+=face(left,[d,c,v(1,0,1),v(0,0,1)]);
    }
    $('bridge').innerHTML=scene+'</g>';
  }
  $('lessSpan').onclick=()=>{count--;draw()};
  $('moreSpan').onclick=()=>{count++;draw()};
  $('turnSpan').onclick=()=>{turn=(turn+1)%4;draw()};
  $('placeSpan').onclick=()=>{placed=!placed;draw()};
  draw();
}
function questDemo(){
  const names=[pair('Лагерь','Camp'),pair('Плавильня','Smelter'),pair('Компас','Compass'),pair('Портал','Portal')];
  const done=new Set();
  const can=i=>i===0 || (i===3?done.has(1)&&done.has(2):done.has(0));
  const links=[[0,1],[0,2],[1,3],[2,3]],pos=[[15,50],[50,24],[50,76],[85,50]];
  const map=$('demo');
  map.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="quest-links" aria-hidden="true">'+
    links.map(([a,b])=>'<line x1="'+pos[a][0]+'" y1="'+pos[a][1]+'" x2="'+pos[b][0]+'" y2="'+pos[b][1]+'"/>').join('')+'</svg>'+
    ['grove','nightmare','infohud','personal-space'].map((id,i)=>
      '<button class="quest-btn" style="left:'+pos[i][0]+'%;top:'+pos[i][1]+'%">'+imageFor({id})+'<span>'+t(names[i])+'</span><i>'+icon('check')+'</i></button>').join('');
  const buttons=[...map.querySelectorAll('button')];
  function update(){
    buttons.forEach((b,i)=>{
      b.disabled=!can(i)||done.has(i);b.classList.toggle('done',done.has(i));
    });
    map.querySelectorAll('line').forEach((line,i)=>line.classList.toggle('lit',done.has(links[i][0])));
    const messages=[
      pair('Нажми на лагерь, чтобы начать главу.', 'Select the camp to start the chapter.'),
      pair('Открылись две ветки. Пройди их в любом порядке.', 'Two paths unlocked. Complete them in either order.'),
      pair('Заверши вторую ветку, чтобы открыть портал.', 'Finish the other path to unlock the portal.'),
      pair('Портал доступен. Нажми на него, чтобы завершить главу.', 'The portal is ready. Select it to finish the chapter.'),
      pair('Глава пройдена! Все четыре задания выполнены.', 'Chapter complete! All four quests are finished.')
    ];
    $('legend').innerHTML='<b>'+done.size+' / 4</b> '+t(messages[done.size]);
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    done.add(i);update();
    (buttons.find(btn=>!btn.disabled)||$('restart')).focus({preventScroll:true});
  });
  update();
}
function hudDemo(){
  const panel=$('demo');
  panel.innerHTML='<img src="assets/islands/grove.webp" alt="" draggable="false">';
  $('legend').textContent=t(pair('Перетащи показатели мышью или пальцем. С клавиатуры используй стрелки.', 'Drag a reading with a mouse or finger, or focus it and use the arrow keys.'));
  for(const [title,x,y,c] of [['FPS  144',6,8,'#a8ed75'],['TPS  20.0',92,8,'#81e8ff'],['XYZ  128  72  −24',6,92,'#ffde82']]){
    const el=document.createElement('button');el.className='gauge';
    el.style.color=c;el.textContent=title;panel.append(el);
    const place=(a,b)=>{
      const left=clamp(a,0,100),top=clamp(b,0,100);
      el.style.left=left+'%';el.style.top=top+'%';
      el.style.transform='translate(-'+left+'%,-'+top+'%)';
    };
    place(x,y);
    let grip=null;
    el.onpointerdown=e=>{
      const rect=el.getBoundingClientRect();
      grip=[e.clientX-rect.left,e.clientY-rect.top];el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{
      if(!grip)return;
      const bounds=panel.getBoundingClientRect();
      place(100*(e.clientX-bounds.left-grip[0])/(panel.clientWidth-el.offsetWidth),100*(e.clientY-bounds.top-grip[1])/(panel.clientHeight-el.offsetHeight));
    };
    el.onlostpointercapture=()=>grip=null;
    el.onkeydown=e=>{
      const delta={ArrowUp:[0,-4],ArrowDown:[0,4],ArrowRight:[4,0],ArrowLeft:[-4,0]}[e.key];
      if(!delta)return;
      e.preventDefault();place(parseFloat(el.style.left)+delta[0],parseFloat(el.style.top)+delta[1]);
    };
  }
}
function options(labels,select){
  const tabs=$('demo').querySelector('.demo-tabs');
  tabs.innerHTML=labels.map(str=>'<button>'+str+'</button>').join('');
  const activate=n=>{
    [...tabs.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',i===n));select(n);
  };
  [...tabs.children].forEach((btn,i)=>btn.onclick=()=>activate(i));activate(0);
}
function networkDemo(){
  const data=[
    ['ME Drive',.52,1.24],['Storage Bus',.31,4.72],['Import Bus',.13,.55],['Export Bus',.09,.26]
  ];
  $('demo').innerHTML='<div class="demo-tabs"></div><div id="bars"></div>';
  options([t(pair('Среднее','Average')),t(pair('Пиковое','Peak'))],mode=>{
    const max=Math.max(...data.map(row=>row[mode+1]));
    $('bars').innerHTML=data.slice().sort((a,b)=>b[mode+1]-a[mode+1]).map(row=>{
      const value=row[mode+1],v=value.toLocaleString(lang,{minimumFractionDigits:2});
      return '<div class="reading"><span>'+row[0]+'</span><b>'+v+t(pair(' мс',' ms'))+'</b><div><i style="width:'+100*value/max+'%"></i></div></div>';
    }).join('');
    $('legend').textContent=t(mode?pair('В примере самый длинный разовый вызов у Storage Bus. Он длился 4,72 мс.', 'In this example, Storage Bus had the longest single call at 4.72 ms.'):
      pair('В этом примере в среднем больше всего времени за тик занимает ME Drive. Сравни с пиком.', 'In this example ME Drive costs the most per tick on average. Compare it to the peak.'));
  });
}
function bagDemo(){
  const cards=[
    [pair('Металлы','Metals'),['#f4b368','#d8e6fa','#d6bb86','#e5785c','#b8a7e9','#7b9fb7']],
    [pair('Кристаллы','Crystals'),['#b57aff','#56ddff','#f97e97','#93eda7']],
    [pair('Строительные блоки','Building blocks'),['#8997b0','#ffd391','#cb9473','#aed6ef','#9a90be','#76b679','#f2f5ff','#72b6ce']],
    [pair('Электроника','Electronics'),['#66e8ae','#d8b5ff','#89d4ff','#fcb577','#ff7e84']]
  ];
  const shapes=[
    '<path d="M1 9h2V7h2V5h2V3h7v6h-2v2h-2v2H8v1H1z"/><path fill="#fff8" d="M2 9h2V7h2V5h2V4h5v1h-3v2H8v2H6v1H2z"/><path fill="#0005" d="M1 11h7V9h2V7h2V5h2v4h-2v2h-2v2H8v1H1z"/>',
    '<path d="M6 1h4v2h2v3h2v5h-2v2h-2v2H6v-2H4v-2H2V6h2V3h2z"/><path fill="#fff9" d="M6 3h2v4H6v3H4V6h2z"/><path fill="#0005" d="M10 6h2v2h2v3h-2v2h-2v2H6v-2h2v-2h2z"/>',
    '<path d="M1 4 8 1l7 3v8l-7 3-7-3z"/><path fill="#fff6" d="M1 4 8 1l7 3-7 3z"/><path fill="#0005" d="m8 7 7-3v8l-7 3z"/>',
    '<path d="M3 2h10v12H3zM1 3h14v2H1zm0 4h14v2H1zm0 4h14v2H1z"/><path fill="#101a29" d="M5 5h6v6H5z"/><path fill="#fff9" d="M6 6h3v2H6z"/>'
  ];
  $('demo').innerHTML='<strong>Handy Bag</strong><div class="demo-tabs"></div><div id="slots"></div>';
  options([1,2,3,4].map(n=>t(pair('Карта ','Card '))+n),n=>{
    const colors=cards[n][1];
    $('slots').innerHTML=Array.from({length:12},(_,i)=>'<div class="slot">'+(i<colors.length?
      '<svg aria-hidden="true" viewBox="0 0 16 16" style="fill:'+colors[i]+'">'+shapes[n]+'</svg><small>'+[64,32,16,12,8,6,3,2][i]+'</small>':'')+'</div>').join('');
    $('legend').innerHTML='<b>'+t(cards[n][0])+'</b> '+t(pair('Переключи карту памяти, чтобы сменить содержимое сумки.', 'Switch the memory card to change the contents of the bag.'));
  });
}

