/* Base de dados fictÃ­cia (Aurora IndÃºstria Â· MySQL), tabelas e mÃ³dulos */
const HOJE = '2026-12-01';
const SCHEMA = `
CREATE TABLE fornecedores(id INTEGER PRIMARY KEY, nome TEXT COLLATE NOCASE, cidade TEXT COLLATE NOCASE, uf TEXT COLLATE NOCASE, prazo_medio_dias INTEGER);
INSERT INTO fornecedores VALUES
(1,'Fornecedor A','Jundiaí','SP',7),(2,'Fornecedor B','Campinas','SP',10),(3,'Fornecedor C','Curitiba','PR',15),(4,'Fornecedor D','Sorocaba','SP',5),(5,'Fornecedor E','Belo Horizonte','MG',12);
CREATE TABLE produtos(id INTEGER PRIMARY KEY, produto TEXT COLLATE NOCASE, categoria TEXT COLLATE NOCASE, estoque INTEGER, preco REAL, fornecedor TEXT COLLATE NOCASE, id_fornecedor INTEGER, estoque_minimo INTEGER);
INSERT INTO produtos VALUES
(1,'Papel','Matéria-prima',500,10,'Fornecedor A',1,300),
(2,'Tinta','Químicos',200,25,'Fornecedor B',2,150),
(3,'Plástico','Matéria-prima',800,5,NULL,NULL,400),
(4,'Alumínio','Matéria-prima',100,30,'Fornecedor C',3,150),
(5,'Cola','Químicos',50,15,NULL,NULL,80),
(6,'Papelão','Embalagem',1000,3,'Fornecedor D',4,500),
(7,'Solvente','Químicos',0,40,NULL,NULL,50),
(8,'Bobina','Embalagem',350,12,'Fornecedor D',4,200),
(9,'Resina','Matéria-prima',150,22,'Fornecedor C',3,200),
(10,'Verniz','Químicos',600,18,'Fornecedor B',2,250);
CREATE TABLE pedidos_compra(id INTEGER PRIMARY KEY, id_produto INTEGER, id_fornecedor INTEGER, data_pedido TEXT, data_prevista TEXT, data_entrega TEXT, quantidade INTEGER, quantidade_entregue INTEGER, valor_unitario REAL, status TEXT COLLATE NOCASE);
INSERT INTO pedidos_compra VALUES
(1,1,1,'2026-09-02','2026-09-09','2026-09-08',300,300,9.80,'Entregue'),
(2,2,2,'2026-09-05','2026-09-15','2026-09-18',100,100,24.50,'Entregue'),
(3,4,3,'2026-09-10','2026-09-25','2026-09-25',80,80,29.00,'Entregue'),
(4,6,4,'2026-09-12','2026-09-17','2026-09-17',800,750,2.90,'Entregue'),
(5,8,4,'2026-09-20','2026-09-25','2026-09-24',200,200,11.50,'Entregue'),
(6,9,3,'2026-09-22','2026-10-07','2026-10-12',120,120,21.00,'Entregue'),
(7,10,2,'2026-09-28','2026-10-08','2026-10-08',300,300,17.50,'Entregue'),
(8,1,1,'2026-10-03','2026-10-10','2026-10-10',400,400,10.00,'Entregue'),
(9,2,2,'2026-10-06','2026-10-16','2026-10-20',150,120,25.00,'Entregue'),
(10,6,4,'2026-10-08','2026-10-13','2026-10-12',1000,1000,3.00,'Entregue'),
(11,4,3,'2026-10-15','2026-10-30','2026-11-04',100,100,30.00,'Entregue'),
(12,10,2,'2026-10-20','2026-10-30','2026-10-29',250,250,18.00,'Entregue'),
(13,8,4,'2026-10-25','2026-10-30','2026-10-30',300,280,12.00,'Entregue'),
(14,1,1,'2026-11-03','2026-11-10','2026-11-12',350,350,10.20,'Entregue'),
(15,9,3,'2026-11-05','2026-11-20','2026-11-19',150,150,22.00,'Entregue'),
(16,6,4,'2026-11-10','2026-11-15','2026-11-15',900,900,3.00,'Entregue'),
(17,2,2,'2026-11-14','2026-11-24',NULL,200,0,25.50,'Em aberto'),
(18,10,2,'2026-11-18','2026-11-28',NULL,300,0,18.20,'Em aberto'),
(19,4,3,'2026-11-20','2026-12-05',NULL,120,0,30.50,'Em aberto'),
(20,1,1,'2026-11-25','2026-12-02',NULL,400,0,10.30,'Em aberto'),
(21,8,4,'2026-11-26','2026-12-01',NULL,150,0,12.10,'Cancelado');
CREATE TABLE consumo(id INTEGER PRIMARY KEY, id_produto INTEGER, mes TEXT, quantidade INTEGER);
`;
(function(){ // consumo mensal (set/out/nov 2026)
  const c={1:[320,350,380],2:[120,140,130],3:[400,420,390],4:[90,95,110],5:[40,45,50],6:[850,900,950],7:[30,25,20],8:[180,210,220],9:[110,130,140],10:[240,260,280]};
  const meses=['2026-09-01','2026-10-01','2026-11-01']; let id=1, rows=[];
  for(const p in c) c[p].forEach((q,i)=>rows.push(`(${id++},${p},'${meses[i]}',${q})`));
  window.__CONSUMO = 'INSERT INTO consumo VALUES '+rows.join(',')+';';
})();

