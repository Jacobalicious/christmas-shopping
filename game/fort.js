// Home, building your fort, upgrades. Shares everything with game.js.
// The fort is a grid of 4 x 3 boxes. save.fort is a list of {k, c:column, r:row (0 = ground)}:
// 'room' and 'wall' (a room filled with blocks, both with m:material), and what stands in the boxes: 'boss' (you), 'jar' (your cookies), 'guard' (snowman).
const KIT={room:{n:4,s:'Room'},wall:{n:3,s:'Wall'},guard:{n:2,s:'Snowman'}},MORE={room:1,wall:1,guard:0},COLS=4,ROWS=3,CW_=118,RH=156,LEFT=-CW_*COLS/2;
const MATS=['ice','wood','brick'],MCOST=[0,20,45],BUILT=k=>k==='room'||k==='wall';
const TIERS=['Soft snow','Packed snow','Slush','Solid ice'],TCOST=[60,140,260],FCOST=[60,120,200];
const worth=p=>BUILT(p.k)?MCOST.slice(0,MATS.indexOf(p.m)+1).reduce((a,b)=>a+b):0;
const START=()=>[{k:'boss',c:1,r:0},{k:'jar',c:2,r:0}];
const AUTO=()=>[['boss',1,0],['jar',2,0],['room',1,0],['room',2,0],['wall',0,0],['wall',0,1],['wall',1,1],['room',2,1],['guard',2,1],['room',3,0],['guard',3,0]].map(([k,c,r])=>BUILT(k)?{k,c,r,m:'ice'}:{k,c,r});
const has=k=>KIT[k].n+MORE[k]*save.size-save.fort.filter(p=>p.k===k).length;
const box=(c,r)=>save.fort.find(p=>BUILT(p.k)&&p.c===c&&p.r===r),who=(c,r)=>save.fort.find(p=>!BUILT(p.k)&&p.c===c&&p.r===r),midX=c=>LEFT+CW_*(c+.5);
// can this thing go in that box?
function fits(k,c,r,self){
  if(c<0||r<0||c>=COLS||r>=ROWS||(r&&(!box(c,r-1)||box(c,r-1)===self)))return false;const b=box(c,r),w=who(c,r);
  if(BUILT(k))return !b&&(k==='room'||!w);
  return !(b&&b.k==='wall')&&(!w||w===self||(!!self&&k!=='guard'||!!self&&w.k!=='guard'));
}
// saves from the first builder (loose posts and planks) get a ready-made fort and their cookies back
function oldFort(){if(save.fort.some(p=>'b'in p)){for(const p of save.fort)save.cookies+={wood:10,brick:35}[p.m]||0;save.fort=save.built?AUTO():START();keep()}}
// after a box was taken away: whatever was on top drops down
function settle(){
  for(let c=0;c<COLS;c++)for(let r=0;r<ROWS-1;r++)if(!box(c,r)&&save.fort.some(p=>p.c===c&&p.r>r)){
    const w=who(c,r),up=box(c,r+1);let q=null;
    if(w){if(up&&up.k==='room'&&!who(c,r+1)){up.r=r;for(const p of save.fort)if(p.c===c&&p.r>r+1)p.r--;continue}q=w;save.fort=save.fort.filter(p=>p!==w)}
    for(const p of save.fort)if(p.c===c&&p.r>r)p.r--;
    if(q){let at=null;for(let y=0;y<ROWS&&!at;y++)for(const x of[0,1,2,3].sort((a,b)=>Math.abs(a-c)-Math.abs(b-c)))if(!at&&fits(q.k,x,y)&&!who(x,y))at=[x,y];if(at){q.c=at[0];q.r=at[1];save.fort.push(q)}}
    r--;
  }
}
// boxes -> real pieces: posts are shared between neighbours, beams meet in the middle of a post
function pieces(){
  const out=[],put=(k,x,b,w,h,m,p)=>out.push({k,x,b,w,h,m,p});
  for(let r=0;r<ROWS;r++){const b=-r*RH;
    for(let i=0;i<=COLS;i++){const n=[box(i-1,r),box(i,r)].filter(Boolean);if(n.length)put('post',LEFT+CW_*i,b,26,132,MATS[Math.max(...n.map(p=>MATS.indexOf(p.m)))],n[0])}
    for(let c=0;c<COLS;c++){const p=box(c,r);if(!p)continue;const L=LEFT+CW_*c-(box(c-1,r)?-.5:13),R=LEFT+CW_*(c+1)+(box(c+1,r)?-.5:13);put('beam',(L+R)/2,b-132,R-L,24,p.m,p);if(p.k==='wall')for(const y of[0,65.5])put('fill',midX(c),b-y,89,65,p.m,p)}}
  for(const p of save.fort){const x=midX(p.c),b=-p.r*RH;if(p.k==='boss')put('boss',x,b,66,120,0,p);if(p.k==='guard')put('guard',x,b,48,68,0,p);if(p.k==='jar')for(const[d,y]of[[-20,0],[20,0],[0,-44]])put('jar',x+d,b+y,38,44,0,p)}
  return out;
}
const toObj=p=>({kind:['boss','jar','guard'].includes(p.k)?p.k:'block',m:p.m,w:p.w,h:p.h,hp:1,max:1,seed:p.x+999,ph:p.x,face:0,hit:0,angle:0,position:{x:FX+p.x,y:p.b-p.h/2}});
function spawnFort(){for(const p of pieces()){const x=p.x+610;if(p.k==='boss')boss(x,p.b);else if(p.k==='jar'){const j=jar(x,p.b);j.hp=j.max=OWNJAR}else if(p.k==='guard')guard(x,p.b);else block(x,p.b-p.h/2,p.w,p.h,p.m)}}
const OWNJAR=12;

