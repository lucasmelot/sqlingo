/* ============================================================
   MOTOR SQL (sql.js / SQLite com dialeto MySQL emulado)
   ============================================================ */
let SQL = null, BASE = null, HAS_CONCAT = true, TEXT_VALUES = [], ALL_COLS = [];
function loadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
async function initEngine(){
  try{ await loadScript('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js'); }
  catch(e){ await loadScript('https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js'); }
  SQL = await window.initSqlJs();
  const db = new SQL.Database(); db.run(SCHEMA + window.__CONSUMO);
  try{ db.exec("SELECT concat('a','b')"); }catch(e){ HAS_CONCAT=false; }
  const tv = new Set();
  [['produtos',['produto','categoria','fornecedor']],['fornecedores',['nome','cidade','uf']],['pedidos_compra',['status']]].forEach(([t,cs])=>cs.forEach(c=>{ const r=db.exec(`SELECT DISTINCT ${c} FROM ${t} WHERE ${c} IS NOT NULL`); if(r[0]) r[0].values.forEach(v=>tv.add(v[0])); }));
  TEXT_VALUES=[...tv];
  BASE = db.export(); db.close();
  ALL_COLS = [...new Set(TABLES.flatMap(t=>t.cols.map(c=>c[0])))];
}
function dParse(d){ if(d==null) return null; const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/); return m? Date.UTC(+m[1],+m[2]-1,+m[3]) : null; }
const MESES=['January','February','March','April','May','June','July','August','September','October','November','December'];
function registerFns(db){
  const f=(n,fn)=>db.create_function(n,fn);
  f('YEAR',d=>d==null?null:+String(d).slice(0,4));
  f('MONTH',d=>d==null?null:+String(d).slice(5,7));
  f('DAY',d=>d==null?null:+String(d).slice(8,10));
  f('DAYOFMONTH',d=>d==null?null:+String(d).slice(8,10));
  f('DATEDIFF',(a,b)=>{const x=dParse(a),y=dParse(b); return x==null||y==null?null:Math.round((x-y)/864e5);});
  f('CURDATE',()=>HOJE); f('CURRENT_DATE',()=>HOJE); f('NOW',()=>HOJE+' 09:00:00'); f('SYSDATE',()=>HOJE+' 09:00:00');
  f('DATE_FORMAT',(d,fmt)=>{ if(d==null) return null; const s=String(d); const Y=s.slice(0,4),m=s.slice(5,7),dd=s.slice(8,10); return String(fmt).replace(/%Y/g,Y).replace(/%y/g,Y.slice(2)).replace(/%m/g,m).replace(/%c/g,String(+m)).replace(/%d/g,dd).replace(/%e/g,String(+dd)).replace(/%M/g,MESES[+m-1]||'').replace(/%b/g,(MESES[+m-1]||'').slice(0,3)); });
  f('TIMESTAMPDIFF',(u,a,b)=>{const x=dParse(a),y=dParse(b); if(x==null||y==null) return null; const U=String(u).toUpperCase(); if(U==='DAY') return Math.round((y-x)/864e5); const A=new Date(x),B=new Date(y); const months=(B.getUTCFullYear()-A.getUTCFullYear())*12+(B.getUTCMonth()-A.getUTCMonth())-(B.getUTCDate()<A.getUTCDate()?1:0); return U==='MONTH'?months:U==='YEAR'?Math.trunc(months/12):null;});
  f('CHAR_LENGTH',s=>s==null?null:[...String(s)].length); f('CHARACTER_LENGTH',s=>s==null?null:[...String(s)].length);
  f('LEFTSTR',(s,n)=>s==null?null:[...String(s)].slice(0,n).join('')); f('RIGHTSTR',(s,n)=>s==null?null:[...String(s)].slice(-n).join(''));
  f('GREATEST',(a,b)=>a==null||b==null?null:Math.max(a,b)); f('GREATEST',(a,b,c)=>a==null||b==null||c==null?null:Math.max(a,b,c));
  f('LEAST',(a,b)=>a==null||b==null?null:Math.min(a,b)); f('LEAST',(a,b,c)=>a==null||b==null||c==null?null:Math.min(a,b,c));
  f('TRUNCNUM',(x,d)=>x==null?null:Math.trunc(x*10**d)/10**d);
  if(!HAS_CONCAT){ const c=(...a)=>a.some(v=>v==null)?null:a.join(''); f('CONCAT',(a,b)=>c(a,b)); f('CONCAT',(a,b,c2)=>c(a,b,c2)); f('CONCAT',(a,b,c2,d)=>c(a,b,c2,d)); f('CONCAT',(a,b,c2,d,e)=>c(a,b,c2,d,e)); f('CONCAT',(a,b,c2,d,e,g)=>c(a,b,c2,d,e,g)); }
}
/* Tokenização de strings para não alterar o que está entre aspas */
function scan(sql){
  const segs=[]; let i=0, buf='', unclosed=-1;
  while(i<sql.length){
    const c=sql[i];
    if(c==="'"){ if(buf){segs.push({t:'code',s:buf});buf='';} let j=i+1; while(j<sql.length){ if(sql[j]==="'"){ if(sql[j+1]==="'"){j+=2;continue;} break;} j++; }
      if(j>=sql.length){ unclosed=i; segs.push({t:'str',s:sql.slice(i),open:true,pos:i}); i=sql.length; break; }
      segs.push({t:'str',s:sql.slice(i,j+1),pos:i}); i=j+1; continue; }
    if(c==='-'&&sql[i+1]==='-'){ if(buf){segs.push({t:'code',s:buf});buf='';} const j=sql.indexOf('\n',i); const e=j<0?sql.length:j; segs.push({t:'cmt',s:sql.slice(i,e)}); i=e; continue; }
    buf+=c; i++;
  }
  if(buf) segs.push({t:'code',s:buf});
  return {segs, unclosed};
}
function mysqlToSqlite(sql){
  let s = sql.replace(/\bDATE_(ADD|SUB)\s*\(\s*([^,]+?)\s*,\s*INTERVAL\s+(-?\d+)\s+(DAY|MONTH|YEAR|WEEK)S?\s*\)/gi,(m,op,x,n,u)=>{ let k=+n; u=u.toLowerCase(); if(u==='week'){k*=7;u='day';} if(op.toUpperCase()==='SUB') k=-k; return `DATE(${x}, '${k>=0?'+':''}${k} ${u}')`; });
  const {segs} = scan(s);
  return segs.map(g=> g.t!=='code'? g.s : g.s
    .replace(/\bINT(EGER)?\s+(NOT\s+NULL\s+)?AUTO_INCREMENT\s+PRIMARY\s+KEY/gi,'INTEGER PRIMARY KEY')
    .replace(/\bAUTO_INCREMENT\b/gi,'')
    .replace(/\bSTART\s+TRANSACTION\b/gi,'BEGIN')
    .replace(/\)\s*ENGINE\s*=\s*\w+(\s+DEFAULT\s+CHARSET\s*=\s*\w+)?/gi,')')
    .replace(/\//g,'*1.0/')
    .replace(/\bIF\s*\(/gi,'IIF(')
    .replace(/\bLEFT\s*\(/gi,'LEFTSTR(').replace(/\bRIGHT\s*\(/gi,'RIGHTSTR(')
    .replace(/\bTRUNCATE\s*\(/gi,'TRUNCNUM(')
    .replace(/\bTIMESTAMPDIFF\s*\(\s*(DAY|MONTH|YEAR)\s*,/gi,"TIMESTAMPDIFF('$1',")
  ).join('');
}
function runSQL(sql, check){
  if(!SQL) return {ok:false,error:'Motor SQL ainda carregando.'};
  if(!sql || !sql.replace(/--[^\n]*/g,'').trim()) return {ok:false,error:'EMPTY'};
  const db = new SQL.Database(BASE); registerFns(db);
  const t0 = performance.now();
  try{
    const pre = mysqlToSqlite(sql); let last=null;
    const runAll=q=>{ if(db.iterateStatements){ for(const st of db.iterateStatements(q)){ const cols=st.getColumnNames(); const rows=[]; while(st.step()) rows.push(st.get()); if(cols.length) last={columns:cols,rows}; st.free(); } } else { const r=db.exec(q); if(r.length) last={columns:r[r.length-1].columns, rows:r[r.length-1].values}; } };
    runAll(pre); if(check){ last=null; runAll(check); }
    return {ok:true, columns:last?last.columns:[], rows:last?last.rows:[], ms:performance.now()-t0, noResult:!last};
  }catch(e){ return {ok:false, error:String(e&&e.message||e)}; }
  finally{ db.close(); }
}
const EXP_CACHE = {};
function expectedFor(ex){ return EXP_CACHE[ex.id] || (EXP_CACHE[ex.id] = runSQL(ex.sol, ex.check)); }

