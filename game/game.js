// Snowball Clash: practice raid. World units: ground is y=0, up is negative.
const {Engine,Bodies,Body,Composite,Events}=Matter;
let c;const cv=document.getElementById('c'),$=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
c=cv.getContext('2d');
let W,H,DPR,S,G;                       // S = base zoom, G = where the ground sits on screen
function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;
  const tall=H>W;S=tall?W/800:Math.min(W/860,H/620);G=tall?.7:.8;bg=null}
let bg=null;addEventListener('resize',size);

// ---------- save ----------
let save={cookies:0,stars:{},me:null};try{Object.assign(save,JSON.parse(localStorage.snowclash||'{}'))}catch{}
const keep=()=>{try{localStorage.snowclash=JSON.stringify(save)}catch{}};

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
  yelp(){tone(520,.12,{type:'triangle',to:880,v:.25});tone(880,.22,{type:'triangle',to:330,v:.25,at:.11})},
  win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.25,at:i*.1}))},
  lose(){[392,349,294].forEach((f,i)=>tone(f,.35,{type:'triangle',v:.2,at:i*.18}))},
  star(i){tone(700+i*220,.4,{type:'triangle',v:.3});tone(1400+i*440,.3,{v:.12,at:.05})},
};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch{}};

// ---------- game state ----------
const SLING={x:135,y:-112},PULL=105,POWER=.215,GRAV=.001*16.667*16.667;
const AMMO=[
  {k:'ball',n:'Snowball',e:'❄️',r:16,d:.0042,tip:'Tap in the air to zoom!'},
  {k:'trio',n:'Triplets',e:'☃️',r:15,d:.0042,tip:'Tap in the air to split into 3!'},
  {k:'big', n:'Big One', e:'🏔️',r:27,d:.0034,tip:'Tap in the air to slam down!'},
  {k:'gift',n:'Boom Gift',e:'🎁',r:17,d:.003,tip:'Tap in the air to explode!'},
];
const MAT={ice:{hp:9,d:.0009,fr:.35},wood:{hp:27,d:.001,fr:.7},brick:{hp:48,d:.0014,fr:.9}};
let eng,objs=[],shots=[],parts=[],pops=[],fly=[],me='jacob',foe='mom',state='menu',used=[],sel=0,drag=null,pull={x:0,y:0},armT=0,
  shake=0,slow=1,slowT=0,time=0,loot=0,shown=0,combo=0,comboT=0,bubble=null,armed=false,flightT=0,calm=0,cam={x:360,y:0,z:1},camGoal=null,intro=0,ending=0,sinceShot=0,acc=0,heroJump=0,trail=[];

