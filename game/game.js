// Snowball Clash: throwing and physics (home, building and upgrades are in fort.js). World units: ground is y=0, up is negative.
const {Engine,Bodies,Body,Composite,Events}=Matter;
let c;const cv=document.getElementById('c'),$=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
c=cv.getContext('2d');
let W,H,DPR,S,G=.78,rot=false;          // S = base zoom, G = where the ground sits on screen, rot = phone held upright (game is turned)
function size(){const w=innerWidth,h=innerHeight,A=$('app');rot=h>w&&matchMedia('(pointer:coarse)').matches;W=rot?h:w;H=rot?w:h;DPR=Math.min(2,devicePixelRatio||1);
  A.className=rot?'rot':'';A.style.width=W+'px';A.style.height=H+'px';A.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'';document.documentElement.style.fontSize=10*clamp(Math.min(H/390,W/76),.6,1.7)+'px';
  cv.width=W*DPR;cv.height=H*DPR;S=Math.min(W/1000,H/600)}
addEventListener('resize',size);
const pt=e=>rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
const DX=820,FX=610+DX,BASE=430; // how far the fort is moved away, its middle, and where the camera rests on the thrower

// ---------- save ----------
let save,me='jacob';
// every person has their own save on the phone
function fetchSave(){save={cookies:60,stars:{},ammo:[0,0,0,0],size:0,fort:START(),built:0,revenge:null,thrown:0};try{Object.assign(save,JSON.parse(localStorage['snowclash-'+me]||'{}'))}catch{}oldFort()}
const keep=()=>{try{localStorage['snowclash-'+me]=JSON.stringify(save)}catch{}};

// ---------- sound (all made in code) ----------
let ac,master;
function wake(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}
function tone(f,d,{type='sine',v=.3,to=f,at=0}={}){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
let nbuf;function noise(d,{f=1000,to=f,v=.4,q=1,type='lowpass',at=0}={}){if(!ac)return;if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nbuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(master);s.start(t,Math.random()*.5);s.stop(t+d)}
let lastS={};const lim=(k,ms)=>{const n=performance.now();if(n-(lastS[k]||0)<ms)return false;lastS[k]=n;return true};
const sfx={
  tick:p=>tone(180+p*260,.05,{type:'triangle',v:.12}),
  throw(){noise(.35,{f:500,to:3000,v:.35,type:'bandpass',q:.8});tone(260,.25,{to:720,v:.15})},
  thud(k){if(lim('thud',45)){noise(.14,{f:700,to:140,v:.55*k});tone(130,.13,{to:52,v:.5*k})}},
  ice(){if(lim('ice',40)){noise(.22,{f:5200,v:.22,type:'highpass'});for(let i=0;i<3;i++)tone(rnd(1700,3600),.16,{v:.08,at:i*.03})}},
  wood(){if(lim('wood',40)){noise(.1,{f:1500,to:300,v:.6});tone(210,.09,{type:'square',to:90,v:.13})}},
  snow(){if(lim('snow',40))noise(.25,{f:1700,to:260,v:.55})},
  coin(n){tone(620*Math.pow(1.06,Math.min(n,16)),.13,{type:'triangle',v:.2});tone(930*Math.pow(1.06,Math.min(n,16)),.16,{v:.12,at:.04})},
  boom(){noise(.7,{f:1300,to:60,v:1});tone(100,.55,{to:28,v:.9})},
  yelp(){tone(520,.12,{type:'square',to:880,v:.25});tone(880,.22,{type:'square',to:330,v:.25,at:.11})},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.25,at:i*.1}))},
  lose(){[392,349,294].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.2,at:i*.18}))},
  star(i){tone(700+i*220,.4,{type:'triangle',v:.3});tone(1400+i*440,.3,{v:.12,at:.05})},
};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};

// ---------- game state ----------
const SLING={x:135,y:-112},PULL=105,POWER=.24,GRAV=.001*16.667*16.667;
const AMMO=[
  {k:'ball',n:'Snowball',r:16,d:.0042,tip:'Tap in the air to zoom!'},
  {k:'trio',n:'Triplets',r:15,d:.0042,tip:'Tap in the air to split into 3!'},
  {k:'big', n:'Big One', r:27,d:.0034,tip:'Tap in the air to slam down!'},
  {k:'gift',n:'Boom Gift',r:17,d:.003,tip:'Tap in the air to explode!'},
];
const THROWS=[0,1,2,3,0]; // which snowballs you get each raid
const MAT={ice:{hp:9,d:.0009,fr:.35},wood:{hp:27,d:.001,fr:.7},brick:{hp:48,d:.0014,fr:.9}};
let eng,objs=[],shots=[],parts=[],pops=[],fly=[],foe='mom',mode='raid',hero='jacob',own='mom',tiers=[0,0,0,0],look=null,state='menu',used=[],sel=0,drag=null,pull={x:0,y:0},armT=0,
  shake=0,slow=1,slowT=0,time=0,loot=0,shown=0,combo=0,comboT=0,bubble=null,armed=false,flightT=0,calm=0,cam={x:BASE,y:0,z:1},camGoal=null,intro=0,ending=0,sinceShot=0,acc=0,heroJump=0,trail=[];

