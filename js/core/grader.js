/* ============================================================
   CORREÇÃO — compara resultados e diagnostica como um professor
   ============================================================ */
const norm = v => v==null ? '∅' : typeof v==='number' ? String(Math.round(v*100)/100) : String(v).trim().toLowerCase();
const rowKey = r => r.map(norm).sort().join('\u0001');
function compare(u, e, ord){
  const res={match:false, reason:'', extra:[], missing:[], overlap:0};
  if(u.columns.length!==e.columns.length){ res.reason='cols'; res.overlap = u.rows.length===e.rows.length?0.35:0.1; return res; }
  const bucket=new Map(); e.rows.forEach((r,i)=>{const k=rowKey(r); if(!bucket.has(k)) bucket.set(k,[]); bucket.get(k).push(i);});
  let matched=0;
  u.rows.forEach((r,i)=>{ const k=rowKey(r); const b=bucket.get(k); if(b&&b.length){ b.shift(); matched++; } else res.extra.push(i); });
  bucket.forEach(b=>b.forEach(i=>res.missing.push(i))); res.missing.sort((a,b)=>a-b);
  res.overlap = matched/Math.max(u.rows.length,e.rows.length,1);
  if(res.extra.length||res.missing.length){ res.reason='rows'; return res; }
  if(ord){ for(let i=0;i<u.rows.length;i++){ if(rowKey(u.rows[i])!==rowKey(e.rows[i])){ res.reason='order'; res.overlap=.8; return res; } } }
  res.match=true; return res;
}
function deacc(s){ return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(); }
function lev(a,b){ a=deacc(a); b=deacc(b); const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=Array.from({length:n+1},(_,i)=>i); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
function closest(x, list){ let best=null,bd=1e9; list.forEach(v=>{const d=lev(x,v); if(d<bd){bd=d;best=v;}}); return {v:best,d:bd}; }
function tokens(sql){ // tokens com profundidade de parênteses
  const out=[]; const {segs}=scan(sql); let depth=0, pos=0;
  segs.forEach(g=>{
    if(g.t==='str'){ out.push({t:'s',v:g.s,d:depth,p:pos}); pos+=g.s.length; return; }
    if(g.t==='cmt'){ out.push({t:'ws',v:g.s,d:depth,p:pos}); pos+=g.s.length; return; }
    const re=/(\s+)|([A-Za-z_][A-Za-z0-9_.]*)|(\d+(?:\.\d+)?)|(<=|>=|<>|!=|[(),;=<>*+\-\/%])|(.)/g; let m;
    while((m=re.exec(g.s))){ const v=m[0]; let t= m[1]?'ws': m[2]?'w': m[3]?'n':'p';
      if(v===')') depth--; out.push({t,v,d:depth,p:pos+m.index,u:v.toUpperCase()}); if(v==='(') depth++; }
    pos+=g.s.length;
  });
  return out;
}
function whereRange(tk){ // índices do WHERE de nível 0
  let s=-1; for(let i=0;i<tk.length;i++){ const k=tk[i]; if(k.t==='w'&&k.d===0&&k.u==='WHERE'){s=i;break;} }
  if(s<0) return null; let e=tk.length;
  for(let i=s+1;i<tk.length;i++){ const k=tk[i]; if(k.d===0&&((k.t==='w'&&['GROUP','HAVING','ORDER','LIMIT','UNION'].includes(k.u))||k.v===';')){e=i;break;} }
  return [s+1,e];
}
function splitTop(s){ const out=['']; let d=0; for(const ch of s){ if(ch==='(') d++; if(ch===')') d--; if(ch===','&&d===0) out.push(''); else out[out.length-1]+=ch; } return out; }
function analyze(sql, ex){
  const a={}; const sc=scan(sql); a.unclosed=sc.unclosed;
  const code = sc.segs.map(g=>g.t==='code'?g.s:g.t==='str'?" '' ":' ').join('');
  const U = code.toUpperCase().replace(/\s+/g,' ');
  a.U=U;
  let bal=0; for(const ch of code){ if(ch==='(') bal++; if(ch===')') bal--; } a.paren=bal;
  a.eqNull = /(=|!=|<>)\s*NULL\b/.test(U);
  a.inOp = /\bIN\s*(<=|>=|<>|!=|<|>|=)/.test(U);
  a.top = /\bSELECT\s+(DISTINCT\s+)?TOP\s+\d+/.test(U);
  a.fullJoin = /\bFULL\s+(OUTER\s+)?JOIN\b/.test(U);
  a.dblQuote = /"[^"]*"/.test(code);
  a.eqSub = /(?<![<>!])=\s*\(\s*SELECT\b/.test(U);
  a.joinNoOn = /\bJOIN\s+[A-Z_][A-Z0-9_]*(\s+(AS\s+)?(?!ON\b|WHERE\b|USING\b|JOIN\b|INNER\b|LEFT\b|RIGHT\b|GROUP\b|ORDER\b)[A-Z_][A-Z0-9_]*)?\s*(WHERE\b|INNER\b|LEFT\b|RIGHT\b|JOIN\b|GROUP\b|ORDER\b|LIMIT\b|;|$)/.test(U.trim()) && !/\bCROSS\s+JOIN\b/.test(U);
  const tk = tokens(sql); a.tk=tk; const wr = whereRange(tk);
  a.aggWhere=false; a.mixed=null;
  if(wr){
    const seg=tk.slice(wr[0],wr[1]);
    if(seg.some(k=>k.t==='w'&&/^(SUM|COUNT|AVG|MIN|MAX)$/.test(k.u)) && !seg.some(k=>k.t==='w'&&k.u==='SELECT')) a.aggWhere=true;
    let hasAnd=false, hasOr=false, betw=false;
    seg.forEach(k=>{ if(k.t!=='w'||k.d!==0) return; if(k.u==='BETWEEN'){betw=true;return;} if(k.u==='AND'){ if(betw){betw=false;return;} hasAnd=true; } if(k.u==='OR') hasOr=true; });
    if(hasAnd&&hasOr){ // monta "como o MySQL interpreta"
      const parts=[[]]; seg.forEach(k=>{ if(k.t==='w'&&k.d===0&&k.u==='OR') parts.push([]); else parts[parts.length-1].push(k); });
      let bt=false;
      const txt = parts.map(p=>{ const s=p.map(k=>k.v).join('').replace(/\s+/g,' ').trim(); const hasA = p.some(k=>{ if(k.t!=='w'||k.d!==0) return false; if(k.u==='BETWEEN'){bt=true;return false;} if(k.u==='AND'){ if(bt){bt=false;return false;} return true;} return false; }); return hasA? '(\n    '+s.replace(/\s+AND\s+/gi,'\n    AND ')+'\n)' : s; });
      a.mixed = 'WHERE\n'+txt.join('\nOR\n');
    }
  }
  const SELECT_PART = (U.match(/\bSELECT\b(.*?)\bFROM\b/)||[])[1]||'';
  a.noGroupBy = /\b(SUM|COUNT|AVG|MIN|MAX)\s*\(/.test(SELECT_PART) && !/\bGROUP\s+BY\b/.test(U) && !/\bOVER\s*\(/.test(SELECT_PART) && splitTop(SELECT_PART).some(p=>!/\b(SUM|COUNT|AVG|MIN|MAX)\s*\(|^\s*'|^\s*\d/.test(p)&&p.trim());
  a.missingReq = [];
  (ex.req||[]).forEach((r,i)=>{ const alts=r.split('|'); const ok=alts.some(x=>{ let re;
      if(x==='INNER JOIN') re=/\bINNER\s+JOIN\b|(?<!LEFT\s|RIGHT\s|CROSS\s|FULL\s|OUTER\s)\bJOIN\b/;
      else if(/[\\*(]/.test(x)) re=new RegExp(x);
      else re=new RegExp('\\b'+x.replace(/\s+/g,'\\s+')+'\\b');
      return re.test(U); });
    if(!ok) a.missingReq.push((ex.reqLabel&&ex.reqLabel[i])||alts.join(' ou ')); });
  a.literals = sc.segs.filter(g=>g.t==='str'&&!g.open).map(g=>g.s.slice(1,-1).replace(/''/g,"'"));
  a.numbers = tk.filter(k=>k.t==='n').map(k=>+k.v);
  return a;
}
function repair(sql, a){
  let s=sql, kinds=[];
  if(a.unclosed>=0){ let j=a.unclosed+1; while(j<s.length && !/[)\s,;]/.test(s[j])) j++; s=s.slice(0,j)+"'"+s.slice(j); kinds.push('aspas'); }
  let bal=0; const sc=scan(s); sc.segs.forEach(g=>{ if(g.t==='code') for(const ch of g.s){ if(ch==='(')bal++; if(ch===')')bal--; } });
  if(sc.unclosed<0 && bal>0){ s=s.replace(/;?\s*$/,')'.repeat(bal)+';'); kinds.push('parenteses'); }
  if(a.eqNull){ s=s.replace(/(!=|<>)\s*NULL\b/gi,'IS NOT NULL').replace(/=\s*NULL\b/gi,'IS NULL'); kinds.push('null'); }
  if(a.top){ const m=s.match(/\bTOP\s+(\d+)\s*/i); if(m){ s=s.replace(/\bTOP\s+\d+\s*/i,'').replace(/;?\s*$/,`\nLIMIT ${m[1]};`); kinds.push('top'); } }
  if(a.inOp){ s=s.replace(/\bNOT\s+IN\s*<=\s*/gi,'> ').replace(/\bNOT\s+IN\s*>=\s*/gi,'< ').replace(/\bNOT\s+IN\s*</gi,'>=').replace(/\bNOT\s+IN\s*>/gi,'<='); kinds.push('operador'); }
  if(a.eqSub){ s=s.replace(/(?<![<>!])=\s*\(\s*SELECT\b/gi,'IN (SELECT'); kinds.push('subquery'); }
  return kinds.length? {sql:s, kinds} : null;
}
function rowLabel(r){ const t=r.find(v=>typeof v==='string'); return t!=null?t:(r[0]==null?'NULL':String(r[0])); }
function translateError(msg, sql, a){
  const it=[]; let m;
  if(msg==='EMPTY') return [{k:'err',tag:'sintaxe',title:'Consulta vazia',html:'Escreva sua consulta no editor antes de verificar.'}];
  if((m=msg.match(/no such column: ([\w.]+)/i))){ const col=m[1].split('.').pop(); const c=closest(col,ALL_COLS);
    it.push({k:'err',tag:'coluna',title:`A coluna ${esc(m[1])} não existe`,html:`Nenhuma tabela da consulta tem a coluna <code>${esc(m[1])}</code>.`+(c.d<=3?` Você quis dizer <code>${esc(c.v)}</code>?`:'')+' Abra <b>Tabelas</b> para conferir os nomes exatos.'}); }
  else if((m=msg.match(/no such table: ([\w.]+)/i))){ const c=closest(m[1],TABLES.map(t=>t.name));
    it.push({k:'err',tag:'tabela',title:`A tabela ${esc(m[1])} não existe`,html:(c.d<=4?`Você quis dizer <code>${esc(c.v)}</code>? `:'')+'Tabelas disponíveis: '+TABLES.map(t=>`<code>${t.name}</code>`).join(', ')+'.'}); }
  else if((m=msg.match(/ambiguous column name: ([\w.]+)/i))){
    it.push({k:'err',tag:'join',title:'Coluna ambígua',html:`A coluna <code>${esc(m[1])}</code> existe em mais de uma tabela do JOIN. Diga de qual tabela ela vem usando o alias, por exemplo <code>p.${esc(m[1])}</code> ou <code>f.${esc(m[1])}</code>.`}); }
  else if(/misuse of aggregate|aggregate functions are not allowed/i.test(msg)){
    it.push({k:'err',tag:'agregacao',title:'Agregação no lugar errado',html:'Funções como <code>SUM</code>, <code>COUNT</code> e <code>AVG</code> não podem ficar no <code>WHERE</code>, porque ele roda antes do agrupamento. Use <code>HAVING</code> depois do <code>GROUP BY</code>.'}); }
  else if((m=msg.match(/no such function: (\w+)/i))){
    it.push({k:'err',tag:'sintaxe',title:`Função ${esc(m[1])} indisponível`,html:`A função <code>${esc(m[1])}</code> não existe no MySQL ou não está disponível aqui. Confira o nome.`}); }
  else if(/incomplete input/i.test(msg)){
    if(a.unclosed<0 && a.paren<=0) it.push({k:'err',tag:'sintaxe',title:'Consulta incompleta',html:'A consulta terminou antes do esperado. Algum <code>CASE</code> sem <code>END</code>, parêntese ou cláusula ficou pela metade.'}); }
  else if(/unrecognized token/i.test(msg)){ if(a.unclosed<0) it.push({k:'err',tag:'sintaxe',title:'Caractere inválido',html:'Há um símbolo que o banco não reconhece. Confira aspas e caracteres especiais.'}); }
  else if((m=msg.match(/near "([^"]*)": syntax error/i))){
    const x=m[1], X=x.toUpperCase(); let tip='Confira vírgulas, parênteses e a ordem das cláusulas: <code>SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT</code>.';
    if(X==='FROM') tip='Provavelmente há uma vírgula sobrando no fim da lista do SELECT, ou falta uma coluna antes do FROM.';
    else if(['WHERE','GROUP','ORDER','HAVING','LIMIT'].includes(X)) tip=`Confira se a cláusula <code>${esc(x)}</code> está na posição certa e se a parte anterior está completa.`;
    else if(['AND','OR'].includes(X)) tip='Existe uma condição incompleta antes deste operador (falta comparar com algum valor?).';
    else if(X==='AS' && /CASE/i.test(sql) && !/\bEND\b/i.test(sql)) tip='Seu <code>CASE</code> está sem <code>END</code>. Todo CASE termina com END antes do alias.';
    else if(/^\d/.test(x) && a.top) tip='';
    if(!(a.inOp||a.top) || tip) it.push({k:'err',tag:'sintaxe',title:`Erro de sintaxe perto de "${esc(x)}"`,html:tip});
  } else it.push({k:'err',tag:'sintaxe',title:'O banco recusou a consulta',html:esc(msg)});
  return it;
}
function grade(ex, sql){
  const exp = expectedFor(ex); const user = runSQL(sql, ex.check); const a = analyze(sql, ex);
  let status, score, cmp=null, fixed=null; const items=[];
  if(user.ok){ cmp=compare(user,exp,ex.ord); status=cmp.match?'correct':'wrong'; } else status='error';
  if(status!=='correct'){ const rp=repair(sql,a); if(rp){ const r2=runSQL(rp.sql, ex.check); if(r2.ok && compare(r2,exp,ex.ord).match){ fixed=rp; a.missingReq=analyze(rp.sql,ex).missingReq; } } }
  /* ---- diagnóstico ---- */
  if(a.unclosed>=0){ let j=a.unclosed+1; while(j<sql.length && !/[)\s,;]/.test(sql[j])) j++; const word=sql.slice(a.unclosed+1,j); const after=sql[j]||'';
    items.push({k:'err',tag:'aspas',title:'Faltou fechar as aspas',html:`Você abriu uma aspa simples antes de <b>${esc(word)}</b> e não fechou. No SQL, todo texto precisa estar entre aspas.<div class="cmp"><span class="tag-bad">Sua versão</span><code>'${esc(word)}${esc(after.trim())}</code><span class="tag-ok">Correta</span><code>'${esc(word)}'${esc(after.trim())}</code></div>`}); }
  if(a.paren>0 && a.unclosed<0) items.push({k:'err',tag:'parenteses',title:'Parêntese sem fechar',html:`Você abriu ${a.paren} parêntese${a.paren>1?'s':''} a mais do que fechou. Cada <code>(</code> precisa do seu <code>)</code>.`});
  if(a.paren<0) items.push({k:'err',tag:'parenteses',title:'Parêntese sobrando',html:'Há um <code>)</code> sem o <code>(</code> correspondente.'});
  if(a.eqNull) items.push({k:'err',tag:'null',title:'NULL não se compara com =',html:'<code>= NULL</code> nunca é verdadeiro, porque NULL significa "desconhecido".<div class="cmp"><span class="tag-bad">Errado</span><code>coluna = NULL</code><span class="tag-ok">Certo</span><code>coluna IS NULL</code><span class="tag-bad">Errado</span><code>coluna != NULL</code><span class="tag-ok">Certo</span><code>coluna IS NOT NULL</code></div>'});
  if(a.inOp) items.push({k:'err',tag:'operador',title:'Operadores misturados',html:'<code>IN</code>/<code>NOT IN</code> verificam se um valor está numa <b>lista</b>; <code>&lt;=</code>, <code>&gt;</code> etc. <b>comparam</b> valores. Não se usa os dois juntos. Para "não ter preço ≤ 5", escreva <code>preco &gt; 5</code>.'});
  if(a.top) items.push({k:'err',tag:'dialeto',title:'TOP é do SQL Server',html:'No MySQL, o limite de linhas vai no final: <code>… ORDER BY preco DESC LIMIT 5</code>.'});
  if(a.aggWhere) items.push({k:'err',tag:'agregacao',title:'Agregação no WHERE',html:'O <code>WHERE</code> filtra linhas <b>antes</b> de agrupar, então ainda não existe soma ou contagem. Filtros sobre <code>SUM/COUNT/AVG</code> vão no <code>HAVING</code>.'});
  if(a.joinNoOn && status!=='correct') items.push({k:'err',tag:'join',title:'JOIN sem ON',html:'Sem <code>ON</code>, o banco combina cada linha de uma tabela com <b>todas</b> as linhas da outra (produto cartesiano). Diga como elas se ligam: <code>ON p.id_fornecedor = f.id</code>.'});
  if(a.eqSub && status!=='correct') items.push({k:'err',tag:'subquery',title:'= com subquery de várias linhas',html:'A subquery retorna mais de um valor. No MySQL isso gera o erro <i>Subquery returns more than 1 row</i>. Troque <code>=</code> por <code>IN</code>.'});
  if(a.noGroupBy && status!=='correct') items.push({k:'err',tag:'agregacao',title:'Faltou o GROUP BY',html:'Você misturou colunas normais com funções de agregação. Toda coluna do SELECT que não está dentro de SUM/COUNT/AVG… precisa estar no <code>GROUP BY</code>.'});
  if(!user.ok) items.push(...translateError(user.error, sql, a).filter(x=>!(x.tag==='sintaxe' && items.some(i=>['aspas','parenteses','operador','dialeto'].includes(i.tag)))));
  if(a.mixed){ if(status==='correct') items.push({k:'tip',tag:'precedencia',title:'Funcionou, mas use parênteses',html:'Sua consulta mistura <code>AND</code> e <code>OR</code> sem parênteses. Funciona porque o AND tem prioridade sobre o OR. Mesmo assim, deixe a intenção explícita. É assim que o MySQL lê:<pre class="code">'+esc(a.mixed)+'</pre>'});
    else items.push({k:'err',tag:'precedencia',title:'Precedência de AND e OR',html:'O <code>AND</code> tem prioridade sobre o <code>OR</code>. Sem parênteses, o MySQL interpreta sua consulta assim:<pre class="code">'+esc(a.mixed)+'</pre>Agrupe com parênteses as condições que devem andar juntas, por exemplo <code>(A OR B) AND C</code>.'}); }
  if(status==='wrong' && cmp){
    const e=exp;
    if(cmp.reason==='cols') items.push({k:'err',tag:'colunas',title:'Colunas diferentes do pedido',html:`O resultado esperado tem <b>${e.columns.length}</b> coluna${e.columns.length>1?'s':''} (${e.columns.map(c=>'<code>'+esc(c)+'</code>').join(', ')}), mas sua consulta trouxe <b>${user.columns.length}</b>${user.columns.length?' ('+user.columns.map(c=>'<code>'+esc(c)+'</code>').join(', ')+')':''}. Selecione exatamente as colunas pedidas.`});
    if(cmp.reason==='order') items.push({k:'err',tag:'ordem',title:'Linhas certas, ordem errada',html:'Você trouxe exatamente as linhas esperadas, mas fora de ordem. Confira o <code>ORDER BY</code>, o <code>ASC</code>/<code>DESC</code> e o critério de desempate.'});
    if(cmp.reason==='rows'){
      const ex1=cmp.extra.map(i=>rowLabel(user.rows[i])), mi=cmp.missing.map(i=>rowLabel(e.rows[i]));
      const lst=a=>a.slice(0,6).map(x=>'<b>'+esc(x)+'</b>').join(', ')+(a.length>6?` e mais ${a.length-6}`:'');
      items.push({k:'err',tag:'resultado',title: user.rows.length===e.rows.length ? `${cmp.extra.length} linha${cmp.extra.length!==1?'s':''} com valores diferentes do esperado` : `Resultado: ${user.rows.length} linha${user.rows.length!==1?'s':''}, esperado ${e.rows.length}`,html:(ex1.length?`Sobraram ${ex1.length}: ${lst(ex1)}. `:'')+(mi.length?`Faltaram ${mi.length}: ${lst(mi)}.`:'')+' Veja a comparação nas tabelas abaixo.'});
      a.literals.forEach(l=>{ if(/[%_]/.test(l)||/^\d{4}-\d{2}/.test(l)||!l.trim()) return; const has=TEXT_VALUES.some(v=>v.toLowerCase()===l.toLowerCase()); if(has) return; const c=closest(l,TEXT_VALUES); if(c.v && (c.d<=3 || deacc(c.v)===deacc(l))) items.push({k:'err',tag:'valor',title:`O valor '${esc(l)}' não existe`,html:`Nenhum registro tem exatamente <code>'${esc(l)}'</code>. Você quis dizer <code>'${esc(c.v)}'</code>? Aqui o texto precisa ser idêntico, acentos inclusive. No MySQL real isso depende da collation, então escreva sempre o valor exato.`}); });
      const diffVals=[...cmp.extra.map(i=>user.rows[i]),...cmp.missing.map(i=>e.rows[i])].flat().filter(v=>typeof v==='number');
      const hit=a.numbers.find(n=>diffVals.includes(n));
      if(hit!=null && !ex.check) items.push({k:'tip',tag:'limite',title:'Atenção ao limite',html:`Uma das linhas com diferença tem valor <b>${hit}</b>, exatamente o número da sua condição. Lembre: <code>&gt;</code> não inclui o próprio valor, <code>&gt;=</code> inclui, e <code>BETWEEN</code> inclui os dois limites.`});
    }
  }
  if(status!=='correct' && ex.check && /\b(UPDATE|DELETE)\b/.test(a.U) && !/\bWHERE\b/.test(a.U) && !/\bWHERE\b/.test(ex.sol.toUpperCase())===false) items.push({k:'err',tag:'where',title:'UPDATE ou DELETE sem WHERE',html:'Sem <code>WHERE</code>, o comando altera <b>todas</b> as linhas da tabela. Diga exatamente quais linhas mudar, por exemplo <code>WHERE produto = \'Papelão\'</code>.'});
  if(status!=='correct' && cmp && cmp.reason==='cols'){ const sp=((a.U.match(/\bSELECT\b(.*?)\bFROM\b/)||[])[1]||''); const mm=sp.match(/\b([A-Z_][A-Z0-9_.]*)\s+([A-Z_][A-Z0-9_]*)\s*$/)||sp.match(/\b([A-Z_][A-Z0-9_.]*)\s+([A-Z_][A-Z0-9_]*)\s*,/); if(mm && !/^(AS|DISTINCT|SELECT)$/.test(mm[1]) && ALL_COLS.includes(mm[2].toLowerCase())) items.unshift({k:'err',tag:'virgula',title:'Faltou uma vírgula',html:`Entre <code>${esc(mm[1].toLowerCase())}</code> e <code>${esc(mm[2].toLowerCase())}</code> falta uma vírgula. Sem ela, o banco entende que <code>${esc(mm[2].toLowerCase())}</code> é um apelido da coluna anterior.`}); }
  if(user.ok && user.noResult && !ex.check) items.push({k:'err',tag:'resultado',title:'Nenhum resultado para conferir',html:'Sua consulta executou, mas não terminou com um <code>SELECT</code> que retorna dados.'});
  if(a.fullJoin) items.push({k:'tip',tag:'dialeto',title:'FULL JOIN não existe no MySQL',html:'Funciona aqui, mas no MySQL você precisa de <code>LEFT JOIN … UNION … RIGHT JOIN</code>.'});
  if(a.dblQuote) items.push({k:'tip',tag:'aspas',title:'Use aspas simples',html:'Para textos, o padrão SQL é aspas simples: <code>\'Químicos\'</code>. Aspas duplas podem ser interpretadas como nome de coluna.'});
  // Os enunciados não dizem qual comando usar: quem resolve por outro caminho não perde nota, só conhece a alternativa.
  if((status==='correct'||fixed) && a.missingReq.length) items.push({k:'tip',tag:'alternativa',title:'Outro caminho possível',html:'Você chegou ao resultado certo por outro caminho. A solução de referência usa '+a.missingReq.map(r=>'<code>'+esc(r)+'</code>').join(', ')+'. Compare as duas formas na versão de referência.'});
  /* ---- nota ---- */
  const syntaxKinds=['aspas','parenteses'];
  if(status==='correct'){ score = 10 - (a.mixed?0.5:0); }
  else if(fixed){ const onlySyn=fixed.kinds.every(k=>syntaxKinds.includes(k)); status = onlySyn?'syntax-ok':'wrong'; score = onlySyn ? 9 - (a.mixed?0.5:0) : (fixed.kinds.includes('operador')?8: fixed.kinds.includes('top')?8:7); if(!onlySyn) status='almost'; }
  else if(status==='wrong'){ score=Math.max(1,Math.round(cmp.overlap*6)); }
  else score=0;
  score=Math.max(status==='error'?0:1,Math.min(10,score));
  return {status, score, user, exp, cmp, fixed, items, alt: a.missingReq.length>0, done: status==='correct'||status==='syntax-ok', tags:[...new Set(items.filter(i=>i.k==='err'||i.tag==='precedencia').map(i=>i.tag))]};
}