const add=b=>{objs.push(b);Composite.add(eng.world,b);return b};
function block(x,y,w,h,m){const b=Bodies.rectangle(x,y,w,h,{density:MAT[m].d,friction:MAT[m].fr,frictionStatic:1.2,restitution:.02,chamfer:{radius:3},slop:.04});return add(Object.assign(b,{kind:'block',m,w,h,hp:MAT[m].hp,max:MAT[m].hp,seed:Math.random()*99}))}
// pillar standing on base y, beam lying on base y
const P=(x,b,h,m)=>block(x,b-h/2,26,h,m), B=(x,b,w,m)=>block(x,b-12,w,24,m);
function guard(x,b){return add(Object.assign(Bodies.rectangle(x,b-34,48,68,{density:.0011,friction:.8,chamfer:{radius:16}}),{kind:'guard',hp:11,max:11,hit:0,ph:Math.random()*9}))}
function jar(x,b){return add(Object.assign(Bodies.rectangle(x,b-22,38,44,{density:.0009,friction:.8,chamfer:{radius:8}}),{kind:'jar',hp:7,max:7}))}
function boss(x,b){return add(Object.assign(Bodies.rectangle(x,b-60,58,120,{density:.0009,friction:.9,chamfer:{radius:20}}),{kind:'boss',hp:17,max:17,hit:0,face:0}))}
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
    P(545,-178,140,'brick');P(675,-178,140,'brick');B(610,-318,170,'wood');boss(610,-178);guard(610,-342)},
];
function load(){
  eng=Engine.create({positionIterations:10,velocityIterations:8});objs=[];shots=[];parts=[];pops=[];fly=[];trail=[];
  Composite.add(eng.world,Object.assign(Bodies.rectangle(600,60,5000,120,{isStatic:true,friction:1}),{kind:'ground'}));
  FORTS[Object.keys(FAMILY).indexOf(foe)%FORTS.length]();
  for(const o of objs)Body.translate(o,{x:-45,y:0});
  armed=false;Events.on(eng,'collisionStart',hits);for(let i=0;i<150;i++)Engine.update(eng,1000/120);
  armed=true;used=[];sel=0;loot=shown=0;combo=0;pull={x:0,y:0};drag=null;bubble=null;ending=0;slow=1;state='intro';intro=0;calm=0;
  $('who').textContent=`${FAMILY[foe].name}'s fort`;ui();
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
      if(o.hp>0)harm(o,q.kind==='shot'?f*1.35:f*(o.kind==='block'?.62:1.05),q,at)
    }
  }
}
function harm(o,d,by,at){
  if(o.dead||d<1.5)return;
  if(o.kind==='boss'&&by&&by.kind==='shot')d=Math.max(d,10);
  o.hp-=d;
  if(o.kind==='boss'&&time-(o.last||-9)>.25){o.last=time;o.hit++;o.face=1;if(o.hp>0){sfx.yelp();say(FAMILY[foe].say);txt(o.position.x,o.position.y-80,'BONK!','#ffd45e',30)}puff(at.x,at.y,12,'#fff',5)}
  if(o.kind==='guard')o.face=.6;
  if(o.hp<=0){o.dead=true;if(by&&by.kind==='shot'&&o.kind==='block')by.keep={x:by.velocity.x*.72,y:by.velocity.y*.72}}
}
function gain(n,x,y){
  loot+=n;combo=time-comboT<1.4?combo+1:1;comboT=time;
  for(let i=0;i<Math.min(12,n/4);i++)fly.push({x:x+rnd(-20,20),y:y+rnd(-20,20),vx:rnd(-5,5),vy:rnd(-11,-4),t:-i*.05,v:n/Math.min(12,Math.ceil(n/4)),r:rnd(0,6)});
  txt(x,y-30,`+${n}`,'#ffd45e',26);if(combo>1)txt(x,y-70,`${combo}x COMBO!`,'#ff9ad0',24+combo*3);
}
function die(o){
  const {x,y}=o.position;
  if(o.kind==='block'){
    const col=o.m==='ice'?'#a9e4ff':o.m==='wood'?'#b77a45':'#eef6ff';for(let i=0;i<13;i++)parts.push({x:x+rnd(-.5,.5)*o.w,y:y+rnd(-.5,.5)*o.h,vx:o.velocity.x*.5+rnd(-4,4),vy:o.velocity.y*.4+rnd(-6,1),r:rnd(3,9),a:rnd(0,6),s:rnd(-.3,.3),l:1,d:rnd(.9,1.7),c:col,sq:1});
    puff(x,y,5,'#fff',3);sfx[o.m==='ice'?'ice':o.m==='wood'?'wood':'snow']();shake=Math.max(shake,5);
  }else if(o.kind==='guard'){puff(x,y,26,'#fff',7);sfx.snow();gain(10,x,y)}
  else if(o.kind==='jar'){puff(x,y,8,'#bfe9ff',5);sfx.ice();gain(25,x,y)}
  else if(o.kind==='boss'){
    sfx.boom();sfx.yelp();buzz([60,40,140]);slow=.18;slowT=.85;shake=22;puff(x,y,60,'#fff',11);gain(50,x,y);txt(x,y-110,'SNOWED!','#fff',54);
    // buried in a snowball
    const q=add(Object.assign(Bodies.circle(x,y+8,44,{density:.0008,friction:.9,frictionAir:.01}),{kind:'buried'}));Body.setVelocity(q,o.velocity);camGoal={x,y,t:1.1};
  }
  Composite.remove(eng.world,o);
}
const puff=(x,y,n,col,s)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.2,1)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:rnd(3,11),l:1,d:rnd(1.2,2.6),c:col})}if(parts.length>420)parts.splice(0,parts.length-420)};
const txt=(x,y,s,col,z)=>pops.push({x,y,s,col,z,t:0});
const say=l=>{bubble={s:l[Math.floor(Math.random()*l.length)],t:2.2}};

