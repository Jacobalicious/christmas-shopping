// Home, building your fort, XP and presents. Shares everything with game.js.
// The fort is a grid of 4 x 3 boxes. save.fort is a list of {k, c:column, r:row (0 = ground)}:
// 'room' and 'wall' (a room filled with blocks, both with m:material), and what stands in the boxes: 'boss' (you), 'guard' (snowman).
const KIT={room:{n:4,s:'Room'},wall:{n:3,s:'Wall'},guard:{n:2,s:'Snowman'}},COLS=4,ROWS=3,CW_=118,RH=156,LEFT=-CW_*COLS/2;
const MATS=['ice','wood','brick'],BUILT=k=>k==='room'||k==='wall';
const TIERS=['Soft snow','Packed snow','Slush','Solid ice'];
const giveBack=p=>{if(p.m&&p.m!=='ice')save.mats[p.m]++}; // the wood or brick of a box you take away is yours to use again
const START=()=>[{k:'boss',c:1,r:0}];
const AUTO=()=>[['boss',1,0],['room',1,0],['room',2,0],['wall',0,0],['wall',0,1],['wall',1,1],['room',2,1],['guard',2,1],['room',3,0],['guard',3,0]].map(([k,c,r])=>BUILT(k)?{k,c,r,m:'ice'}:{k,c,r});
const has=k=>KIT[k].n+save.extra[k]-save.fort.filter(p=>p.k===k).length;
const box=(c,r)=>save.fort.find(p=>BUILT(p.k)&&p.c===c&&p.r===r),who=(c,r)=>save.fort.find(p=>!BUILT(p.k)&&p.c===c&&p.r===r),midX=c=>LEFT+CW_*(c+.5);
// can this thing go in that box?
function fits(k,c,r,self){
  if(c<0||r<0||c>=COLS||r>=ROWS||(r&&(!box(c,r-1)||box(c,r-1)===self)))return false;const b=box(c,r),w=who(c,r);
  if(BUILT(k))return !b&&(k==='room'||!w);
  return !(b&&b.k==='wall')&&(!w||w===self||(!!self&&k!=='guard'||!!self&&w.k!=='guard'));
}
// older saves: loose posts and planks get a ready-made fort, cookies become presents, a bigger fort becomes extra rooms and walls
function oldSave(){
  if(save.fort.some(p=>'b'in p))save.fort=save.built?AUTO():START();save.fort=save.fort.filter(p=>p.k!=='jar');
  if('cookies'in save){if(save.built)save.gifts+=clamp(Math.ceil(save.cookies/80),1,5);delete save.cookies}
  if('size'in save){save.extra.room+=save.size;save.extra.wall+=save.size;delete save.size}keep();
}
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
  for(const p of save.fort){const x=midX(p.c),b=-p.r*RH;if(p.k==='boss')put('boss',x,b,66,120,0,p);if(p.k==='guard')put('guard',x,b,48,68,0,p);}
  return out;
}
const toObj=p=>({kind:['boss','guard'].includes(p.k)?p.k:'block',m:p.m,w:p.w,h:p.h,hp:1,max:1,seed:p.x+999,ph:p.x,face:0,hit:0,angle:0,position:{x:FX+p.x,y:p.b-p.h/2}});
function spawnFort(){for(const p of pieces()){const x=p.x+610;if(p.k==='boss')boss(x,p.b);else if(p.k==='guard')guard(x,p.b);else block(x,p.b-p.h/2,p.w,p.h,p.m)}}