const add=b=>{objs.push(b);Composite.add(eng.world,b);return b};
function block(x,y,w,h,m){const b=Bodies.rectangle(x,y,w,h,{density:MAT[m].d,friction:MAT[m].fr,frictionStatic:1.2,restitution:.02,chamfer:{radius:3},slop:.04});return add(Object.assign(b,{kind:'block',m,w,h,hp:MAT[m].hp,max:MAT[m].hp,seed:Math.random()*99}))}
// pillar standing on base y, beam lying on base y
const P=(x,b,h,m)=>block(x,b-h/2,26,h,m), B=(x,b,w,m)=>block(x,b-12,w,24,m);
function guard(x,b){return add(Object.assign(Bodies.rectangle(x,b-34,48,68,{density:.0011,friction:.8,chamfer:{radius:16}}),{kind:'guard',hp:11,max:11,hit:0,ph:Math.random()*9}))}
function jar(x,b){return add(Object.assign(Bodies.rectangle(x,b-22,38,44,{density:.0009,friction:.8,chamfer:{radius:8}}),{kind:'jar',hp:7,max:7}))}
function boss(x,b){return add(Object.assign(Bodies.rectangle(x,b-60,66,120,{density:.0009,friction:.9,chamfer:{radius:20}}),{kind:'boss',hp:bossHp,max:bossHp,hit:0,face:0}))}
let bossHp=17;
const FORTS=[
  ()=>{ // tall tower
    P(480,0,120,'wood');P(610,0,120,'brick');P(740,0,120,'wood');B(538,-120,142,'wood');B(682,-120,142,'wood');guard(545,0);jar(676,0);
    P(520,-144,130,'ice');P(700,-144,130,'ice');B(610,-274,230,'wood');jar(560,-144);guard(655,-144);boss(610,-298)},
  ()=>{ // wall in front, boss tucked behind
    for(let i=0;i<4;i++)block(440,-24-i*48,62,48,i%2?'ice':'brick');
    P(540,0,140,'wood');P(715,0,140,'wood');B(628,-140,220,'wood');boss(628,0);
    P(560,-164,80,'ice');P(695,-164,80,'ice');B(628,-244,180,'ice');guard(628,-164);jar(590,-268);jar(666,-268)},
  ()=>{ // twin towers with a bridge
    P(450,0,110,'brick');P(530,0,110,'wood');B(490,-110,120,'wood');P(460,-134,95,'ice');P(520,-134,95,'ice');B(490,-229,110,'wood');guard(490,-253);jar(490,0);
    P(690,0,110,'wood');P(770,0,110,'brick');B(730,-110,120,'wood');P(700,-134,95,'ice');P(760,-134,95,'ice');B(730,-229,110,'wood');jar(730,-253);guard(730,0);
    block(610,-50,110,100,'brick');boss(610,-100)},
  ()=>{ // ice palace
    P(470,0,130,'ice');P(560,0,130,'ice');P(660,0,130,'ice');P(750,0,130,'ice');B(515,-130,120,'ice');B(705,-130,120,'ice');B(610,-154,250,'wood');jar(515,0);jar(705,0);guard(610,0);
    P(533,-178,140,'brick');P(687,-178,140,'brick');B(610,-318,190,'wood');boss(610,-178);guard(610,-342)},
  ()=>{ // snow pyramid
    [517,579,641,703].forEach((x,i)=>block(x,-24,60,48,i%3?'wood':'brick'));[548,610,672].forEach((x,i)=>block(x,-72,60,48,i%2?'brick':'ice'));[579,641].forEach(x=>block(x,-120,60,48,'ice'));boss(610,-144);
    guard(440,0);guard(780,0);jar(400,0);jar(745+80,0)},
  ()=>{ // the bunker
    for(let i=0;i<3;i++)block(450,-24-i*48,62,48,i?'ice':'brick');P(530,0,140,'brick');P(560,0,140,'ice');P(660,0,140,'ice');P(690,0,140,'brick');B(610,-140,220,'wood');boss(610,0);
    guard(545,-164);guard(675,-164);jar(610,-164);jar(760,0)},
  ()=>{ // skyscraper
    for(let i=0;i<3;i++){const b=-i*154;P(555,b,130,i===1?'wood':'ice');P(665,b,130,i===1?'wood':'ice');B(610,b-130,160,'wood')}boss(610,-154);jar(610,0);jar(610,-308);guard(610,-462);guard(470,0)},
  ()=>{ // castle
    for(let i=0;i<4;i++){block(445,-24-i*48,62,48,i%2?'wood':'brick');block(775,-24-i*48,62,48,i%2?'wood':'brick')}guard(445,-192);guard(775,-192);
    P(545,0,120,'brick');P(675,0,120,'brick');B(610,-120,190,'wood');jar(610,0);P(560,-144,130,'ice');P(660,-144,130,'ice');B(610,-274,170,'wood');boss(610,-144);jar(610,-298)},
];
let totals={},top0=300;
// zoom that keeps the whole fort below the signs at the top
const fortZ=(m,bar)=>Math.min(m,(G*H-bar*parseFloat(document.documentElement.style.fontSize))/(S*(top0+20)));
const count=k=>objs.filter(o=>o.kind===k&&!o.dead).length;
function load(){
  eng=Engine.create({positionIterations:10,velocityIterations:8});objs=[];shots=[];parts=[];pops=[];fly=[];trail=[];
  Composite.add(eng.world,Object.assign(Bodies.rectangle(600,60,5000,120,{isStatic:true,friction:1}),{kind:'ground'}));
  hero=mode==='raid'?me:foe;own=mode==='raid'?foe:me;const lv=level(foe);look=null;ai=null;tiers=mode==='raid'?save.ammo:Array(4).fill(lv>1?1:0);bossHp=mode==='raid'?[18,26,34][lv]:36;
  if(mode==='raid')FORTS[rivals().indexOf(foe)]();else spawnFort();
  for(const o of objs)Body.translate(o,{x:DX,y:0});
  armed=false;Events.on(eng,'collisionStart',hits);for(let i=0;i<150;i++)Engine.update(eng,1000/120);
  armed=true;used=[];sel=0;loot=shown=0;combo=0;pull={x:0,y:0};drag=null;bubble=null;ending=0;slow=1;state='intro';intro=0;calm=0;
  top0=Math.max(...objs.map(o=>-o.bounds.min.y+(o.kind==='boss'?50:0)));totals={guard:count('guard'),jar:count('jar')};$('sign').textContent=mode==='raid'?`Bury ${FAMILY[foe].name} in snow!`:`${FAMILY[foe].name} is after your cookies!`;$('sign').classList.add('on');$('hint').textContent='';ui();
}
function hits(ev){
  if(!armed)return;
  for(const p of ev.pairs){
    const a=p.bodyA,b=p.bodyB,n=p.collision.normal,v=Math.abs((a.velocity.x-b.velocity.x)*n.x+(a.velocity.y-b.velocity.y)*n.y);
    if(v<2.2)continue;
    const m=a.isStatic?b.mass:b.isStatic?a.mass:a.mass*b.mass/(a.mass+b.mass),at=p.collision.supports[0]||a.position;
    const f=v*Math.min(m,5);
    if(f>7)sfx.thud(clamp(f/45,.12,1));
    for(const[o,q]of[[a,b],[b,a]]){
      if(o.kind==='shot'){if(!o.landed){o.landed=true;o.landT=time;puff(at.x,at.y,10,'#fff',5);shake=Math.max(shake,Math.min(12,f*.3));buzz(15)}if(o.k==='gift'&&v>5)o.fuse=o.fuse||.25}
      if(o.hp>0)harm(o,q.kind==='shot'?f*1.35*q.pow:f*(o.kind==='block'?.62:1.05),q,at)
    }
  }
}
function harm(o,d,by,at){
  if(o.dead||d<1.5)return;
  if(o.kind==='boss'&&by&&by.kind==='shot')d=Math.max(d,10*by.pow);
  o.hp-=d;
  if(o.kind==='boss'&&time-(o.last||-9)>.25){o.last=time;o.hit++;o.face=1;if(o.hp>0){sfx.yelp();say(FAMILY[own].say);txt(o.position.x,o.position.y-80,'BONK!','#ffd45e',30)}puff(at.x,at.y,12,'#fff',5)}
  if(o.kind==='guard')o.face=.6;
  if(o.hp<=0){o.dead=true;if(by&&by.kind==='shot'&&o.kind==='block')by.keep={x:by.velocity.x*.72,y:by.velocity.y*.72}}
}
function gain(n,x,y){
  if(mode==='defend'){txt(x,y-30,'Oh no!','#fff',26);return}
  loot+=n;combo=time-comboT<1.4?combo+1:1;comboT=time;
  for(let i=0;i<Math.min(12,n/4);i++)fly.push({x:x+rnd(-20,20),y:y+rnd(-20,20),vx:rnd(-5,5),vy:rnd(-11,-4),t:-i*.05,v:n/Math.min(12,Math.ceil(n/4)),r:rnd(0,6)});
  txt(x,y-30,`+${n}`,'#ffd45e',26);if(combo>1)txt(x,y-70,`${combo}x COMBO!`,'#fff',24+combo*3);
}
function die(o){
  const {x,y}=o.position;
  if(o.kind==='block'){
    for(let i=0;i<13;i++)parts.push({x:x+rnd(-.5,.5)*o.w,y:y+rnd(-.5,.5)*o.h,vx:o.velocity.x*.5+rnd(-4,4),vy:o.velocity.y*.4+rnd(-6,1),r:rnd(6,14),a:rnd(0,6),s:rnd(-.3,.3),l:1,d:rnd(.9,1.7),sq:o.m+'-bit'+(1+i%3)});
    puff(x,y,5,'#fff',3);sfx[o.m==='ice'?'ice':o.m==='wood'?'wood':'snow']();shake=Math.max(shake,5);
  }else if(o.kind==='guard'){puff(x,y,26,'#fff',7);sfx.snow();gain(10,x,y)}
  else if(o.kind==='jar'){puff(x,y,8,'#bfe9ff',5);sfx.ice();gain(25,x,y)}
  else if(o.kind==='boss'){
    sfx.boom();sfx.yelp();buzz([60,40,140]);slow=.18;slowT=.85;shake=22;puff(x,y,60,'#fff',11);gain(50,x,y);txt(x,y-110,'SNOWED!','#fff',54);
    // buried in a snowball
    const q=add(Object.assign(Bodies.circle(x,y+8,44,{density:.0008,friction:.9,frictionAir:.01}),{kind:'buried'}));Body.setVelocity(q,o.velocity);camGoal={x,y,t:1.1};
  }
  Composite.remove(eng.world,o);goalUI();
}
const puff=(x,y,n,col,s)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.2,1)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:rnd(3,11),l:1,d:rnd(1.2,2.6),c:col})}if(parts.length>420)parts.splice(0,parts.length-420)};
const txt=(x,y,s,col,z)=>pops.push({x,y,s,col,z,t:0});
const say=l=>{bubble={s:l[Math.floor(Math.random()*l.length)],t:2.2}};