function shot(k,r,d,x,y,vx,vy){const b=Bodies.circle(x,y,r,{density:d,friction:.6,frictionAir:0,restitution:.18});Object.assign(b,{kind:'shot',k,r,born:time});Composite.add(eng.world,b);shots.push(b);Body.setVelocity(b,{x:vx,y:vy});return b}
function fire(){
  const a=AMMO[sel];shot(a.k,a.r,a.d,SLING.x+pull.x,SLING.y+pull.y,-pull.x*POWER,-pull.y*POWER);
  used[sel]=1;state='fly';flightT=0;calm=0;heroJump=1;trail=[];sfx.throw();buzz(25);pull={x:0,y:0};
  $('hint').textContent=a.tip;ui();
}
function special(){
  const b=shots.find(s=>!s.used&&!s.landed&&time-s.born>.06);if(!b){const g=shots.find(s=>s.k==='gift'&&!s.gone);if(g)boom(g);return}
  b.used=true;const v=b.velocity,p=b.position;$('hint').textContent='';buzz(20);
  if(b.k==='ball'){const l=Math.hypot(v.x,v.y)||1,k=Math.max(30,l*1.5)/l;Body.setVelocity(b,{x:v.x*k,y:v.y*k});puff(p.x,p.y,16,'#bfe6ff',5);sfx.throw()}
  if(b.k==='trio'){for(const s of[-1,1]){const n=shot('trio',13,.0042,p.x,p.y+s*30,v.x*1.05,v.y+s*2.8);n.used=true}puff(p.x,p.y,16,'#fff',5);sfx.snow()}
  if(b.k==='big'){Body.setVelocity(b,{x:v.x*.35,y:27});puff(p.x,p.y,20,'#fff',6);tone(700,.3,{to:120,v:.3})}
  if(b.k==='gift')boom(b);
}
function boom(b){
  if(b.gone)return;b.gone=true;const{x,y}=b.position;sfx.boom();shake=20;buzz(90);slow=.35;slowT=.25;
  puff(x,y,34,'#ffd45e',12);puff(x,y,26,'#ff7a9c',10);puff(x,y,26,'#fff',9);pops.push({ring:1,x,y,t:0});
  for(const o of objs){if(o.dead||o.isStatic)continue;const dx=o.position.x-x,dy=o.position.y-y,d=Math.hypot(dx,dy)||1;if(d>200)continue;const k=1-d/200;
    Body.setVelocity(o,{x:o.velocity.x+dx/d*k*17,y:o.velocity.y+dy/d*k*17-k*5});if(o.hp>0)harm(o,k*42,null,o.position)}
}
function step(){
  Engine.update(eng,1000/120);
  for(const s of shots){if(s.keep){Body.setVelocity(s,s.keep);s.keep=null}}
  let dead=objs.filter(o=>o.dead);if(dead.length){objs=objs.filter(o=>!o.dead);dead.forEach(die)}
}
function finish(){
  if(state==='end')return;state='end';
  const bossDown=!objs.some(o=>o.kind==='boss'),g=!objs.some(o=>o.kind==='guard'),j=!objs.some(o=>o.kind==='jar');
  const left=AMMO.length-used.filter(Boolean).length,bonus=bossDown?left*20:0,st=bossDown?1+g+j:0;loot+=bonus;
  save.cookies+=Math.round(loot);save.stars[foe]=Math.max(save.stars[foe]||0,st);keep();
  $('etitle').textContent=bossDown?['','Got \'em!','Great raid!','PERFECT RAID!'][st]:`${FAMILY[foe].name} survived!`;
  const tick=(ok,s)=>`${ok?'✅':'⬜'} ${s}`;$('goals').innerHTML=[tick(bossDown,`Bury ${FAMILY[foe].name} in snow`),tick(g,'Smash every snowman'),tick(j,'Grab every cookie jar')].join('<br>')+(bonus?`<br>☃️ ${left} throw${left>1?'s':''} left: +${bonus}`:'');
  $('stars').innerHTML='<i>⭐</i><i>⭐</i><i>⭐</i>';$('again').textContent=bossDown&&st===3?'Raid again':bossDown?'Go for 3 stars':'Revenge!';
  $('loot').textContent='';$('end').classList.add('on');ui();bossDown?sfx.win():sfx.lose();
  [...$('stars').children].forEach((e,i)=>{if(i<st)setTimeout(()=>{e.className='y';sfx.star(i);buzz(30)},450+i*380)});
  const tot=Math.round(loot),t0=performance.now()+500;(function up(){if(state!=='end')return;const k=clamp((performance.now()-t0)/900,0,1);$('loot').textContent=`🍪 ${Math.round(tot*k)}`;if(k<1){if(k>0&&lim('cnt',60))sfx.coin(k*16);requestAnimationFrame(up)}})();
}

// ---------- update ----------
function update(dt){
  time+=dt;if(slowT>0){slowT-=dt;if(slowT<=0)slow=1}
  shake*=Math.pow(.004,dt);heroJump=Math.max(0,heroJump-dt*1.6);if(bubble&&(bubble.t-=dt)<0)bubble=null;
  if(state==='menu')return;
  acc+=dt*slow;let n=0;while(acc>1/120&&n++<8){step();acc-=1/120}if(n>8)acc=0;
  const ds=dt*slow*60;
  for(const p of parts){p.x+=p.vx*ds;p.y+=p.vy*ds;p.vy+=(p.sq?.3:.06)*ds;p.vx*=Math.pow(.97,ds);p.l-=dt*slow*p.d;if(p.sq){p.a+=p.s*ds;if(p.y>-3){p.y=-3;p.vy*=-.35;p.vx*=.7}}}
  parts=parts.filter(p=>p.l>0);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<(p.ring?.4:1.1));
  for(const o of objs)if(o.face>0)o.face-=dt;
  for(const f of fly){f.t+=dt;if(f.t<0)continue;if(f.t<.35){f.x+=f.vx*dt*60;f.y+=f.vy*dt*60;f.vy+=.5*dt*60}else{const j=toWorld(W-60,34),k=Math.min(1,(f.t-.35)*3.2*dt*8+dt*4);f.x+=(j.x-f.x)*k;f.y+=(j.y-f.y)*k;if(f.t>.95){f.done=1;shown+=f.v;sfx.coin(shown/6);const e=$('jar');e.textContent=`🍪 ${Math.round(Math.min(shown,loot))}`;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}}}
  fly=fly.filter(f=>!f.done);
  if(state==='intro'){intro+=dt;if(intro>1.9){state='aim';hint()}}
  for(const s of shots){if(s.fuse&&(s.fuse-=dt*slow)<=0)boom(s);if(!s.landed&&lim('tr',22))trail.push({x:s.position.x,y:s.position.y,r:s.r*.32});
    if(s.gone||(s.landed&&time-s.landT>2.6)||s.position.x>1300||s.position.x<-300){s.rm=1;if(!s.gone)puff(s.position.x,s.position.y,14,'#fff',4);Composite.remove(eng.world,s)}}
  shots=shots.filter(s=>!s.rm);
  if(state==='fly'){
    flightT+=dt;const moving=objs.some(o=>o.speed>.9&&o.position.x<1100);calm=moving||shots.some(s=>!s.landed)||slowT>0?0:calm+dt;
    if(calm>.45||flightT>8){const b=objs.some(o=>o.kind==='boss'),rest=objs.some(o=>o.kind==='guard'||o.kind==='jar'),left=AMMO.findIndex((_,i)=>!used[i]);
      if(left<0||(!b&&!rest)){ending+=dt;if(ending>.55)finish()}else if(!shots.length||calm>.45){sel=left;state='aim';armT=0;hint();ui()}}
  }
  armT+=dt;
  // camera
  let gx=360,gy=restY(),gz=1;const live=shots.find(s=>!s.landed);
  if(state==='intro'){const k=clamp((intro-1)/.8,0,1),e=k*k*(3-2*k);gx=565+(360-565)*e;gz=1.45+(1-1.45)*e;gy=-170+(restY()+170)*e}
  else if(camGoal&&(camGoal.t-=dt)>0){gx=camGoal.x;gy=camGoal.y-20;gz=1.6}
  else if(state==='fly'&&live){gx=clamp(live.position.x+60,330,560);gy=Math.min(restY(),live.position.y+H*.3/S);gz=1.08}
  else if(state==='fly'){gx=540;gz=1.14;gy=restY()*.9}
  else if(state==='aim'&&drag){gz=.88;gx=355}
  const k=1-Math.pow(state==='intro'?.00001:.02,dt);cam.x+=(gx-cam.x)*k;cam.y+=(gy-cam.y)*k;cam.z+=(gz-cam.z)*k;
}
const restY=()=>-(G-.5)*H/S;
const toWorld=(x,y)=>({x:(x-W/2)/(S*cam.z)+cam.x,y:(y-H/2)/(S*cam.z)+cam.y});
function hint(){$('hint').textContent=used.some(Boolean)?'':'Pull back anywhere, then let go!'}

