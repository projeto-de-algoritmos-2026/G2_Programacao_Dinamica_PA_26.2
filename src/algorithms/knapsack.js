/**
 * Algoritmo da Mochila 0-1 (0/1 Knapsack) com Programação Dinâmica
 * Complexidade de tempo e espaço: O(n * W)
 */

export function solveKnapsack(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      if (item.weight <= w) {
        dp[i][w] = Math.max(
          dp[i - 1][w],
          dp[i - 1][w - item.weight] + item.value
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Reconstrução (Backtracking)
  const optimalItemIds = [];
  const path = [];
  let w = capacity;

  for (let i = n; i >= 1; i--) {
    path.push(`${i},${w}`);
    if (dp[i][w] !== dp[i - 1][w]) {
      const item = items[i - 1];
      optimalItemIds.push(item.id);
      w -= item.weight;
    }
  }
  path.push(`0,${w}`);
  optimalItemIds.reverse();
  path.reverse();

  const totalWeight = items
    .filter((it) => optimalItemIds.includes(it.id))
    .reduce((acc, it) => acc + it.weight, 0);

  return {
    dp,
    optimalValue: dp[n][capacity],
    optimalItemIds,
    totalWeight,
    path,
  };
}

const ITEM_POOL = [
  { name: 'Núcleo Quântico', emoji: '⚛️' },
  { name: 'Cristal de Plasma', emoji: '💎' },
  { name: 'Sensor Orbital', emoji: '🛰️' },
  { name: 'Módulo de Oxigênio', emoji: '🫧' },
  { name: 'Bateria Solar', emoji: '🔋' },
  { name: 'Chip Neural', emoji: '🧠' },
  { name: 'Escudo Térmico', emoji: '🛡️' },
  { name: 'Mapa Estelar', emoji: '🗺️' },
];

export function generateKnapsackChallenge(difficulty = 'facil') {
  const config = {
    facil: { count: 4, capacity: 7, maxWeight: 5, maxValue: 18 },
    medio: { count: 5, capacity: 10, maxWeight: 6, maxValue: 25 },
    dificil: { count: 6, capacity: 12, maxWeight: 7, maxValue: 35 },
  }[difficulty] || { count: 4, capacity: 7, maxWeight: 5, maxValue: 18 };

  const shuffled = [...ITEM_POOL].sort(() => Math.random() - 0.5);
  const items = shuffled.slice(0, config.count).map((meta, idx) => ({
    id: `item-${idx + 1}`,
    name: meta.name,
    emoji: meta.emoji,
    weight: Math.floor(Math.random() * config.maxWeight) + 1,
    value: Math.floor(Math.random() * config.maxValue) + 5,
  }));

  return {
    capacity: config.capacity,
    items,
  };
}

