/* ============================================================
   VIEWS
   ============================================================ */
let VIEW='trilha', EX_DAY=null;
function renderChips(bump){ const cs=$('#chipStreak'), cx=$('#chipXp'); const s=streak(), today=!!S.daysXp[dayStr()];
  cs.innerHTML=`<span style="color:${today?'var(--accent-ink)':'var(--fg-2)'}">${IC.flame}</span>${s}`; cx.innerHTML=`<span style="color:var(--accent-ink)">${IC.bolt}</span>${S.xp} XP`;
  if(bump){ cx.classList.remove('bump'); void cx.offsetWidth; cx.classList.add('bump'); } renderCloudBadge(); }
const pendEx = m => EXS[m].find(x=>!(S.ex[x.id]&&S.ex[x.id].done));
function nextStep(){ // próximo passo recomendado na trilha
  const T=track();
  for(const m of T.mods){
    if(!isLessonDone(m)) return {type:'lesson',day:m,kicker:modLabel(m)+' · Aula',label:MODS[m].title,sub:S.lessons[m]?'Continuar a aula de onde parou':'Começar a aula'};
    const p=exStats(m); if(p.done<Math.ceil(p.total/2)){ const e=pendEx(m); return {type:'ex',day:m,id:e.id,kicker:modLabel(m)+' · Exercícios',label:`Exercício ${e.n}: ${e.t}`,sub:`${p.done} de ${p.total} feitos · faça pelo menos ${Math.ceil(p.total/2)} para avançar`}; }
  }
  for(const m of T.mods){ const e=pendEx(m); if(e) return {type:'ex',day:m,id:e.id,kicker:modLabel(m)+' · Revisão',label:`Exercício ${e.n}: ${e.t}`,sub:'Trilha principal concluída. Complete os exercícios que faltam.'}; }
  return null;
}
function currentDay(){ const n=nextStep(); return n?n.day:track().mods[track().mods.length-1]; }
function greeting(){ const hr=new Date().getHours(); return hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite'; }
function segBar(T){ const cur=currentDay();
  return `<div class="tsegs">${T.mods.map(m=>{ const p=modProgress(m); return `<span class="tseg${m===cur?' cur':''}${p.pct===100?' full':''}" title="${esc(modLabel(m)+': '+MODS[m].title)} · ${p.pct}%"><i style="width:${p.pct}%"></i></span>`; }).join('')}</div>`; }
/* Trilha: cada etapa vira duas bolhas — a aula (100% ao concluir) e, logo depois, os exercícios */
function exGoal(m){ const s=exStats(m); return {done:s.done,total:s.total,need:Math.ceil(s.total/2),pct:s.total?Math.round(s.done/s.total*100):0}; }
function renderTrilha(){
  const v=$('#v-trilha'); const T=track(); const goal=50, today=S.daysXp[dayStr()]||0, pct=Math.min(100,Math.round(today/goal*100));
  const nx=nextStep(), cur=currentDay(), tp=trackProgress(), pos=modPos(cur);
  let idx=0;
  const zig=i=>Math.round(Math.sin(i*0.9)*70);
  const lessonNode=m=>{ const i=idx++, x=zig(i), done=isLessonDone(m), p=done?100:lessonPct(m), isCur=!!nx&&nx.day===m&&nx.type==='lesson';
    return `<div class="node-row" style="--x:${x}"><button class="node ${done?'done':''} ${isCur?'cur':''}" type="button" data-kind="lesson" data-day="${m}" aria-label="${esc('Aula '+modPos(m)+': '+MODS[m].title)}" style="--p:${done?0:p}"><span class="prog"></span><span class="disc"><span class="num">${modPos(m)}</span></span>${done?`<span class="chk">${IC.check}</span>`:''}</button><div class="node-label ${x>20?'left':''}">${isCur?'<span class="tag-now">Você está aqui</span>':''}<small class="node-kind">${IC.book.replace('<svg','<svg width="13" height="13"')} Aula</small><b>${esc(MODS[m].title)}</b><span>${done?'Concluída · 100%':p+'%'}</span></div></div>`; };
  const exNode=m=>{ const i=idx++, x=zig(i), g=exGoal(m), full=g.done===g.total, met=g.done>=g.need, isCur=!!nx&&nx.day===m&&nx.type==='ex';
    return `<div class="node-row" style="--x:${x}"><button class="node exnode ${full?'done':''} ${met&&!full?'met':''} ${isCur?'cur':''}" type="button" data-kind="ex" data-day="${m}" aria-label="${esc('Exercícios '+modPos(m)+': '+MODS[m].title)}" style="--p:${full?0:g.pct}"><span class="prog"></span><span class="disc"><span class="num">${IC.target.replace('<svg','<svg width="24" height="24"')}</span></span>${full?`<span class="chk">${IC.check}</span>`:''}</button><div class="node-label ${x>20?'left':''}">${isCur?'<span class="tag-now">Você está aqui</span>':''}<small class="node-kind">${IC.target.replace('<svg','<svg width="13" height="13"')} Exercícios ${modPos(m)}</small><b>${g.done}/${g.total} feitos · ${g.pct}%</b><span>${full?'Todos concluídos':met?'Meta atingida, pode avançar':'Meta: '+g.need+' para avançar'}</span></div></div>`; };
  const mod=m=>lessonNode(m)+exNode(m);
  const path = T.groups ? T.groups.map(([g,ms])=>{ const gd=ms.reduce((a,m)=>a+modProgress(m).done,0), gt=ms.reduce((a,m)=>a+modProgress(m).total,0); return `<div class="pgroup"><span class="pill${gd===gt?' l1':''}">${g}</span><span class="muted">${Math.round(gd/gt*100)}%</span></div>`+ms.map(mod).join(''); }).join('') : T.mods.map(mod).join('');
  v.innerHTML=`<div class="trail-layout"><div class="trail-side">
  <div class="hero"><div><button class="eyebrow tswitch" type="button" data-switch>${greeting()} · ${esc(T.name)} <span>Trocar</span></button><h1>${esc(T.headline)}${firstName()?`, <span class="script">${esc(firstName())}</span>`:''}</h1><p>${esc(T.lead)}</p></div>
  <div class="ring" style="--p:${pct}" title="Meta diária de XP"><div><b>${today}</b><span>de ${goal} XP<br>hoje</span></div></div></div>
  ${CLOUD.status==='signed-out'&&!(S.ui&&S.ui.cloudHide)?`<div class="card cloud-banner"><span class="dp-ic">${IC.cloud}</span><div style="flex:1;min-width:0"><b>Salve seu progresso na nuvem</b><span>Entre com Google para continuar no celular ou em outro PC sem perder nada.</span></div><button class="btn btn-dark btn-sm" type="button" data-cloud-in>Entrar</button><button class="iconbtn" type="button" data-cloud-hide aria-label="Dispensar">${IC.x}</button></div>`:''}
  <div class="card tprog">
    <div class="tp-top"><div class="tp-pct"><b>${tp.pct}%</b><span>da trilha</span></div><div class="tp-txt"><b>${nx?`${T.unit} ${pos} de ${T.mods.length}: ${esc(MODS[cur].title)}`:'Trilha concluída'}</b><span>${tp.done} de ${tp.total} atividades concluídas</span></div></div>
    ${segBar(T)}
    <p class="tp-rule">${IC.flag}<span>Cada ${T.unit.toLowerCase()} tem duas bolhas: a <b>aula</b> e os <b>exercícios</b>. Para avançar, conclua a aula e pelo menos metade dos exercícios. Você pode pular para qualquer bolha quando quiser.</span></p>
  </div>
  ${nx?`<button class="resume" type="button" id="resumeBtn"><span class="ico">${IC.play}</span><span style="min-width:0"><small>Próximo passo · ${esc(nx.kicker)}</small><strong>${esc(nx.label)}</strong><span style="opacity:.75;font-size:13px">${esc(nx.sub)}</span></span><span class="go">${IC.next.replace('<svg','<svg width="22" height="22"')}</span></button>`:`<div class="card" style="margin-top:8px;padding:16px"><b>Você concluiu toda a trilha.</b> <span class="muted">Continue praticando no Treino prático, na aba Exercícios.</span></div>`}
  </div>
  <div class="trail-map"><div class="sec"><div class="sec-title"><h2>Mapa da trilha</h2><span class="muted" style="font-size:13px">${T.mods.length} ${T.unit.toLowerCase()}s · aula + exercícios</span></div>
  <div class="path">${path}</div></div></div>
  <div class="sec trail-howto"><div class="sec-title"><h2>Como funciona</h2></div>
   <div class="howto">${[['1','Aula','Explicação curta, exemplos que você executa e desafios guiados.'],['2','Exercícios','Treino com correção automática: nota, onde errou e consulta corrigida.'],['3','Treino prático','Muitos exercícios extras por aula, fora da trilha, para fixar de vez.']].map(([n,a,b])=>`<div class="card"><span class="hn">${n}</span><b>${a}</b><span>${b}</span></div>`).join('')}</div>
   <div class="card" style="margin-top:10px;padding:16px;display:grid;gap:10px"><div class="eyebrow">Ao concluir esta trilha você vai</div><ul class="goals" style="font-size:14.5px">${T.goals.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  </div></div>`;
  $('[data-switch]',v).onclick=()=>openTrackPicker();
  const ci=$('[data-cloud-in]',v); if(ci) ci.onclick=cloudSignIn;
  const ch=$('[data-cloud-hide]',v); if(ch) ch.onclick=()=>{ S.ui=S.ui||{}; S.ui.cloudHide=true; save(); renderTrilha(); };
  const rb=$('#resumeBtn',v); if(rb) rb.onclick=()=> nx.type==='lesson'?openLesson(nx.day):openExercise(nx.id);
  $$('.node',v).forEach(b=>b.onclick=()=>{ const m=+b.dataset.day; if(b.dataset.kind==='lesson') openLesson(m); else { EX_DAY=m; EX_MODE='trilha'; go('exercicios'); } });
}

/* Exercícios: lista da trilha + Treino prático (banco extra por aula) */
let EX_MODE='trilha';
function renderExercicios(){
  const T=track(); if(!EX_DAY||!T.mods.includes(EX_DAY)) EX_DAY=currentDay();
  const practice=EX_MODE==='treino', bank=practice?PRACTICE:EXS;
  const v=$('#v-exercicios'); const d=MODS[EX_DAY], list=bank[EX_DAY]||[], s=exStats(EX_DAY,bank), all=T.mods.flatMap(m=>bank[m]||[]);
  const doneAll=all.filter(e=>S.ex[e.id]&&S.ex[e.id].done).length;
  const tried=list.filter(e=>S.ex[e.id]&&S.ex[e.id].attempts), best=tried.reduce((a,e)=>a+(S.ex[e.id].best||0),0);
  const lv=[1,2,3].map(n=>list.filter(e=>(e.lvl||1)===n).length);
  v.innerHTML=`<div class="sec" style="padding-bottom:0"><div class="sec-title"><h2>Exercícios</h2><span class="muted" style="font-size:13px">${doneAll}/${all.length} ${practice?'no treino prático':'na trilha'}</span></div>
  <div class="seg mode-seg" id="modeSeg"><span class="ind"></span><button type="button" data-m="trilha" class="${practice?'':'on'}">Da trilha</button><button type="button" data-m="treino" class="${practice?'on':''}">Treino prático <span class="segn">${T.mods.reduce((a,m)=>a+(PRACTICE[m]||[]).length,0)}</span></button></div>
  ${practice?`<p class="muted mode-note">Exercícios extras, diferentes dos da trilha, separados por aula. Não contam para o progresso da trilha, só para o seu XP e domínio.</p>`:''}
  <div class="ex-layout"><div class="seg day-seg" id="daySeg"><span class="ind"></span>${T.mods.map(m=>{ const st=exStats(m,bank); return `<button type="button" data-d="${m}" class="${m===EX_DAY?'on':''}"><span class="segn">${modPos(m)}</span> ${esc(MODS[m].short)}${st.total&&st.done===st.total?' ✓':''}<small class="seg-cnt">${st.done}/${st.total}</small></button>`; }).join('')}</div>
  <div class="ex-main"><div class="card dayhead"><div class="eyebrow">${practice?'Treino prático · ':''}${modLabel(EX_DAY)} · ${d.topics}</div><h2>${d.title}</h2><div class="row gap12"><div class="bar" style="flex:1"><i style="width:${s.total?s.done/s.total*100:0}%"></i></div><b style="font-size:13px;font-variant-numeric:tabular-nums">${s.done}/${s.total}</b></div>
  ${practice?`<div class="row gap8 lv-count">${lv.map((c,i)=>c?`<span class="pill l${i+1}">${c} ${LV[i+1].toLowerCase()}${c>1&&i===0?'s':''}</span>`:'').join('')}</div>`:''}
  <div class="row gap8" style="flex-wrap:wrap"><button class="btn btn-primary btn-sm" type="button" id="nextPend">${s.done===s.total?'Refazer o primeiro':'Próximo pendente'}</button><button class="btn btn-ghost btn-sm" type="button" id="openLes">${isLessonDone(EX_DAY)?'Revisar aula':'Ir para a aula'}</button><span class="muted" style="font-size:12.5px;margin-left:auto">Média ${tried.length?(best/tried.length).toFixed(1):'–'}</span></div></div>
  <div class="list ex-list">${list.map(e=>{ const st=S.ex[e.id]; const cls=st&&st.done?'done':st&&st.attempts?'part':''; return `<button class="cell ${cls}" type="button" data-id="${e.id}"><span class="n">${st&&st.done?IC.check.replace('<svg','<svg width="16" height="16"'):e.n}</span><span class="tx"><b>${esc(e.t)}</b><span>${LV[e.lvl||1]}${e.type==='fix'?' · Encontre o erro':e.type==='quiz'?' · Teste':''}${st&&st.attempts?` · ${st.attempts} tentativa${st.attempts>1?'s':''}`:''}</span></span>${st&&st.attempts?`<span class="sc" style="color:${st.done?'var(--ok)':'var(--warn)'}">${st.best}/10</span>`:''}<span class="chev">${IC.next.replace('<svg','<svg width="18" height="18"')}</span></button>`; }).join('')||'<div class="muted" style="padding:16px">Nenhum exercício nesta aula ainda.</div>'}</div></div></div></div>`;
  const ms=$('#modeSeg',v); placeInd(ms);
  $$('button',ms).forEach(b=>b.onclick=()=>{ if(EX_MODE===b.dataset.m) return; EX_MODE=b.dataset.m; $$('button',ms).forEach(x=>x.classList.toggle('on',x===b)); placeInd(ms); setTimeout(renderExercicios,180); });
  const seg=$('#daySeg',v); placeInd(seg);
  $$('button',seg).forEach(b=>b.onclick=()=>{ EX_DAY=+b.dataset.d; $$('button',seg).forEach(x=>x.classList.toggle('on',x===b)); placeInd(seg); setTimeout(renderExercicios,180); });
  $$('.cell',v).forEach(c=>c.onclick=()=>openExercise(c.dataset.id));
  $('#nextPend',v).onclick=()=>{ if(!list.length) return; const e=list.find(x=>!(S.ex[x.id]&&S.ex[x.id].done))||list[0]; openExercise(e.id); };
  $('#openLes',v).onclick=()=>openLesson(EX_DAY);
}
function placeInd(seg){ const on=$('button.on',seg), ind=$('.ind',seg); if(!on||!ind) return;
  if(getComputedStyle(seg).flexDirection==='column'){ // lista vertical (desktop): o indicador acompanha a altura do botão
    Object.assign(ind.style,{top:'0',bottom:'auto',width:on.offsetWidth+'px',height:on.offsetHeight+'px',transform:`translate(${on.offsetLeft}px,${on.offsetTop}px)`}); return; }
  Object.assign(ind.style,{top:'',bottom:'',height:'',width:on.offsetWidth+'px',transform:`translateX(${on.offsetLeft}px)`});
  if(seg.scrollWidth>seg.clientWidth) seg.scrollTo({left:on.offsetLeft-seg.clientWidth/2+on.offsetWidth/2,behavior:'smooth'}); }

/* Seletor de trilha */
function openTrackPicker(first){
  const old=$('#picker'); if(old) old.remove();
  let sel=S.track||null;
  const el=h(`<div class="picker" id="picker" role="dialog" aria-modal="true" aria-labelledby="pkTitle"><div class="pk-in">
    <div class="row" style="justify-content:space-between"><div class="logo">SQL<b>ingo</b><i>////</i></div>${first?'':`<button class="iconbtn" type="button" data-close aria-label="Fechar">${IC.x}</button>`}</div>
    <div class="pk-head"><div class="eyebrow">${first?'Bem-vindo ao SQLingo':'Sua trilha'}</div><h2 id="pkTitle">${first?'Escolha sua trilha':'Trocar de trilha'}</h2><p>${first?'Aprenda SQL praticando com os dados da Aurora Indústria, uma empresa fictícia. Toque na trilha que combina com seu objetivo e depois em <b>Começar</b>.':'O que você já fez nas etapas em comum continua contando nas duas trilhas.'}</p></div>
    <div class="tcards">${Object.values(TRACKS).map(T=>`<button type="button" class="tcard${sel===T.id?' sel':''}" data-t="${T.id}" aria-pressed="${sel===T.id}">
      <span class="tc-check">${IC.check}</span>
      <span class="tc-tags"><span class="pill rosa">${T.tag}</span><span class="pill">${T.hours}</span>${T.badge?`<span class="pill l1">${T.badge}</span>`:''}</span>
      <h3>${T.name}</h3><p>${T.desc}</p>
      <span class="tc-mods">${T.mods.map(m=>`<i>${esc(MODS[m].short)}</i>`).join('')}</span>
      ${S.track?`<span class="tc-prog"><span class="bar"><i style="width:${trackProgress(T).pct}%"></i></span><span>${trackProgress(T).pct}% feito</span></span>`:''}
    </button>`).join('')}</div>
    <div class="pk-foot"><button class="btn btn-primary btn-block" type="button" data-go ${sel?'':'disabled'}>${sel?(first?'Começar: ':'Seguir com: ')+TRACKS[sel].name:'Selecione uma trilha acima'}</button>
    ${first&&!CLOUD.user&&!['file','unavailable'].includes(CLOUD.status)?`<button class="pk-link" type="button" data-login>Já escolheu em outro aparelho? <b>Entrar com Google</b></button>`:''}
    <p class="muted pk-note">Você pode trocar a qualquer momento em <b>Perfil → Sua trilha</b>.</p></div>
  </div></div>`);
  document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add('on')); document.body.style.overflow='hidden';
  const go_=$('[data-go]',el);
  $$('.tcard',el).forEach(c=>c.onclick=()=>{ sel=c.dataset.t; $$('.tcard',el).forEach(x=>{ x.classList.toggle('sel',x===c); x.setAttribute('aria-pressed',x===c); }); go_.disabled=false; go_.textContent=(first?'Começar: ':(sel===S.track?'Seguir com: ':'Mudar para: '))+TRACKS[sel].name; go_.classList.remove('bump'); void go_.offsetWidth; go_.classList.add('bump'); });
  go_.onclick=()=>{ if(!sel) return; const changed=sel!==S.track; S.track=sel; S.trackAt=Date.now(); EX_DAY=null; save(); closeTrackPicker(); go('trilha'); if(changed) toast(first?`Trilha escolhida: ${TRACKS[sel].name}`:`Agora você está em: ${TRACKS[sel].name}`,'flag'); };
  const cl=$('[data-close]',el); if(cl) cl.onclick=closeTrackPicker;
  const lg=$('[data-login]',el); if(lg) lg.onclick=cloudSignIn;
}
function closeTrackPicker(){ const el=$('#picker'); if(!el) return; el.classList.remove('on'); document.body.style.overflow=''; setTimeout(()=>el.remove(),450); }