// ---------- drawing ----------
const flakes=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:rnd(1,3.4),s:rnd(.02,.06),p:rnd(0,6)}));
function makeBg(){
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const b=bg.getContext('2d');b.scale(DPR,DPR);const gy=H*G;
  let g=b.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#141a4e');g.addColorStop(.45,'#3a3f96');g.addColorStop(.78,'#8a68b8');g.addColorStop(1,'#f3a6b4');b.fillStyle=g;b.fillRect(0,0,W,H);
  for(let i=0;i<90;i++){b.globalAlpha=rnd(.2,.9);b.fillStyle='#fff';b.beginPath();b.arc(rnd(0,W),rnd(0,gy*.6),rnd(.5,1.7),0,TAU);b.fill()}b.globalAlpha=1;
  b.filter='blur(16px)';for(const[y,col]of[[.2,'#5effc3'],[.27,'#7ad0ff']]){b.globalAlpha=.24;b.strokeStyle=col;b.lineWidth=H*.045;b.beginPath();for(let x=-20;x<=W+20;x+=20)b.lineTo(x,H*y+Math.sin(x/W*5+y*30)*H*.04);b.stroke()}b.filter='none';b.globalAlpha=1;
  const mx=W*.78,my=H*.16,mr=Math.min(W,H)*.085;g=b.createRadialGradient(mx,my,mr*.6,mx,my,mr*4);g.addColorStop(0,'rgba(255,244,205,.6)');g.addColorStop(1,'rgba(255,244,205,0)');b.fillStyle=g;b.fillRect(0,0,W,H);b.fillStyle='#fff6d8';b.beginPath();b.arc(mx,my,mr,0,TAU);b.fill();b.fillStyle='rgba(226,206,160,.45)';for(const[a,d,r]of[[-.3,-.2,.2],[.35,.2,.26],[-.1,.5,.13]]){b.beginPath();b.arc(mx+a*mr,my+d*mr,r*mr,0,TAU);b.fill()}
  const U=Math.max(.55,S*1.25);
  const hill=(y,amp,col,ph,f)=>{b.fillStyle=col;b.beginPath();b.moveTo(0,H);for(let x=0;x<=W+8;x+=8)b.lineTo(x,y+Math.sin(x/(260*U)+ph)*amp+Math.sin(x/(97*U)+ph*2)*amp*.3);b.lineTo(W,H);b.fill();if(f)for(let x=f*U;x<W+40;x+=rnd(34,95)*U)pine(b,x,y+Math.sin(x/(260*U)+ph)*amp+5,rnd(.6,1.2)*U,col)};
  hill(gy-150*U,46*U,'#7671bd',1,0);hill(gy-85*U,28*U,'#8f93d6',3,16);
  for(let i=0,x=W*.08;x<W;x+=rnd(105,180)*U,i++)house(b,x,gy-44*U,U*.8,['#b9556b','#5a77b8','#c98350'][i%3]);
  hill(gy-34*U,13*U,'#c2cff2',5,60);
}
function pine(b,x,y,s,col){b.fillStyle='#46558f';for(let i=0;i<3;i++){const w=(26-i*6)*s,yy=y-i*17*s;b.beginPath();b.moveTo(x-w,yy);b.lineTo(x,yy-30*s);b.lineTo(x+w,yy);b.fill()}b.fillStyle='rgba(240,247,255,.85)';for(let i=0;i<3;i++){const w=(13-i*3)*s,yy=y-i*17*s-15*s;b.beginPath();b.moveTo(x-w,yy);b.lineTo(x,yy-15*s);b.lineTo(x+w,yy);b.quadraticCurveTo(x,yy-5*s,x-w,yy);b.fill()}}
function house(b,x,y,s,col){b.fillStyle=col;b.fillRect(x-26*s,y-34*s,52*s,60*s);const g=b.createRadialGradient(x,y-12*s,2,x,y-12*s,48*s);g.addColorStop(0,'rgba(255,210,110,.55)');g.addColorStop(1,'rgba(255,210,110,0)');b.fillStyle=g;b.fillRect(x-60*s,y-70*s,120*s,110*s);b.fillStyle='#ffe08a';for(const d of[-13,13]){rr(b,x+d*s-7*s,y-22*s,14*s,15*s,3*s);b.fill()}b.fillStyle='#f4f8ff';b.beginPath();b.moveTo(x-36*s,y-30*s);b.lineTo(x,y-66*s);b.lineTo(x+36*s,y-30*s);b.quadraticCurveTo(x,y-38*s,x-36*s,y-30*s);b.fill()}
function drawBlock(o){
  const{w,h}=o;c.save();c.translate(o.position.x,o.position.y);c.rotate(o.angle);const v=h>w,hurt=1-o.hp/o.max;
  const g=v?c.createLinearGradient(-w/2,0,w/2,0):c.createLinearGradient(0,-h/2,0,h/2);
  if(o.m==='ice'){g.addColorStop(0,'rgba(222,248,255,.95)');g.addColorStop(.5,'rgba(140,214,250,.86)');g.addColorStop(1,'rgba(92,170,232,.92)')}
  else if(o.m==='wood'){g.addColorStop(0,'#dba067');g.addColorStop(.5,'#b97c47');g.addColorStop(1,'#8d5831')}
  else{g.addColorStop(0,'#fff');g.addColorStop(.6,'#dfeafb');g.addColorStop(1,'#a9c0e6')}
  c.fillStyle=g;rr(c,-w/2,-h/2,w,h,5);c.fill();c.save();c.clip();
  if(o.m==='wood'){c.strokeStyle='rgba(88,48,22,.35)';c.lineWidth=1.8;const L=Math.max(w,h);c.beginPath();for(const d of[-5,3]){if(v){c.moveTo(d,-L/2);c.quadraticCurveTo(d+3,0,d,L/2)}else{c.moveTo(-L/2,d);c.quadraticCurveTo(0,d+3,L/2,d)}}c.stroke();c.fillStyle='rgba(88,48,22,.5)';for(const s of[-1,1]){c.beginPath();v?c.arc(0,s*(h/2-9),2.4,0,7):c.arc(s*(w/2-9),0,2.4,0,7);c.fill()}}
  if(o.m==='ice'){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;c.beginPath();if(v){c.moveTo(-w*.22,-h/2+10);c.lineTo(-w*.22,h*.1)}else{c.moveTo(-w/2+10,-h*.2);c.lineTo(w*.1,-h*.2)}c.stroke()}
  if(o.m==='brick'){c.strokeStyle='rgba(120,150,205,.5)';c.lineWidth=2;c.beginPath();for(let y=-h/2+24,i=0;y<h/2+20;y+=24,i++){c.moveTo(-w/2,y);c.lineTo(w/2,y);const x=w>40?(i%2?-w/6:w/6):(i%2?-3:4);c.moveTo(x,y);c.lineTo(x,y-24)}c.stroke()}
  if(hurt>.2){c.strokeStyle=o.m==='wood'?'#4d2a12':'#4f7fb8';c.lineWidth=2;c.beginPath();const L=Math.max(w,h);for(let i=0;i<(hurt>.6?5:3);i++){let a=Math.sin(o.seed+i*2.1)*L*.42,x=v?-w/2:a,y=v?a:-h/2;c.moveTo(x,y);for(let k=1;k<4;k++){x+=v?w/3:Math.sin(o.seed*k+i)*9;y+=v?Math.sin(o.seed*k+i)*9:h/3;c.lineTo(x,y)}}c.stroke()}
  c.restore();
  if(!v&&Math.abs(Math.sin(o.angle))<.35&&Math.cos(o.angle)>0){c.fillStyle='#fff';c.beginPath();c.moveTo(-w/2-2,-h/2+4);for(let x=-w/2;x<=w/2;x+=12)c.quadraticCurveTo(x+3,-h/2+7+Math.sin(x+o.seed)*3,x+8,-h/2+3);c.lineTo(w/2+2,-h/2);c.quadraticCurveTo(0,-h/2-9,-w/2-2,-h/2);c.fill()}
  c.restore();
}
function drawObj(o){
  if(o.kind==='block')return drawBlock(o);
  c.save();c.translate(o.position.x,o.position.y);c.rotate(o.angle);
  if(o.kind==='guard'){const y=Math.sin(time*3+o.ph)*1.2,bad=o.face>0;c.fillStyle=ball(c,0,14,23,'#eaf3ff');c.beginPath();c.arc(0,12,22,0,TAU);c.fill();c.fillStyle=ball(c,0,-14+y,18,'#f4f9ff');c.beginPath();c.arc(0,-14+y,17,0,TAU);c.fill();
    c.fillStyle='#e2404f';rr(c,-15,-3+y,30,7,3);c.fill();rr(c,6,0+y,7,15,3);c.fill();c.fillStyle='#26243a';for(const s of[-1,1]){c.beginPath();bad?c.ellipse(s*6-1,-17+y,3.4,1,0,0,7):c.arc(s*6-1,-17+y,2.7,0,7);c.fill()}c.fillStyle='#ff8c32';c.beginPath();c.moveTo(-2,-14+y);c.lineTo(-17,-10+y);c.lineTo(-2,-9+y);c.fill();
    c.fillStyle='#8d959f';c.beginPath();c.arc(0,-24+y,14,Math.PI,0);c.fill();c.fillStyle='#b9c1ca';rr(c,-17,-26+y,34,5,2.5);c.fill();for(const x of[7,14]){c.fillStyle='#4a4a62';c.beginPath();c.arc(-4,x+4,2,0,7);c.fill()}}
  if(o.kind==='jar'){c.fillStyle='#d9964e';for(const[x,y]of[[-8,12],[7,13],[-1,3],[-9,-3],[8,1]]){c.fillStyle='#d9964e';c.beginPath();c.arc(x,y,8,0,7);c.fill();c.fillStyle='#5b3017';for(const d of[[-2,-2],[3,1],[-1,3]]){c.beginPath();c.arc(x+d[0],y+d[1],1.5,0,7);c.fill()}}
    c.fillStyle='rgba(205,238,255,.34)';rr(c,-19,-15,38,37,9);c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.stroke();c.fillStyle='#e2404f';rr(c,-17,-22,34,9,4);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;c.beginPath();c.moveTo(-13,-7);c.lineTo(-13,9);c.stroke()}
  if(o.kind==='boss'){c.translate(0,60);const s=Math.sin(time*4)*.018;c.scale(1-s,1+s);drawChibi(c,foe,{mood:o.face>.2?'ouch':o.hit?'angry':state==='aim'&&drag?'angry':'happy',snow:o.hit,look:-.8,blink:time%3.4<.12,t:time,arm:o.hit?.5:0})}
  if(o.kind==='buried'){c.rotate(-o.angle*.0);c.translate(0,62);drawChibi(c,foe,{mood:'dizzy',snow:3});c.translate(0,-62);c.fillStyle=ball(c,0,14,46,'#eef6ff');c.beginPath();c.arc(0,20,38,0,TAU);c.arc(-26,22,20,0,TAU);c.arc(26,22,20,0,TAU);c.fill()}
  c.restore();
}
function snowball(x,y,r,k,a=0){c.save();c.translate(x,y);c.rotate(a);if(k==='gift'){c.fillStyle=ball(c,0,0,r*1.3,'#e8364f');rr(c,-r,-r,r*2,r*2,4);c.fill();c.fillStyle='#ffd45e';c.fillRect(-3.5,-r,7,r*2);c.fillRect(-r,-3.5,r*2,7);c.strokeStyle='#ffd45e';c.lineWidth=4;c.beginPath();c.ellipse(-6,-r-4,6,4,.5,0,7);c.ellipse(6,-r-4,6,4,-.5,0,7);c.stroke()}
  else{c.rotate(-a);c.fillStyle=ball(c,0,0,r,'#e9f3ff');c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.rotate(a);c.fillStyle='rgba(140,175,225,.35)';for(const[p,q]of[[.4,.2],[-.3,.45],[-.1,-.5]]){c.beginPath();c.arc(p*r,q*r,r*.16,0,7);c.fill()}}c.restore()}