function shot(k,r,d,x,y,vx,vy){const b=Bodies.circle(x,y,r,{density:d,friction:.6,frictionAir:0,restitution:.18});Object.assign(b,{kind:'shot',k,r,born:time,lv:tiers[AMMO.findIndex(a=>a.k===k)]});b.pow=1+.3*b.lv;Composite.add(eng.world,b);shots.push(b);Body.setVelocity(b,{x:vx,y:vy});return b}
function fire(){
  const a=AMMO[THROWS[sel]];shot(a.k,a.r,a.d,SLING.x+pull.x,SLING.y+pull.y,-pull.x*POWER,-pull.y*POWER);
  used[sel]=1;state='fly';flightT=0;calm=0;heroJump=1;trail=[];sfx.throw();buzz(25);pull={x:0,y:0};
  $('hint').textContent=mode==='raid'?a.tip:'';look=null;if(mode==='raid'&&!save.thrown){save.thrown=1;keep()}ui();
}
function special(){
  const b=shots.find(s=>!s.used&&!s.landed&&time-s.born>.06);if(!b){const g=shots.find(s=>s.k==='gift'&&!s.gone);if(g)boom(g);return}
  b.used=true;const v=b.velocity,p=b.position;$('hint').textContent='';buzz(20);
  if(b.k==='ball'){const l=Math.hypot(v.x,v.y)||1,k=Math.max(30,l*1.5)/l;Body.setVelocity(b,{x:v.x*k,y:v.y*k});puff(p.x,p.y,16,'#fff',5);sfx.throw()}
  if(b.k==='trio'){for(const s of[-1,1]){const n=shot('trio',13,.0042,p.x,p.y+s*30,v.x*1.05,v.y+s*2.8);n.used=true}puff(p.x,p.y,16,'#fff',5);sfx.snow()}
  if(b.k==='big'){Body.setVelocity(b,{x:v.x*.35,y:27});puff(p.x,p.y,20,'#fff',6);tone(700,.3,{to:120,v:.3})}
  if(b.k==='gift')boom(b);
}
function boom(b){
  if(b.gone)return;b.gone=true;const{x,y}=b.position;sfx.boom();shake=20;buzz(90);slow=.35;slowT=.25;
  puff(x,y,34,'#ffd45e',12);puff(x,y,26,'#e8503f',10);puff(x,y,26,'#fff',9);pops.push({ring:1,x,y,t:0});
  for(const o of objs){if(o.dead||o.isStatic)continue;const dx=o.position.x-x,dy=o.position.y-y,d=Math.hypot(dx,dy)||1;if(d>200)continue;const k=1-d/200;
    Body.setVelocity(o,{x:o.velocity.x+dx/d*k*17,y:o.velocity.y+dy/d*k*17-k*5});if(o.hp>0)harm(o,k*42*b.pow,null,o.position)}
}
function step(){
  Engine.update(eng,1000/120);
  for(const s of shots){if(s.keep){Body.setVelocity(s,s.keep);s.keep=null}}
  let dead=objs.filter(o=>o.dead);if(dead.length){objs=objs.filter(o=>!o.dead);dead.forEach(die)}
}
function finish(){
  if(state==='end')return;state='end';
  const bossDown=!objs.some(o=>o.kind==='boss');if(mode==='defend')return defended(bossDown||!count('jar'),bossDown);const g=!objs.some(o=>o.kind==='guard'),j=!objs.some(o=>o.kind==='jar');
  const left=THROWS.length-used.filter(Boolean).length,bonus=bossDown?left*20:0,st=bossDown?1+g+j:0;loot+=bonus;
  save.cookies+=Math.round(loot);const had=rivals().every(k=>save.stars[k]);save.stars[foe]=Math.max(save.stars[foe]||0,st);if(bossDown)save.revenge=foe;keep();const champ=!had&&rivals().every(k=>save.stars[k]);
  $('etitle').textContent=champ?'You buried everyone! CHAMPION!':bossDown?['','Got \'em!','Great raid!','PERFECT RAID!'][st]:`${FAMILY[foe].name} survived!`;
  const tick=(ok,s)=>`<img src="${ART[ok?'star':'nostar'].s}"> ${s}`;$('goals').innerHTML=[tick(bossDown,`Bury ${FAMILY[foe].name} in snow`),tick(g,'Smash every snowman'),tick(j,'Grab every cookie')].join('<br>')+(bonus?`<br>${left} throw${left>1?'s':''} left: +${bonus}`:'');
  $('stars').innerHTML=`<i><img src="${ART.star.s}"></i>`.repeat(3);$('again').textContent=bossDown&&st===3?'Raid again':bossDown?'Go for 3 stars':'Try again';$('again').onclick=()=>start('raid');$('next').textContent='Carry on';$('next').onclick=home;
  reward(st,bossDown);
}
function defended(lost,me_){
  const j=count('jar'),g=count('guard');loot=lost?15:30+j*20;save.cookies+=loot;save.revenge=null;keep();
  $('etitle').textContent=lost?`${FAMILY[foe].name} got ${me_?'you':'your cookies'}!`:'Your fort held!';
  $('goals').innerHTML=lost?'Move things around, or make<br>the boxes that broke stronger.':`${FAMILY[foe].name} went home cold.<br>Cookies kept safe: ${j} of ${totals.jar}`;
  $('stars').innerHTML=lost?'':`<i><img src="${ART.star.s}"></i>`.repeat(3);$('again').textContent='Fix my fort';$('again').onclick=build;$('next').textContent='Carry on';$('next').onclick=home;
  reward(lost?0:1+(j>0)+(j===totals.jar),!lost);
}
function reward(st,good){
  $('loot').textContent='';$('end').classList.add('on');$('sign').classList.remove('on');ui();good?sfx.win():sfx.lose();
  [...$('stars').children].forEach((e,i)=>{if(i<st)setTimeout(()=>{e.className='y';sfx.star(i);buzz(30)},450+i*380)});
  const tot=Math.round(loot),t0=performance.now()+500;(function up(){if(state!=='end')return;const k=clamp((performance.now()-t0)/900,0,1);$('loot').innerHTML=COOKIE+Math.round(tot*k);if(k<1){if(k>0&&lim('cnt',60))sfx.coin(k*16);requestAnimationFrame(up)}})();
}

