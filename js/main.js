/* Autoteste das soluções (console: __selftest()) */
window.__selftest=()=>{ const r=[]; Object.values(ALL_EX).forEach(e=>{ if(e.type==='quiz') return; const x=runSQL(e.sol, e.check); if(!x.ok) r.push([e.id,'ERRO',x.error]); else if(!x.rows.length) r.push([e.id,'VAZIO']); else { const g=grade(e,e.sol); if(!g.done||g.score<10) r.push([e.id,'NOTA',g.score,g.items.map(i=>i.title)]); } if(e.start){ const g=grade(e,e.start); if(g.done) r.push([e.id,'START PASSA']); } });
  LESSONS && Object.values(LESSONS).flat().forEach(s=>{ if(s.code){ const x=runSQL(s.code); if(!x.ok) r.push(['teach:'+s.title,'ERRO',x.error]); } }); return r; };

/* Boot */
(async()=>{
  renderChips();
  try{ await initEngine(); }
  catch(e){ $('#splashMsg').innerHTML='Não foi possível carregar o motor SQL. Verifique sua conexão com a internet e recarregue a página.'; return; }
  const hv=(location.hash||'').slice(1); go(RENDER[hv]?hv:'trilha');
  $('#splash').classList.add('off'); setTimeout(()=>$('#splash').remove(),600);
  checkBadges(); save();
  const synced=new Promise(r=>{ CLOUD.firstSync=r; });
  initCloud();
  if(!S.track){ await Promise.race([synced, new Promise(r=>setTimeout(r,2500))]); if(!S.track) openTrackPicker(true); }
})();