const TABLES = [
  {name:'produtos', desc:'Cadastro de materiais e estoque atual', cols:[
    ['id','INT · chave primária'],['produto','Nome do material'],['categoria','Matéria-prima, Químicos ou Embalagem'],['estoque','Quantidade disponível hoje'],['preco','Preço unitário (R$)'],['fornecedor','Nome do fornecedor (pode ser NULL)'],['id_fornecedor','Chave estrangeira → fornecedores.id'],['estoque_minimo','Ponto mínimo de segurança']]},
  {name:'fornecedores', desc:'Quem vende para a empresa', cols:[
    ['id','INT · chave primária'],['nome','Nome do fornecedor'],['cidade','Cidade'],['uf','Estado'],['prazo_medio_dias','Prazo de entrega prometido (dias)']]},
  {name:'pedidos_compra', desc:'Pedidos de compra emitidos', cols:[
    ['id','INT · chave primária'],['id_produto','→ produtos.id'],['id_fornecedor','→ fornecedores.id'],['data_pedido','Data do pedido (AAAA-MM-DD)'],['data_prevista','Data prometida de entrega'],['data_entrega','Data real de entrega (NULL se em aberto)'],['quantidade','Quantidade pedida'],['quantidade_entregue','Quantidade recebida'],['valor_unitario','Preço pago por unidade (R$)'],['status','Entregue, Em aberto ou Cancelado']]},
  {name:'consumo', desc:'Consumo mensal de cada material', cols:[
    ['id','INT · chave primária'],['id_produto','→ produtos.id'],['mes','Primeiro dia do mês (AAAA-MM-01)'],['quantidade','Quantidade consumida no mês']]},
];

const DAYS = [
  {n:1, title:'Consultas e filtros', short:'Filtros', topics:'SELECT · WHERE · AND/OR · IN · BETWEEN · LIKE · NULL', kw:['SELECT ','*','FROM ','WHERE ','AND ','OR ','NOT ','IN (|)','BETWEEN ',"LIKE '|'","'|'",'IS NULL','IS NOT NULL','=','<','>','<=','>=','<>','(|)',', ',';','%']},
  {n:2, title:'Ordenar e transformar', short:'Ordenação', topics:'ORDER BY · DISTINCT · LIMIT · AS · funções', kw:['SELECT ','FROM ','WHERE ','ORDER BY ','ASC','DESC','DISTINCT ','LIMIT ','OFFSET ','AS ','UPPER(|)','CONCAT(|)','ROUND(|, 2)','CHAR_LENGTH(|)',"'|'",'*','(|)',', ',';']},
  {n:3, title:'Indicadores', short:'Indicadores', topics:'COUNT · SUM · AVG · MIN/MAX · GROUP BY · HAVING', kw:['SELECT ','FROM ','WHERE ','GROUP BY ','HAVING ','ORDER BY ','COUNT(*)','COUNT(|)','SUM(|)','AVG(|)','MIN(|)','MAX(|)','ROUND(|, 2)','DISTINCT ','AS ','DESC',"'|'",'(|)',', ',';']},
  {n:4, title:'Cruzar tabelas', short:'JOIN', topics:'INNER JOIN · LEFT JOIN · chaves · 3 tabelas', kw:['SELECT ','FROM ','INNER JOIN ','LEFT JOIN ','ON ','p.','f.','pc.','c.','WHERE ','GROUP BY ','ORDER BY ','IS NULL','COUNT(|)','SUM(|)','AS ',"'|'",'=','(|)',', ',';']},
  {n:5, title:'Tratar informações', short:'Tratamento', topics:'CASE WHEN · COALESCE · datas · DATEDIFF', kw:['CASE ','WHEN ','THEN ','ELSE ','END','COALESCE(|)','IFNULL(|)','DATEDIFF(|)','CURDATE()','MONTH(|)',"DATE_FORMAT(|, '%Y-%m')",'DATE_ADD(|, INTERVAL 5 DAY)','IS NULL','SELECT ','FROM ','WHERE ','GROUP BY ','AS ',"'|'",'(|)',', ']},
  {n:6, title:'Consultas complexas', short:'Subqueries', topics:'Subqueries · CTE (WITH) · UNION · funções de janela', kw:['WITH ',' AS (|)','SELECT ','FROM ','WHERE ','IN (|)','NOT IN (|)','UNION ','UNION ALL ','OVER (|)','PARTITION BY ','ROW_NUMBER()','RANK()','ORDER BY ','GROUP BY ','AVG(|)','SUM(|)','(|)',', ',';']},
  {n:7, title:'Projeto: compras e estoque', short:'Projeto', topics:'Indicadores · OTIF · lead time · cobertura · relatórios', kw:['WITH ','SELECT ','FROM ','JOIN ','LEFT JOIN ','ON ','WHERE ','GROUP BY ','CASE WHEN ','THEN ','ELSE ','END','SUM(|)','AVG(|)','COUNT(*)','ROUND(|, 1)','DATEDIFF(|)','COALESCE(|)','100.0 * ','CREATE VIEW ','(|)',', ']},
];

/* Helpers de conteúdo */
const ul = a => '<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';

