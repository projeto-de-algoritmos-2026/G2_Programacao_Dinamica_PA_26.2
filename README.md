# Echo Blade — Torre de Aethelgard

Um **RPG Roguelike tático** desenvolvido em **Vite + React (JavaScript)** para o trabalho de **Projeto de Algoritmos (PA)**.

Na superfície, o jogador vive uma expedição de fantasia sombria enfrentando 3 guardiões em uma torre mística. **Por baixo dos panos**, cada mecânica central de combate, combo e inventário é alimentada por algoritmos clássicos de **Programação Dinâmica**.

## Como a Programação Dinâmica está escondida no jogo

| Mecânica no Jogo | O que o jogador vê | Algoritmo de DP oculto | Complexidade |
| :--- | :--- | :--- | :---: |
| **Forja do Guardião** | Escolher relíquias para a mochila antes do chefe sem exceder o limite de peso. | **Mochila 0-1 (Knapsack)** — calcula o poder máximo possível para conceder o bônus secreto *Sinergia Perfeita*. | $O(n \times W)$ |
| **Duelo de Posturas** | Inserir *Esquivas* e *Brechas* para sincronizar golpes contra o padrão do chefe e causar Críticos. | **Alinhamento de Sequências (Needleman-Wunsch)** — compara o alinhamento do jogador com o ótimo global para definir o Rank (`S/A/B/C`) e o dano. | $O(m \times n)$ |
| **Quebra de Escudo Arcano** | Ativar runas da esquerda para a direita em ordem crescente de poder para lançar o Golpe Final. | **Maior Subsequência Crescente (LIS)** — encontra a maior cadeia possível na arena para ativar a *Sobrecarga Arcana*. | $O(n^2)$ |

> **Modo Raio-X PA:** No canto superior direito da tela há um botão discreto (`Raio-X PA`, desligado por padrão). Ao ativá-lo durante a apresentação do trabalho, o jogo revela em tempo real as matrizes/vetores `dp` e o caminho de *backtracking* que estão governando a batalha.

## Como Executar

Pré-requisito: **Node.js 18+**

```bash
# Instalar dependências
npm install

# Rodar o jogo localmente
npm run dev

# Build de produção
npm run build
```

## Estrutura do Projeto

```text
src/
├── algorithms/
│   ├── sequenceAlignment.js            # Needleman-Wunsch (motor do Duelo de Posturas)
│   ├── longestIncreasingSubsequence.js # LIS (motor da Quebra de Escudo Arcano)
│   └── knapsack.js                     # Mochila 0-1 (motor da Forja do Guardião)
├── game/
│   └── campaignData.js                 # Chefes, andares, golpes, relíquias e ranks
├── components/rpg/
│   ├── BattleArenaHeader.jsx           # Arena Herói vs Chefe com barras de HP
│   ├── ForgeInventoryPhase.jsx         # Forja / Mochila de relíquias
│   ├── BattleClashPhase.jsx            # Duelo tático de sincronia de golpes
│   └── ArcaneChainPhase.jsx            # Canalização de runas arcanas crescentes
├── App.jsx
├── main.jsx
└── index.css
```