function draw(){
  if(!bg)makeBg();c.setTransform(1,0,0,1,0,0);
  const px=(cam.x-360)*S*.18,zz=1+(cam.z-1)*.25;c.fillStyle='#141a4e';c.fillRect(0,0,cv.width,cv.height);c.save();c.translate(cv.width/2-px*DPR*.5,cv.height*G);const b=zz*1.05;c.scale(b,b);c.translate(-cv.width/2,-cv.height*G);c.translate(0,-(cam.y-restY())*S*DPR*.25);c.drawImage(bg,0,0);c.restore();
  const z=S*cam.z*DPR,sx=rnd(-1,1)*shake*DPR*.6,sy=rnd(-1,1)*shake*DPR*.6;c.setTransform(z,0,0,z,cv.width/2-cam.x*z+sx,cv.height/2-cam.y*z+sy);
  // ground
  let g=c.createLinearGradient(0,-10,0,420);g.addColorStop(0,'#fdfeff');g.addColorStop(.18,'#dbe8fc');g.addColorStop(1,'#7f9ad4');c.fillStyle=g;c.beginPath();c.moveTo(-1200,900);c.lineTo(-1200,0);for(let x=-1200;x<=2200;x+=40)c.lineTo(x,Math.sin(x*.021)*2-1);c.lineTo(2200,900);c.fill();
  c.fillStyle='rgba(110,140,205,.16)';for(let i=0;i<9;i++){c.beginPath();c.ellipse(-60+i*127,46+(i*53%120),66,7,0,0,TAU);c.fill()}
  if(state!=='menu'||menuDemo){
    // flag behind the fort
    c.strokeStyle='#8d5831';c.lineWidth=6;c.beginPath();c.moveTo(762,0);c.lineTo(762,-215);c.stroke();c.fillStyle=FAMILY[foe].flag;c.beginPath();c.moveTo(762,-213);for(let i=0;i<=8;i++)c.lineTo(762-i*9,-213+Math.sin(time*5-i*.7)*i*.8);for(let i=8;i>=0;i--)c.lineTo(762-i*9,-166+Math.sin(time*5-i*.7)*i*.8);c.fill();c.fillStyle='#fff';c.font='900 30px system-ui';c.textAlign='center';c.fillText(FAMILY[foe].name[0],726,-179);
    c.fillStyle='rgba(60,85,150,.2)';for(const o of objs){if(o.isStatic)continue;const h=clamp(1+o.position.y/420,.0,1);if(h>.55){c.beginPath();c.ellipse(o.position.x,3,(o.w||50)*.5*h+8,5,0,0,TAU);c.fill()}}
    for(const o of objs)if(o.kind!=='boss')drawObj(o);for(const o of objs)if(o.kind==='boss')drawObj(o);
    drawSling();
    for(const s of shots)snowball(s.position.x,s.position.y,s.r,s.k,s.angle);
  }
  for(const p of parts){c.globalAlpha=Math.min(1,p.l*1.6);c.fillStyle=p.c;if(p.sq){c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);c.restore()}else{c.beginPath();c.arc(p.x,p.y,p.r*(1.5-p.l*.5),0,TAU);c.fill()}}c.globalAlpha=1;
  for(const p of pops){if(p.ring){c.globalAlpha=1-p.t/.4;c.strokeStyle='#fff';c.lineWidth=16*(1-p.t/.4)+1;c.beginPath();c.arc(p.x,p.y,30+p.t*480,0,TAU);c.stroke();c.globalAlpha=1;continue}
    const k=p.t<.16?p.t/.16*1.25:1.25-Math.min(.25,(p.t-.16)*2);c.save();c.globalAlpha=clamp((1.1-p.t)*3,0,1);c.translate(p.x,p.y-p.t*42);c.scale(k,k);c.rotate(-.05);c.font=`900 ${p.z}px "Arial Rounded MT Bold",system-ui`;c.textAlign='center';c.lineJoin='round';c.lineWidth=8;c.strokeStyle='#27306e';c.strokeText(p.s,0,0);c.fillStyle=p.col;c.fillText(p.s,0,0);c.restore()}
  for(const f of fly)if(f.t>=0){c.save();c.translate(f.x,f.y);c.rotate(f.r+f.t*6);c.fillStyle='#e0a05a';c.beginPath();c.arc(0,0,12,0,TAU);c.fill();c.fillStyle='#5b3017';for(const d of[[-4,-4],[5,-1],[-1,5]]){c.beginPath();c.arc(d[0],d[1],2.3,0,7);c.fill()}c.restore()}
  const bs=objs.find(o=>o.kind==='boss');if(bubble&&bs){const s=Math.min(1,(2.2-bubble.t)*8,bubble.t*6);c.save();c.translate(bs.position.x-14,bs.position.y-82);c.scale(s,s);c.font='800 21px "Arial Rounded MT Bold",system-ui';const w=c.measureText(bubble.s).width+30;c.fillStyle='#fff';rr(c,-w*.62,-44,w,38,17);c.fill();c.beginPath();c.moveTo(-6,-8);c.lineTo(10,-8);c.lineTo(5,8);c.fill();c.fillStyle='#2b2f5e';c.textAlign='center';c.fillText(bubble.s,-w*.12,-18);c.restore()}
  // falling snow, on the glass
  c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle='#fff';for(const f of flakes){f.y+=f.s/60;if(f.y>1.02){f.y=-.02;f.x=Math.random()}c.globalAlpha=.35+f.r*.14;c.beginPath();c.arc(((f.x+Math.sin(time*.7+f.p)*.02-(cam.x-360)*.0004*f.r+2)%1)*W,f.y*H,f.r,0,TAU);c.fill()}c.globalAlpha=1;
}
function drawSling(){
  const a=AMMO[sel],ready=state==='aim',k=clamp(armT*4,0,1),bx=SLING.x+pull.x,by=SLING.y+pull.y,p=Math.hypot(pull.x,pull.y)/PULL;
  // dots showing where it will go
  if(ready&&drag&&p>.12){let x=bx,y=by,vx=-pull.x*POWER,vy=-pull.y*POWER;for(let i=1;i<44;i++){x+=vx;y+=vy;vy+=GRAV;if(y>-4)break;if(i%2===0){c.globalAlpha=.95*(1-i/46);c.fillStyle='#fff';c.beginPath();c.arc(x,y,9-i*.1,0,TAU);c.fillStyle='#27306e';c.fill();c.beginPath();c.arc(x,y,6.5-i*.08,0,TAU);c.fillStyle='#ffe27a';c.fill()}}c.globalAlpha=1}
  c.globalAlpha=.55;c.fillStyle='#fff';for(const t of trail){c.beginPath();c.arc(t.x,t.y,t.r,0,TAU);c.fill()}c.globalAlpha=1;
  // the thrower
  c.save();const win=state==='end'||(!objs.some(o=>o.kind==='boss'));c.translate(52-p*62,-Math.sin(heroJump*Math.PI)*34-(win?Math.abs(Math.sin(time*7))*20:0));const q=Math.sin(time*4)*.015-p*.07;c.scale(1.12*(1-q),1.12*(1+q));drawChibi(c,me,{mood:win||heroJump>.2?'cheer':drag?'angry':'happy',look:.9,blink:time%2.9<.12,arm:p,t:time});c.restore();
  const post=(x0,y0,x1,y1,w)=>{c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle='#e8364f';c.lineCap='butt';c.setLineDash([9,11]);c.stroke();c.setLineDash([]);c.lineCap='round'};
  const band=(x)=>{c.strokeStyle='#7a2438';c.lineWidth=8-p*3;c.beginPath();c.moveTo(x,SLING.y-6);c.lineTo(bx-(p>.1?4:0),by+3);c.stroke()};
  post(SLING.x+4,-52,SLING.x+25,SLING.y-10,13);if(ready)band(SLING.x+24);
  if(ready){c.save();c.translate(bx,by);c.scale(k,k);snowball(0,0,a.r,a.k,p*-1.2);c.restore();band(SLING.x-21)}
  post(SLING.x+2,2,SLING.x+2,-52,17);post(SLING.x,-52,SLING.x-22,SLING.y-10,13);
}

