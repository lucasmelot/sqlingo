# SQLingo

Aprenda SQL (MySQL) com trilhas gamificadas, praticando com os dados de uma empresa fictícia (Aurora Indústria): produtos, fornecedores, pedidos de compra e consumo.

**Acesse:** https://lucasmelot.github.io/sqlingo/

## Trilhas

- **Intensivo de SQL** (7 etapas): o essencial de SQL para o dia a dia, de filtros a um projeto prático com indicadores de compras e estoque (OTIF, lead time, cobertura, ruptura).
- **Do básico ao avançado** (13 módulos): tudo do intensivo e mais primeiros passos, funções de janela avançadas, EXISTS e CTE recursiva, INSERT/UPDATE/DELETE, criação de tabelas, índices e um projeto avançado.

As trilhas não têm prazo. No mapa, cada etapa tem duas bolhas: a **aula** (fica 100% assim que você a conclui) e, logo depois, os **exercícios** da etapa. Para avançar, conclua a aula e pelo menos metade dos exercícios. Você escolhe a trilha ao abrir o site e pode trocar quando quiser no Perfil; o progresso das etapas em comum vale para as duas.

## O que tem

- **Exercícios da trilha**: uma lista por etapa, com enunciados que dizem a tabela, as colunas e a ordem esperadas, sem dizer qual comando usar.
- **Treino prático**: 260 exercícios extras (20 por aula), diferentes dos da trilha, na aba Exercícios. Não contam para o progresso da trilha, só para XP e domínio.
- **Correção automática**: a consulta roda num banco de dados real dentro do navegador (sql.js com dialeto MySQL emulado), e o professor mostra a nota, onde você errou, a consulta corrigida e a comparação de resultados. Quem chega ao resultado certo por outro caminho tira 10 e vê a solução de referência.
- **Dados sempre à vista**: cada exercício mostra a tabela usada, e um toque na coluna a insere no editor.
- **Gamificação**: XP, sequência de dias, combos, níveis e conquistas.
- **Progresso na nuvem**: login com Google e sincronização pelo Firebase Firestore, incluindo a trilha escolhida.
- **Layout responsivo**: coluna única no celular; em telas largas, trilha em duas colunas, lista de aulas lateral e exercício ocupando a largura da tela.

## Estrutura

Site estático, sem build: os scripts são carregados em ordem pelo `index.html`.

```
index.html              estrutura da página
css/styles.css          estilos
js/data/schema.js       banco fictício (tabelas e dados) e módulos do intensivo
js/data/lessons.js      aulas do intensivo
js/data/exercises.js    exercícios da trilha do intensivo
js/data/advanced.js     aulas e exercícios dos módulos extras (básico ao avançado)
js/data/practice.js     banco do Treino prático (20 por aula)
js/data/tracks.js       módulos, trilhas e cálculo de progresso
js/core/engine.js       motor SQL (sql.js + funções MySQL emuladas)
js/core/grader.js       correção e diagnóstico das consultas
js/core/state.js        estado, XP, conquistas e histórico
js/ui/ui.js             componentes (editor, tabelas, ícones, toasts)
js/ui/exercise.js       tela de exercício e feedback do professor
js/ui/views.js          telas: Trilha, Exercícios, Histórico e Perfil
js/ui/lesson.js         aula em tela cheia
js/cloud.js             login Google e sincronização (Firebase)
js/main.js              inicialização e autoteste
```

Para rodar localmente, sirva a pasta com qualquer servidor estático (por exemplo `npx serve .`) e abra no navegador. No console, `__selftest()` executa todas as soluções de referência e lista as que não passam na própria correção (o esperado é uma lista vazia).

## Tecnologia

- HTML, CSS e JavaScript puros, em arquivos separados.
- [sql.js](https://github.com/sql-js/sql.js) para executar SQL no navegador.
- Firebase Authentication (Google) e Cloud Firestore para salvar o progresso de cada usuário.