// ---------- the builder: pick Room, Wall or Snowman, tap a glowing box ----------
let hold=null,chosen=null,tool='room',shakeP=null,shakeT=0,sure=0,noteT=0,born=new Map();
const buildZ=()=>Math.min(1,(G*H-5.8*parseFloat(document.documentElement.style.fontSize))/(S*(RH*ROWS+14)));
const boxRect=(c,r)=>[FX+LEFT+CW_*c+5,-RH*(r+1)+5,CW_-10,RH-10];
function drawFort(){
  const at=p=>{const t=born.get(p.p),k=t===undefined?1:clamp((time-t)/.22,0,1),o=toObj(p);o.position.y-=(1-k)*(1-k)*70;if(p.p===shakeP&&shakeT>0)o.position.x+=Math.sin(shakeT*50)*5;return o};
  const L=pieces().filter(p=>!(hold&&hold.moved&&p.p===hold.p)),man=p=>p.k==='boss'?2:p.k==='jar'||p.k==='guard'?1:0;L.sort((a,b)=>man(a)-man(b));
  if(state==='build')incoming();
  const k=hold&&hold.moved?hold.p.k:tool,on=hold&&hold.moved?hold.at:null,beat=.5+.5*Math.sin(time*4);
  if(state==='build'&&(hold&&hold.moved||has(k)>0))for(let c0=0;c0<COLS;c0++)for(let r=0;r<ROWS;r++)if(fits(k,c0,r,hold&&hold.moved&&!hold.fresh?hold.p:undefined)){
    const[x,y,w,h]=boxRect(c0,r),hot=on&&on.c===c0&&on.r===r,full=who(c0,r);rr(c,x,y,w,h,12);c.fillStyle=hot?'rgba(255,210,62,.55)':`rgba(255,255,255,${.2+.18*beat})`;c.fill();
    c.save();c.setLineDash([14,9]);c.lineWidth=5;c.strokeStyle=hot||(full&&!box(c0,r))?'#ffd23e':'#fff';c.stroke();c.restore();
if(!hot&&!full){c.fillStyle='#fff';const X=x+w/2,Y=y+h/2;rr(c,X-24,Y-6,48,12,5);c.fill();rr(c,X-6,Y-24,12,48,5);c.fill()}
  }
  for(const p of L)drawObj(at(p));
  if(state!=='build')return;
  if(chosen&&save.fort.includes(chosen)){const[x,y,w,h]=boxRect(chosen.c,chosen.r);c.strokeStyle='#ffd23e';c.lineWidth=6;rr(c,x-5,y-5,w+10,h+10,12);c.stroke()}
  // whoever is still out in the open says so
  for(const p of save.fort)if((p.k==='boss'||p.k==='jar')&&!box(p.c,p.r)&&!(hold&&hold.moved&&hold.p===p)){c.save();c.translate(FX+midX(p.c),-p.r*RH-(p.k==='boss'?128:106)+beat*5);label(p.k==='boss'?'Hide me!':'Cookies!',25,'#ffd23e');c.restore()}
  if(hold&&hold.moved){const g=BUILT(hold.p.k),t=hold.at||hold;c.globalAlpha=hold.at?1:.6;for(const p of single(hold.p)){const o=toObj(p);o.position.x+=hold.at&&!g||hold.at?midX(t.c):hold.x;o.position.y+=hold.at?-t.r*RH:hold.y;drawObj(o)}c.globalAlpha=1}
}
// the pieces of just one thing, standing at 0,0
function single(p){const old=save.fort;save.fort=[{...p,c:0,r:0}];const l=pieces();save.fort=old;return l.map(q=>({...q,x:q.x-midX(0)}))}
// a snowball keeps flying in from the side where the rivals stand
function incoming(){
  const t=(time%2.6)/1.1;if(t>1.25)return;const top=[2,1,0].find(r=>save.fort.some(p=>p.c===0&&p.r===r)),x1=FX+LEFT-26,x0=x1-430,y1=-88,q=k=>[x0+(x1-x0)*k,-250+(y1+250)*k-190*4*k*(1-k)*.55];
  if(t<1){for(let i=1;i<7;i++){const k=t-i*.045;if(k<0)break;const[x,y]=q(k);c.globalAlpha=.75-i*.1;c.fillStyle='#fff';c.beginPath();c.arc(x,y,8-i*.8,0,TAU);c.fill()}c.globalAlpha=1;snowball(...q(t),17,'ball',t*8,0)}
  else{const k=(t-1)*4;c.globalAlpha=1-k;c.fillStyle='#fff';for(let i=0;i<9;i++){const a=i*.7+1.2;c.beginPath();c.arc(x1+Math.cos(a)*55*k,y1+Math.sin(a)*55*k,9*(1-k)+2,0,TAU);c.fill()}c.globalAlpha=1}
}
function note(s){noteT=time+2.6;$('gt').textContent=s}
// what still has to be done, always in view
function guide(){
  const f=k=>save.fort.find(p=>p.k===k),b=f('boss'),j=f('jar'),A=!!box(b.c,b.r),B=!!box(j.c,j.r),near=Math.min(b.c,j.c),C=save.fort.some(p=>p.k==='wall'&&(p.c<near||p.c===0)&&p.r===0);
  const row=(img,ok,t)=>`<p class="${ok?'ok':''}"><img src="${img}">${t}<img class="tick" src="${ART[ok?'star':'nostar'].s}"></p>`;faces[me]=faces[me]||portrait(me);
  $('gl').innerHTML=row(faces[me],A,'Hide yourself')+row(ART.cookie.s,B,'Hide your cookies')+row(icons[0],C,'Wall in front');
  if(time>noteT)$('gt').textContent=!A||!B?'Tap a yellow box to build a room around it!':!C?'Pick Wall, then tap the box on the left!':'Good fort! Tap a box to make it stronger.';
  return A&&B;
}
const cellAt=(x,y)=>({c:Math.floor((x-LEFT)/CW_),r:Math.floor(-y/RH)}),inside=q=>q.c>=0&&q.c<COLS&&q.r>=0&&q.r<ROWS;
const spot=e=>{const q=pt(e),w=toWorld(q.x,q.y);return{x:w.x-FX,y:Math.min(w.y,-1)}};
function changed(){keep();buildUI()}
function place(k,c,r){
  const p=BUILT(k)?{k,c,r,m:'ice'}:{k,c,r};save.fort.push(p);born.set(p,time);chosen=null;noteT=0;sfx.thud(.5);sfx[BUILT(k)?'ice':'snow']();buzz(15);
  if(!has(tool))tool=['room','wall','guard'].find(t=>has(t)>0)||tool;changed();
}
function grab(p,e,fresh){const q=pt(e);hold={p,fresh,id:e.pointerId,sx:q.x,sy:q.y,moved:false,at:null,x:0,y:0}}
function moveHold(e){
  const q=pt(e);if(!hold.moved){if(!hold.p||Math.hypot(q.x-hold.sx,q.y-hold.sy)<12)return;
    if(!hold.fresh&&BUILT(hold.p.k)&&(box(hold.p.c,hold.p.r+1)||who(hold.p.c,hold.p.r+1))){hold.p=null;note('Move what is on top first!');return}
    hold.moved=true;chosen=null;selUI()}
  const w=spot(e),n=cellAt(w.x,w.y-(e.pointerType==='touch'?20:0)),was=hold.at;hold.x=w.x;hold.y=Math.min(0,w.y+(BUILT(hold.p.k)?70:20));
  const own=!hold.fresh&&n.c===hold.p.c&&n.r===hold.p.r;hold.at=own||(q.y<H-$('tray').offsetHeight-4&&fits(hold.p.k,n.c,n.r,hold.fresh?undefined:hold.p))?n:null;
  if(hold.at&&(!was||was.c!==n.c||was.r!==n.r))sfx.tick(.3);
}
function drop(e,cancel){
  const h=hold,p=h.p;hold=null;if(cancel||!p)return;
  if(!h.moved){if(!h.fresh)tap(h.cell);return}
  if(h.fresh){if(h.at)place(p.k,h.at.c,h.at.r);return}
  if(!h.at){if(p.k!=='boss'&&p.k!=='jar'&&pt(e).y>H-$('tray').offsetHeight-4)takeAway(p);return}
  const w=BUILT(p.k)?null:who(h.at.c,h.at.r);if(w&&w!==p){w.c=p.c;w.r=p.r}
  p.c=h.at.c;p.r=h.at.r;settle();sfx.thud(.4);buzz(12);changed();
}
function takeAway(p){save.fort=save.fort.filter(q=>q!==p);save.cookies+=worth(p);chosen=null;settle();if(KIT[p.k])tool=p.k;sfx.snow();changed()}
function tap(q){
  if(!inside(q)){chosen=null;selUI();return}
  const b=box(q.c,q.r);
  if(!who(q.c,q.r)&&tool==='guard'&&has(tool)>0&&fits(tool,q.c,q.r))return place(tool,q.c,q.r);
  if(b){chosen=chosen===b?null:b;tone(560,.08,{type:'triangle',v:.2});selUI();return}
  if(BUILT(tool)&&has(tool)>0&&fits(tool,q.c,q.r))return place(tool,q.c,q.r);
  chosen=null;selUI();const w=who(q.c,q.r);if(w){shakeP=w;shakeT=.4}
  note(has(tool)<=0?`No ${KIT[tool].s.toLowerCase()} left! Upgrades has more.`:q.r&&!box(q.c,q.r-1)?'Build the one below first!':w&&tool==='wall'?'A wall is solid. Use a room here!':'That does not fit here.');
}
addEventListener('pointermove',e=>{if(hold&&e.pointerId===hold.id)moveHold(e)});
addEventListener('pointerup',e=>{if(hold&&e.pointerId===hold.id)drop(e)});addEventListener('pointercancel',e=>{if(hold&&e.pointerId===hold.id)drop(e,true)});
function buildDown(e){
  if(hold)return;const w=spot(e),q=cellAt(w.x,w.y),p=inside(q)?who(q.c,q.r)||box(q.c,q.r):null;
  if(p){grab(p,e);hold.cell=q}else tap(q);
}
const price=(n,s='')=>`${s}${COOKIE}${n}`;
function purse(){$('purse').innerHTML=COOKIE+Math.round(save.cookies)}
function selUI(){
  const e=$('sel'),p=chosen;e.classList.toggle('on',!!p);if(!p)return;e.innerHTML='';const btn=(html,f,off)=>{const b=document.createElement('button');b.className='buy';b.innerHTML=html;b.disabled=!!off;b.onclick=f;e.append(b)};
  const t=document.createElement('span'),i=MATS.indexOf(p.m),g=who(p.c,p.r);t.textContent=`${p.m[0].toUpperCase()+p.m.slice(1)} ${p.k}`;e.append(t);
  if(i<2){const n=MCOST[i+1];btn(price(n,`Make it ${MATS[i+1]} `),()=>{if(save.cookies<n)return;save.cookies-=n;p.m=MATS[i+1];born.set(p,time-.1);sfx[p.m==='wood'?'wood':'snow']();sfx.coin(8);changed()},save.cookies<n)}
  else{const s=document.createElement('span');s.textContent='Strongest!';e.append(s)}
  if(g&&g.k==='guard')btn('Snowman away',()=>takeAway(g));
  btn('Take away',()=>takeAway(p));
}
function buildUI(){
  purse();selUI();sure=0;$('bauto').textContent=save.fort.length>2?'Start over':'Build one for me';$('bdone').classList.toggle('dim',!guide());
  const T=$('tray');T.innerHTML='';
  for(const k of['room','wall','guard']){const n=has(k),b=document.createElement('button'),v=document.createElement('canvas');v.width=192;v.height=132;
    const old=c,oz=k==='guard'?1.6:.8;c=v.getContext('2d');c.translate(96,k==='guard'?124:128);c.scale(oz,oz);for(const p of single({k,m:'ice'})){const o=toObj(p);o.position.x-=FX;drawObj(o)}c=old;
    b.append(v,KIT[k].s);const t=document.createElement('b');t.textContent=n;b.append(t);b.className=(n>0?'':'none')+(tool===k?' on':'');
    b.onpointerdown=e=>{wake();if(hold)return;if(has(k)<=0){note(`No ${KIT[k].s.toLowerCase()} left! Upgrades has more.`);return}try{b.releasePointerCapture(e.pointerId)}catch{}
      tool=k;chosen=null;selUI();[...T.children].forEach(q=>q.classList.toggle('on',q===b));tone(560,.08,{type:'triangle',v:.2});grab({k,m:'ice'},e,true)};T.append(b)}
}
function show(id){for(const s of['pick','home','story','shop','build','end'])$(s).classList.toggle('on',s===id);const b=id==='shop'||id==='build'||id==='home';$('bar').style.display=b?'flex':'none';
  $('bback').style.visibility=id==='home'?'hidden':'';$('bdone').style.display=id==='build'?'':'none';$('bauto').style.display=id==='build'?'':'none';$('sign').classList.remove('on');purse();ui()}
