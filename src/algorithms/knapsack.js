/**
 * Algoritmo da Mochila 0-1 (0/1 Knapsack) com Programação Dinâmica
 * Complexidade de tempo e espaço: O(n * W)
 *
 * Recorrência:
 *   dp[i][w] = max(dp[i - 1][w], dp[i - 1][w - peso[i]] + valor[i])  se peso[i] <= w
 *   dp[i][w] = dp[i - 1][w]                                          caso contrário
 */

export function solveKnapsack(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const steps = [];

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= capacity; w++) {
      if (item.weight <= w) {
        const skipVal = dp[i - 1][w];
        const takeVal = dp[i - 1][w - item.weight] + item.value;
        const took = takeVal > skipVal;
        dp[i][w] = took ? takeVal : skipVal;

        steps.push({
          i,
          w,
          value: dp[i][w],
          took,
          explanation: took
            ? `Relíquia "${item.name}" (${item.weight}kg, +${item.value}) com cap. ${w}kg: incluir (${dp[i - 1][w - item.weight]} + ${item.value} = ${takeVal}) > pular (${skipVal}) → dp[${i}][${w}] = ${dp[i][w]}`
            : `Relíquia "${item.name}" (${item.weight}kg, +${item.value}) com cap. ${w}kg: pular (${skipVal}) ≥ incluir (${takeVal}) → dp[${i}][${w}] = ${dp[i][w]}`,
        });
      } else {
        dp[i][w] = dp[i - 1][w];
        steps.push({
          i,
          w,
          value: dp[i][w],
          took: false,
          explanation: `"${item.name}" pesa ${item.weight}kg > capacidade ${w}kg → mantém dp[${i - 1}][${w}] = ${dp[i][w]}`,
        });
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
    steps,
  };
}
