/* ---------------- MÓDULOS E TRILHAS ---------------- */
const MODS={}; DAYS.forEach(d=>MODS[d.n]=d);
Object.assign(MODS,{
 8:{n:8,title:'Primeiros passos',short:'Primeiros passos',topics:'Tabelas · SELECT · colunas · AS · contas',kw:['SELECT ','*','FROM ','AS ',', ',';','-- ','+','-','*','/']},
 9:{n:9,title:'Funções de janela avançadas',short:'Janelas',topics:'ROW_NUMBER · RANK · DENSE_RANK · LAG/LEAD · média móvel · NTILE',kw:['OVER (|)','PARTITION BY ','ORDER BY ','ROW_NUMBER()','RANK()','DENSE_RANK()','LAG(|)','LEAD(|)','NTILE(|)','FIRST_VALUE(|)','ROWS BETWEEN 1 PRECEDING AND CURRENT ROW','WITH ',' AS (|)','SELECT ','FROM ','WHERE ','ROUND(|, 1)','(|)',', ']},
 10:{n:10,title:'Técnicas avançadas',short:'Técnicas',topics:'EXISTS · subquery correlacionada · pivot · CTE recursiva · INTERSECT/EXCEPT',kw:['EXISTS (|)','NOT EXISTS (|)','SELECT 1 ','WITH RECURSIVE ','UNION ALL ','INTERSECT ','EXCEPT ','CASE WHEN ','THEN ','ELSE ','END','SUM(|)','SELECT ','FROM ','WHERE ','GROUP BY ','ORDER BY ',"'|'",'(|)',', ']},
 11:{n:11,title:'Modificar dados',short:'INSERT/UPDATE',topics:'INSERT · UPDATE · DELETE · transações',kw:['INSERT INTO ','VALUES (|)','UPDATE ','SET ','WHERE ','DELETE FROM ','START TRANSACTION;','COMMIT;','ROLLBACK;','NULL','=',"'|'",'(|)',', ',';']},
 12:{n:12,title:'Criar estruturas',short:'CREATE',topics:'CREATE TABLE · tipos · chaves · ALTER · índices · views',kw:['CREATE TABLE ','INT','VARCHAR(|)','DECIMAL(10,2)','DATE','PRIMARY KEY','NOT NULL','DEFAULT ','FOREIGN KEY (|)','REFERENCES ','ALTER TABLE ','ADD COLUMN ','CREATE INDEX ','ON ','CREATE VIEW ','INSERT INTO ','VALUES (|)',"'|'",'(|)',', ',';']},
 13:{n:13,title:'Projeto avançado',short:'Projeto avançado',topics:'Curva ABC · ranking de fornecedores · sugestão de compra · painel executivo',kw:['WITH ',' AS (|)','SELECT ','FROM ','JOIN ','LEFT JOIN ','ON ','WHERE ','GROUP BY ','ORDER BY ','OVER (|)','PARTITION BY ','DENSE_RANK()','ROW_NUMBER()','CASE WHEN ','THEN ','ELSE ','END','SUM(|)','AVG(|)','COUNT(*)','GREATEST(|)','COALESCE(|)','ROUND(|, 1)','100.0 * ','(|)',', ']},
});
const TRACKS={
 intensivo:{id:'intensivo',name:'Intensivo de SQL',headline:'Intensivo de SQL',unit:'Etapa',tag:'7 etapas',hours:'≈ 21 h',badge:'Mais rápido',mods:[1,2,3,4,5,6,7],groups:null,
   desc:'O essencial de SQL para o dia a dia, no seu ritmo: consultas, filtros, indicadores, JOINs, datas e um projeto prático com dados de uma empresa.',
   lead:'Consultar, cruzar tabelas e calcular indicadores para relatórios e dashboards. Siga no seu ritmo: as etapas não têm prazo.',
   goals:['Transformar uma pergunta de negócio em consulta SQL','Identificar as tabelas e cruzá-las com JOIN','Calcular indicadores com GROUP BY e datas','Conferir se o resultado faz sentido','Entregar dados prontos para Excel ou dashboards']},
 completa:{id:'completa',name:'Do básico ao avançado',headline:'Do básico ao avançado',unit:'Módulo',tag:'13 módulos',hours:'≈ 40 h',badge:null,mods:[8,1,2,3,4,5,6,7,9,10,11,12,13],groups:[['Básico',[8,1,2]],['Intermediário',[3,4,5,6,7]],['Avançado',[9,10,11,12,13]]],
   desc:'Tudo do intensivo e mais: primeiros passos, funções de janela avançadas, EXISTS, CTE recursiva, INSERT/UPDATE/DELETE, criação de tabelas, índices e um projeto avançado.',
   lead:'Do primeiro SELECT até técnicas avançadas, modificação de dados e criação de tabelas. Avance no seu ritmo.',
   goals:['Escrever consultas do zero com segurança','Dominar JOINs, agregações e funções de janela','Resolver problemas com subqueries correlacionadas, EXISTS e CTEs','Inserir, alterar e apagar dados com segurança','Criar tabelas, chaves, índices e views']},
};
function track(){ return TRACKS[S.track]||TRACKS.intensivo; }
function modPos(id,T){ const i=(T||track()).mods.indexOf(+id); return i>=0?i+1:null; }
function modLabel(id){ const p=modPos(id); return p? track().unit+' '+p : MODS[id].title; }
function modProgress(id){ const ids=lessonTasks(id).map(([st])=>stepId(st)).concat(EXS[id].map(e=>e.id)); const d=ids.filter(x=>S.ex[x]&&S.ex[x].done).length; return {done:d,total:ids.length,pct:Math.round(d/ids.length*100)}; }
function trackProgress(T){ T=T||track(); let d=0,t=0; T.mods.forEach(m=>{ const p=modProgress(m); d+=p.done; t+=p.total; }); return {done:d,total:t,pct:Math.round(d/t*100)}; }