// ---------- input ----------
cv.addEventListener('pointerdown',e=>{wake();if(state==='intro'){state='aim';hint();return}if(state==='fly')return special();if(state!=='aim')return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const u=Math.max(S*.9,.5);let x=(e.clientX-drag.x)/u,y=(e.clientY-drag.y)/u;const l=Math.hypot(x,y),was=Math.hypot(pull.x,pull.y);if(l>PULL){x*=PULL/l;y*=PULL/l}if(SLING.y+y>-16)y=-16-SLING.y;pull={x,y};const now=Math.hypot(x,y);if(Math.floor(now/12)!==Math.floor(was/12))sfx.tick(now/PULL)});
const letGo=()=>{if(!drag)return;drag=null;if(state==='aim'&&Math.hypot(pull.x,pull.y)>18&&pull.x<0)fire();else pull={x:0,y:0}};
cv.addEventListener('pointerup',letGo);cv.addEventListener('pointercancel',()=>{drag=null;pull={x:0,y:0}});

// ---------- menus ----------
const icons=AMMO.map(a=>{const v=document.createElement('canvas'),k=c;v.width=v.height=96;c=v.getContext('2d');c.translate(48,50);
  if(a.k==='trio'){snowball(-20,14,17,a.k);snowball(20,14,17,a.k);snowball(0,-17,17,a.k)}else snowball(0,a.k==='gift'?7:0,a.k==='big'?41:a.k==='gift'?25:26,a.k);c=k;return v.toDataURL()});