// ---------- the builder: pick Room, Wall or Snowman, tap a glowing box ----------
let hold=null,chosen=null,tool='room',shakeP=null,shakeT=0,sure=0,noteT=0,born=new Map();
const buildZ=()=>Math.min(1,(G*H-5.8*parseFloat(document.documentElement.style.fontSize))/(S*(RH*ROWS+14)));
const boxRect=(c,r)=>[FX+LEFT+CW_*c+5,-RH*(r+1)+5,CW_-10,RH-10];
function drawFort(){
  const at=p=>{const t=born.get(p.p),k=t===undefined?1:clamp((time-t)/.22,0,1),o=toObj(p);o.position.y-=(1-k)*(1-k)*70;if(p.p===shakeP&&shakeT>0)o.position.x+=Math.sin(shakeT*50)*5;return o};
  const L=pieces().filter(p=>!(hold&&hold.moved&&p.p===hold.p)),man=p=>p.k==='boss'?2:p.k==='guard'?1:0;L.sort((a,b)=>man(a)-man(b));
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
  for(const p of save.fort)if(p.k==='boss'&&!box(p.c,p.r)&&!(hold&&hold.moved&&hold.p===p)){c.save();c.translate(FX+midX(p.c),-p.r*RH-128+beat*5);label('Hide me!',25,'#ffd23e');c.restore()}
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
  const f=k=>save.fort.find(p=>p.k===k),b=f('boss'),A=!!box(b.c,b.r),C=save.fort.some(p=>p.k==='wall'&&(p.c<b.c||p.c===0)&&p.r===0);
  const row=(img,ok,t)=>`<p class="${ok?'ok':''}"><img src="${img}">${t}<img class="tick" src="${ART[ok?'star':'nostar'].s}"></p>`;faces[me]=faces[me]||portrait(me);
  $('gl').innerHTML=row(faces[me],A,'Hide yourself')+row(icons[0],C,'Wall in front');
  if(time>noteT)$('gt').textContent=!A?'Tap the yellow box to build a room around it!':!C?'Pick Wall, then tap the box on the left!':'Good fort! Tap a box to make it stronger.';
  return A;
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
  if(!h.at){if(p.k!=='boss'&&pt(e).y>H-$('tray').offsetHeight-4)takeAway(p);return}
  const w=BUILT(p.k)?null:who(h.at.c,h.at.r);if(w&&w!==p){w.c=p.c;w.r=p.r}
  p.c=h.at.c;p.r=h.at.r;settle();sfx.thud(.4);buzz(12);changed();
}
function takeAway(p){save.fort=save.fort.filter(q=>q!==p);giveBack(p);chosen=null;settle();if(KIT[p.k])tool=p.k;sfx.snow();changed()}
function tap(q){
  if(!inside(q)){chosen=null;selUI();return}
  const b=box(q.c,q.r);
  if(!who(q.c,q.r)&&tool==='guard'&&has(tool)>0&&fits(tool,q.c,q.r))return place(tool,q.c,q.r);
  if(b){chosen=chosen===b?null:b;tone(560,.08,{type:'triangle',v:.2});selUI();return}
  if(BUILT(tool)&&has(tool)>0&&fits(tool,q.c,q.r))return place(tool,q.c,q.r);
  chosen=null;selUI();const w=who(q.c,q.r);if(w){shakeP=w;shakeT=.4}
  note(has(tool)<=0?`No ${KIT[tool].s.toLowerCase()} left! Presents bring more.`:q.r&&!box(q.c,q.r-1)?'Build the one below first!':w&&tool==='wall'?'A wall is solid. Use a room here!':'That does not fit here.');
}
addEventListener('pointermove',e=>{if(hold&&e.pointerId===hold.id)moveHold(e)});
addEventListener('pointerup',e=>{if(hold&&e.pointerId===hold.id)drop(e)});addEventListener('pointercancel',e=>{if(hold&&e.pointerId===hold.id)drop(e,true)});
function buildDown(e){
  if(hold)return;const w=spot(e),q=cellAt(w.x,w.y),p=inside(q)?who(q.c,q.r)||box(q.c,q.r):null;
  if(p){grab(p,e);hold.cell=q}else tap(q);
}
const matIcon=m=>`<img src="${ART[m+'-q0'].s}">`;
function purse(){const m=MATS.slice(1).filter(m=>save.mats[m]);$('purse').innerHTML=m.map(m=>`${matIcon(m)}${save.mats[m]}`).join(' ');$('purse').style.visibility=state==='build'&&m.length?'':'hidden'}
function selUI(){
  const e=$('sel'),p=chosen;e.classList.toggle('on',!!p);if(!p)return;e.innerHTML='';const btn=(html,f,off)=>{const b=document.createElement('button');b.className='buy';b.innerHTML=html;b.disabled=!!off;b.onclick=f;e.append(b)};
  const t=document.createElement('span'),i=MATS.indexOf(p.m),g=who(p.c,p.r);t.textContent=`${p.m[0].toUpperCase()+p.m.slice(1)} ${p.k}`;e.append(t);
  if(i===2){const s=document.createElement('span');s.textContent='Strongest!';e.append(s)}
  else{const own_=MATS.slice(i+1).filter(m=>save.mats[m]);for(const m of own_)btn(`${matIcon(m)} Make it ${m}`,()=>{giveBack(p);save.mats[m]--;p.m=m;born.set(p,time-.1);sfx[m==='wood'?'wood':'snow']();sfx.star(1);changed()});
    if(!own_.length){const s=document.createElement('small');s.textContent='Presents bring wood and brick to make it stronger!';e.append(s)}}
  if(g&&g.k==='guard')btn('Snowman away',()=>takeAway(g));
  btn('Take away',()=>takeAway(p));
}
function buildUI(){
  purse();selUI();sure=0;$('bauto').textContent=save.fort.length>1?'Start over':'Build one for me';$('bdone').classList.toggle('dim',!guide());
  const T=$('tray');T.innerHTML='';
  for(const k of['room','wall','guard']){const n=has(k),b=document.createElement('button'),v=document.createElement('canvas');v.width=192;v.height=132;
    const old=c,oz=k==='guard'?1.6:.8;c=v.getContext('2d');c.translate(96,k==='guard'?124:128);c.scale(oz,oz);for(const p of single({k,m:'ice'})){const o=toObj(p);o.position.x-=FX;drawObj(o)}c=old;
    b.append(v,KIT[k].s);const t=document.createElement('b');t.textContent=n;b.append(t);b.className=(n>0?'':'none')+(tool===k?' on':'');
    b.onpointerdown=e=>{wake();if(hold)return;if(has(k)<=0){note(`No ${KIT[k].s.toLowerCase()} left! Presents bring more.`);return}try{b.releasePointerCapture(e.pointerId)}catch{}
      tool=k;chosen=null;selUI();[...T.children].forEach(q=>q.classList.toggle('on',q===b));tone(560,.08,{type:'triangle',v:.2});grab({k,m:'ice'},e,true)};T.append(b)}
}
function show(id){for(const s of['pick','home','story','gift','build','end'])$(s).classList.toggle('on',s===id);const b=id==='build';$('bar').style.display=b?'flex':'none';
  $('sign').classList.remove('on');purse();ui()}