// ---------- update ----------
function update(dt){
  time+=dt;if(slowT>0){slowT-=dt;if(slowT<=0)slow=1}
  shake*=Math.pow(.004,dt);heroJump=Math.max(0,heroJump-dt*1.6);if(bubble&&(bubble.t-=dt)<0)bubble=null;
  if(state==='menu'||state==='home'||state==='shop'||state==='build'){shakeT-=dt;if(state==='build'&&noteT&&time>noteT){noteT=0;guide()}const z=state==='build'?buildZ():1,x=state==='build'?FX:state==='home'?(save.revenge?FX-60:FX-210):BASE,k=1-Math.pow(.01,dt);cam.x+=(x-cam.x)*k;cam.z+=(z-cam.z)*k;cam.y+=(restY(z)-cam.y)*k;return}
  if(mode==='defend')aiStep();
  acc+=dt*slow;let n=0;while(acc>1/120&&n++<8){step();acc-=1/120}if(n>8)acc=0;
  const ds=dt*slow*60;
  for(const p of parts){p.x+=p.vx*ds;p.y+=p.vy*ds;p.vy+=(p.sq?.3:.06)*ds;p.vx*=Math.pow(.97,ds);p.l-=dt*slow*p.d;if(p.sq){p.a+=p.s*ds;if(p.y>-3){p.y=-3;p.vy*=-.35;p.vx*=.7}}}
  parts=parts.filter(p=>p.l>0);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<(p.ring?.4:1.1));
  for(const o of objs)if(o.face>0)o.face-=dt;
  for(const f of fly){f.t+=dt;if(f.t<0)continue;if(f.t<.35){f.x+=f.vx*dt*60;f.y+=f.vy*dt*60;f.vy+=.5*dt*60}else{const j=toWorld(W-60,34),k=Math.min(1,(f.t-.35)*3.2*dt*8+dt*4);f.x+=(j.x-f.x)*k;f.y+=(j.y-f.y)*k;if(f.t>.95){f.done=1;shown+=f.v;sfx.coin(shown/6);const e=$('jar');e.innerHTML=COOKIE+Math.round(Math.min(shown,loot));e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}}
  fly=fly.filter(f=>!f.done);
  if(state==='intro'){intro+=dt;if(intro>3)begin()}
  for(const s of shots){if(s.fuse&&(s.fuse-=dt*slow)<=0)boom(s);if(!s.landed&&lim('tr',22))trail.push({x:s.position.x,y:s.position.y,r:s.r*.32});
    if(s.gone||(s.landed&&time-s.landT>2.6)||s.position.x>FX+800||s.position.x<-300){s.rm=1;if(!s.gone)puff(s.position.x,s.position.y,14,'#fff',4);Composite.remove(eng.world,s)}}
  shots=shots.filter(s=>!s.rm);
  if(state==='fly'){
    flightT+=dt;const moving=objs.some(o=>o.speed>.9&&o.position.x<FX+700);calm=moving||shots.some(s=>!s.landed)||slowT>0?0:calm+dt;
    if(calm>.8||flightT>9){const b=objs.some(o=>o.kind==='boss'),rest=objs.some(o=>o.kind==='guard'||o.kind==='jar'),left=THROWS.findIndex((_,i)=>!used[i]);
      if(left<0||(!b&&(!rest||mode==='defend'))||(mode==='defend'&&!objs.some(o=>o.kind==='jar'))){ending+=dt;if(ending>.55)finish()}else{sel=left;state='aim';armT=0;hint();ui();if(!b)$('hint').textContent='Buried! Now get the rest for more stars.'}}
  }
  armT+=dt;
  // camera
  let gx=look===null?BASE:look,gz=1,gy=null;const live=shots.find(s=>!s.landed);
  if(state==='intro'){const k=clamp((intro-1.5)/1.4,0,1),e=k*k*(3-2*k);gx=FX-20+(BASE-FX+20)*e;const f=fortZ(1.12,11.5);gz=f+(1-f)*e}
  else if(camGoal&&(camGoal.t-=dt)>0){gx=camGoal.x;gy=camGoal.y-20;gz=1.6}
  else if(state==='fly'&&live){gx=clamp(live.position.x+90,BASE,FX-40);gz=1.05;gy=Math.min(restY(gz),live.position.y+H*.3/S)}
  else if(state==='fly'||state==='end'){gx=FX-20;gz=fortZ(1.12,8)}
  else if(state==='aim'&&drag&&!drag.pan){gz=clamp(W/S/1720,.55,1);gx=-60+W/S/gz/2}   // while you pull, both ends are in view
  else if(look!==null){const f=clamp((look-BASE)/(FX-BASE-60),0,1);gz=1+(fortZ(1,8)-1)*f}
  if(gy===null)gy=restY(gz);
  const k=1-Math.pow(state==='intro'?.00001:drag&&drag.pan?1e-9:.02,dt);cam.x+=(gx-cam.x)*k;cam.y+=(gy-cam.y)*k;cam.z+=(gz-cam.z)*k;
}
const restY=(z=1)=>-(G-.5)*H/(S*z);
function begin(){state='aim';armT=0;$('sign').classList.remove('on');hint();ui()}
const toWorld=(x,y)=>({x:(x-W/2)/(S*cam.z)+cam.x,y:(y-H/2)/(S*cam.z)+cam.y});
function hint(){$('hint').textContent=mode==='defend'?'Hold on!':used.some(Boolean)?'':'Grab the snowball, pull back, let go! Swipe to look around.'}

