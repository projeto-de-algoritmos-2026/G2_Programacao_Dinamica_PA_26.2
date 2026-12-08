/**
 * Persistência local (localStorage) de recordes, conquistas e histórico de expedições.
 */

const STORAGE_KEY = 'echo_blade_records_v2';

const DEFAULT_RECORDS = {
  bestScore: 0,
  bestPerfectRanks: 0,
  bestInfiniteFloor: 0,
  normalCleared: false,
  hardCleared: false,
  totalRuns: 0,
  recentRuns: [], // últimas 5 partidas
};

export function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RECORDS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_RECORDS,
      ...parsed,
      recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns : [],
    };
  } catch {
    return { ...DEFAULT_RECORDS };
  }
}

export function saveRunRecord({ mode, score, perfectRanks, maxFloor, victory }) {
  const current = loadRecords();
  const next = {
    bestScore: Math.max(current.bestScore, score),
    bestPerfectRanks: Math.max(current.bestPerfectRanks, perfectRanks),
    bestInfiniteFloor:
      mode === 'infinite'
        ? Math.max(current.bestInfiniteFloor, maxFloor)
        : current.bestInfiniteFloor,
    normalCleared: current.normalCleared || (mode === 'normal' && victory),
    hardCleared: current.hardCleared || (mode === 'hard' && victory),
    totalRuns: current.totalRuns + 1,
    recentRuns: [
      {
        id: Date.now(),
        mode,
        score,
        perfectRanks,
        maxFloor,
        victory,
        date: new Date().toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...current.recentRuns,
    ].slice(0, 5),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignora falha de quota/modo privado
  }

  return next;
}

export function clearRecords() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora
  }
  return { ...DEFAULT_RECORDS };
}