const away=st=>{state=st;objs=[];shots=[];parts=[];pops=[];fly=[];trail=[];bubble=null;camGoal=null;slow=1;slowT=0;shake=0;hold=null;chosen=null;hero=me;own=me;drag=null;pull={x:0,y:0}};
function build(){away('build');tool=['room','wall','guard'].find(t=>has(t)>0)||'room';noteT=0;show('build');buildUI();$('hint').textContent=''}
const rivals=()=>Object.keys(FAMILY).filter(k=>k!==me),level=id=>{const i=rivals().indexOf(id);return i<3?0:i<6?1:2};
const portrait=id=>{const v=document.createElement('canvas');v.width=v.height=96;const x=v.getContext('2d');x.translate(48,122);x.scale(1.15,1.15);drawChibi(x,id);return v.toDataURL()};
function home(){
  if(!save.built)return save.fort.length>1?build():story();
  away('home');show('home');const beat=rivals().filter(k=>save.stars[k]).length,st=rivals().reduce((n,k)=>n+(save.stars[k]||0),0);
  $('prog').innerHTML=(beat===8?`${FAMILY[me].name}, Snowball Champion!`:`${FAMILY[me].name}: buried ${beat} of 8`)+` &nbsp;<img src="${ART.star.s}"> ${st}/24`;
  const G=$('hgift');G.className='btn'+(save.gifts?' ready':'');G.innerHTML=save.gifts?`${GIFT}Open present!${save.gifts>1?` (${save.gifts})`:''}`:barHTML(save.xp,save.won);G.disabled=!save.gifts;
  const r=save.revenge,e=$('rev');e.classList.toggle('on',!!r);
  if(r){e.innerHTML=`${FAMILY[r].name} wants revenge<br>on your fort!<br>`;const b=document.createElement('button');b.className='btn';b.textContent='Defend!';b.onclick=()=>{wake();foe=r;start('defend')};e.append(b)}
}
function story(){
  away('home');show('story');$('tale').innerHTML=`<h2>${FAMILY[me].name}, it's a snowball war!</h2>`+[[ART['ice-q0'].s,'Build a fort to hide in.'],[icons[0],'Then bury the others in snow!'],[ART.gift.s,'Every game gets you closer to a present.']].map(([i,s])=>`<p><img src="${i}">${s}</p>`).join('');
}

