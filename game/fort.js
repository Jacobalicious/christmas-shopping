// Home, building your fort, upgrades. Shares everything with game.js.
// A placed piece: {k:kind, x:middle (0 = middle of the fort), b:height of its underside (0 = ground, up is negative), m:material}
const KIT={post:{w:26,h:132,n:4,s:'Tall post'},stub:{w:26,h:72,n:2,s:'Short post'},beam:{w:190,h:24,n:3,s:'Plank'},wall:{w:62,h:48,n:4,s:'Block'},guard:{w:48,h:68,n:2,s:'Snowman'},boss:{w:66,h:120},jar:{w:38,h:44}};
const MORE={post:2,stub:1,beam:1,wall:2,guard:0},MATS=['ice','wood','brick'],MCOST=[0,10,25],SOLID=k=>k!=='boss'&&k!=='jar'&&k!=='guard';
const TIERS=['Soft snow','Packed snow','Slush','Solid ice'],TCOST=[60,140,260],FCOST=[60,120,200],REACH=250,TALL=430;
const worth=p=>SOLID(p.k)?MCOST.slice(0,MATS.indexOf(p.m)+1).reduce((a,b)=>a+b):0;
const START=()=>[{k:'boss',x:0,b:0},{k:'jar',x:90,b:0},{k:'jar',x:140,b:0}];
const AUTO=()=>[['boss',0,0],['post',-72,0],['post',72,0],['beam',0,-132],['jar',0,-156],['post',-66,-156],['post',66,-156],['beam',0,-288],['guard',-36,-312],['guard',36,-312],['wall',-144,0],['wall',-144,-48],['wall',-144,-96],['wall',-144,-144],['jar',132,0]].map(([k,x,b])=>({k,x,b,m:'ice'}));
const has=k=>KIT[k].n+MORE[k]*save.size-save.fort.filter(p=>p.k===k).length;

