/* ============================================================
   ESTADO, PROGRESSO E GAMIFICAÇÃO
   ============================================================ */
const KEY='sqlingo:v1';
const ALL_EX = {}; Object.entries(EXS).forEach(([d,l])=>l.forEach((e,i)=>{e.day=+d;e.n=i+1;e.kind='ex';ALL_EX[e.id]=e;}));
// Treino prático: banco extra por aula, fora do progresso da trilha
Object.entries(PRACTICE).forEach(([d,l])=>l.forEach((e,i)=>{e.day=+d;e.n=i+1;e.kind='practice';ALL_EX[e.id]=e;}));
Object.entries(LESSONS).forEach(([d,l])=>l.forEach((s,i)=>{ const e=s.t==='ex'?s.ex:s.t==='quiz'?(s.q_=Object.assign({},s,{t:s.name||'Teste rápido',type:'quiz'})):null; if(e){ e.day=+d; e.kind='lesson'; e.step=i; ALL_EX[e.id]=e; } }));
const lessonTasks = d => LESSONS[d].map((s,i)=>[s,i]).filter(([s])=>s.t!=='teach');
const dayStr = (t=Date.now()) => { const d=new Date(t); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
function xpFor(score, attempts){ return Math.round(score) + (attempts<=1?5:0); }
function seedState(){ return {v:1,xp:0,daysXp:{},lessons:{},ex:{},history:[],badges:{},combo:0,bestCombo:0,drafts:{},theme:'system'}; }
let S; try{ const raw=localStorage.getItem(KEY); S=raw?JSON.parse(raw):null; }catch(e){ S=null; }
if(!S||S.v!==1) S=seedState();
function save(){ S.updated=Date.now(); try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} cloudPushSoon(); }
function applyTheme(){ const r=document.documentElement; if(S.theme==='system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme',S.theme); }
applyTheme();

function streak(){ let n=0; let t=Date.now(); if(!S.daysXp[dayStr(t)]) t-=864e5; while(S.daysXp[dayStr(t)]){ n++; t-=864e5; } return n; }
const LEVELS=['Estagiário de Dados','Assistente de Dados','Analista Júnior','Analista Pleno','Analista Sênior','Especialista SQL'];
function level(){ const lv=Math.floor(S.xp/150); return {n:lv+1, name:LEVELS[Math.min(lv,LEVELS.length-1)], into:S.xp%150, need:150}; }
function exStats(d, bank){ const l=(bank||EXS)[d]||[]; const done=l.filter(e=>S.ex[e.id]&&S.ex[e.id].done).length; return {done,total:l.length}; }
function lessonPct(d){ const t=lessonTasks(d); const done=t.filter(([s])=>{const id=s.t==='ex'?s.ex.id:s.id; return S.ex[id]&&S.ex[id].done;}).length; if(S.lessons[d]&&S.lessons[d].complete) return 100; const seen=S.lessons[d]?S.lessons[d].pos+1:0; return Math.round(((done/t.length)*0.7 + (seen/LESSONS[d].length)*0.3)*100); }
function isLessonDone(d){ return !!(S.lessons[d]&&S.lessons[d].complete); }
function addXp(n){ if(n<=0) return; S.xp+=n; const k=dayStr(); S.daysXp[k]=(S.daysXp[k]||0)+n; renderChips(true); }
const BADGES=[
 {id:'first',name:'Primeira consulta',desc:'Acertou o primeiro desafio',ic:'spark'},
 ...Object.values(MODS).map(d=>({id:'d'+d.n,mod:d.n,name:d.short,desc:'Aula concluída',ic:'flag'})),
 {id:'combo5',name:'Combo x5',desc:'5 acertos seguidos',ic:'bolt'},
 {id:'combo10',name:'Imparável',desc:'10 acertos seguidos',ic:'bolt'},
 {id:'streak3',name:'3 dias',desc:'Sequência de 3 dias',ic:'flame'},
 {id:'streak7',name:'Semana cheia',desc:'Sequência de 7 dias',ic:'flame'},
 {id:'xp500',name:'500 XP',desc:'Acumulou 500 XP',ic:'star'},
 {id:'xp1000',name:'1.000 XP',desc:'Acumulou 1.000 XP',ic:'star'},
 {id:'train',name:'Treino completo',desc:'Todos os exercícios de uma etapa',ic:'target'},
 {id:'all',name:'SQL no trabalho',desc:'Intensivo concluído',ic:'trophy'},
 {id:'allB',name:'SQL avançado',desc:'Básico ao avançado concluído',ic:'trophy'},
];
function award(id){ if(S.badges[id]) return; S.badges[id]={ts:Date.now()}; const b=BADGES.find(x=>x.id===id); if(b) setTimeout(()=>toast(`Conquista: ${b.name}`,'trophy'),700); }
function checkBadges(){
  if(S.bestCombo>=5) award('combo5'); if(S.bestCombo>=10) award('combo10');
  const st=streak(); if(st>=3) award('streak3'); if(st>=7) award('streak7');
  if(S.xp>=500) award('xp500'); if(S.xp>=1000) award('xp1000');
  Object.values(MODS).forEach(d=>{ if(isLessonDone(d.n)) award('d'+d.n); const s=exStats(d.n); if(s.done===s.total) award('train'); });
  if(TRACKS.intensivo.mods.every(isLessonDone)) award('all');
  if(TRACKS.completa.mods.every(isLessonDone)) award('allB');
}
function record(ex, sql, g){
  const st = S.ex[ex.id] || (S.ex[ex.id]={done:false,best:0,attempts:0,xp:0});
  st.attempts++; st.last=sql; const wasDone=st.done;
  if(g.score>st.best) st.best=g.score;
  let gained=0;
  if(g.done && !wasDone){ st.done=true; gained = ex.type==='quiz' ? (st.attempts<=1?8:4) : xpFor(g.score, st.attempts); st.xp=gained; addXp(gained); if(!S.badges.first) award('first'); }
  if(g.done){ S.combo++; S.bestCombo=Math.max(S.bestCombo,S.combo); if(S.combo>=3 && !wasDone) setTimeout(()=>toast(`Combo x${S.combo}!`,'bolt'),300); } else S.combo=0;
  S.history.unshift({ts:Date.now(), id:ex.id, title:ex.t, day:ex.day, kind:ex.kind, sql, score:g.score, status:g.status, tags:g.tags||[], note:g.note||'', src:'sqlingo'});
  if(S.history.length>600) S.history.length=600;
  checkBadges(); save();
  return gained;
}

