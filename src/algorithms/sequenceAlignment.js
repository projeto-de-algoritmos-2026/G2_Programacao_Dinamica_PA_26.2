/**
 * Algoritmo de Alinhamento Global de Sequências (Needleman-Wunsch)
 * Complexidade de tempo e espaço: O(m * n)
 */

export const DEFAULT_ALIGNMENT_SCORES = {
  match: 2,
  mismatch: -1,
  gap: -2,
};

export function solveSequenceAlignment(
  seqA,
  seqB,
  scores = DEFAULT_ALIGNMENT_SCORES
) {
  const a = seqA.toUpperCase();
  const b = seqB.toUpperCase();
  const m = a.length;
  const n = b.length;

  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  const directions = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill('start')
  );
  const steps = [];

  for (let i = 1; i <= m; i++) {
    dp[i][0] = i * scores.gap;
    directions[i][0] = 'up';
    steps.push({
      i,
      j: 0,
      value: dp[i][0],
      from: 'up',
      explanation: `Base: gap na Sequência B (${i} × ${scores.gap} = ${dp[i][0]})`,
    });
  }

  for (let j = 1; j <= n; j++) {
    dp[0][j] = j * scores.gap;
    directions[0][j] = 'left';
    steps.push({
      i: 0,
      j,
      value: dp[0][j],
      from: 'left',
      explanation: `Base: gap na Sequência A (${j} × ${scores.gap} = ${dp[0][j]})`,
    });
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const isMatch = a[i - 1] === b[j - 1];
      const diagScore =
        dp[i - 1][j - 1] + (isMatch ? scores.match : scores.mismatch);
      const upScore = dp[i - 1][j] + scores.gap;
      const leftScore = dp[i][j - 1] + scores.gap;

      let best = diagScore;
      let from = 'diag';

      if (upScore > best) {
        best = upScore;
        from = 'up';
      }
      if (leftScore > best) {
        best = leftScore;
        from = 'left';
      }

      dp[i][j] = best;
      directions[i][j] = from;

      steps.push({
        i,
        j,
        value: best,
        from,
        explanation:
          from === 'diag'
            ? `Diagonal (${a[i - 1]} vs ${b[j - 1]}): ${dp[i - 1][j - 1]} + (${
                isMatch ? `+${scores.match}` : scores.mismatch
              }) = ${best}`
            : from === 'up'
            ? `Cima (gap em B): ${dp[i - 1][j]} + (${scores.gap}) = ${best}`
            : `Esquerda (gap em A): ${dp[i][j - 1]} + (${scores.gap}) = ${best}`,
      });
    }
  }

  // Reconstrução (Backtracking)
  let alignedA = '';
  let alignedB = '';
  const path = [];
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    path.push(`${i},${j}`);
    const dir = directions[i][j];
    if (dir === 'diag' && i > 0 && j > 0) {
      alignedA = a[i - 1] + alignedA;
      alignedB = b[j - 1] + alignedB;
      i--;
      j--;
    } else if (dir === 'up' && i > 0) {
      alignedA = a[i - 1] + alignedA;
      alignedB = '-' + alignedB;
      i--;
    } else {
      alignedA = '-' + alignedA;
      alignedB = b[j - 1] + alignedB;
      j--;
    }
  }
  path.push('0,0');
  path.reverse();

  return {
    seqA: a,
    seqB: b,
    dp,
    directions,
    optimalScore: dp[m][n],
    alignedA,
    alignedB,
    path,
    steps,
  };
}

export function evaluatePlayerAlignment(
  rowA,
  rowB,
  scores = DEFAULT_ALIGNMENT_SCORES
) {
  const len = Math.max(rowA.length, rowB.length);
  const columns = [];
  let totalScore = 0;

  for (let k = 0; k < len; k++) {
    const chA = rowA[k] ?? '-';
    const chB = rowB[k] ?? '-';

    let type = 'gap';
    let points = scores.gap;

    if (chA === '-' && chB === '-') {
      type = 'double-gap';
      points = scores.gap * 2;
    } else if (chA === '-' || chB === '-') {
      type = 'gap';
      points = scores.gap;
    } else if (chA === chB) {
      type = 'match';
      points = scores.match;
    } else {
      type = 'mismatch';
      points = scores.mismatch;
    }

    totalScore += points;
    columns.push({ chA, chB, type, points });
  }

  return { columns, totalScore };
}

const PRESET_CHALLENGES = {
  facil: [
    { seqA: 'GATTACA', seqB: 'GCATGCA', label: 'Amostra Alfa (DNA)' },
    { seqA: 'ACGTAC', seqB: 'AGTACG', label: 'Fita Beta (DNA)' },
    { seqA: 'CATG', seqB: 'CATTG', label: 'Mutação Simples' },
    { seqA: 'GCTA', seqB: 'GATA', label: 'Sequência Curta' },
  ],
  medio: [
    { seqA: 'AGTGATG', seqB: 'GTTAG', label: 'Segmento Viral' },
    { seqA: 'TGACGTAC', seqB: 'GACGATC', label: 'Cadeia Mitocondrial' },
    { seqA: 'ATCGATCG', seqB: 'ACGTTCG', label: 'Gene Sintético' },
  ],
  dificil: [
    { seqA: 'AGCTGACGT', seqB: 'GCTAGCGAT', label: 'Genoma Complexo' },
    { seqA: 'CGTACGTTA', seqB: 'CGATCGTAA', label: 'Mutação Múltipla' },
    { seqA: 'TGCATGCTA', seqB: 'GCTACGTCA', label: 'Protocolo Ômega' },
  ],
};

export function generateAlignmentChallenge(difficulty = 'facil', prevA = '') {
  const list = PRESET_CHALLENGES[difficulty] || PRESET_CHALLENGES.facil;
  const filtered = list.filter((item) => item.seqA !== prevA);
  const pool = filtered.length > 0 ? filtered : list;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return { ...pick };
}