const away=st=>{state=st;objs=[];shots=[];parts=[];pops=[];fly=[];trail=[];bubble=null;camGoal=null;slow=1;slowT=0;shake=0;hold=null;chosen=null;hero=me;own=me;drag=null;pull={x:0,y:0}};
function build(){away('build');tool=['room','wall','guard'].find(t=>has(t)>0)||'room';noteT=0;show('build');buildUI();$('hint').textContent=''}
const rivals=()=>Object.keys(FAMILY).filter(k=>k!==me),level=id=>{const i=rivals().indexOf(id);return i<3?0:i<6?1:2};
const portrait=id=>{const v=document.createElement('canvas');v.width=v.height=96;const x=v.getContext('2d');x.translate(48,122);x.scale(1.15,1.15);drawChibi(x,id);return v.toDataURL()};
function home(){
  if(!save.built)return save.fort.length>2?build():story();
  away('home');show('home');const beat=rivals().filter(k=>save.stars[k]).length,st=rivals().reduce((n,k)=>n+(save.stars[k]||0),0);
  $('prog').innerHTML=(beat===8?`${FAMILY[me].name}, Snowball Champion!`:`${FAMILY[me].name}: buried ${beat} of 8`)+` &nbsp;<img src="${ART.star.s}"> ${st}/24`;
  const r=save.revenge,e=$('rev');e.classList.toggle('on',!!r);
  if(r){e.innerHTML=`${FAMILY[r].name} wants revenge<br>on your fort!<br>`;const b=document.createElement('button');b.className='btn';b.textContent='Defend!';b.onclick=()=>{wake();foe=r;start('defend')};e.append(b)}
}
function story(){
  away('home');show('story');$('tale').innerHTML=`<h2>${FAMILY[me].name}, it's a snowball war!</h2>`+[[ART.cookie.s,'Everyone is after your cookies!'],[ART['ice-q0'].s,'Build a fort to hide them, and you.'],[icons[0],'Then bury the others and take theirs.']].map(([i,s])=>`<p><img src="${i}">${s}</p>`).join('');
}
function shop(){
  away('home');state='shop';show('shop');const C=$('cards');C.innerHTML='';
  const card=(img,name,lvl,max,sub,cost,buy)=>{const d=document.createElement('div');d.className='board';d.innerHTML=`<img src="${img}">${name}<small>${sub}</small><i>${Array.from({length:max},(_,i)=>`<u class="${i<lvl?'y':''}"></u>`).join('')}</i>`;
    const b=document.createElement('button');b.className='buy';if(lvl>=max){b.textContent='Maxed!';b.disabled=true}else{b.innerHTML=COOKIE+cost;b.disabled=save.cookies<cost;b.onclick=()=>{if(save.cookies<cost)return;save.cookies-=cost;buy();keep();sfx.star(lvl);buzz(30);makeIcons();shop()}}d.append(b);C.append(d)};
  AMMO.forEach((a,i)=>{const l=save.ammo[i];card(icons[i],a.n,l,3,l<3?`${TIERS[l]}. Next: ${TIERS[l+1].toLowerCase()}`:TIERS[l],TCOST[l],()=>save.ammo[i]++)});
  card(ART['ice-q0'].s,'Bigger fort',save.size,3,save.size<3?'1 more room and 1 more wall':'Every room and wall',FCOST[save.size],()=>save.size++);
}
function start(m){mode=m;show('');load()}