// ---------- drawing (flat pictures only: no gradients, no glow) ----------
const COOKIE=`<img src="${ART.cookie.s}"> `,INK='#5b3a1c',CREAM='#fff3dc';
const flakes=Array.from({length:55},()=>({x:Math.random(),y:Math.random(),r:rnd(1.2,3.6),s:rnd(.02,.06),p:rnd(0,6)}));
// things standing behind the fort: [picture, x, height]
const FAR=[['far-treePineSnow',-330,210],['far-houseAlt2',-215,120],['far-xmas0',-110,150],['far-treePineSnow',-20,240],['far-treePineFrozen',70,170],['far-houseAlt1',215,135],['far-treePineSnow',315,190],['far-treePineFrozen',385,130],['far-houseSmallAlt1',470,62],['far-treePineSnow',560,220],['far-treePineSnow',640,150],['far-house1',750,130],['far-xmas1',850,170],['far-treePineFrozen',930,220],['far-treePineSnow',1010,170],['far-houseAlt2',1130,125],['far-treePineSnow',1240,230],['far-treePineSnow',1330,160]];
// things on the snow in front: [picture, x, y, height]
const NEAR=[['pine',-150,150,210],['bush',330,70,34],['bush',360,76,24],['pine',900,190,170],['xmas1',985,215,190],['bush',610,120,36],['pine',1180,140,220],['bush',60,200,40],['pine',-10,330,190],['bush',760,300,44]];
function bank(y,amp,len,ph,col){c.fillStyle=col;c.beginPath();c.moveTo(-1500,2600);for(let x=-1500;x<=3600;x+=25)c.lineTo(x,y+Math.sin(x/len+ph)*amp+Math.sin(x/len*2.3+ph)*amp*.35);c.lineTo(3600,2600);c.fill()}
function drawBlock(o){
  const{w,h}=o,hurt=1-o.hp/o.max,r=w/h,k=r<.6?'v':r>3?'h':r>1.18?'b':'q';c.save();c.translate(o.position.x,o.position.y);c.rotate(o.angle);
  if(o.m==='ice'){c.fillStyle='rgba(150,208,238,.55)';c.fillRect(-w/2+3,-h/2+3,w-6,h-6)}
  c.drawImage(IMG[`${o.m}-${k}${hurt>.55?2:hurt>.15?1:0}`],-w/2-.5,-h/2-.5,w+1,h+1);
  // snow lying on the beams
  if(k==='h'&&Math.cos(o.angle)>.93){for(const[d,col]of[[2.5,'#cfe6f4'],[0,'#fff']]){c.fillStyle=col;c.beginPath();c.moveTo(-w/2+3,-h/2+d);c.quadraticCurveTo(-w/2+5,-h/2-8+d,-w/2+18,-h/2-7+d);c.quadraticCurveTo(0,-h/2-10+d,w/2-18,-h/2-7+d);c.quadraticCurveTo(w/2-5,-h/2-8+d,w/2-3,-h/2+d);for(let x=w/2-3,i=0;x>-w/2+16;x-=22,i++)c.quadraticCurveTo(x-10,-h/2+(4+(i*37+o.seed*7|0)%7)+d,Math.max(-w/2+3,x-22),-h/2+1+d);c.fill()}}
  c.restore();
}
function drawObj(o){
  if(o.kind==='block')return drawBlock(o);
  c.save();c.translate(o.position.x,o.position.y);c.rotate(o.angle);
  if(o.kind==='guard'){const k=1+Math.sin(time*3+o.ph)*.02+(o.face>0?.08:0);c.translate(0,35);c.scale(2-k,k);c.drawImage(IMG.snowman,-37,-73,74,74)}
  if(o.kind==='jar')c.drawImage(IMG.cookie,-23,-23,46,46);
  if(o.kind==='boss'){c.translate(0,60);const s=Math.sin(time*4)*.018;c.scale(.93*(1-s),.93*(1+s));drawChibi(c,own,{mood:o.face>.2||(state==='fly'&&calm===0)?'ouch':o.hit?'angry':'happy',snow:o.hit,blink:time%3.4<.12,t:time})}
  if(o.kind==='buried'){c.rotate(-o.angle);c.translate(0,44);c.save();c.translate(0,-10);drawChibi(c,own,{mood:'dizzy',snow:3});c.restore();blob(c,0,-22,36)}
  c.restore();
}
const SNOW=[['#d3e9f5','#fff'],['#bfdff1','#f1f9fe'],['#9fd0ea','#d9effa'],['#6fb4dc','#b4def4']]; // looks harder with each upgrade
function snowball(x,y,r,k,a=0,lv=0){
  if(k==='gift'){c.save();c.translate(x,y);c.rotate(a);const s=r*2.5;c.drawImage(IMG.gift,-s/2,-s/2,s,s);c.restore();return}
  c.fillStyle='#a8cfe6';c.beginPath();c.arc(x,y,r+1.5,0,TAU);c.fill();c.fillStyle=SNOW[lv][0];c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle=SNOW[lv][1];c.beginPath();c.arc(x-r*.14,y-r*.16,r*.8,0,TAU);c.fill()}
