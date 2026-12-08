/**
 * Algoritmo de Agendamento de Intervalos com Peso (Weighted Interval Scheduling)
 * Complexidade de tempo: O(n log n) (ordenação + busca binária + DP linear)
 * Complexidade de espaço: O(n)
 *
 * Recorrência:
 *   dp[0] = 0
 *   dp[i] = max(dp[i - 1], peso[i] + dp[p(i)])
 * onde p(i) é o último intervalo compatível (término <= início de i).
 */

export function hasOverlap(a, b) {
  return a.start < b.end && b.start < a.end;
}

function findLastCompatible(sorted, index) {
  let lo = 0;
  let hi = index - 1;
  let best = 0; // 1-based; 0 significa nenhum compatível

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (sorted[mid].end <= sorted[index].start) {
      best = mid + 1;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }

  return best;
}

export function solveWeightedIntervalScheduling(intervals) {
  const sorted = [...intervals].sort((a, b) =>
    a.end !== b.end ? a.end - b.end : a.start - b.start
  );
  const n = sorted.length;

  const p = Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[i] = findLastCompatible(sorted, i - 1);
  }

  const dp = Array(n + 1).fill(0);
  const steps = [];

  for (let i = 1; i <= n; i++) {
    const item = sorted[i - 1];
    const skipVal = dp[i - 1];
    const takeVal = item.value + dp[p[i]];
    const took = takeVal > skipVal;
    dp[i] = took ? takeVal : skipVal;

    steps.push({
      i,
      pIndex: p[i],
      skipVal,
      takeVal,
      took,
      dpSnapshot: [...dp],
      explanation: took
        ? `Incluir "${item.name}" [${item.start}h–${item.end}h, +${item.value}]: ${item.value} + dp[p(${i})=${p[i]}] (${dp[p[i]]}) = ${takeVal} > ignorar (${skipVal}) → dp[${i}] = ${dp[i]}`
        : `Ignorar "${item.name}" [${item.start}h–${item.end}h, +${item.value}]: ignorar (${skipVal}) ≥ incluir (${takeVal}) → dp[${i}] = ${dp[i]}`,
    });
  }

  // Reconstrução (Backtracking)
  const optimalIds = [];
  const optimalSortedIndices = [];
  let i = n;
  while (i > 0) {
    const item = sorted[i - 1];
    if (item.value + dp[p[i]] > dp[i - 1]) {
      optimalIds.push(item.id);
      optimalSortedIndices.push(i);
      i = p[i];
    } else {
      i -= 1;
    }
  }
  optimalIds.reverse();
  optimalSortedIndices.reverse();

  return {
    sorted,
    p,
    dp,
    optimalValue: dp[n],
    optimalIds,
    optimalSortedIndices,
    steps,
  };
}
