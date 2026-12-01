# SQLingo

Aprenda SQL (MySQL) com trilhas gamificadas, praticando com os dados de uma empresa fictícia (Aurora Indústria): produtos, fornecedores, pedidos de compra e consumo.

**Acesse:** https://lucasmelot.github.io/sqlingo/

## Trilhas

- **Intensivo de SQL** (7 etapas): o essencial de SQL para o dia a dia, de filtros a um projeto prático com indicadores de compras e estoque (OTIF, lead time, cobertura, ruptura).
- **Do básico ao avançado** (13 módulos): tudo do intensivo e mais primeiros passos, funções de janela avançadas, EXISTS e CTE recursiva, INSERT/UPDATE/DELETE, criação de tabelas, índices e um projeto avançado.

As trilhas não têm prazo: cada etapa tem uma aula e uma lista de exercícios, e a barra de progresso mostra onde você está e qual é o próximo passo. Você escolhe a trilha ao abrir o site e pode trocar quando quiser no Perfil; o progresso das etapas em comum vale para as duas.

## O que tem

- **Correção automática**: a consulta roda num banco de dados real dentro do navegador (sql.js com dialeto MySQL emulado), e o professor mostra a nota, onde você errou, a consulta corrigida e a comparação de resultados.
- **Dados sempre à vista**: cada exercício mostra a tabela usada, e um toque na coluna a insere no editor.
- **Gamificação**: XP, sequência de dias, combos, níveis e conquistas.
- **Progresso na nuvem**: login com Google e sincronização pelo Firebase Firestore, incluindo a trilha escolhida.

## Tecnologia

- Página única (`index.html`), sem build.
- [sql.js](https://github.com/sql-js/sql.js) para executar SQL no navegador.
- Firebase Authentication (Google) e Cloud Firestore para salvar o progresso de cada usuário.