// who you have to hit: name, how much is left, and an arrow
function target(){
  const o=objs.find(o=>o.kind==='boss');if(!o||state==='end')return;const x=o.position.x,y=o.position.y-92+Math.sin(time*4)*4,w=74;
  c.fillStyle=INK;rr(c,x-w/2-3,y-3,w+6,15,7);c.fill();c.fillStyle='#e8503f';rr(c,x-w/2,y,Math.max(9,w*clamp(o.hp/o.max,0,1)),9,4);c.fill();
  c.save();c.translate(x,y-12);label(mode==='defend'?'You':FAMILY[own].name,24,'#ffd23e');c.restore();
  const j=mode==='defend'&&objs.filter(o=>o.kind==='jar').sort((a,b)=>a.position.y-b.position.y)[0];if(j){c.save();c.translate(j.position.x,j.position.y-34+Math.sin(time*4)*4);label('Cookies',22,'#ffd23e');c.restore()}
}
function label(s,z,col){c.font=`${z}px Lucky`;c.textAlign='center';c.lineJoin='round';c.lineWidth=z*.28;c.strokeStyle=INK;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0)}
function flag(id){
  // one long pole: the picture's own bit of pole, stretched down to the snow, with the flag on top. Stands behind the fort.
  const im=IMG['flag'+FAMILY[id].flag],x=FX+290,z=1.15,top=-300;c.drawImage(im,0,38,14,30,x,top+38*z,14*z,-top-38*z+3);
  c.save();c.translate(x,top);c.drawImage(im,0,0,14,40,0,0,14*z,40*z);c.translate(13*z,0);c.transform(1,Math.sin(time*3)*.06,0,1,0,0);c.drawImage(im,13,0,57,60,0,0,57*z,60*z);c.restore();
}
function draw(){
  const CW=cv.width,CH=cv.height,z=S*cam.z*DPR,sx=rnd(-1,1)*shake*DPR*.6,sy=rnd(-1,1)*shake*DPR*.6,gy=CH/2-cam.y*z+sy;
  c.imageSmoothingQuality='high';c.setTransform(1,0,0,1,0,0);c.fillStyle='#a0cdf2';c.fillRect(0,0,CW,CH);
  // sky and far forest: slow parallax
  const bz=1+(cam.z-1)*.3,T=Math.max(CH*.8,CW*.55)*bz,by=gy*.35+CH*G*.65-T*.775;let bx=CW/2-T/2-(cam.x-BASE)*S*DPR*.12;while(bx>0)bx-=T;for(;bx<CW;bx+=T-1)c.drawImage(IMG.bg,bx,by,T,T);
  for(const[n,x,y,w]of[[4,.16,.2,.3],[6,.74,.13,.26],[8,.5,.31,.2]]){const i=IMG['cloud'+n],q=Math.min(CW,CH)*w*bz,X=((x+time*.0035)%1.3-.15)*CW-(cam.x-BASE)*S*DPR*.2;c.drawImage(i,X-q/2,CH*y+(gy-CH*G)*.4,q,q*i.height/i.width)}
  const world=p=>c.setTransform(z*p,0,0,z*p,CW/2-(p<1?(cam.x-BASE)*z*.6+BASE*z*p:cam.x*z)+sx,gy);
  world(.8);bank(-24,9,150,2,'#d3e8f6');for(const o of[0,1660])for(const[n,x,h]of FAR)stand(c,n,x+o,-12,h);
  world(1);bank(0,1.6,60,0,'#f7fcff');bank(74,14,170,1,'#e6f3fb');bank(205,20,210,3,'#d6eaf6');
  for(const o of[0,1330])for(const[n,x,y,h]of NEAR)if(!o||h<50||Math.abs(x+o-FX)>330)stand(c,n,x+o,y,h);
  if(state==='home'||state==='build'){flag(me);drawFort()}
  else if(state!=='menu'&&state!=='shop'){
    flag(own);
    c.fillStyle='#d3e6f3';for(const o of objs){if(o.isStatic)continue;const h=clamp(1+o.position.y/420,0,1);if(h>.55){c.beginPath();c.ellipse(o.position.x,3,(o.w||50)*.5*h+8,5,0,0,TAU);c.fill()}}
    c.beginPath();c.ellipse(50,3,42,6,0,0,TAU);c.fill();c.beginPath();c.ellipse(SLING.x+2,3,20,5,0,0,TAU);c.fill();
    for(const o of objs)if(o.kind!=='boss')drawObj(o);for(const o of objs)if(o.kind==='boss')drawObj(o);
    drawSling();
    for(const s of shots)snowball(s.position.x,s.position.y,s.r,s.k,s.angle,s.lv);
    target();
  }
  for(const p of parts){c.globalAlpha=Math.min(1,p.l*3);if(p.sq){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.drawImage(IMG[p.sq],-p.r,-p.r,p.r*2,p.r*2);c.restore()}else{const r=p.r*Math.min(1,p.l*1.5);if(p.c==='#fff'){c.fillStyle='#b9d9ec';c.beginPath();c.arc(p.x,p.y+1.2,r+1,0,TAU);c.fill()}c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fill()}}c.globalAlpha=1;
  for(const p of pops){if(p.ring){c.globalAlpha=1-p.t/.4;c.strokeStyle='#fff';c.lineWidth=16*(1-p.t/.4)+1;c.beginPath();c.arc(p.x,p.y,30+p.t*480,0,TAU);c.stroke();c.globalAlpha=1;continue}
    const k=p.t<.16?p.t/.16*1.25:1.25-Math.min(.25,(p.t-.16)*2);c.save();c.globalAlpha=clamp((1.1-p.t)*3,0,1);c.translate(p.x,p.y-p.t*42);c.scale(k,k);c.rotate(-.05);label(p.s,p.z,p.col==='#ffd45e'?'#ffd23e':p.col);c.restore()}
  for(const f of fly)if(f.t>=0){c.save();c.translate(f.x,f.y);c.rotate(f.r+f.t*6);c.drawImage(IMG.cookie,-14,-14,28,28);c.restore()}
  const bs=objs.find(o=>o.kind==='boss');if(bubble&&bs&&state!=='menu'){const s=Math.min(1,(2.2-bubble.t)*8,bubble.t*6);c.save();c.translate(bs.position.x-14,bs.position.y-78);c.scale(s,s);c.font='20px Lucky';const w=c.measureText(bubble.s).width+30;c.fillStyle='#fff';rr(c,-w*.62,-44,w,38,12);c.fill();c.beginPath();c.moveTo(-6,-8);c.lineTo(10,-8);c.lineTo(5,8);c.fill();c.fillStyle=INK;c.textAlign='center';c.fillText(bubble.s,-w*.12,-17);c.restore()}
  // falling snow, on the glass
  c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#fff';for(const f of flakes){f.y+=f.s/60;if(f.y>1.02){f.y=-.02;f.x=Math.random()}c.beginPath();c.arc(((f.x+Math.sin(time*.7+f.p)*.02-(cam.x-BASE)*.0004*f.r+2)%1)*W,f.y*H,f.r,0,TAU);c.fill()}
}
function drawSling(){
  // first time ever: the slingshot shows how it is done
  const demo=state==='aim'&&!drag&&mode==='raid'&&!save.thrown&&look===null;if(demo){const k=clamp((time%2.4)/1.2,0,1)*(time%2.4<1.9?1:0);pull={x:-88*k,y:34*k}}
  const a=AMMO[THROWS[sel]],lv=tiers[THROWS[sel]],ready=state==='aim',k=clamp(armT*4,0,1),bx=SLING.x+pull.x,by=SLING.y+pull.y,p=Math.hypot(pull.x,pull.y)/PULL;
  // dots showing the first part of the throw
  if(ready&&(drag||demo)&&p>.12){let x=bx,y=by,vx=-pull.x*POWER,vy=-pull.y*POWER;for(let i=1;i<27;i++){x+=vx;y+=vy;vy+=GRAV;if(y>-4)break;if(i%2===0){const r=8.5-i*.2;c.fillStyle='#8fc0de';c.beginPath();c.arc(x,y,r+2,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}}
  c.fillStyle='#fff';for(const t of trail){c.beginPath();c.arc(t.x,t.y,t.r,0,TAU);c.fill()}
  // the thrower
  c.save();const win=!objs.some(o=>o.kind==='boss');c.translate(46-p*50,-Math.sin(heroJump*Math.PI)*34-(win?Math.abs(Math.sin(time*7))*20:0));const q=Math.sin(time*4)*.015-p*.07;c.scale(1.05*(1-q),1.05*(1+q));drawChibi(c,hero,{mood:win||heroJump>.2?'cheer':drag?'aim':'happy',blink:time%2.9<.12,arm:p,t:time});c.restore();
  // slingshot from three planks
  const plank=(x0,y0,x1,y1,w)=>{const l=Math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0)-Math.PI/2);c.drawImage(IMG['wood-v0'],-w/2,-4,w,l+8);c.restore()};
  const band=x=>{c.lineCap='round';c.strokeStyle='#c23a45';c.lineWidth=8-p*2.5;c.beginPath();c.moveTo(x,SLING.y);c.lineTo(bx-(p>.1?4:0),by+3);c.stroke()};
  plank(SLING.x+4,-50,SLING.x+27,SLING.y-10,15);if(ready)band(SLING.x+25);
  if(ready){c.save();c.translate(bx,by);c.scale(k,k);snowball(0,0,a.r,a.k,p*-1.2,lv);c.restore();band(SLING.x-22)}
  plank(SLING.x,-50,SLING.x-24,SLING.y-10,15);plank(SLING.x+2,2,SLING.x+2,-58,19);
}