// ---------- rivals throwing at your fort ----------
let ai=null;
function plan(){
  const b=objs.find(o=>o.kind==='boss');if(!b)return;const jr=objs.filter(o=>o.kind==='jar'),u=Math.random(),t=u<.5?b:u<.75&&jr.length?jr[0]:objs[Math.floor(Math.random()*objs.length)],l=rnd(88,105),v=l*POWER,dx=t.position.x-SLING.x,dy=SLING.y-t.position.y,q=v**4-GRAV*(GRAV*dx*dx+2*dy*v*v);
  const a=(q>0?Math.atan((v*v-Math.sqrt(q))/(GRAV*dx)):.6)+rnd(-1,1)*[.14,.09,.06][level(foe)];ai={x:-Math.cos(a)*l,y:Math.min(-16-SLING.y,Math.sin(a)*l),t:b,at:rnd(.5,.8)};
}
function aiStep(){
  if(state==='aim'){if(!ai||ai.done){plan();if(!ai)return}const k=clamp((armT-.7)/.7,0,1);drag=k>0?{ai:1}:null;pull={x:ai.x*k,y:ai.y*k};if(armT>1.65){pull={x:ai.x,y:ai.y};drag=null;ai.done=1;ai.tapped=0;fire()}}
  else if(state==='fly'&&ai&&!ai.tapped){const s=shots.find(s=>!s.landed);if(!s)return;const d=ai.t.position.x-s.position.x;if(s.k==='gift'?Math.hypot(d,ai.t.position.y-s.position.y)<90:s.k==='trio'&&d<500){ai.tapped=1;special()}}
}

