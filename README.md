# DP Arena — Jogos Interativos de Programação Dinâmica

Repositório do trabalho de **Projeto de Algoritmos (PA)** focado em algoritmos clássicos de **Programação Dinâmica**, desenvolvido como uma aplicação interativa em **Vite + React (JavaScript)**.

## Desafios Implementados

1. **Alinhamento de Sequências (Needleman-Wunsch)** — Complexidade $O(m \times n)$
   - O jogador insere e remove lacunas (`-`) em duas fitas de DNA (ou sequências personalizadas) buscando maximizar a pontuação global (*Match* `+2`, *Mismatch* `-1`, *Gap* `-2`).
   - Ao finalizar, o jogo compara a jogada com a solução ótima, destaca o caminho de *backtracking* e permite **animar passo a passo** o preenchimento da matriz DP.

2. **Maior Subsequência Crescente (LIS)** — Complexidade $O(n^2)$
   - O jogador seleciona cristais numéricos da esquerda para a direita formando a maior subsequência estritamente crescente possível.
   - Suporta sequências aleatórias em 3 dificuldades (*Fácil*, *Médio*, *Difícil*) ou entrada personalizada, além de visualização passo a passo do vetor `dp[]` e `prev[]`.

3. **Mochila 0-1 (Bônus)** — Complexidade $O(n \times W)$
   - O jogador escolhe itens com peso e valor para maximizar a pontuação sem ultrapassar a capacidade da nave, visualizando a tabela DP completa e o caminho ótimo reconstruído.

4. **Placar e Histórico**
   - Pontuação acumulada, taxa de soluções ótimas e histórico salvo localmente no navegador (`localStorage`).

## Como Executar

Pré-requisito: **Node.js 18+**

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```

## Estrutura do Projeto

```text
src/
├── algorithms/
│   ├── sequenceAlignment.js           # Needleman-Wunsch + avaliação do jogador
│   ├── longestIncreasingSubsequence.js # LIS com vetor dp[], prev[] e passos
│   └── knapsack.js                    # Mochila 0-1 com backtracking
├── components/
│   ├── Navbar.jsx                     # Navegação e resumo de pontuação
│   ├── HomeHub.jsx                    # Tela inicial e guia de conceitos DP
│   ├── SequenceAlignmentGame.jsx      # Jogo de Alinhamento + matriz DP animada
│   ├── LisGame.jsx                    # Jogo de LIS + vetor dp[] animado
│   ├── KnapsackGame.jsx               # Jogo da Mochila 0-1 + tabela DP
│   └── RankingPanel.jsx               # Histórico e métricas do jogador
├── utils/
│   └── storage.js                     # Persistência do placar em localStorage
├── App.jsx
├── main.jsx
└── index.css
```