// ---------- XP and presents ----------
const PLAYED=30,need=n=>n?150:PLAYED; // XP for just playing; XP for a present (the first one always comes after the first game)
const RARE=[['Nice!','#fff3dc',60],['Rare!','#8fd6ff',30],['SUPER RARE!','#ffd23e',10]];
const mats=m=>save.mats[m]+save.fort.filter(p=>p.m===m).length;
// everything that can be in a present: [how rare, picture, name, what it does, give it, for the fort?]. Only what you can still use.
function prizes(){
  const L=[],full=mats('wood')+mats('brick')>=COLS*ROWS,add=(r,img,n,s,f,fort)=>L.push({r,img,n,s,f,fort});
  if(!full)add(0,ART['wood-q0'].s,'2 x Wood','Turns 2 ice boxes into wood',()=>save.mats.wood+=2,1);
  if(save.extra.guard<3)add(0,ART.snowman.s,'Extra snowman','One more guard for your fort',()=>save.extra.guard++,1);
  if(mats('brick')<COLS*ROWS){add(1,ART['brick-q0'].s,'Brick','Turns a box into brick',()=>save.mats.brick++,1);add(2,ART['brick-q0'].s,'3 x Brick','Turns 3 boxes into brick',()=>save.mats.brick+=3,1)}
  for(const[k,s]of[['room','A bigger fort to hide in'],['wall','Stops snowballs']])if(save.extra[k]<3)add(1,ART[k==='room'?'ice-b0':'ice-q0'].s,'Extra '+k,s,()=>save.extra[k]++,1);
  AMMO.forEach((a,i)=>{const l=save.ammo[i];if(l<3)add(l?1:0,i,`Stronger ${a.n}`,`Now made of ${TIERS[l+1].toLowerCase()}`,()=>save.ammo[i]++);if(l<2)add(2,i,`Super ${a.n}`,`2 levels up: ${TIERS[l+2].toLowerCase()}`,()=>save.ammo[i]+=2)});
  return L;
}
function roll(){
  const L=prizes();if(!save.opened)return L.find(p=>p.img===0);
  let n=Math.random()*100,r=n<RARE[2][2]?2:n<RARE[2][2]+RARE[1][2]?1:0;const has_=q=>L.some(p=>p.r===q);if(!has_(r))r=[2,1,0].find(has_);
  const O=L.filter(p=>p.r===r);return O[Math.floor(Math.random()*O.length)];
}
// returns how many presents this XP brought
function addXp(n){let got=0;save.xp+=n;while(save.xp>=need(save.won)){save.xp-=need(save.won);save.won++;if(prizes().length){save.gifts++;got++}}return got}
const barHTML=(x,w)=>prizes().length?`<span class="xb"><u style="width:${clamp(x/need(w),0,1)*100}%"></u></span><img src="${ART.gift.s}">`:'You have everything!';
let taps=0;
function gift(){
  if(!save.gifts||!prizes().length){save.gifts=0;keep();return home()}
  away('gift');taps=0;show('gift');cam.y=restY(cam.z);const b=$('gbox');b.className='';b.style.display='';b.firstChild.src=ART.gift.s;$('gwin').style.display='none';$('gask').textContent='Tap the present!';$('gask').style.display='';
}
function giftTap(){
  if(state!=='gift'||taps>2)return;wake();taps++;const b=$('gbox');b.className='';void b.offsetWidth;b.className='s'+taps;sfx.tick(taps/3);tone(300+taps*160,.18,{type:'triangle',to:420+taps*220,v:.25});buzz(20*taps);
  $('gask').textContent=['','Again!','Again!!','...'][taps];if(taps===3){const p=roll();save.gifts--;save.opened++;p.f();keep();makeIcons();setTimeout(()=>burst(p),p.r===2?1100:650)}
}
function burst(p){
  if(state!=='gift')return;const{x,y}=toWorld(W/2,H*.45),n=[1,1.6,2.6][p.r];sfx.boom();p.r?sfx.win():sfx.star(1);buzz([50,30,90]);shake=10*n;
  puff(x,y,40*n,'#fff',13);puff(x,y,26*n,'#ffd45e',16);puff(x,y,20*n,'#e8503f',14);
  $('gbox').style.display=$('gask').style.display='none';const w=$('gwin');w.style.display='';w.classList.remove('in');void w.offsetWidth;w.classList.add('in');
  $('grare').textContent=RARE[p.r][0];$('grare').style.color=RARE[p.r][1];$('gimg').src=typeof p.img==='number'?icons[p.img]:p.img;$('gname').textContent=p.n;$('gsub').textContent=p.s;
  $('guse').style.display=p.fort?'':'none';$('gnext').textContent=save.gifts?'Open another!':'Carry on';
}
function start(m){mode=m;show('');load()}