// ---------- buttons ----------
$('hraid').onclick=()=>{wake();menu('foe')};$('hfort').onclick=()=>{wake();build()};$('hshop').onclick=()=>{wake();shop()};$('sgo').onclick=()=>{wake();build()};
$('bback').onclick=()=>{if(state==='build'&&!save.built)return story();home()};
$('bauto').onclick=()=>{if(save.fort.length>2){if(!sure){sure=1;$('bauto').textContent='Sure?';return}save.cookies+=save.fort.reduce((n,p)=>n+worth(p),0);save.fort=START();tool='room'}else{save.fort=AUTO();save.fort.forEach((p,i)=>born.set(p,time+p.r*.12))}chosen=null;noteT=0;sfx.wood();changed()};
$('bdone').onclick=()=>{
  if(!guide()){const p=save.fort.find(p=>(p.k==='boss'||p.k==='jar')&&!box(p.c,p.r));shakeP=p;shakeT=.5;note(p.k==='boss'?'You are still out in the open!':'Your cookies are still out in the open!');sfx.wood();return}
  const first=!save.built;save.built=1;keep();sfx.win();if(first)menu('foe');else home();
};
$('go').onclick=()=>{wake();if(picking==='me'){localStorage.snowme=me;fetchSave();home()}else start('raid')};
$('back').onclick=()=>home();$('quit').onclick=()=>home();
$('look').onclick=()=>{look=look===null||look<FX-300?FX-40:null;lookUI()};
