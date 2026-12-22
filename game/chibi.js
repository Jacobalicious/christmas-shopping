// Draws the family as chibis. Feet at (0,0), about 122 units tall, facing the viewer.
const FAMILY = {
  jacob:  {name:'Jacob',  hair:'beanie', hc:'#6b4630', skin:'#ffcfae', shirt:'#8b6cf0', pants:'#39415f', shoe:'#f4f1ff', cap:'#ff6f91', flag:'#8b6cf0', say:['I coded this fort!','Bug report: OW','Not the hoodie!']},
  mom:    {name:'Mom',    hair:'longcap', hc:'#e3bf83', skin:'#ffcba6', shirt:'#6b9a7c', pants:'#45669c', shoe:'#2a2c38', cap:'#1c2748', logo:1, flag:'#6b9a7c', say:['I raised you better!','You are SO grounded!','After I made cookies?!']},
  dad:    {name:'Dad',    hair:'short', hc:'#2b2524', skin:'#f7bd9a', shirt:'#e02c3c', pants:'#2a282d', shoe:'#1c1b20', stripe:1, flag:'#e02c3c', say:['Not the motorcycle!','Who touched the thermostat?','Hi Cold, I\'m Dad!']},
  max:    {name:'Max',    hair:'longcap', hc:'#e8b950', skin:'#ffcbb0', shirt:'#2b2c35', pants:'#2d3f7c', shoe:'#22232b', cap:'#24252e', brim:'#2f9a5b', flag:'#2f9a5b', say:['Hey! No fair!','I\'m telling Mom!','My cookies!!']},
  henry:  {name:'Henry',  hair:'mop', hc:'#cf9d4d', skin:'#ffd0b4', shirt:'#f6ecd4', pants:'#252c45', shoe:'#f0e6d0', flag:'#4d8fd6', say:['Lucky shot!','Is that all?','Brrrrr!']},
  makenna:{name:'Makenna',hair:'long', hc:'#eeb448', skin:'#ffc79f', shirt:'#fbeedd', pants:'#9dbbe6', shoe:'#fff6ea', shades:1, stripes:1, flag:'#5fc3d6', say:['Not the hair!','My sunglasses!','Rude!']},
  jaden:  {name:'Jaden',  hair:'swoop', hc:'#6f4630', skin:'#ffcdb0', shirt:'#dcdfe6', pants:'#4b4f5b', shoe:'#6b4227', jacket:'#23493c', flag:'#23805f', say:['This jacket is new!','Rematch!','Ctrl+Z! Ctrl+Z!']},
  ben:    {name:'Ben',    hair:'fluffy', hc:'#a06a48', skin:'#ffcbb0', shirt:'#7b8296', pants:'#3f618f', shoe:'#8d929e', flag:'#e58a3c', say:['Oh it is ON.','I wasn\'t ready!','Cold cold cold!']},
  oriana: {name:'Oriana', hair:'longdark', hc:'#2a2529', skin:'#ffdcc6', shirt:'#34323a', pants:'#4f74a8', shoe:'#8b8f9a', glasses:1, flag:'#e77fa5', say:['My glasses!','How dare you!','Eek!']},
};
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));
  return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function ball(c,x,y,r,hex){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15);g.addColorStop(0,shade(hex,.28));g.addColorStop(.55,hex);g.addColorStop(1,shade(hex,-.25));return g}
function vert(c,y0,y1,hex){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,shade(hex,.16));g.addColorStop(1,shade(hex,-.2));return g}

