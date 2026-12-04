/* ============================================================
   NUVEM — Firebase (login Google + Firestore)
   ============================================================ */
const FB_CONFIG={apiKey:"AIzaSyBZTesvaOGRbjDyFjHdimSyNaWfqnB3oKw",authDomain:"sqlingo-c466f.firebaseapp.com",projectId:"sqlingo-c466f",storageBucket:"sqlingo-c466f.firebasestorage.app",messagingSenderId:"87592256919",appId:"1:87592256919:web:f4f057b541c32e0dbeb0d2"};
const FB_V='10.12.2', SITE_URL='https://lucasmelot.github.io/sqlingo/';
const CLOUD={status:'loading',user:null,last:null,err:null,db:null,unsub:null,applying:false};
function firstName(){ const n=CLOUD.user&&CLOUD.user.displayName; return n? n.split(' ')[0] : ''; }
function canon(o){ if(Array.isArray(o)) return '['+o.map(canon).join(',')+']'; if(o&&typeof o==='object') return '{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join(',')+'}'; return JSON.stringify(o); }
const nx = x => ({done:!!x.done,best:x.best||0,attempts:x.attempts||0,xp:x.xp||0,last:x.last||'',seen:!!x.seen});
const nl = x => ({pos:x.pos||0,complete:!!x.complete});
const mapv = (o,f) => Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,f(v)]));
const core = s => canon({ex:mapv(s.ex,nx),lessons:mapv(s.lessons,nl),badges:Object.keys(s.badges||{}).sort(),h:(s.history||[]).map(hKey),d:s.daysXp,xp:s.xp,t:s.track||''});
function hKey(x){ return x.src==='chatgpt' ? 'gpt|'+x.id : x.ts+'|'+x.id; }
function mergeState(a,b){
  if(!b||b.v!==1) return a;
  const m=JSON.parse(JSON.stringify(a));
  m.daysXp=Object.assign({},b.daysXp); Object.entries(a.daysXp||{}).forEach(([k,v])=>m.daysXp[k]=Math.max(v,m.daysXp[k]||0));
  m.ex=mapv(b.ex,nx); Object.entries(a.ex||{}).forEach(([k,x])=>{ x=nx(x); const y=m.ex[k]; if(!y){m.ex[k]=x;return;} m.ex[k]={done:x.done||y.done,best:Math.max(x.best,y.best),attempts:Math.max(x.attempts,y.attempts),xp:Math.max(x.xp,y.xp),last:x.attempts>=y.attempts?x.last:y.last,seen:x.seen||y.seen}; });
  m.lessons=mapv(b.lessons,nl); Object.entries(a.lessons||{}).forEach(([k,x])=>{ x=nl(x); const y=m.lessons[k]; m.lessons[k]= y? {pos:Math.max(x.pos,y.pos),complete:x.complete||y.complete} : x; });
  m.badges=Object.assign({},b.badges,a.badges);
  const seen=new Set(), hist=[]; [...(a.history||[]),...(b.history||[])].forEach(x=>{ const k=hKey(x); if(seen.has(k)) return; seen.add(k); hist.push(x); });
  hist.sort((p,q)=>q.ts-p.ts); m.history=hist.slice(0,600);
  m.bestCombo=Math.max(a.bestCombo||0,b.bestCombo||0);
  if((b.trackAt||0)>(a.trackAt||0)){ m.track=b.track; m.trackAt=b.trackAt; }
  m.xp=Object.values(m.ex).reduce((t,x)=>t+(x.xp||0),0)+30*Object.values(m.lessons).filter(l=>l.complete).length;
  return m;
}
function setCloud(s){ CLOUD.status=s; renderCloudBadge(); }
function cloudDoc(){ return CLOUD.db.collection('users').doc(CLOUD.user.uid); }
let _cp; function cloudPushSoon(){ if(!CLOUD.user||CLOUD.applying) return; clearTimeout(_cp); setCloud(navigator.onLine===false?'offline':'pending'); _cp=setTimeout(cloudPush,1200); }
async function cloudPush(){
  if(!CLOUD.user) return; setCloud(navigator.onLine===false?'offline':'syncing');
  try{ let st=JSON.stringify(S); if(st.length>900000) st=JSON.stringify(Object.assign({},S,{history:S.history.slice(0,250)}));
    await cloudDoc().set({state:st, xp:S.xp, name:CLOUD.user.displayName||'', updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
    CLOUD.last=Date.now(); setCloud('synced');
  }catch(e){ CLOUD.err=e.message; setCloud('error'); }
}
function cloudUnlisten(){ if(CLOUD.unsub){ CLOUD.unsub(); CLOUD.unsub=null; } }
function cloudListen(){
  cloudUnlisten();
  CLOUD.unsub=cloudDoc().onSnapshot(snap=>{
    if(snap.metadata.hasPendingWrites) return;
    if(!snap.exists){ cloudPush(); return; }
    let remote; try{ remote=JSON.parse(snap.data().state); }catch(e){ return; }
    const merged=mergeState(S,remote);
    const hadTrack=!!S.track;
    if(core(merged)!==core(S)){ CLOUD.applying=true; S=merged; try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} CLOUD.applying=false; checkBadges(); renderChips(); refreshViews(); if(!hadTrack && S.track && $('#picker')){ closeTrackPicker(); toast('Trilha restaurada: '+track().name,'flag'); } }
    CLOUD.firstSync&&CLOUD.firstSync(); CLOUD.firstSync=null;
    if(core(merged)!==core(remote)) cloudPushSoon(); else { CLOUD.last=Date.now(); setCloud('synced'); }
  }, e=>{ CLOUD.err=e.message; setCloud('error'); });
}
function authMsg(e){ const c=e&&e.code||''; if(c.includes('unauthorized-domain')) return 'Este endereço não está autorizado para login. Use '+SITE_URL; if(c.includes('network')) return 'Sem conexão com a internet. Tente de novo.'; if(c.includes('popup-closed')) return 'Login cancelado.'; return 'Não foi possível entrar: '+(e.message||c); }
async function initCloud(){
  if(location.protocol==='file:'){ setCloud('file'); refreshViews(); CLOUD.firstSync&&CLOUD.firstSync(); return; }
  try{ for(const p of ['app','auth','firestore']) await loadScript(`https://www.gstatic.com/firebasejs/${FB_V}/firebase-${p}-compat.js`); }
  catch(e){ setCloud('unavailable'); refreshViews(); CLOUD.firstSync&&CLOUD.firstSync(); return; }
  try{
    firebase.initializeApp(FB_CONFIG);
    CLOUD.db=firebase.firestore();
    try{ await CLOUD.db.enablePersistence({synchronizeTabs:true}); }catch(e){}
    firebase.auth().getRedirectResult().catch(e=>{ CLOUD.err=authMsg(e); toast(CLOUD.err,'x'); });
    firebase.auth().onAuthStateChanged(u=>{
      const was=CLOUD.user; CLOUD.user=u;
      if(u){ setCloud('syncing'); cloudListen(); if(!was) toast(`Conectado como ${u.displayName||u.email}`,'cloud'); }
      else { cloudUnlisten(); setCloud('signed-out'); CLOUD.firstSync&&CLOUD.firstSync(); CLOUD.firstSync=null; }
      renderChips(); refreshViews();
    });
  }catch(e){ CLOUD.err=e.message; setCloud('error'); }
}
function cloudSignIn(){
  if(!window.firebase||!firebase.auth){ toast('O login funciona no site publicado: '+SITE_URL,'cloud'); return; }
  const p=new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
  firebase.auth().signInWithPopup(p).catch(e=>{
    if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/cancelled-popup-request'].includes(e.code)) return firebase.auth().signInWithRedirect(p);
    if(e.code==='auth/popup-closed-by-user') return; toast(authMsg(e),'x');
  });
}
function cloudSignOut(){ firebase.auth().signOut().then(()=>toast('Você saiu. O progresso continua salvo neste aparelho.','check')); }
window.addEventListener('online',()=>{ if(CLOUD.user) cloudPushSoon(); });
window.addEventListener('offline',()=>{ if(CLOUD.user) setCloud('offline'); });
const hm = t => { const d=new Date(t); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
function cloudLine(){ const s=CLOUD.status;
  return s==='synced'?`Sincronizado às ${hm(CLOUD.last||Date.now())}`: s==='syncing'||s==='pending'?'Sincronizando…': s==='offline'?'Sem internet: salvo neste aparelho, envia quando voltar': s==='error'?'Erro ao sincronizar. Tente de novo.':''; }
function renderCloudBadge(){
  const c=$('#chipCloud'); if(!c) return; const s=CLOUD.status;
  if(['file','unavailable','loading'].includes(s)){ c.hidden=true; }
  else { c.hidden=false; c.dataset.s=s; c.title=CLOUD.user?cloudLine():'Entrar para salvar na nuvem';
    c.innerHTML=`<span class="cloud-ic">${IC.cloud}</span><i class="dot"></i>${CLOUD.user?'':'<span class="cloud-lbl">Entrar</span>'}`;
    c.onclick=()=>CLOUD.user?go('perfil'):cloudSignIn(); }
  const ln=$('#cloudLine'); if(ln) ln.textContent=cloudLine();
}
function cloudCardHTML(){
  const s=CLOUD.status;
  if(s==='file'||s==='unavailable') return `<div class="card cloud-card"><div class="row gap12"><span class="dp-ic">${IC.cloud}</span><div style="flex:1;min-width:0"><b>Nuvem disponível no site</b><span class="muted">Aqui o progresso fica só neste navegador. Para salvar no banco de dados e usar em qualquer aparelho, abra <a href="${SITE_URL}" target="_blank" rel="noopener">lucasmelot.github.io/sqlingo</a>.</span></div></div></div>`;
  if(s==='loading') return `<div class="card cloud-card"><div class="row gap12"><span class="dp-ic">${IC.cloud}</span><span class="muted">Conectando à nuvem…</span></div></div>`;
  if(!CLOUD.user) return `<div class="card cloud-card"><div class="row gap12"><span class="dp-ic">${IC.cloud}</span><div style="flex:1;min-width:0"><b>Salve seu progresso na nuvem</b><span class="muted">XP, histórico, aulas e exercícios ficam no banco de dados. Continue de onde parou no celular ou em outro PC.</span></div></div><button class="btn btn-google btn-block" type="button" data-cin>${IC.google} Entrar com Google</button></div>`;
  const u=CLOUD.user;
  return `<div class="card cloud-card"><div class="row gap12">${u.photoURL?`<img class="avatar-img" src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:`<span class="avatar">${esc(firstName()[0])}</span>`}<div style="flex:1;min-width:0"><b>${esc(u.displayName||'Conta Google')}</b><span class="muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.email||'')}</span><span class="cloud-status" id="cloudLine">${cloudLine()}</span></div></div><div class="row gap8"><button class="btn btn-ghost btn-sm" type="button" data-csync>Sincronizar agora</button><button class="btn btn-line btn-sm" type="button" data-cout>Sair</button></div></div>`;
}
function bindCloudCard(v){
  const a=$('[data-cin]',v); if(a) a.onclick=cloudSignIn;
  const b=$('[data-csync]',v); if(b) b.onclick=()=>{ cloudPush(); toast('Sincronizando…','cloud'); };
  const c=$('[data-cout]',v); if(c) c.onclick=cloudSignOut;
}
