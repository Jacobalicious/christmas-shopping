// The figure's NFC tag always opens this page (game/#ben). If that person picked their own link, the page forwards there.
// The tag itself is never rewritten, so it works on every phone and "Put the game back" always works.
const LOCAL=['localhost','127.0.0.1'].includes(location.hostname),API=LOCAL?`http://127.0.0.1:${+location.port+1}`:SERVER;
(()=>{
  const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s)e.textContent=s;return e};
  const box=el('div'),card=el('div','board');box.id='tagbox';box.append(card);let timer=0,touched=false;
  addEventListener('pointerdown',()=>touched=true,{once:true,capture:true});
  const close=()=>{clearInterval(timer);box.remove()};
  const open=(...kids)=>{clearInterval(timer);card.replaceChildren(...kids);document.body.append(box)};
  const btn=(s,f,c='btn')=>{const b=el('button',c,s);b.onclick=f;return b};
  const short=u=>{const x=new URL(u),s=x.host.replace(/^www\./,'')+x.pathname.replace(/\/$/,'');return s.length>40?s.slice(0,38)+'...':s};
  const web=u=>{try{const x=new URL(u);return /^https?:$/.test(x.protocol)&&x.hostname.includes('.')&&!x.username?x.href:null}catch{return null}};
  // what people type: a link, a link without https, or @name for Instagram
  const read=s=>{s=s.trim();if(/^@[\w.]+$/.test(s))s='https://www.instagram.com/'+s.slice(1);else if(!/^[a-z][a-z0-9+.-]*:/i.test(s))s='https://'+s;return web(s)};
  const post=(who,url)=>call('/tag',{me:who,url});
  const get=async who=>{const r=await fetch(API+'/tag?me='+encodeURIComponent(who),{cache:'no-store'});if(!r.ok)throw new Error(r.status);const u=(await r.json()).url;return u?web(u):null};

  // somebody tapped the tag and it has its own link
  function forward(who,url,wait){
    const go=el('a','btn main','Open it');go.href=url;go.onclick=()=>clearInterval(timer);
    const h=el('h2','',wait?'Opening...':'This tag opens'),p=el('p','url',short(url));
    open(h,p,go,btn('Play Snowball Clash',close),btn('Change my tag',()=>edit(who),'btn sm'));
    if(wait){let n=3;h.textContent=`Opening in ${n}...`;timer=setInterval(()=>{if(--n)h.textContent=`Opening in ${n}...`;else{clearInterval(timer);h.textContent='This tag opens';location.href=url}},1000)}
  }
  async function edit(who){
    const h=el('h2','','My tag'),now=el('p','','Loading...'),url=el('p','url'),inp=el('input'),msg=el('p','msg'),save=btn('Save',null,'btn main'),fix=btn('Put the game back'),x=btn('Close',close,'btn sm');
    inp.type='text';inp.inputMode='url';inp.autocapitalize='off';inp.autocomplete='off';inp.spellcheck=false;inp.maxLength=500;inp.placeholder='Paste a link, or @instagram';
    inp.oncontextmenu=e=>e.stopPropagation(); // the game blocks long-press menus, but here you need Paste
    const show=u=>{now.textContent=u?'Tapping your figure opens:':'Tapping your figure opens Snowball Clash.';url.textContent=u?short(u):'';fix.style.display=u?'':'none'};
    const send=async u=>{save.disabled=fix.disabled=true;msg.textContent='Saving...';try{await post(who,u);show(u);inp.value='';msg.textContent=u?'Saved! Tap your figure to try it.':'Fixed! It opens the game again.'}catch{msg.textContent='Could not save. Try again!'}save.disabled=fix.disabled=false};
    save.onclick=()=>{const u=read(inp.value);if(!u)return msg.textContent='That is not a link.';send(u.split('#')[0]===location.href.split('#')[0]?null:u)};
    inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')save.click()};fix.onclick=()=>send(null);fix.style.display='none';
    open(h,now,url,inp,save,fix,msg,x);
    try{show(await get(who))}catch{now.textContent='No connection to the server.'}
  }
  window.editTag=edit;
  const who=location.hash.slice(1).toLowerCase();
  if(/^[a-z]+$/.test(who)){
    // coming back with the Back button must not throw you out again
    const back=(performance.getEntriesByType('navigation')[0]||{}).type==='back_forward';
    get(who).then(u=>{if(u&&!touched)forward(who,u,!back)}).catch(()=>{});
  }
})();
