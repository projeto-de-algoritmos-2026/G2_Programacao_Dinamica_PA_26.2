# Echo Blade — Torre de Aethelgard

Um **RPG Roguelike tático** desenvolvido em **Vite + React (JavaScript)** para o trabalho de **Projeto de Algoritmos (PA)**.

Na superfície, o jogador vive uma expedição de fantasia sombria enfrentando guardiões em uma torre mística (Campanha, Torre Sombria e Modo Infinito). **Por baixo dos panos**, cada mecânica central de combate, combo, ritual temporal e inventário é alimentada por algoritmos clássicos de **Programação Dinâmica**.

## Como a Programação Dinâmica está escondida no jogo

| Mecânica no Jogo | O que o jogador vê | Algoritmo de DP oculto | Complexidade |
| :--- | :--- | :--- | :---: |
| **Forja do Guardião** | Escolher relíquias para a mochila antes dos chefes sem exceder o limite de peso. | **Mochila 0-1 (Knapsack)** — calcula o poder máximo possível para conceder o bônus secreto *Sinergia Perfeita* (+10 ATK e +15 HP). | $O(n \times W)$ |
| **Duelo de Posturas** | Inserir *Esquivas* e *Brechas* para sincronizar golpes contra o padrão do chefe e causar Críticos. | **Alinhamento de Sequências (Needleman-Wunsch)** — compara o alinhamento do jogador com o ótimo global para definir o Rank (`S/A/B/C`) e o dano. | $O(m \times n)$ |
| **Ritual de Feitiços** | Agendar feitiços em uma linha do tempo sem sobreposição de conjurações para maximizar o poder total. | **Weighted Interval Scheduling** — ordena por término, usa busca binária para `p(i)` e DP para encontrar o conjunto compatível ótimo. | $O(n \log n)$ |
| **Quebra de Escudo Arcano** | Ativar runas da esquerda para a direita em ordem crescente de poder para lançar o Golpe Final. | **Maior Subsequência Crescente (LIS)** — encontra a maior cadeia possível na arena para ativar a *Sobrecarga Arcana*. | $O(n^2)$ |

## Recursos Principais

- **Modo Raio-X PA Interativo:** No canto superior direito há o botão `Raio-X PA` (desligado por padrão). Ao ativá-lo, o jogo revela em tempo real:
  - A **fórmula de recorrência** e a **complexidade** de tempo/espaço de cada fase;
  - Um **player passo a passo** (*Animar DP / Anterior / Próximo / Final*) que preenche as matrizes e vetores `dp` com explicação de cada transição;
  - Destaque visual (`★ Ótimo`) dos itens, feitiços e runas da solução ótima após confirmar o turno.
- **Combate em Múltiplos Turnos:** O `HP` dos chefes diminui de forma real conforme o poder forjado na Mochila 0-1 e o Rank obtido. Se o chefe resistir, um novo turno se inicia com um novo desafio procedural.
- **Modos de Jogo e Rejogabilidade:** Campanha Clássica ou com **Desafios Procedurais**, **Torre Sombria (Andares 5–8)** e **Modo Infinito** com dificuldade escalável.
- **Hall da Fama Local & Áudio:** Persistência de recordes e histórico em `localStorage`, resumo detalhado por andar ao fim da partida e efeitos sonoros sintetizados via Web Audio API (com botão de *mute*).

## Vídeo de apresentação

https://drive.google.com/file/d/1OXL_z3KnyTIwjqmWFkeIEqdBsbDbdmeh/view?usp=sharing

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
│   ├── knapsack.js                     # Mochila 0-1 + steps (motor da Forja)
│   ├── sequenceAlignment.js            # Needleman-Wunsch + steps (motor do Duelo)
│   ├── weightedIntervalScheduling.js   # Weighted Interval Scheduling + steps (motor do Ritual)
│   └── longestIncreasingSubsequence.js # LIS + steps (motor da Quebra de Escudo Arcano)
├── game/
│   ├── campaignData.js                 # Campanha, Torre Sombria e geradores procedurais
│   ├── storage.js                      # Persistência de recordes e histórico (localStorage)
│   └── soundEffects.js                 # Efeitos sonoros sintéticos (Web Audio API)
├── components/rpg/
│   ├── BattleArenaHeader.jsx           # Arena Herói vs Chefe com barras de HP
│   ├── DpStepPlayer.jsx                # Player passo a passo + fórmula de recorrência (Raio-X PA)
│   ├── ForgeInventoryPhase.jsx         # Forja / Mochila de relíquias
│   ├── BattleClashPhase.jsx            # Duelo tático de sincronia de golpes
│   ├── SpellRitualPhase.jsx            # Linha do tempo de feitiços (Weighted Interval Scheduling)
│   └── ArcaneChainPhase.jsx            # Canalização de runas arcanas crescentes
├── App.jsx
├── main.jsx
└── index.css
```