// ---------- input ----------
cv.addEventListener('pointerdown',e=>{wake();if(state==='build')return buildDown(e);if(state==='intro'){if(intro>.4)begin();return}if(mode==='defend')return;if(state==='fly')return special();if(state!=='aim'||drag)return;
  const q=pt(e),w=toWorld(q.x,q.y);drag={x:q.x,y:q.y,id:e.pointerId,pan:Math.hypot(w.x-SLING.x+45,w.y+70)>190,from:cam.x};pull={x:0,y:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const q=pt(e);
  if(drag.pan){look=clamp(drag.from-(q.x-drag.x)/(S*cam.z),BASE,FX+40);lookUI();return}
  const u=Math.max(S*.9,.5);let x=(q.x-drag.x)/u,y=(q.y-drag.y)/u;const l=Math.hypot(x,y),was=Math.hypot(pull.x,pull.y);if(l>PULL){x*=PULL/l;y*=PULL/l}if(SLING.y+y>-16)y=-16-SLING.y;pull={x,y};if(l>18)$('hint').textContent='';const now=Math.hypot(x,y);if(Math.floor(now/12)!==Math.floor(was/12))sfx.tick(now/PULL)});
const letGo=e=>{if(!drag||e.pointerId!==drag.id)return;const pan=drag.pan;drag=null;if(pan){if(look<BASE+60)look=null;lookUI();return}look=null;if(state==='aim'&&Math.hypot(pull.x,pull.y)>18&&pull.x<0)fire();else pull={x:0,y:0};lookUI()};
cv.addEventListener('pointerup',letGo);cv.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){drag=null;pull={x:0,y:0}}});
function lookUI(){$('look').textContent=look!==null&&look>=FX-300?'Back to me':'See the fort'}