let H_FILTER='all';
function renderHistorico(){
  const v=$('#v-historico'); const list=S.history.filter(x=>H_FILTER==='all'||(H_FILTER==='ok'?(x.status==='correct'||x.status==='syntax-ok'):!(x.status==='correct'||x.status==='syntax-ok')));
  const n=S.history.length, avg=n?(S.history.reduce((a,x)=>a+x.score,0)/n):0, okc=S.history.filter(x=>x.status==='correct'||x.status==='syntax-ok').length;
  const groups={}; list.forEach(x=>{ const k=dayStr(x.ts); (groups[k]=groups[k]||[]).push(x); });
  const label=k=>{ if(k===dayStr()) return 'Hoje'; if(k===dayStr(Date.now()-864e5)) return 'Ontem'; const [y,m,d]=k.split('-'); return `${d}/${m}/${y}`; };
  v.innerHTML=`<div class="sec" style="padding-bottom:0"><div class="sec-title"><h2>Histórico</h2></div>
  <div class="stats"><div class="stat"><b>${n}</b><span>tentativas</span></div><div class="stat"><b>${n?Math.round(okc/n*100):0}%</b><span>acerto</span></div><div class="stat"><b>${avg.toFixed(1)}</b><span>nota média</span></div></div>
  <div class="seg" id="hSeg" style="margin-top:14px"><span class="ind"></span><button type="button" data-f="all" class="${H_FILTER==='all'?'on':''}">Tudo</button><button type="button" data-f="ok" class="${H_FILTER==='ok'?'on':''}">Acertos</button><button type="button" data-f="err" class="${H_FILTER==='err'?'on':''}">Para revisar</button></div>
  ${Object.keys(groups).length?Object.entries(groups).map(([k,items])=>`<div class="hgroup"><div class="eyebrow">${label(k)}</div>${items.map((x,i)=>{ const c=x.score>=9?'good':x.score>=6?'mid':'bad'; const t=new Date(x.ts); return `<div class="hitem" data-i="${S.history.indexOf(x)}"><button type="button"><span class="score ${c}">${Number.isInteger(x.score)?x.score:x.score.toFixed(1)}</span><span class="tx"><b>${esc(x.title)}</b><span>${x.kind==='lesson'?'Aula':x.kind==='practice'?'Treino prático':'Exercícios'} · ${esc(MODS[x.day].short)} · ${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}${x.src==='chatgpt'?'<span class="src">Importado</span>':''}</span></span><span class="chev" style="opacity:.5">${IC.next.replace('<svg','<svg width="16" height="16"')}</span></button><div class="body"><div><div class="in">${codeBlock(x.sql)}${x.note?`<div class="item ${c==='good'?'ok':c==='mid'?'tip':'err'}"><div>${esc(x.note)}</div></div>`:''}<button class="btn btn-ghost btn-sm" type="button" data-open="${x.id}" style="justify-self:start">Abrir exercício</button></div></div></div></div>`; }).join('')}</div>`).join(''):`<div class="card" style="margin-top:16px;padding:24px;text-align:center" class="muted">Nada por aqui ainda. Resolva um exercício e ele aparece no histórico.</div>`}</div>`;
  const seg=$('#hSeg',v); placeInd(seg); $$('button',seg).forEach(b=>b.onclick=()=>{ H_FILTER=b.dataset.f; $$('button',seg).forEach(x=>x.classList.toggle('on',x===b)); placeInd(seg); setTimeout(renderHistorico,160); });
  $$('.hitem>button',v).forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
  $$('[data-open]',v).forEach(b=>b.onclick=()=>{ const e=ALL_EX[b.dataset.open]; if(e.kind==='lesson') openLesson(e.day,e.step); else openExercise(e.id); });
}
const TAGS={aspas:['Aspas sem fechar','Antes de executar, conte as aspas: cada texto abre e fecha com \'.'],precedencia:['AND × OR sem parênteses','Sempre que misturar AND e OR, coloque parênteses: (A OR B) AND C.'],operador:['Operadores misturados','IN/NOT IN para listas; >, <, = para comparar. Não combine os dois.'],null:['Comparar com NULL','Use IS NULL / IS NOT NULL, nunca = NULL.'],parenteses:['Parênteses','Cada ( precisa de um ).'],agregacao:['WHERE × HAVING','Filtro sobre SUM/COUNT/AVG vai no HAVING.'],join:['JOIN','Sempre informe o ON e prefixe colunas com o alias.'],resultado:['Resultado diferente','Releia o pedido e confira cada condição com a tabela.'],colunas:['Colunas erradas','Selecione exatamente as colunas pedidas.'],ordem:['Ordenação','Confira ASC/DESC e o desempate do ORDER BY.'],valor:['Texto digitado errado','O valor precisa ser idêntico ao do banco, acentos inclusive.'],limite:['Limites (> × >=)','> exclui o valor; >= inclui; BETWEEN inclui os dois lados.'],sintaxe:['Sintaxe geral','Ordem: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT.'],dialeto:['Dialeto MySQL','LIMIT em vez de TOP; sem FULL JOIN.'],subquery:['Subqueries','Subquery com várias linhas pede IN, não =.'],coluna:['Nome de coluna','Abra Tabelas e confira os nomes exatos.'],tabela:['Nome de tabela','Tabelas: produtos, fornecedores, pedidos_compra, consumo.'],conceito:['Conceitos','Revise a aula do dia antes de seguir.'],requisito:['Comando pedido','Use o comando que o exercício pede.']};
function renderPerfil(){
  const v=$('#v-perfil'); const lv=level(); const st=streak(); const done=Object.values(S.ex).filter(x=>x.done).length; const total=Object.keys(ALL_EX).length;
  const tagc={}; S.history.forEach(x=>(x.tags||[]).forEach(t=>tagc[t]=(tagc[t]||0)+1)); const weak=Object.entries(tagc).sort((a,b)=>b[1]-a[1]).slice(0,4);
  v.innerHTML=`<div class="sec">
  <div class="profile"><span class="slashes">////</span><div class="nm">${esc(firstName()||'Você')}</div><div><small>Nível ${lv.n}</small><div class="lv">${lv.name}</div></div><div class="stack gap4"><div class="bar"><i style="width:${lv.into/lv.need*100}%"></i></div><small>${lv.into}/${lv.need} XP para o próximo nível</small></div></div>
  <div id="cloudCard" style="margin-top:10px">${cloudCardHTML()}</div>
  <div class="card tcard-mini" style="margin-top:10px"><div class="row gap12"><span class="dp-ic">${IC.flag}</span><div style="flex:1;min-width:0"><span class="eyebrow">Sua trilha</span><b>${esc(track().name)}</b><span class="muted">${trackProgress().done} de ${trackProgress().total} atividades · ${trackProgress().pct}%</span></div><button class="btn btn-dark btn-sm" type="button" data-switch>Trocar trilha</button></div><div class="bar"><i style="width:${trackProgress().pct}%"></i></div></div>
  <div class="stats" style="margin-top:10px"><div class="stat"><b>${S.xp}</b><span>XP total</span></div><div class="stat"><b>${st}</b><span>dia${st!==1?'s':''} seguidos</span></div><div class="stat"><b>${done}</b><span>de ${total} feitos</span></div></div>
  <div class="sec-title" style="margin-top:24px"><h2>Domínio por ${track().unit.toLowerCase()}</h2></div>
  <div class="card mastery">${track().mods.map(n=>MODS[n]).map(d=>{ const s=exStats(d.n), p=isLessonDone(d.n)?100:lessonPct(d.n); return `<div class="r" title="${esc(d.title)}"><b>${modPos(d.n)} · ${esc(d.short)}</b><div class="two"><div class="bar"><i style="width:${p}%"></i></div><div class="bar dark"><i style="width:${s.done/s.total*100}%"></i></div></div><span class="muted" style="text-align:right;font-variant-numeric:tabular-nums">${s.done}/${s.total}</span></div>`; }).join('')}<div class="legend"><span><i style="background:var(--accent)"></i>aula</span><span><i style="background:var(--brand)"></i>exercícios</span></div></div>
  <div class="sec-title" style="margin-top:24px"><h2>Pontos de atenção</h2></div>
  <div class="weak">${weak.length?weak.map(([t,c])=>`<div class="w"><b>${(TAGS[t]||[t])[0]}</b><em>${c}×</em><span>${(TAGS[t]||['',''])[1]}</span></div>`).join(''):'<div class="card" style="padding:16px" class="muted">Sem erros registrados. Continue assim.</div>'}</div>
  <div class="sec-title" style="margin-top:24px"><h2>Conquistas</h2><span class="muted" style="font-size:13px">${BADGES.filter(b=>!b.mod||track().mods.includes(b.mod)).filter(b=>S.badges[b.id]).length}/${BADGES.filter(b=>!b.mod||track().mods.includes(b.mod)).length}</span></div>
  <div class="badges">${BADGES.filter(b=>!b.mod||track().mods.includes(b.mod)).map(b=>`<div class="badge ${S.badges[b.id]?'got':''}"><span class="bi">${IC[b.ic]}</span><b>${b.name}</b><span class="muted">${b.desc}</span></div>`).join('')}</div>
  <div class="sec-title" style="margin-top:24px"><h2>Ajustes</h2></div>
  <div class="card" style="padding:16px;display:grid;gap:16px">
   <div class="stack gap8"><div class="eyebrow">Aparência</div><div class="seg" id="thSeg"><span class="ind"></span>${[['system','Sistema'],['light','Claro'],['dark','Escuro']].map(([k,l])=>`<button type="button" data-t="${k}" class="${S.theme===k?'on':''}">${l}</button>`).join('')}</div></div>
   <div class="stack gap8"><div class="eyebrow">Backup do progresso</div><p class="muted" style="font-size:13.5px">O progresso fica salvo neste navegador. Para levar a outro dispositivo, copie o código e cole lá.</p><div class="row gap8" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" type="button" id="bkCopy">Copiar código</button><button class="btn btn-ghost btn-sm" type="button" id="bkImp">Importar código</button></div><div id="bkArea"></div></div>
   <div class="stack gap8"><div class="eyebrow">Recomeçar</div><button class="btn btn-line btn-sm" type="button" id="rst" style="justify-self:start;color:var(--bad)">Apagar progresso</button><div id="rstArea"></div></div>
  </div></div>`;
  bindCloudCard(v);
  $('[data-switch]',v).onclick=()=>openTrackPicker();
  const seg=$('#thSeg',v); placeInd(seg); $$('button',seg).forEach(b=>b.onclick=()=>{ S.theme=b.dataset.t; save(); applyTheme(); $$('button',seg).forEach(x=>x.classList.toggle('on',x===b)); placeInd(seg); });
  $('#bkCopy',v).onclick=async()=>{ const code=btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try{ await navigator.clipboard.writeText(code); toast('Código copiado','check'); }catch(e){ $('#bkArea',v).innerHTML=`<textarea class="plain" id="bkTxt" readonly>${code}</textarea>`; const t=$('#bkTxt',v); t.focus(); t.select(); toast('Selecione e copie o código','check'); } };
  $('#bkImp',v).onclick=()=>{ $('#bkArea',v).innerHTML=`<textarea class="plain" id="bkIn" placeholder="Cole o código aqui"></textarea><button class="btn btn-primary btn-sm" type="button" id="bkGo" style="justify-self:start">Importar</button>`; $('#bkGo',v).onclick=()=>{ try{ const s=JSON.parse(decodeURIComponent(escape(atob($('#bkIn',v).value.trim())))); if(s.v!==1) throw 0; S=s; save(); applyTheme(); refreshViews(); renderChips(); toast('Progresso importado','check'); }catch(e){ toast('Código inválido. Copie de novo, por completo.','x'); } }; };
  $('#rst',v).onclick=()=>{ $('#rstArea',v).innerHTML=`<div class="confirm"><b style="color:var(--bad)">Apagar todo o progresso?</b><span style="font-size:13.5px">XP, histórico e conquistas serão removidos. Você volta para a escolha de trilha.</span><div class="row gap8"><button class="btn btn-sm" type="button" id="rstYes" style="background:var(--bad);color:#fff">Apagar</button><button class="btn btn-ghost btn-sm" type="button" id="rstNo">Cancelar</button></div></div>`; $('#rstNo',v).onclick=()=>$('#rstArea',v).innerHTML=''; $('#rstYes',v).onclick=()=>{ const th=S.theme; S=seedState(); S.theme=th; save(); refreshViews(); renderChips(); toast('Progresso reiniciado','check'); EX_DAY=null; openTrackPicker(true); }; };
}
const RENDER={trilha:renderTrilha,exercicios:renderExercicios,historico:renderHistorico,perfil:renderPerfil};
function refreshViews(){ RENDER[VIEW](); }
function go(v, keepScroll){
  VIEW=v; $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v)); $$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.v===v));
  const on=$(`.tab[data-v="${v}"]`), ind=$('#tabInd'); ind.style.width=on.offsetWidth+'px'; ind.style.transform=`translateX(${on.offsetLeft-6}px)`;
  RENDER[v](); if(!keepScroll) window.scrollTo({top:0,behavior:'instant'});
  try{ history.replaceState(null,'','#'+v); }catch(e){}
}
$$('.tab').forEach(t=>t.onclick=()=>go(t.dataset.v));
window.addEventListener('hashchange',()=>{ const v=(location.hash||'').slice(1); if(SQL && RENDER[v] && v!==VIEW) go(v); });
window.addEventListener('scroll',()=>$('#top').classList.toggle('scrolled',scrollY>4),{passive:true});
window.addEventListener('resize',()=>{ const on=$('.tab.on'); if(on){ const ind=$('#tabInd'); ind.style.width=on.offsetWidth+'px'; ind.style.transform=`translateX(${on.offsetLeft-6}px)`; } $$('.view.on .seg').forEach(placeInd); });

