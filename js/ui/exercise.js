/* ============================================================
   COMPONENTE DE EXERCÍCIO (usado na Trilha e em Exercícios)
   ============================================================ */
const LV={1:'Fácil',2:'Intermediário',3:'Avançado'};
function tablesIn(sql){ const s=new Set(); (sql.match(/\b(?:FROM|JOIN|UPDATE|INTO|REFERENCES|TABLE|ON)\s+([a-z_]+)/gi)||[]).forEach(m=>{ const n=m.split(/\s+/).pop().toLowerCase(); if(TABLES.some(t=>t.name===n)) s.add(n); }); return [...s]; }
function quizSQL(ex){ const m=(ex.q||'').match(/<pre class="code">([\s\S]*?)<\/pre>/); return m? m[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&') : null; }
function tablesForQuiz(ex){ const txt=(ex.q||'').replace(/<[^>]+>/g,' '); return TABLES.map(t=>t.name).filter(n=>new RegExp('\\b'+n+'\\b').test(txt)); }
function dataPanel(tables, onPick){
  if(!tables.length) return null;
  S.ui=S.ui||{}; const open=S.ui.dataOpen!==false; let cur=tables[0];
  const el=h(`<div class="dpanel${open?' open':''}">
    <div class="dp-head"><button type="button" class="dp-toggle" aria-expanded="${open}"><span class="dp-ic">${IC.table}</span><span class="dp-tt"><b>Dados ${tables.length>1?'das tabelas':'da tabela'}</b><small>${tables.join(' · ')}</small></span><span class="chev">${IC.next}</span></button><button type="button" class="dp-all">Ver todas</button></div>
    <div class="dp-body"><div><div class="dp-in">
      ${tables.length>1?`<div class="mini-seg">${tables.map((t,i)=>`<button type="button" data-t="${t}" class="${i?'':'on'}">${t}</button>`).join('')}</div>`:''}
      <div class="dp-desc"></div><div class="dp-table"></div><div class="dp-cols"></div>
    </div></div></div></div>`);
  const show=t=>{ cur=t; const T=TABLES.find(x=>x.name===t);
    $('.dp-desc',el).innerHTML=`<b>${t}</b> · ${esc(T.desc)}`;
    $('.dp-table',el).innerHTML=tableHTML(runSQL(`SELECT * FROM ${t};`),{cap:`Todos os dados de ${t}`});
    $('.dp-cols',el).innerHTML=`<span class="dp-lbl">${onPick?'Toque numa coluna para inserir no editor':'Colunas'}</span>`+T.cols.map(c=>`<button type="button" class="colchip" data-c="${c[0]}"><code>${c[0]}</code><small>${esc(c[1])}</small></button>`).join('');
    $$('.colchip',el).forEach(b=>b.onclick=()=>{ if(onPick){ onPick(b.dataset.c); b.classList.toggle('pop',false); void b.offsetWidth; b.classList.toggle('pop',true); } });
  };
  show(cur);
  $$('.mini-seg button',el).forEach(b=>b.onclick=()=>{ $$('.mini-seg button',el).forEach(x=>x.classList.toggle('on',x===b)); show(b.dataset.t); });
  $('.dp-toggle',el).onclick=()=>{ const o=el.classList.toggle('open'); $('.dp-toggle',el).setAttribute('aria-expanded',o); S.ui.dataOpen=o; save(); };
  $('.dp-all',el).onclick=()=>openTables(cur);
  return el;
}
function renderExercise(host, ex, opt={}){
  host.innerHTML='';
  const st=S.ex[ex.id];
  const head=h(`<div class="stack gap8 ex-top"><div class="ex-head">${opt.badge||''}<span class="pill l${ex.lvl||1}">${LV[ex.lvl||1]}</span>${ex.type==='fix'?'<span class="pill rosa">Encontre o erro</span>':''}${ex.type==='quiz'?'<span class="pill rosa">Teste</span>':''}${st&&st.done?`<span class="pill l1">${IC.check.replace('<svg','<svg width="12" height="12"')} Feito · ${st.best}/10</span>`:''}</div><h2>${esc(ex.t)}</h2></div>`);
  host.appendChild(head);
  const cols=h('<div class="ex-cols"><div class="ex-left"></div><div class="ex-right"></div></div>'); host.appendChild(cols);
  const colL=$('.ex-left',cols), colR=$('.ex-right',cols);
  if(ex.type==='quiz') return renderQuiz(colL, colR, ex, opt);
  const reqs = (ex.req||[]).filter(r=>!/[\\(]/.test(r)).map(r=>r.split('|')[0]);
  const prompt=h(`<div class="card prompt"><div class="eyebrow">Pedido do gestor</div><div>${ex.p}</div>${reqs.length?`<div class="reqs">Use: ${reqs.map(r=>`<code>${esc(r)}</code>`).join(' ')}</div>`:''}</div>`);
  colL.appendChild(prompt);
  let ed=null;
  const dp=dataPanel(tablesIn(ex.sol), c=>ed&&ed.insCol(c)); if(dp) colL.appendChild(dp);
  const initial = S.drafts[ex.id]!=null ? S.drafts[ex.id] : (ex.start || (st&&st.last) || '');
  const out=h('<div class="stack gap12"></div>');
  ed=makeEditor(ex.id, initial, MODS[ex.day].kw, ()=>verify());
  colR.appendChild(h(`<div class="eyebrow">${ex.type==='fix'?'Corrija a consulta abaixo':'Sua consulta'}</div>`));
  colR.appendChild(ed.el);
  const acts=h(`<div class="actions"><button class="btn btn-ghost btn-sm" type="button" data-a="run">${IC.play.replace('<svg','<svg width="14" height="14"')} Testar</button><button class="btn btn-ghost btn-sm" type="button" data-a="hint">${IC.bulb.replace('<svg','<svg width="15" height="15"')} Dica</button>${ex.start?'<button class="btn btn-ghost btn-sm" type="button" data-a="reset">Restaurar</button>':'<button class="btn btn-ghost btn-sm" type="button" data-a="clear">Limpar</button>'}<span class="grow"></span><button class="btn btn-primary" type="button" data-a="check">Verificar</button></div>`);
  colR.appendChild(acts); colR.appendChild(h('<p class="muted kbd-tip"><b>Testar</b> mostra o resultado sem valer nota · <b>Verificar</b> corrige · Ctrl + Enter</p>')); colR.appendChild(out);
  let hintEl=null;
  $('[data-a=run]',acts).onclick=()=>{ const r=runSQL(ed.get(), ex.check); out.innerHTML=''; out.appendChild(h(`<div>${r.ok?tableHTML(r,{cap:ex.check?'Como a tabela ficou (teste, sem nota)':'Teste (sem nota)'}):`<div class="err-box">${esc(r.error==='EMPTY'?'Escreva uma consulta primeiro.':r.error)}</div>`}</div>`)); };
  $('[data-a=hint]',acts).onclick=()=>{ if(hintEl){hintEl.remove();hintEl=null;return;} hintEl=h(`<div class="hint"><b>Dica:</b> ${ex.hint||'Releia o pedido e liste as condições uma a uma.'}</div>`); acts.after(hintEl); };
  if(ex.start) $('[data-a=reset]',acts).onclick=()=>ed.set(ex.start); else $('[data-a=clear]',acts).onclick=()=>{ ed.set(''); ed.focus(); };
  function verify(){
    const sql=ed.get(); if(!sql.trim()){ toast('Escreva sua consulta antes de verificar','warn'); ed.focus(); return; }
    const g=grade(ex,sql);
    g.note = g.items.filter(i=>i.k==='err').map(i=>i.title).join(' · ') || (g.status==='correct'?'Correto.':'');
    const gained=record(ex,sql,g);
    out.innerHTML=''; out.appendChild(renderFeedback(ex,sql,g,gained));
    if(g.done){ if(gained) confetti(28); opt.onDone&&opt.onDone(g); }
    else opt.onFail&&opt.onFail(g);
    setTimeout(()=>out.firstElementChild&&out.firstElementChild.scrollIntoView({behavior:'smooth',block:'start'}),60);
    renderChips(); refreshViews();
  }
  $('[data-a=check]',acts).onclick=verify;
  return {verify};
}
const INTROS = {
  correct10:['Excelente! Sua consulta está perfeita.','Muito bem! Você resolveu sem ajuda.','Perfeito. É exatamente isso que o gestor pediu.'],
  correct:['O resultado está certo, mas dá para melhorar um detalhe.'],
  'syntax-ok':['Muito bom! Você entendeu a lógica. Temos apenas um pequeno erro de sintaxe.'],
  almost:['Você chegou perto. A ideia está certa, mas um conceito precisa de ajuste.'],
  wrong:['Boa tentativa. A consulta roda, mas o resultado não bate com o pedido do gestor.'],
  error:['O MySQL não conseguiria executar essa consulta. Vamos ver por quê.'],
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function renderFeedback(ex, sql, g, gained){
  const vClass = g.status==='correct'||g.status==='syntax-ok' ? 'good' : g.status==='almost'||(g.status==='wrong'&&g.score>=4) ? 'mid' : 'bad';
  const vTitle = g.status==='correct' ? (g.score===10?'Correto! 10/10':`Correto · ${g.score}/10`) : g.status==='syntax-ok' ? `Lógica correta · ${g.score}/10` : g.status==='almost' ? `Quase lá · ${g.score}/10` : g.status==='wrong' ? `Ainda não · ${g.score}/10` : 'Não executou';
  const vSub = g.status==='correct' ? (gained?`+${gained} XP`:'Exercício já concluído antes') : g.status==='syntax-ok' ? (gained?`Conta como concluído · +${gained} XP`:'Corrija a sintaxe para fechar com 10') : 'Ajuste e verifique de novo';
  const intro = pick(INTROS[g.status==='correct'&&g.score===10?'correct10':g.status]);
  const errs=g.items.filter(i=>i.k==='err'), tips=g.items.filter(i=>i.k==='tip');
  let n=0; const sec=(title,body)=>`<div class="t-sec"><h4><em>${++n}.</em>${title}</h4>${body}</div>`;
  const itemHTML=i=>`<div class="item ${i.k}"><b>${i.title}</b>${i.html?`<div>${i.html}</div>`:''}</div>`;
  let html=`<div class="teacher"><div class="t-head"><div class="avatar">SQ</div><div><b>Professor SQLingo</b><span>${esc(intro)}</span></div></div>
  <div class="verdict ${vClass}"><div class="vi">${vClass==='good'?IC.check:vClass==='mid'?IC.warn:IC.x}</div><div><strong>${vTitle}</strong><span>${vSub}</span></div></div>`;
  html+=sec('Sua consulta', codeBlock(sql.trim()||'(vazia)'));
  if(errs.length) html+=sec(g.status==='syntax-ok'?'Onde está o erro?':'Onde você errou', errs.map(itemHTML).join(''));
  else if(g.status==='correct') html+=sec('Entendendo sua consulta', `<div class="item ok">${ex.ex||'Cada cláusula fez exatamente o que o pedido exigia.'}</div>`);
  if(g.fixed) html+=sec('Consulta corrigida', codeBlock(g.fixed.sql.trim()) + (g.status==='almost'?'<p class="muted" style="font-size:13px">Reescreva com a correção e verifique de novo para concluir.</p>':''));
  else if(g.status==='correct' && g.score<10) html+=sec('Versão recomendada', codeBlock(ex.sol));
  else if(!g.done) html+=sec('Consulta corrigida', `<div class="reveal"><p class="muted" style="font-size:13.5px">Tente mais uma vez antes de olhar. Se travar, a solução está aqui.</p><button class="btn btn-line btn-sm" type="button" data-reveal style="justify-self:start">Mostrar solução</button><div hidden data-sol>${codeBlock(ex.sol)}<div class="item ok" style="margin-top:8px">${ex.ex||''}</div></div></div>`);
  // Resultado
  const e=g.exp; let resHTML='';
  if(g.done || !g.user.ok){ resHTML = tableHTML(e,{cap:'Resultado esperado'}); }
  else { const mu={}, me={}; if(g.cmp&&g.cmp.reason==='rows'){ g.cmp.extra.forEach(i=>mu[i]='extra'); g.cmp.missing.forEach(i=>me[i]='missing'); }
    resHTML = `<div class="row gap8" style="justify-content:space-between;flex-wrap:wrap"><div class="mini-seg" data-rs><button class="on" type="button" data-k="u">Seu resultado</button><button type="button" data-k="e">Esperado</button></div><div class="legend"><span><i style="background:var(--bad)"></i>sobrando</span><span><i style="background:var(--ok)"></i>faltando</span></div></div><div data-pane="u">${tableHTML(g.user,{mark:mu,cap:'Seu resultado'})}</div><div data-pane="e" hidden>${tableHTML(e,{mark:me,cap:'Resultado esperado'})}</div>`; }
  html+=sec(g.done?'Resultado esperado':'Comparando resultados', resHTML);
  if(tips.length || ex.tip) html+=sec('Dica profissional', tips.map(itemHTML).join('') + (ex.tip&&g.done?`<div class="item tip"><div>${ex.tip}</div></div>`:''));
  html+='</div>';
  const el=h(html);
  const rv=$('[data-reveal]',el); if(rv) rv.onclick=()=>{ $('[data-sol]',el).hidden=false; rv.remove(); const st=S.ex[ex.id]; if(st){st.seen=true;save();} };
  const rs=$('[data-rs]',el); if(rs) $$('button',rs).forEach(b=>b.onclick=()=>{ $$('button',rs).forEach(x=>x.classList.toggle('on',x===b)); $$('[data-pane]',el).forEach(p=>p.hidden=p.dataset.pane!==b.dataset.k); });
  return el;
}
function renderQuiz(colL, colR, ex, opt){
  const st=S.ex[ex.id]; const code=quizSQL(ex);
  const prompt=h(`<div class="card prompt"><div class="eyebrow">Pergunta</div><div>${ex.q}</div></div>`);
  $$('pre.code',prompt).forEach(p=>p.innerHTML=hl(p.textContent));
  colL.appendChild(prompt);
  const dp=dataPanel(tablesForQuiz(ex)); if(dp) colL.appendChild(dp);
  const q=h(`<div class="stack gap12"><div class="eyebrow">Escolha uma resposta</div><div class="opts">${ex.opts.map((o,i)=>`<button class="opt" type="button" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div><div data-fb></div><div data-run hidden>${code?`<button class="btn btn-ghost btn-sm" type="button" data-runq>${IC.play.replace('<svg','<svg width="14" height="14"')} Executar a consulta para conferir</button><div data-qout style="margin-top:10px"></div>`:''}</div></div>`);
  colR.appendChild(q); let locked=!!(st&&st.done);
  const showRun=()=>{ if(!code) return; $('[data-run]',q).hidden=false; $('[data-runq]',q).onclick=()=>{ const x=runSQL(code); $('[data-qout]',q).innerHTML=x.ok?tableHTML(x,{cap:'Resultado da consulta'}):`<div class="err-box">${esc(x.error)}</div>`; }; };
  if(locked){ $(`.opt[data-i="${ex.a}"]`,q).classList.add('right'); $('[data-fb]',q).innerHTML=`<div class="item ok"><b>Resposta: ${esc(ex.opts[ex.a])}</b><div>${ex.ex}</div></div>`; showRun(); }
  $$('.opt',q).forEach(b=>b.onclick=()=>{ if(locked) return; const i=+b.dataset.i; const ok=i===ex.a;
    const g={status:ok?'correct':'wrong',score:ok?10:0,done:ok,tags:ok?[]:['conceito'],note:ok?'Acertou.':'Escolheu: '+ex.opts[i]};
    const gained=record(ex,'Resposta: '+ex.opts[i],g);
    $$('.opt',q).forEach(x=>x.classList.toggle('wrong',false)||x.classList.toggle('right',false));
    if(ok){ b.classList.add('right'); locked=true; $('[data-fb]',q).innerHTML=`<div class="verdict good" style="animation:rise .5s var(--ios)"><div class="vi">${IC.check}</div><div><strong>Correto!${gained?' +'+gained+' XP':''}</strong><span>${ex.ex}</span></div></div>`; if(gained) confetti(24); showRun(); opt.onDone&&opt.onDone(g); }
    else { b.classList.add('wrong'); const tries=(S.ex[ex.id]||{}).attempts||1; $('[data-fb]',q).innerHTML=`<div class="verdict bad" style="animation:rise .5s var(--ios)"><div class="vi">${IC.x}</div><div><strong>Não é essa</strong><span>${dp?'Confira linha a linha nos dados da tabela e tente outra opção.':'Pense de novo e tente outra opção.'}${tries>=2&&code?' Agora você também pode executar a consulta para ver o resultado.':''}</span></div></div>`; if(tries>=2) showRun(); }
    renderChips(); refreshViews(); });
}