function ui(){
  const play=state!=='menu'&&state!=='end';$('hud').style.display=state==='menu'?'none':'flex';$('ammo').style.display=play?'flex':'none';$('hint').style.display=play?'block':'none';
  $('jar').textContent=`🍪 ${Math.round(Math.min(shown,loot))}`;
  $('ammo').innerHTML='';AMMO.forEach((a,i)=>{const b=document.createElement('button');b.innerHTML=`<img src="${icons[i]}">${a.n}`;b.className=used[i]?'used':i===sel?'on':'';b.onclick=()=>{wake();if(state!=='aim')return;sel=i;armT=0;tone(500,.08,{type:'triangle',v:.2});ui()};$('ammo').append(b)});
}
let picking='me',menuDemo=false;
function menu(mode){
  state='menu';picking=mode;$('end').classList.remove('on');$('pick').classList.add('on');cam={x:360,y:restY(),z:1};
  const mine=mode==='me';$('ttl').style.display=mine?'':'none';$('ask').textContent=mine?'Who are you?':`Whose fort, ${FAMILY[me].name}?  🍪 ${save.cookies}`;$('go').textContent=mine?'Ready!':'Raid!';
  if(!mine&&foe===me)foe=Object.keys(FAMILY).find(k=>k!==me);
  $('grid').innerHTML='';for(const id in FAMILY){const b=document.createElement('button'),v=document.createElement('canvas');v.width=v.height=200;const x=v.getContext('2d');x.translate(100,212);x.scale(1.42,1.42);drawChibi(x,id,{mood:'happy'});
    b.append(v,FAMILY[id].name);if(!mine){const s=document.createElement('small');s.textContent='★'.repeat(save.stars[id]||0);b.append(s);b.disabled=id===me}
    b.className=(mine?me:foe)===id?'on':'';b.onclick=()=>{wake();tone(560,.08,{type:'triangle',v:.2});mine?me=id:foe=id;[...$('grid').children].forEach(e=>e.className='');b.className='on'};$('grid').append(b)}
  ui();
}
$('go').onclick=()=>{wake();if(picking==='me'){save.me=me;keep();menu('foe')}else{$('pick').classList.remove('on');load()}};
$('again').onclick=()=>{$('end').classList.remove('on');load()};$('next').onclick=()=>menu('foe');$('quit').onclick=()=>menu('foe');
document.addEventListener('gesturestart',e=>e.preventDefault());

if(save.me&&FAMILY[save.me])me=save.me;size();menu('me');
let last=performance.now();(function loop(n){const dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;update(dt);draw();requestAnimationFrame(loop)})(last);
