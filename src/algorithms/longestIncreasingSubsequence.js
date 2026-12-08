/**
 * Algoritmo de Maior Subsequência Crescente (Longest Increasing Subsequence - LIS)
 * Abordagem clássica de Programação Dinâmica: O(n²)
 * dp[i] = tamanho da maior subsequência estritamente crescente terminando no índice i
 */

export function solveLIS(nums) {
  const n = nums.length;
  if (n === 0) {
    return {
      nums: [],
      dp: [],
      prev: [],
      maxLength: 0,
      optimalIndices: [],
      optimalValues: [],
      steps: [],
    };
  }

  const dp = Array(n).fill(1);
  const prev = Array(n).fill(-1);
  const steps = [];

  for (let i = 0; i < n; i++) {
    let updatedAny = false;
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
        prev[i] = j;
        updatedAny = true;
        steps.push({
          i,
          j,
          dpSnapshot: [...dp],
          explanation: `nums[${j}] (${nums[j]}) < nums[${i}] (${nums[i]}) → dp[${i}] atualizado para ${dp[i]} (vindo de índice ${j})`,
        });
      }
    }
    if (!updatedAny) {
      steps.push({
        i,
        j: -1,
        dpSnapshot: [...dp],
        explanation: `Posição ${i} (valor ${nums[i]}): nenhuma extensão maior encontrada, dp[${i}] permanece ${dp[i]}`,
      });
    }
  }

  let maxLength = 0;
  let bestEnd = 0;
  for (let i = 0; i < n; i++) {
    if (dp[i] > maxLength) {
      maxLength = dp[i];
      bestEnd = i;
    }
  }

  // Reconstrução da subsequência ótima
  const optimalIndices = [];
  let curr = bestEnd;
  while (curr !== -1) {
    optimalIndices.push(curr);
    curr = prev[curr];
  }
  optimalIndices.reverse();

  const optimalValues = optimalIndices.map((idx) => nums[idx]);

  return {
    nums,
    dp,
    prev,
    maxLength,
    optimalIndices,
    optimalValues,
    steps,
  };
}


