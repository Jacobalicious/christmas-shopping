// The figure's NFC tag always opens this page (game/#ben). If that person picked their own link, the page forwards there.
// Android phones can also write the link on the tag itself (Web NFC); iPhones do not let websites do that.
const LOCAL=['localhost','127.0.0.1'].includes(location.hostname),API=LOCAL?`http://127.0.0.1:${+location.port+1}`:SERVER;
(()=>{
  const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
  const box=el('div'),card=el('div','board');box.id='tagbox';box.append(card);let touched=false,nfc=null;
  addEventListener('pointerdown',()=>touched=true,{once:true,capture:true});
  const close=()=>{if(nfc)nfc.abort();box.remove()};
  const open=(...kids)=>{card.replaceChildren(...kids);document.body.append(box)};
  const btn=(s,f,c='btn')=>{const b=el('button',c,s);b.onclick=f;return b};
  const short=u=>{const x=new URL(u),s=x.host.replace(/^www\./,'')+x.pathname.replace(/\/$/,'');return s.length>40?s.slice(0,38)+'...':s};
  const web=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)&&x.hostname.includes('.')&&!x.username?x.href:null}catch{return null}};
  // what people type: a link, with or without https
  const read=s=>{s=s.trim();if(s.startsWith('@'))return null;if(!/^[a-z][a-z0-9+.-]*:/i.test(s))s='https://'+s;return web(s)};
  const post=(who,url)=>call('/tag',{me:who,url});
  const get=async who=>{const r=await fetch(API+'/tag?me='+encodeURIComponent(who),{cache:'no-store'});if(!r.ok)throw new Error(r.status);const u=(await r.json()).url;return u?web(u):null};

  // hold the phone against the figure: its tag gets this link
  async function write(u){
    if(nfc)nfc.abort();const a=nfc=new AbortController(),t=setTimeout(()=>a.abort(),30000);
    try{await new NDEFReader().write({records:[{recordType:'url',data:u}]},{signal:a.signal})}finally{clearTimeout(t);if(nfc===a)nfc=null}
  }
  async function edit(who){
    const h=el('h2','','My tag'),now=el('p','','Loading...'),url=el('p','url'),inp=el('input'),msg=el('p','msg'),save=btn('Save',null,'btn main'),fix=btn('Put the game back'),x=btn('Close',close,'btn sm'),plain=location.href.split(/[?#]/)[0];let cur=null;
    const put=btn('Write it on the tag'),tip=el('p','tip');
    inp.type='text';inp.inputMode='url';inp.autocapitalize='off';inp.autocomplete='off';inp.spellcheck=false;inp.maxLength=500;inp.placeholder='Paste a link';
    inp.oncontextmenu=e=>e.stopPropagation(); // the game blocks long-press menus, but here you need Paste
    const show=u=>{cur=u;put.style.display='NDEFReader'in window?'':'none';tip.textContent=u?`To play or change it back, open ${plain.replace(/^https?:\/\//,"")}`:'';now.textContent=u?'Tapping your figure opens:':'Tapping your figure opens Snowball Clash.';url.textContent=u?short(u):'';fix.style.display=u?'':'none'};
    const send=async u=>{save.disabled=fix.disabled=true;msg.textContent='Saving...';try{await post(who,u);show(u);inp.value='';msg.textContent=(u?'Saved! Tap your figure to try it.':'Fixed! It opens the game again.')+('NDEFReader'in window?' Wrote on the tag before? Write it again too.':'')}catch{msg.textContent='Could not save. Try again!'}save.disabled=fix.disabled=false};
    save.onclick=()=>{const u=read(inp.value);if(!u)return msg.textContent='That is not a link.';send(u.split('#')[0]===location.href.split('#')[0]?null:u)};
    inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')save.click()};fix.onclick=()=>send(null);fix.style.display=put.style.display='none';
    // a link still in the box counts too: save it and write that one, not the old one
    put.onclick=async()=>{
      const typed=inp.value.trim();let u=cur;
      if(typed){u=read(typed);if(!u)return msg.textContent='That is not a link.';if(u.split('#')[0]===location.href.split('#')[0])u=null}
      msg.textContent='Hold your phone on the figure...';
      const saved=typed?post(who,u).then(()=>true,()=>false):true;
      try{await write(u||plain+'#'+who)}catch(e){if(typed&&await saved){show(u);inp.value=''}return msg.textContent=e.name==='NotAllowedError'?'Allow NFC for this page first.':'Could not write it. Turn on NFC and try again!'}
      if(typed&&await saved){show(u);inp.value=''}
      msg.textContent='Written on the tag! It opens '+(u?short(u):'Snowball Clash')+'.';
    };
    open(h,now,url,inp,save,fix,put,msg,tip,x);
    try{show(await get(who))}catch{now.textContent='No connection to the server.'}
  }
  window.editTag=edit;
  const who=location.hash.slice(1).toLowerCase();
  if(/^[a-z]+$/.test(who)){
    get(who).then(u=>{if(u&&!touched)location.replace(u)}).catch(()=>{});
  }
})();
