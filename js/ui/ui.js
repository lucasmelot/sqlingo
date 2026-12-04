/* ============================================================
   UI HELPERS
   ============================================================ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function h(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; }
const IC = {
 flame:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.2-.6 5-2 6.6C8.6 10.2 7 12 7 14.6A5 5 0 0 0 12 20a5 5 0 0 0 5-5.2c0-2.3-1.2-3.8-2.2-5 .1 1.6-.4 2.6-1.3 3.2.3-3.6-.6-7.6-1.5-11Z"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5Z"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5-13-7.5Z"/></svg>',
 table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 10v10"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/></svg>',
 flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/></svg>',
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7Z"/></svg>',
 google:'<svg viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12Z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg>',
};
function toast(msg, icon='star'){ const t=$('#toast'); t.innerHTML=`<span class="ti">${IC[icon]||IC.star}</span><span>${esc(msg)}</span>`; t.classList.add('on'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('on'),2400); }
function confetti(n=46){ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c=h('<div class="confetti"></div>'); const cols=['#FC75B4','#474329','#E8C98F','#A9C98A','#F0E5DB','#2A2818'];
  for(let i=0;i<n;i++){ const s=document.createElement('i'); const ang=Math.random()*Math.PI*2, dist=140+Math.random()*260; s.style.setProperty('--x',Math.cos(ang)*dist+'px'); s.style.setProperty('--y',(Math.sin(ang)*dist+200)+'px'); s.style.setProperty('--r',(Math.random()*720-360)+'deg'); s.style.background=cols[i%cols.length]; s.style.animationDelay=(Math.random()*.15)+'s'; c.appendChild(s); }
  document.body.appendChild(c); setTimeout(()=>c.remove(),1600); }

/* Realce de sintaxe */
const KW=new Set('SELECT FROM WHERE AND OR NOT IN IS NULL LIKE BETWEEN ORDER BY GROUP HAVING LIMIT OFFSET DISTINCT AS ON JOIN INNER LEFT RIGHT FULL OUTER CROSS UNION ALL CASE WHEN THEN ELSE END WITH ASC DESC INTERVAL DAY MONTH YEAR WEEK CREATE VIEW INSERT INTO VALUES UPDATE SET DELETE EXISTS OVER PARTITION TRUE FALSE TOP USING'.split(' '));
const FN=new Set('COUNT SUM AVG MIN MAX ROUND UPPER LOWER TRIM CONCAT COALESCE IFNULL CAST CONVERT DATEDIFF CURDATE NOW DATE_FORMAT DATE_ADD DATE_SUB CHAR_LENGTH LENGTH SUBSTRING SUBSTR REPLACE RANK ROW_NUMBER DENSE_RANK LAG LEAD IF NULLIF ABS TIMESTAMPDIFF DATE'.split(' '));
function hl(code){ let out='', m; const re=/(--[^\n]*)|('(?:[^']|'')*'?)|("(?:[^"]|"")*"?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)/g; let last=0;
  while((m=re.exec(code))){ out+=esc(code.slice(last,m.index)); const v=m[0];
    if(m[1]) out+=`<span class="tk-c">${esc(v)}</span>`; else if(m[2]||m[3]) out+=`<span class="tk-s">${esc(v)}</span>`; else if(m[4]) out+=`<span class="tk-n">${v}</span>`;
    else { const U=v.toUpperCase(); const nx=code.slice(re.lastIndex).match(/^\s*\(/); if(FN.has(U)&&nx) out+=`<span class="tk-f">${esc(v)}</span>`; else if(KW.has(U)||(FN.has(U)&&['MONTH','YEAR','DAY'].includes(U))) out+=`<span class="tk-k">${esc(v)}</span>`; else out+=esc(v); }
    last=re.lastIndex; }
  return out+esc(code.slice(last)); }