// o: {mood:'happy'|'angry'|'ouch'|'dizzy'|'cheer', snow:0-3, look:-1..1, blink, arm:0..1, t}
function drawChibi(c,id,o={}){
  const p=FAMILY[id],mood=o.mood||'happy',look=(o.look||0)*3,t=o.t||0;
  const long=/^long/.test(p.hair), hair=ball(c,-6,-92,56,p.hc);
  c.save();c.lineCap='round';c.lineJoin='round';
  if(long){ // hair behind
    c.fillStyle=ball(c,0,-70,58,shade2(p.hc,-.14));c.beginPath();c.moveTo(-34,-96);
    c.bezierCurveTo(-52,-70,-42,-52,-46,-36);c.quadraticCurveTo(-36,-26,-26,-32);c.quadraticCurveTo(0,-22,26,-32);
    c.quadraticCurveTo(36,-26,46,-36);c.bezierCurveTo(42,-52,52,-70,34,-96);c.fill();
  }
  // legs + shoes
  for(const s of[-1,1]){
    c.fillStyle=vert(c,-24,-4,p.pants);rr(c,s*9-7.5,-26,15,22,5);c.fill();
    c.fillStyle=vert(c,-10,0,p.shoe);rr(c,s*10-9+s,-9,18,9,[6,6,3,3]);c.fill();
  }
  // arms
  const up=mood==='cheer'?1:(o.arm||0);
  for(const s of[-1,1]){
    const a=mood==='cheer'?2.5+Math.sin(t*12+s)*.25:up*2.4*(s>0?1:.25)+.28;
    const ex=s*17+Math.sin(a)*s*21,ey=-44+Math.cos(a)*21;
    c.strokeStyle=p.skin;c.lineWidth=9;c.beginPath();c.moveTo(s*16,-43);c.lineTo(ex,ey);c.stroke();
    c.strokeStyle=vert(c,-52,-24,p.shirt);c.lineWidth=12;const k=p.jacket||p.stripes||p.stripe||p.hair==='longdark'||id==='jacob'?.75:.4;
    c.beginPath();c.moveTo(s*15,-43);c.lineTo(s*15+(ex-s*15)*k,-43+(ey+43)*k);c.stroke();
    if(p.stripes){c.strokeStyle='#7cc8dc';c.lineWidth=12;c.lineCap='butt';c.beginPath();c.moveTo(s*15+(ex-s*15)*.4,-43+(ey+43)*.4);c.lineTo(s*15+(ex-s*15)*.58,-43+(ey+43)*.58);c.stroke();c.lineCap='round'}
    c.fillStyle=p.skin;c.beginPath();c.arc(ex,ey,5.6,0,7);c.fill();
  }
  // torso
  c.fillStyle=vert(c,-52,-18,p.shirt);c.beginPath();c.moveTo(-14,-52);c.lineTo(14,-52);c.quadraticCurveTo(20,-50,20,-40);c.lineTo(19,-22);c.quadraticCurveTo(0,-16,-19,-22);c.lineTo(-20,-40);c.quadraticCurveTo(-20,-50,-14,-52);c.fill();
  if(p.jacket){c.fillStyle=p.jacket;c.beginPath();c.moveTo(-7,-52);c.lineTo(7,-52);c.lineTo(5,-20);c.lineTo(-5,-20);c.fill()}
  if(p.stripe){c.fillStyle='#25232a';c.fillRect(-3,-50,6,30);c.fillStyle='#fff';c.fillRect(-19,-37,38,3)}
  if(id==='mom'){c.fillStyle='#24382d';c.font='900 8px system-ui';c.textAlign='center';c.fillText('ALOHA',0,-33)}
  if(id==='jacob'){c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.moveTo(-5,-48);c.lineTo(-5,-39);c.moveTo(5,-48);c.lineTo(5,-39);c.stroke()}
  // head
  c.fillStyle=ball(c,-36,-76,8,p.skin);c.beginPath();c.arc(-36,-76,7,0,7);c.arc(36,-76,7,0,7);c.fill();
  c.fillStyle=ball(c,0,-80,38,p.skin);c.beginPath();c.moveTo(-37,-86);c.bezierCurveTo(-38,-60,-22,-48,0,-48);c.bezierCurveTo(22,-48,38,-60,37,-86);c.bezierCurveTo(36,-124,-36,-124,-37,-86);c.fill();
  // face
  const hurt=mood==='ouch'||mood==='dizzy';
  c.fillStyle='rgba(255,105,110,.28)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*24+look,-63,7,4.5,0,0,7);c.fill()}
  for(const s of[-1,1]){const x=s*15+look,y=-73;
    if(p.shades&&!hurt)continue;
    c.strokeStyle=c.fillStyle='#2a1d1c';
    if(hurt){c.lineWidth=3.4;c.beginPath();c.moveTo(x-5*s,y-5);c.lineTo(x+4*s*-1+4*s,y);c.lineTo(x-5*s,y+5);if(mood==='dizzy'){c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x+5,y+5);c.moveTo(x+5,y-5);c.lineTo(x-5,y+5)}c.stroke()}
    else if(o.blink){c.lineWidth=3;c.beginPath();c.arc(x,y-2,6,.3,2.84);c.stroke()}
    else{c.beginPath();c.ellipse(x,y,6.6,8.4,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x-2+look*.3,y-3.4,2.7,0,7);c.arc(x+2.4,y+3,1.3,0,7);c.fill()}
    c.strokeStyle=shade(p.hc,-.35);c.lineWidth=3.2;c.beginPath();const by=y-14;
    if(mood==='angry'){c.moveTo(x-s*7,by+5);c.lineTo(x+s*7,by-1)}else{c.moveTo(x-6,by+1);c.quadraticCurveTo(x,by-3,x+6,by+1)}c.stroke();
  }
  c.strokeStyle='#8c3f3a';c.lineWidth=2.8;c.beginPath();
  if(mood==='cheer'){c.fillStyle='#a23c44';c.arc(look,-61,6.5,0,Math.PI);c.closePath();c.fill()}
  else if(mood==='ouch'){c.fillStyle='#a23c44';c.ellipse(look,-57,4.5,5.5,0,0,7);c.fill()}
  else if(mood==='dizzy'){c.moveTo(-8,-57);c.quadraticCurveTo(-4,-61,0,-57);c.quadraticCurveTo(4,-53,8,-57);c.stroke()}
  else if(mood==='angry'){c.arc(look,-53,5,Math.PI+.4,-.4);c.stroke()}
  else{c.arc(look,-62,6,.4,2.74);c.stroke()}
  if(p.glasses){c.strokeStyle='#29262c';c.lineWidth=2.6;c.fillStyle='rgba(200,230,255,.16)';for(const s of[-1,1]){c.beginPath();c.arc(s*15+look,-73,12,0,7);c.fill();c.stroke()}c.beginPath();c.moveTo(-3+look,-74);c.lineTo(3+look,-74);c.stroke()}
  if(p.shades&&!hurt){for(const s of[-1,1]){const g=c.createLinearGradient(0,-84,0,-62);g.addColorStop(0,'#3e4170');g.addColorStop(.55,'#8d3f66');g.addColorStop(1,'#d38c88');c.fillStyle=g;c.strokeStyle='#e8c98c';c.lineWidth=2;rr(c,s*16-13+look,-83,26,20,[5,5,11,11]);c.fill();c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(s*16-7+look,-72);c.lineTo(s*16-1+look,-79);c.stroke()}}
  // hair in front
  c.fillStyle=hair;c.beginPath();
  if(p.hair==='longcap'){
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*37,-98);c.bezierCurveTo(s*48,-80,s*36,-64,s*44,-46);c.quadraticCurveTo(s*34,-46,s*31,-60);c.quadraticCurveTo(s*34,-80,s*26,-98);c.fill()}
  }else if(p.hair==='long'||p.hair==='longdark'){
    c.moveTo(-8,-112);c.bezierCurveTo(-24,-104,-30,-92,-32,-78);c.bezierCurveTo(-34,-64,-32,-52,-38,-40);c.bezierCurveTo(-52,-60,-46,-122,0,-124);c.bezierCurveTo(46,-122,52,-60,38,-40);c.bezierCurveTo(32,-52,34,-64,32,-80);c.bezierCurveTo(24,-88,4,-96,-8,-112);c.fill();
  }else if(p.hair==='short'){
    c.moveTo(-38,-80);c.bezierCurveTo(-44,-122,-14,-128,4,-125);c.bezierCurveTo(36,-126,42,-104,38,-80);c.quadraticCurveTo(33,-88,31,-96);c.quadraticCurveTo(8,-92,-14,-101);c.quadraticCurveTo(-30,-98,-32,-90);c.fill();
  }else if(p.hair==='beanie'){
    c.moveTo(-36,-96);c.quadraticCurveTo(-34,-84,-29,-86);c.quadraticCurveTo(-18,-88,-12,-94);c.quadraticCurveTo(4,-86,14,-94);c.quadraticCurveTo(26,-84,36,-88);c.lineTo(36,-100);c.fill();
  }else{ // swoop / fluffy / mop
    const f=p.hair==='fluffy'?5:0,m=p.hair==='mop'?6:0;
    c.moveTo(-38-f*.6,-74+m);c.bezierCurveTo(-52-f,-100,-40,-126,-16,-125-f);c.bezierCurveTo(-4,-136-f,20,-132-f,26,-122-f*.6);c.bezierCurveTo(46+f,-118,46+f,-92,38+f*.5,-74+m);
    c.quadraticCurveTo(33,-82,31,-92);c.quadraticCurveTo(20,-90+m,10,-101+m);c.quadraticCurveTo(4,-88+m,-12,-91+m);c.quadraticCurveTo(-6,-96,-6,-101);c.quadraticCurveTo(-20,-86+m,-31,-88+m);c.quadraticCurveTo(-31,-80,-38-f*.6,-74+m);c.fill();
    c.strokeStyle=shade(p.hc,.3);c.globalAlpha=.55;c.lineWidth=2.6;c.beginPath();c.moveTo(-26,-104);c.quadraticCurveTo(-14,-120,4,-119);c.moveTo(12,-108);c.quadraticCurveTo(24,-110,31,-101);c.stroke();c.globalAlpha=1;
  }
  if(p.hair==='longcap'){
    c.fillStyle=ball(c,0,-108,42,p.cap);c.beginPath();c.moveTo(-39,-96);c.bezierCurveTo(-42,-136,42,-136,39,-96);c.quadraticCurveTo(0,-104,-39,-96);c.fill();
    c.fillStyle=p.brim||shade(p.cap,.12);c.beginPath();c.moveTo(-41,-96);c.quadraticCurveTo(0,-112,41,-96);c.quadraticCurveTo(34,-88,0,-92);c.quadraticCurveTo(-34,-88,-41,-96);c.fill();
    c.strokeStyle=shade(p.cap,.25);c.lineWidth=2.5;c.beginPath();c.moveTo(-40,-97);c.quadraticCurveTo(0,-112,40,-97);c.stroke();
    if(p.logo){c.fillStyle='#fff';c.beginPath();c.moveTo(0,-109);c.bezierCurveTo(-13,-117,-6,-124,0,-118);c.bezierCurveTo(6,-124,13,-117,0,-109);c.fill()}
  }
  if(p.hair==='beanie'){
    c.fillStyle=ball(c,0,-110,42,p.cap);c.beginPath();c.moveTo(-37,-100);c.bezierCurveTo(-40,-136,40,-136,37,-100);c.fill();
    c.fillStyle=shade(p.cap,.22);rr(c,-40,-107,80,14,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-131,9,0,7);c.fill();
  }
  // snow stuck on them
  const sn=o.snow||0;c.fillStyle='#f4faff';
  if(sn>0){blob(c,-17,-92,11);blob(c,-30,-70,7)}
  if(sn>1){blob(c,20,-60,10);blob(c,8,-38,9)}
  if(sn>2){blob(c,0,-122,16);blob(c,-12,-30,10)}
  c.restore();
}
function shade2(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.round(v*(1+k)));return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
function blob(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.arc(x+r*.8,y+r*.3,r*.65,0,7);c.arc(x-r*.7,y+r*.35,r*.6,0,7);c.fill()}