// ---------- menus ----------
let icons=[];
function ui0(){
  for(const[k,n]of[['--wood','wood-h0'],['--sign','wood-b1'],['--box','wood-q0'],['--board','wood-q0']])document.documentElement.style.setProperty(k,`url(${ART[n].s})`);
  makeIcons();
}
function makeIcons(){
  icons=AMMO.map((a,i)=>{const l=save?save.ammo[i]:0;const v=document.createElement('canvas'),k=c;v.width=v.height=96;c=v.getContext('2d');
    if(a.k==='trio'){snowball(27,63,18,a.k,0,l);snowball(69,63,18,a.k,0,l);snowball(48,29,18,a.k,0,l)}else snowball(48,48,a.k==='big'?43:a.k==='gift'?34:26,a.k,0,l);c=k;return v.toDataURL()});
}
function ui(){
  const play=['intro','aim','fly'].includes(state),mine=play&&mode==='raid',on=(id,b,d)=>$(id).style.display=b?d:'none';
  on('hud',play,'flex');on('ammo',mine&&state!=='intro','flex');on('hint',play||state==='build','block');on('look',mine&&state==='aim','block');lookUI();$('jar').style.visibility=mine?'':'hidden';
  $('jar').innerHTML=COOKIE+Math.round(Math.min(shown,loot));if(play)goalUI();
  $('ammo').innerHTML='';THROWS.forEach((t,i)=>{const b=document.createElement('button');b.innerHTML=`<img src="${icons[t]}">${AMMO[t].n}`;b.className=used[i]?'used':i===sel?'on':'';b.onclick=()=>{wake();if(state!=='aim')return;sel=i;armT=0;tone(500,.08,{type:'triangle',v:.2});ui()};$('ammo').append(b)});
}
// what is left to do, always in view
const faces={};
function goalUI(){
    const row=(img,done,s)=>`<b class="${done?'ok':''}"><img src="${img}">${done?'Done':s}</b>`,g=count('guard'),j=count('jar');faces[own]=faces[own]||portrait(own);
  if(mode==='defend'){$('goalbar').innerHTML=`<b><img src="${faces[own]}">${count('boss')?'Safe':'Buried!'}</b><b><img src="${ART.cookie.s}">${j}/${totals.jar} safe</b><b><img src="${icons[0]}">${THROWS.length-used.filter(Boolean).length} to go</b>`;return}
  $('goalbar').innerHTML=row(faces[own],!count('boss'),'Bury')+row(ART.snowman.s,!g,`${totals.guard-g}/${totals.guard}`)+row(ART.cookie.s,!j,`${totals.jar-j}/${totals.jar}`);
}
let picking='me';
function menu(m){
  away('menu');picking=m;show('pick');const mine=m==='me';$('pick').classList.toggle('foe',!mine);$('ask').textContent=mine?'Who are you?':'Who do you want to bury?';$('go').textContent=mine?'Ready!':'Attack!';$('back').style.display=mine?'none':'';
  const list=mine?Object.keys(FAMILY):rivals();if(!mine)foe=list.find(k=>!save.stars[k])||(list.includes(foe)?foe:list[0]);
  $('grid').innerHTML='';for(const id of list){
    const b=document.createElement('button'),v=document.createElement('canvas'),l=document.createElement('span');v.width=v.height=260;const x=v.getContext('2d');x.translate(130,254);x.scale(1.95,1.95);drawChibi(x,id);l.textContent=FAMILY[id].name;b.append(v,l);
    if(!mine){const s=document.createElement('small');s.innerHTML=`<img src="${ART.star.s}">`.repeat(save.stars[id]||0);const d=document.createElement('em');d.textContent=['Easy','Medium','Hard'][level(id)];b.append(s,d)}
    b.className=(mine?me:foe)===id?'on':'';b.onclick=()=>{wake();tone(560,.08,{type:'triangle',v:.2});mine?me=id:foe=id;$('grid').querySelectorAll('button').forEach(e=>e.className='');b.className='on'};$('grid').append(b)}
}
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());

// The NFC tag's link says who you are: game/#ben. Without a name in the link, you pick.
const tag=()=>{const k=decodeURIComponent(location.hash.slice(1)).toLowerCase();return FAMILY[k]?k:null};
addEventListener('hashchange',()=>location.reload());
let last=0;artReady.then(()=>{size();try{if(FAMILY[localStorage.snowme])me=localStorage.snowme}catch{}const k=tag();if(k)me=k;fetchSave();ui0();k?home():menu('me');cam={x:k?FX-210:BASE,y:restY(),z:1};
  last=performance.now();(function loop(n){const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;update(dt);draw();requestAnimationFrame(loop)})(last);});