function hits2(p,x,b,q){const a=KIT[p.k],o=KIT[q.k];return Math.abs(x-q.x)<(a.w+o.w)/2-1&&b-a.h<q.b-1&&b>q.b-o.h+1}
const over=(p,x,q)=>Math.abs(x-q.x)<(KIT[p.k].w+KIT[q.k].w)/2-3;
// nearest spot to (x, base) where the piece can stand; null if none
function snap(list,p,x,base){
  const a=KIT[p.k];x=clamp(Math.round(x/6)*6,-REACH+a.w/2,REACH-a.w/2);let best=null;
  for(const b of new Set([0,...list.filter(q=>SOLID(q.k)&&over(p,x,q)).map(q=>q.b-KIT[q.k].h)])){
    if(b-a.h<-TALL||list.some(q=>hits2(p,x,b,q)))continue;
    if(b<0){const s=list.filter(q=>SOLID(q.k)&&over(p,x,q)&&Math.abs(q.b-KIT[q.k].h-b)<1),L=Math.min(...s.map(q=>q.x-KIT[q.k].w/2)),R=Math.max(...s.map(q=>q.x+KIT[q.k].w/2));if(L>x-6||R<x+6)continue}
    if(!best||Math.abs(b-base)<Math.abs(best.b-base))best={x,b};
  }
  return best;
}
// after something was taken away: everything finds its footing again
function settle(){
  const out=[];
  for(const p of[...save.fort].sort((a,b)=>b.b-a.b)){let s=snap(out,p,p.x,p.b);
    if(!s&&!has2(p))for(let d=0;d<REACH&&!s;d+=6)s=[snap(out,p,p.x+d,0),snap(out,p,p.x-d,0)].find(Boolean);
    if(s)out.push(Object.assign(p,s));else save.cookies+=worth(p)}
  save.fort=out;
}
const has2=p=>p.k!=='boss'&&p.k!=='jar'; // can go back in the tray
const toObj=p=>({kind:SOLID(p.k)?'block':p.k,m:p.m,w:KIT[p.k].w,h:KIT[p.k].h,hp:1,max:1,seed:p.x+99,ph:p.x,face:0,hit:0,angle:0,position:{x:FX+p.x,y:p.b-(p.k==='boss'?60:KIT[p.k].h/2)}});
function spawnFort(){
  for(const p of save.fort){const x=p.x+610;if(p.k==='boss')boss(x,p.b);else if(p.k==='jar')jar(x,p.b);else if(p.k==='guard')guard(x,p.b);else block(x,p.b-KIT[p.k].h/2,KIT[p.k].w,KIT[p.k].h,p.m)}
}
// let the fort stand for two seconds: returns the piece that moved most, if it fell
function wobbly(){
  eng=Engine.create({positionIterations:10,velocityIterations:8});objs=[];armed=false;Composite.add(eng.world,Bodies.rectangle(600,60,5000,120,{isStatic:true,friction:1}));spawnFort();
  const at=objs.map(o=>({...o.position}));for(let i=0;i<260;i++)Engine.update(eng,1000/120);
  let w=null,m=16;objs.forEach((o,i)=>{const d=Math.hypot(o.position.x-at[i].x,o.position.y-at[i].y);if(d>m){m=d;w=save.fort[i]}});objs=[];return w;
}
let hold=null,chosen=null,bad=null,badT=0,sure=0;
function drawFort(){
  for(const p of save.fort)if(p.k!=='boss')drawPiece(p);for(const p of save.fort)if(p.k==='boss')drawPiece(p);
  if(state==='build'&&chosen&&save.fort.includes(chosen)){const a=KIT[chosen.k];c.strokeStyle='#ffd23e';c.lineWidth=5;rr(c,FX+chosen.x-a.w/2-6,chosen.b-a.h-6,a.w+12,a.h+12,8);c.stroke()}
  if(hold){c.globalAlpha=hold.at?1:.45;drawPiece(hold.at?{...hold.p,...hold.at}:{...hold.p,x:hold.x,b:hold.b});c.globalAlpha=1}
}
function drawPiece(p){const o=toObj(p);if(p===bad&&badT>0)o.position.x+=Math.sin(badT*50)*5;drawObj(o)}
function grab(p,e,fresh){
  hold={p,fresh,id:e.pointerId,sx:pt(e).x,sy:pt(e).y,moved:!!fresh,was:fresh?null:{x:p.x,b:p.b},at:null,x:0,b:0};
  if(!fresh)hold.at=hold.was;
}
function moveHold(e){
  const q=pt(e);if(!hold.moved&&Math.hypot(q.x-hold.sx,q.y-hold.sy)<9)return;
  if(!hold.moved){hold.moved=true;save.fort=save.fort.filter(p=>p!==hold.p);chosen=null;selUI()}
  const w=toWorld(q.x,q.y-(e.pointerType==='touch'?34:0)),h=KIT[hold.p.k].h;hold.x=w.x-FX;hold.b=Math.min(0,w.y+h/2);
  const was=hold.at&&hold.at.b+','+hold.at.x;hold.at=q.y>H-$('tray').offsetHeight-4?null:snap(save.fort,hold.p,hold.x,hold.b);
  if(hold.at&&was!==hold.at.b+','+hold.at.x&&lim('snap',30))sfx.tick(.3);
}
function drop(cancel){
  const h=hold,p=h.p;hold=null;
  if(!h.moved){chosen=chosen===p?null:p;selUI();return}
  if(cancel)h.at=h.was;
  if(h.at){Object.assign(p,h.at);save.fort.push(p);sfx.thud(.4);buzz(12);if(h.fresh){chosen=p}}
  else if(!has2(p)){Object.assign(p,h.was);save.fort.push(p)}
  else if(!h.fresh){save.cookies+=worth(p);sfx.snow()}
  settle();keep();buildUI();if(save.fort.length>3)$('hint').textContent=save.fort.length<6?'Tap a piece to make it stronger':'';
}
addEventListener('pointermove',e=>{if(hold&&e.pointerId===hold.id)moveHold(e)});
addEventListener('pointerup',e=>{if(hold&&e.pointerId===hold.id)drop()});addEventListener('pointercancel',e=>{if(hold&&e.pointerId===hold.id)drop(true)});
function buildDown(e){
  if(hold)return;const q=pt(e),w=toWorld(q.x,q.y),x=w.x-FX,g=14/(S*cam.z);
  const p=save.fort.map(p=>{const a=KIT[p.k];return{p,d:Math.max(Math.abs(x-p.x)-a.w/2,Math.abs(w.y-p.b+a.h/2)-a.h/2)}}).filter(o=>o.d<g).sort((a,b)=>Math.max(a.d,0)-Math.max(b.d,0))[0];
  if(p)grab(p.p,e);else{chosen=null;selUI()}
}
const price=(n,s='')=>`${s}${COOKIE}${n}`;
function purse(){$('purse').innerHTML=COOKIE+Math.round(save.cookies)}
function selUI(){
  const e=$('sel'),p=chosen;e.classList.toggle('on',!!p);if(!p)return;e.innerHTML='';
  const t=document.createElement('span');t.textContent=p.k==='boss'?'This is you. Hide well!':p.k==='jar'?'Rivals want this cookie!':p.k==='guard'?'Snowman':`${p.m[0].toUpperCase()+p.m.slice(1)} ${KIT[p.k].s.toLowerCase()}`;e.append(t);
  const i=MATS.indexOf(p.m);
  if(SOLID(p.k)&&i<2){const b=document.createElement('button'),n=MCOST[i+1];b.className='buy';b.innerHTML=price(n,`Make it ${MATS[i+1]} `);b.disabled=save.cookies<n;b.onclick=()=>{if(save.cookies<n)return;save.cookies-=n;p.m=MATS[i+1];keep();sfx[p.m==='wood'?'wood':'snow']();sfx.coin(8);buildUI()};e.append(b)}
  else if(SOLID(p.k)){const s=document.createElement('span');s.textContent='Strongest!';e.append(s)}
  if(has2(p)){const b=document.createElement('button');b.className='buy';b.textContent='Take away';b.onclick=()=>{save.fort=save.fort.filter(q=>q!==p);save.cookies+=worth(p);chosen=null;settle();keep();sfx.snow();buildUI()};e.append(b)}
}
function buildUI(){
  purse();selUI();sure=0;$('bauto').textContent=save.fort.length>3?'Start over':'Build one for me';
  const T=$('tray');T.innerHTML='';
  for(const k of['post','stub','beam','wall','guard']){const n=has(k),b=document.createElement('button'),v=document.createElement('canvas'),a=KIT[k];v.width=192;v.height=132;
    const old=c;c=v.getContext('2d');const z=Math.min(180/a.w,(k==='beam'?112:124)/a.h,1.7);c.translate(96,66);c.scale(z,z);const o=toObj({k,x:0,b:0,m:'ice'});o.position={x:0,y:0};drawObj(o);c=old;
    b.append(v,a.s);const t=document.createElement('b');t.textContent=n;b.append(t);b.className=n?'':'none';
    b.onpointerdown=e=>{wake();if(!has(k)||hold)return;try{b.releasePointerCapture(e.pointerId)}catch{}chosen=null;selUI();grab({k,x:0,b:0,m:'ice'},e,true);moveHold(e)};T.append(b)}
}
function show(id){for(const s of['pick','home','story','shop','build','end'])$(s).classList.toggle('on',s===id);const b=id==='shop'||id==='build'||id==='home';$('bar').style.display=b?'flex':'none';
  $('bback').style.visibility=id==='home'?'hidden':'';$('bdone').style.display=id==='build'?'':'none';$('bauto').style.display=id==='build'?'':'none';$('sign').classList.remove('on');purse();ui()}