const codeBlock = s => `<pre class="code">${hl(s)}</pre>`;
function fmt(v){ if(v==null) return '<td class="null">NULL</td>'; if(typeof v==='number') return `<td>${Number.isInteger(v)?v:+v.toFixed(2)}</td>`; return `<td>${esc(v)}</td>`; }
function tableHTML(res, opt={}){ const mark=opt.mark||{}, cls=opt.cls||'';
  if(!res.columns.length) return `<div class="res"><div class="empty">${res.noResult?'Comando executado. Nenhum resultado de SELECT para exibir.':'Nenhuma coluna.'}</div></div>`;
  const rows = res.rows.slice(0,200).map((r,i)=>`<tr class="${mark[i]||''}">${r.map(fmt).join('')}</tr>`).join('');
  return `<div class="res ${cls}"><div class="res-cap"><span>${opt.cap||'Resultado'}</span><span>${res.rows.length} linha${res.rows.length!==1?'s':''}${res.ms!=null?' · '+Math.max(1,Math.round(res.ms))+' ms':''}</span></div><div class="tscroll"><table><thead><tr>${res.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${res.columns.length}" class="null">Nenhuma linha</td></tr>`}</tbody></table></div></div>`; }

/* Editor com destaque de sintaxe */
function makeEditor(id, initial, kw, onSubmit){
  const w=h(`<div class="stack gap8"><div class="editor"><span class="ed-label">MySQL</span><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-ta" id="ed-${id}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="Escreva sua consulta aqui…  (Ctrl + Enter verifica)" aria-label="Editor SQL"></textarea></div><div class="kbar" role="toolbar" aria-label="Atalhos de SQL"></div></div>`);
  const ta=$('textarea',w), pre=$('pre',w), kb=$('.kbar',w);
  const sync=()=>{ pre.innerHTML=hl(ta.value)+'\n'; ta.style.height='auto'; ta.style.height=Math.max(132,ta.scrollHeight)+'px'; S.drafts[id]=ta.value; saveSoon(); };
  ta.value=initial||''; requestAnimationFrame(sync);
  ta.addEventListener('input',sync);
  ta.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){ e.preventDefault(); onSubmit&&onSubmit(); return; }
    if(e.key==='Tab'&&!e.shiftKey){ e.preventDefault(); ins('  '); }
  });
  function ins(txt){ const s=ta.selectionStart, e=ta.selectionEnd; const c=txt.indexOf('|'); const clean=txt.replace('|',''); ta.setRangeText(clean,s,e,'end'); if(c>=0){ ta.selectionStart=ta.selectionEnd=s+c; } ta.focus(); sync(); }
  (kw||[]).forEach(k=>{ const b=document.createElement('button'); b.type='button'; b.textContent=k.replace('|','').trim()||k; b.onclick=()=>ins(k); kb.appendChild(b); });
  function insCol(c){ // insere coluna com vírgula/espaço conforme o contexto
    const before=ta.value.slice(0,ta.selectionStart), t=before.replace(/\s+$/,'');
    const clauses=[...t.toUpperCase().matchAll(/\b(SELECT|FROM|WHERE|GROUP\s+BY|ORDER\s+BY|HAVING|ON|JOIN|SET)\b/g)];
    const ctx=clauses.length?clauses[clauses.length-1][1].replace(/\s+/g,' '):'';
    const last=(t.match(/([A-Za-z_][\w.]*|\)|\*|\d+)$/)||[])[1]||'';
    const isKw=/^(SELECT|DISTINCT|BY|WHERE|AND|OR|NOT|ON|FROM|JOIN|HAVING|CASE|WHEN|THEN|ELSE|AS|IN|LIKE|BETWEEN|IS|SET)$/i.test(last);
    let pre = (before && !/[\s(]$/.test(before)) ? ' ' : '';
    if(['SELECT','GROUP BY','ORDER BY'].includes(ctx) && last && !isKw && !/[,(]$/.test(t)) pre = ', ';
    if(pre===', ' && /\s$/.test(before)){ ta.setRangeText('',t.length,ta.selectionStart,'end'); }
    ins(pre+c+' ');
  }
  return {el:w, ins, insCol, get:()=>ta.value, set:v=>{ta.value=v;sync();}, focus:()=>ta.focus()};
}
let _st; function saveSoon(){ clearTimeout(_st); _st=setTimeout(save,500); }

/* Sheet (painel inferior estilo iOS) */
function openSheet(html, onMount){
  const bd=h('<div class="backdrop"></div>'), sh=h(`<div class="sheet" role="dialog" aria-modal="true"><div class="grab"><i></i></div><div class="sc"><div class="inner">${html}</div></div></div>`);
  document.body.append(bd,sh); requestAnimationFrame(()=>{bd.classList.add('on');sh.classList.add('on');});
  const close=()=>{ bd.classList.remove('on'); sh.classList.remove('on'); sh.style.transform=''; setTimeout(()=>{bd.remove();sh.remove();},550); document.removeEventListener('keydown',esc_); };
  const esc_=e=>{ if(e.key==='Escape') close(); }; document.addEventListener('keydown',esc_);
  bd.onclick=close;
  const g=$('.grab',sh); let y0=null, dy=0;
  g.addEventListener('pointerdown',e=>{ y0=e.clientY; dy=0; sh.classList.add('drag'); g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove',e=>{ if(y0==null) return; dy=Math.max(0,e.clientY-y0); sh.style.transform=`translateY(${dy}px)`; });
  const end=()=>{ if(y0==null) return; sh.classList.remove('drag'); y0=null; if(dy>90) close(); else sh.style.transform=''; };
  g.addEventListener('pointerup',end); g.addEventListener('pointercancel',end);
  onMount&&onMount(sh,close); return close;
}
function openTables(focus){
  openSheet(`<div><div class="eyebrow">Banco de dados · Aurora Indústria (fictícia)</div><h3>Tabelas</h3></div><p class="muted" style="font-size:14px">Base da Aurora Indústria, uma empresa fictícia: produtos, fornecedores, pedidos de compra e consumo. Toque numa tabela para ver colunas e dados.</p>`+TABLES.map(t=>`<div class="tbl-acc${t.name===focus?' open':''}" data-t="${t.name}"><button type="button"><span class="row gap8" style="color:var(--accent-ink)">${IC.table.replace('<svg','<svg width="18" height="18"')}</span><span class="stack"><b>${t.name}</b><span>${t.desc}</span></span><span class="chev">${IC.next.replace('<svg','<svg width="18" height="18"')}</span></button><div class="body"><div><div class="cols">${t.cols.map(c=>`<div><code>${c[0]}</code><span class="muted">${c[1]}</span></div>`).join('')}</div><div style="padding:0 14px 14px" class="tdata"></div></div></div></div>`).join(''), sh=>{
    $$('.tbl-acc',sh).forEach(a=>{ const fill=()=>{ const d=$('.tdata',a); if(!d.innerHTML) d.innerHTML=tableHTML(runSQL(`SELECT * FROM ${a.dataset.t};`),{cap:a.dataset.t}); };
      if(a.classList.contains('open')) fill();
      $('button',a).onclick=()=>{ a.classList.toggle('open'); fill(); }; });
  });
}

