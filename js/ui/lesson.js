/* Aula (tela cheia que sobe) */
let L={day:1,pos:0};
function openLesson(day, pos){
  const el=$('#lesson'); const saved=S.lessons[day]; L.day=day; L.pos = pos!=null?pos: saved? (saved.complete?0:saved.pos) : 0;
  el.innerHTML=`<div class="l-top"><div class="wrap"><button class="iconbtn" type="button" data-close aria-label="Fechar aula">${IC.x}</button><div class="bar"><i id="lBar" style="width:0"></i></div><span class="cnt" id="lCnt"></span></div></div><div class="l-body" id="lBody"><div class="wrap" id="lWrap"></div></div><div class="l-foot"><div class="wrap"><button class="btn btn-ghost" type="button" id="lPrev" aria-label="Voltar">${IC.back.replace('<svg','<svg width="20" height="20"')}</button><button class="btn btn-ghost" type="button" id="lSkip">Pular</button><button class="btn btn-primary" type="button" id="lNext" style="flex:1">Continuar</button></div></div>`;
  el.classList.add('on'); el.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
  $('[data-close]',el).onclick=closeLesson;
  $('#lPrev',el).onclick=()=>{ if(L.pos>0){ L.pos--; renderStep(true); } };
  $('#lSkip',el).onclick=()=>advance();
  $('#lNext',el).onclick=()=>advance();
  renderStep();
}
function closeLesson(){ const el=$('#lesson'); el.classList.remove('on'); el.setAttribute('aria-hidden','true'); document.body.style.overflow=''; refreshViews(); }
function stepId(s){ return s.t==='ex'?s.ex.id:s.t==='quiz'?s.id:null; }
function renderStep(back){
  const steps=LESSONS[L.day], s=steps[L.pos], w=$('#lWrap'), d=MODS[L.day];
  S.lessons[L.day]=Object.assign(S.lessons[L.day]||{}, {pos:Math.max(L.pos,(S.lessons[L.day]&&S.lessons[L.day].pos)||0)}); save();
  $('#lBar').style.width=((L.pos+1)/steps.length*100)+'%'; $('#lCnt').textContent=`${L.pos+1}/${steps.length}`;
  $('#lPrev').disabled=L.pos===0;
  [w, $('#lesson .l-top .wrap'), $('#lesson .l-foot .wrap')].forEach(x=>x&&x.classList.toggle('wide', s.t!=='teach'));
  const step=h(`<div class="l-step${back?' back':''}"></div>`); w.innerHTML=''; w.appendChild(step);
  const next=$('#lNext'), skip=$('#lSkip');
  if(s.t==='teach'){
    step.innerHTML=`<div class="teach"><div class="ex-badge">${IC.book.replace('<svg','<svg width="15" height="15"')} ${esc(modLabel(L.day))} · ${esc(d.title)}</div><h2>${esc(s.title)}</h2><div class="body">${s.body}</div>${s.code?`<div class="stack gap8">${codeBlock(s.code)}<div class="row gap8"><button class="btn btn-dark btn-sm" type="button" data-run>${IC.play.replace('<svg','<svg width="14" height="14"')} Executar exemplo</button><button class="btn btn-ghost btn-sm" type="button" data-tables>${IC.table.replace('<svg','<svg width="15" height="15"')} Tabelas</button></div><div data-out></div></div>`:''}</div>`;
    if(s.code){ $('[data-run]',step).onclick=()=>{ const r=runSQL(s.code); $('[data-out]',step).innerHTML=r.ok?tableHTML(r,{cap:'Resultado do exemplo'}):`<div class="err-box">${esc(r.error)}</div>`; }; $('[data-tables]',step).onclick=()=>openTables(); }
    skip.hidden=true; next.disabled=false; next.textContent= L.pos===steps.length-1?'Concluir aula':'Continuar';
  } else {
    const ex = s.t==='ex'?s.ex:s.q_; const id=stepId(s);
    const done=()=>{ next.disabled=false; next.textContent= L.pos===steps.length-1?'Concluir aula':'Continuar'; skip.hidden=true; };
    renderExercise(step, ex, {badge:`<span class="ex-badge">${IC.target.replace('<svg','<svg width="15" height="15"')} Desafio</span>`, onDone:done});
    if(S.ex[id]&&S.ex[id].done) done(); else { next.disabled=true; next.textContent='Resolva para continuar'; skip.hidden=false; }
  }
  $('#lBody').scrollTo({top:0});
}
function advance(){
  const steps=LESSONS[L.day];
  if(L.pos<steps.length-1){ L.pos++; renderStep(); return; }
  const pending=lessonTasks(L.day).filter(([s])=>!(S.ex[stepId(s)]&&S.ex[stepId(s)].done));
  if(pending.length){ toast(`Faltam ${pending.length} desafio${pending.length>1?'s':''} para concluir a aula`,'target'); L.pos=pending[0][1]; renderStep(); return; }
  const first=!S.lessons[L.day].complete; S.lessons[L.day].complete=true; S.lessons[L.day].pos=steps.length-1;
  if(first){ addXp(30); checkBadges(); } save();
  celebrate(L.day, first);
}
function celebrate(day, first){
  const c=$('#celebrate'); const s2=exStats(day); const d=MODS[day]; const T=track(); const i=T.mods.indexOf(day); const nxt=i>=0&&i<T.mods.length-1?T.mods[i+1]:null; const tp=trackProgress();
  c.innerHTML=`<div class="in"><div class="script">muito bem</div><h2>Aula<br>concluída</h2><p style="opacity:.8">${esc(modLabel(day))} · ${esc(d.title)}</p><div class="xp"><div><b>${first?'+30':'✓'}</b><span>${first?'XP bônus':'revisado'}</span></div><div><b>${tp.pct}%</b><span>da trilha</span></div><div><b>${s2.done}/${s2.total}</b><span>exercícios</span></div></div><p style="opacity:.75;font-size:14px">Agora faça pelo menos ${Math.ceil(s2.total/2)} exercícios desta ${T.unit.toLowerCase()} para fixar.</p><div class="stack gap8" style="width:100%;margin-top:4px"><button class="btn btn-primary btn-block" type="button" data-c="ex">Treinar os exercícios</button>${nxt?`<button class="btn btn-block" type="button" data-c="next" style="background:rgba(240,229,219,.12);color:var(--on-brand)">Pular para ${esc(modLabel(nxt))}: ${esc(MODS[nxt].title)}</button>`:''}<button class="btn btn-block" type="button" data-c="close" style="color:var(--on-brand);opacity:.8">Voltar à trilha</button></div></div>`;
  c.classList.add('on'); confetti(80);
  const off=()=>c.classList.remove('on');
  $('[data-c=ex]',c).onclick=()=>{ off(); closeLesson(); EX_DAY=day; EX_MODE='trilha'; go('exercicios'); };
  const nb=$('[data-c=next]',c); if(nb) nb.onclick=()=>{ off(); openLesson(nxt,0); };
  $('[data-c=close]',c).onclick=()=>{ off(); closeLesson(); go('trilha'); };
}
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ if($('#celebrate').classList.contains('on')) return; if($('.sheet')) return; if($('#lesson').classList.contains('on')) closeLesson(); else if($('#push').classList.contains('on')) closePush(); } });