const away=st=>{state=st;objs=[];shots=[];parts=[];pops=[];fly=[];trail=[];bubble=null;camGoal=null;slow=1;slowT=0;shake=0;hold=null;chosen=null;hero=me;own=me;drag=null;pull={x:0,y:0}};
function build(){away('build');show('build');buildUI();$('hint').textContent=save.fort.length>3?'':'Drag pieces up here and hide yourself!'}
const rivals=()=>Object.keys(FAMILY).filter(k=>k!==me),level=id=>{const i=rivals().indexOf(id);return i<3?0:i<6?1:2};
const portrait=id=>{const v=document.createElement('canvas');v.width=v.height=96;const x=v.getContext('2d');x.translate(48,150);x.scale(1.15,1.15);drawChibi(x,id);return v.toDataURL()};
function home(){
  if(!save.built)return save.fort.length>3?build():story();
  away('home');show('home');const beat=rivals().filter(k=>save.stars[k]).length,st=rivals().reduce((n,k)=>n+(save.stars[k]||0),0);
  $('prog').innerHTML=(beat===8?`${FAMILY[me].name}, Snowball Champion!`:`${FAMILY[me].name}: buried ${beat} of 8`)+` &nbsp;<img src="${ART.star.s}"> ${st}/24`;
  const r=save.revenge,e=$('rev');e.classList.toggle('on',!!r);
  if(r){e.innerHTML=`${FAMILY[r].name} wants revenge<br>on your fort!<br>`;const b=document.createElement('button');b.className='btn';b.textContent='Defend!';b.onclick=()=>{wake();foe=r;start('defend')};e.append(b)}
}
function story(){
  away('home');show('story');$('tale').innerHTML=`<h2>${FAMILY[me].name}, it's a snowball war!</h2>`+[[ART['ice-q0'].s,'Build a fort and hide in it.'],[icons[0],'Bury everyone else in snow.'],[ART.cookie.s,'Grab cookies to make it all stronger.']].map(([i,s])=>`<p><img src="${i}">${s}</p>`).join('');
}
function shop(){
  away('home');state='shop';show('shop');const C=$('cards');C.innerHTML='';
  const card=(img,name,lvl,max,sub,cost,buy)=>{const d=document.createElement('div');d.className='board';d.innerHTML=`<img src="${img}">${name}<small>${sub}</small><i>${Array.from({length:max},(_,i)=>`<u class="${i<lvl?'y':''}"></u>`).join('')}</i>`;
    const b=document.createElement('button');b.className='buy';if(lvl>=max){b.textContent='Maxed!';b.disabled=true}else{b.innerHTML=COOKIE+cost;b.disabled=save.cookies<cost;b.onclick=()=>{if(save.cookies<cost)return;save.cookies-=cost;buy();keep();sfx.star(lvl);buzz(30);makeIcons();shop()}}d.append(b);C.append(d)};
  AMMO.forEach((a,i)=>{const l=save.ammo[i];card(icons[i],a.n,l,3,l<3?`${TIERS[l]}. Next: ${TIERS[l+1].toLowerCase()}`:TIERS[l],TCOST[l],()=>save.ammo[i]++)});
  card(ART['ice-q0'].s,'Bigger fort',save.size,3,save.size<3?'2 posts, 2 blocks, plank, short post':'All the pieces',FCOST[save.size],()=>save.size++);
}
function start(m){mode=m;show('');load()}