// ---------- rivals throwing at your fort ----------
let ai=null;
function plan(){
  const b=objs.find(o=>o.kind==='boss');if(!b)return;const t=Math.random()<.6?b:objs[Math.floor(Math.random()*objs.length)],l=rnd(88,105),v=l*POWER,dx=t.position.x-SLING.x,dy=SLING.y-t.position.y,q=v**4-GRAV*(GRAV*dx*dx+2*dy*v*v);
  const a=(q>0?Math.atan((v*v-Math.sqrt(q))/(GRAV*dx)):.6)+rnd(-1,1)*[.14,.09,.06][level(foe)];ai={x:-Math.cos(a)*l,y:Math.min(-16-SLING.y,Math.sin(a)*l),t:b,at:rnd(.5,.8)};
}
function aiStep(){
  if(state==='aim'){if(!ai||ai.done){plan();if(!ai)return}const k=clamp((armT-.7)/.7,0,1);drag=k>0?{ai:1}:null;pull={x:ai.x*k,y:ai.y*k};if(armT>1.65){pull={x:ai.x,y:ai.y};drag=null;ai.done=1;ai.tapped=0;fire()}}
  else if(state==='fly'&&ai&&!ai.tapped){const s=shots.find(s=>!s.landed);if(!s)return;const d=ai.t.position.x-s.position.x;if(s.k==='gift'?Math.hypot(d,ai.t.position.y-s.position.y)<90:s.k==='trio'&&d<500){ai.tapped=1;special()}}
}

// ---------- buttons ----------
$('hraid').onclick=()=>{wake();menu('foe')};$('hfort').onclick=()=>{wake();build()};$('hgift').onclick=()=>{wake();gift()};$('gbox').onclick=giftTap;$('gnext').onclick=()=>save.gifts?gift():home();$('guse').onclick=()=>build();$('sgo').onclick=()=>{wake();build()};
$('bback').onclick=()=>{if(state==='build'&&!save.built)return story();home()};
$('bauto').onclick=()=>{if(save.fort.length>1){if(!sure){sure=1;$('bauto').textContent='Sure?';return}save.fort.forEach(giveBack);save.fort=START();tool='room'}else{save.fort=AUTO();save.fort.forEach((p,i)=>born.set(p,time+p.r*.12))}chosen=null;noteT=0;sfx.wood();changed()};
$('bdone').onclick=()=>{
  if(!guide()){shakeP=save.fort.find(p=>p.k==='boss');shakeT=.5;note('You are still out in the open!');sfx.wood();return}
  const first=!save.built;save.built=1;keep();sfx.win();if(first)menu('foe');else home();
};
$('go').onclick=()=>{wake();if(picking==='me'){localStorage.snowme=me;fetchSave();home()}else start('raid')};
$('back').onclick=()=>home();$('quit').onclick=()=>home();
$('look').onclick=()=>{look=look===null||look<FX-300?FX-40:null;lookUI()};