/* Exercício em tela "push" */
function openExercise(id){
  const ex=ALL_EX[id]; if(ex.kind==='lesson') return openLesson(ex.day, ex.step);
  const practice=ex.kind==='practice', pre=practice?'Treino · ':'';
  const p=$('#push'); const list=(practice?PRACTICE:EXS)[ex.day]; const i=list.indexOf(ex);
  p.innerHTML=`<div class="navbar"><div class="wrap wide"><button class="back" type="button" data-back>${IC.back}${practice?'Treino prático':'Exercícios'}</button><div class="ttl">${pre}${esc(modLabel(ex.day))} · ${ex.n} de ${list.length}</div><button class="iconbtn" type="button" data-prev aria-label="Anterior" ${i===0?'disabled style="opacity:.35"':''}>${IC.back}</button><button class="iconbtn" type="button" data-next aria-label="Próximo" ${i===list.length-1?'disabled style="opacity:.35"':''}>${IC.next}</button></div></div><div class="wrap wide"><div class="ex" id="pushEx"></div><div id="pushNext"></div></div>`;
  const host=$('#pushEx',p);
  const showNext=()=>{ const nb=$('#pushNext',p); if(i<list.length-1) nb.innerHTML=`<button class="btn btn-primary btn-block" type="button" style="margin-bottom:24px">Próximo exercício ${IC.next.replace('<svg','<svg width="18" height="18"')}</button>`, $('button',nb).onclick=()=>openExercise(list[i+1].id); else nb.innerHTML=`<button class="btn btn-dark btn-block" type="button" style="margin-bottom:24px">Voltar para a lista</button>`, $('button',nb).onclick=closePush; };
  renderExercise(host, ex, {badge:`<span class="pill">${pre}${esc(modLabel(ex.day))} · Ex. ${ex.n}</span>`, onDone:showNext});
  if(S.ex[ex.id]&&S.ex[ex.id].done) showNext();
  $('[data-back]',p).onclick=closePush;
  const pv=$('[data-prev]',p), nv=$('[data-next]',p); if(i>0) pv.onclick=()=>openExercise(list[i-1].id); if(i<list.length-1) nv.onclick=()=>openExercise(list[i+1].id);
  if(!p.classList.contains('on')){ p.classList.add('on'); p.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
  p.scrollTo({top:0});
}
function closePush(){ const p=$('#push'); p.classList.remove('on'); p.setAttribute('aria-hidden','true'); document.body.style.overflow=''; refreshViews(); }

