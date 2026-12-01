# SQLingo

Intensivo de SQL (MySQL) em 7 dias, gamificado, para quem vai trabalhar com dados de Supply Chain.

**Acesse:** https://lucasmelot.github.io/sqlingo/

## O que tem

- **Trilha de 7 dias**: de `SELECT` e filtros até um projeto de indicadores (OTIF, lead time, cobertura, ruptura).
- **Exercícios**: mais de 90 questões por dia de estudo, incluindo "encontre o erro" e interpretação de consultas.
- **Correção automática**: a consulta roda num banco de dados real dentro do navegador (sql.js com dialeto MySQL emulado), e o professor mostra a nota, onde você errou, a consulta corrigida e a comparação de resultados.
- **Gamificação**: XP, sequência de dias, combos, níveis e conquistas.
- **Progresso na nuvem**: login com Google e sincronização pelo Firebase Firestore, para continuar em qualquer aparelho.

## Tecnologia

- Página única (`index.html`), sem build.
- [sql.js](https://github.com/sql-js/sql.js) para executar SQL no navegador.
- Firebase Authentication (Google) e Cloud Firestore para salvar o progresso de cada usuário.