// ---------- rivals throwing at your fort ----------
let ai=null;
function plan(){
  const b=objs.find(o=>o.kind==='boss');if(!b)return;const t=Math.random()<.7?b:objs[Math.floor(Math.random()*objs.length)],l=rnd(88,105),v=l*POWER,dx=t.position.x-SLING.x,dy=SLING.y-t.position.y,q=v**4-GRAV*(GRAV*dx*dx+2*dy*v*v);
  const a=(q>0?Math.atan((v*v-Math.sqrt(q))/(GRAV*dx)):.6)+rnd(-1,1)*[.09,.07,.055][level(foe)];ai={x:-Math.cos(a)*l,y:Math.min(-16-SLING.y,Math.sin(a)*l),t:b,at:rnd(.5,.8)};
}
function aiStep(){
  if(state==='aim'){if(!ai||ai.done){plan();if(!ai)return}const k=clamp((armT-.7)/.7,0,1);drag=k>0?{ai:1}:null;pull={x:ai.x*k,y:ai.y*k};if(armT>1.65){pull={x:ai.x,y:ai.y};drag=null;ai.done=1;ai.tapped=0;fire()}}
  else if(state==='fly'&&ai&&!ai.tapped){const s=shots.find(s=>!s.landed);if(!s)return;const d=ai.t.position.x-s.position.x;if(s.k==='gift'?Math.hypot(d,ai.t.position.y-s.position.y)<90:s.k==='trio'&&d<500){ai.tapped=1;special()}}
}

// ---------- buttons ----------
$('hraid').onclick=()=>{wake();menu('foe')};$('hfort').onclick=()=>{wake();build()};$('hshop').onclick=()=>{wake();shop()};$('sgo').onclick=()=>{wake();build()};
$('bback').onclick=()=>{if(state==='build'&&!save.built)return story();home()};
$('bauto').onclick=()=>{if(save.fort.length>3){if(!sure){sure=1;$('bauto').textContent='Sure?';return}save.cookies+=save.fort.reduce((n,p)=>n+worth(p),0);save.fort=START()}else save.fort=AUTO();chosen=null;sfx.wood();keep();buildUI();$('hint').textContent=save.fort.length>3?'Tap a piece to make it stronger':''};
$('bdone').onclick=()=>{
  if(save.fort.length<5){$('hint').textContent='Add a few more pieces first!';return}
  bad=wobbly();if(bad){badT=1.2;$('hint').textContent='That bit would fall over! Move it.';sfx.wood();return}
  const first=!save.built;save.built=1;keep();sfx.win();if(first)menu('foe');else home();
};
$('go').onclick=()=>{wake();if(picking==='me'){localStorage.snowme=me;fetchSave();home()}else start('raid')};
$('back').onclick=()=>home();$('quit').onclick=()=>home();
$('look').onclick=()=>{look=look===null||look<FX-300?FX-40:null;lookUI()};
