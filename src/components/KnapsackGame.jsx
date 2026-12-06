import { useState, useMemo } from 'react';
import {
  Backpack,
  Shuffle,
  RotateCcw,
  CheckCircle2,
  Eye,
  Weight,
  Gem,
} from 'lucide-react';
import {
  solveKnapsack,
  generateKnapsackChallenge,
} from '../algorithms/knapsack.js';

const DIFFICULTIES = [
  { id: 'facil', label: 'Fácil' },
  { id: 'medio', label: 'Médio' },
  { id: 'dificil', label: 'Difícil' },
];

export default function KnapsackGame({ onCompleteMatch }) {
  const [difficulty, setDifficulty] = useState('facil');
  const [challenge, setChallenge] = useState(() =>
    generateKnapsackChallenge('facil')
  );
  const [pickedIds, setPickedIds] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const solution = useMemo(
    () => solveKnapsack(challenge.items, challenge.capacity),
    [challenge]
  );

  const optimalSet = useMemo(
    () => new Set(solution.optimalItemIds),
    [solution.optimalItemIds]
  );
  const pathSet = useMemo(() => new Set(solution.path), [solution.path]);

  const currentStats = useMemo(() => {
    return challenge.items.reduce(
      (acc, item) => {
        if (pickedIds.includes(item.id)) {
          acc.weight += item.weight;
          acc.value += item.value;
        }
        return acc;
      },
      { weight: 0, value: 0 }
    );
  }, [challenge.items, pickedIds]);

  const isOverload = currentStats.weight > challenge.capacity;
  const fillPct = Math.min(
    100,
    Math.round((currentStats.weight / challenge.capacity) * 100)
  );

  function loadNewChallenge(nextDiff = difficulty) {
    setDifficulty(nextDiff);
    setChallenge(generateKnapsackChallenge(nextDiff));
    setPickedIds([]);
    setSubmitted(false);
    setShowTable(false);
  }

  function toggleItem(id) {
    setPickedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setSubmitted(false);
  }

  function handleSubmit() {
    if (isOverload) return;
    setSubmitted(true);
    setShowTable(true);

    const isOptimal = currentStats.value >= solution.optimalValue;
    const ratio =
      solution.optimalValue > 0
        ? currentStats.value / solution.optimalValue
        : 1;
    const awarded = isOptimal ? 100 : Math.max(20, Math.round(ratio * 90));

    onCompleteMatch({
      mode: 'Mochila 0-1',
      difficulty,
      playerResult: `Valor ${currentStats.value} (${currentStats.weight}/${challenge.capacity} kg)`,
      optimalResult: `Valor ${solution.optimalValue} (${solution.totalWeight}/${challenge.capacity} kg)`,
      isOptimal,
      points: awarded,
    });
  }

  const isOptimal = !isOverload && currentStats.value >= solution.optimalValue;

  return (
    <div>
      <div className="game-header">
        <div className="game-title-group">
          <h1>
            <Backpack size={26} color="#6ee7b7" />
            Mochila 0-1 — Carga Espacial
          </h1>
          <p>
            Selecione os módulos que maximizam o valor total sem ultrapassar a
            capacidade máxima de <strong className="mono">{challenge.capacity} kg</strong>.
          </p>
        </div>

        <div className="controls-bar">
          <div className="difficulty-tabs" role="tablist">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`difficulty-tab ${difficulty === d.id ? 'active' : ''}`}
                onClick={() => loadNewChallenge(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadNewChallenge(difficulty)}
          >
            <Shuffle size={15} />
            Nova Missão
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-label">Peso Usado</div>
          <div
            className="stat-value"
            style={{
              color: isOverload ? 'var(--accent-rose)' : 'var(--accent-cyan)',
            }}
          >
            {currentStats.weight} / {challenge.capacity} kg
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Valor Selecionado</div>
          <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>
            {currentStats.value}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Valor Ótimo (DP)</div>
          <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>
            {submitted || showTable ? solution.optimalValue : '???'}
          </div>
        </div>
      </div>

      {/* Área de Seleção */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <strong style={{ fontSize: '0.92rem' }}>
              Capacidade da Nave ({fillPct}%)
            </strong>
            {isOverload && (
              <span className="badge badge-rose" style={{ marginLeft: 10 }}>
                Capacidade excedida! Remova algum item.
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setPickedIds([]);
                setSubmitted(false);
              }}
              disabled={pickedIds.length === 0}
            >
              <RotateCcw size={15} />
              Esvaziar
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowTable((v) => !v)}
            >
              <Eye size={15} />
              {showTable ? 'Ocultar Tabela DP' : 'Ver Tabela DP'}
            </button>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleSubmit}
              disabled={isOverload}
            >
              <CheckCircle2 size={15} />
              Confirmar Carga
            </button>
          </div>
        </div>

        <div className="capacity-bar">
          <div
            className={`capacity-fill ${isOverload ? 'overload' : ''}`}
            style={{ width: `${fillPct}%` }}
          />
        </div>

        <div className="knapsack-grid">
          {challenge.items.map((item) => {
            const isPicked = pickedIds.includes(item.id);
            const isOpt = (submitted || showTable) && optimalSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`item-card ${isPicked ? 'picked' : ''} ${
                  isOpt ? 'optimal-pick' : ''
                }`}
                onClick={() => toggleItem(item.id)}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '1.5rem' }}>{item.emoji}</span>
                  {isPicked && (
                    <span className="badge badge-indigo">Na mochila</span>
                  )}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  {item.name}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Weight size={14} color="#67e8f9" />
                    <strong className="mono">{item.weight} kg</strong>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Gem size={14} color="#fcd34d" />
                    <strong className="mono">{item.value} pts</strong>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resultado */}
      {submitted && (
        <div className={`result-banner ${isOptimal ? 'optimal' : 'good'}`}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {isOptimal
                ? '🚀 Carga Ótima Montada!'
                : '📦 Boa escolha, mas a DP encontrou um valor maior!'}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Seu valor: <strong className="mono">{currentStats.value}</strong> | Valor
              ótimo:{' '}
              <strong className="mono" style={{ color: '#6ee7b7' }}>
                {solution.optimalValue}
              </strong>{' '}
              (usando {solution.totalWeight}/{challenge.capacity} kg)
            </p>
          </div>
          {!isOptimal && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPickedIds(solution.optimalItemIds)}
            >
              Aplicar Carga Ótima
            </button>
          )}
        </div>
      )}

      {/* Tabela DP da Mochila */}
      {showTable && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
            Tabela de Programação Dinâmica — <code className="mono">dp[i][w]</code>
          </h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Cada célula guarda o maior valor possível usando os primeiros{' '}
            <code className="mono">i</code> itens com capacidade máxima{' '}
            <code className="mono">w</code>. O caminho em verde mostra o backtracking.
          </p>

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>Item \ Cap.</th>
                  {Array.from({ length: challenge.capacity + 1 }, (_, w) => (
                    <th key={w}>{w}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {solution.dp.map((row, i) => (
                  <tr key={i}>
                    <th style={{ textAlign: 'left', whiteSpace: 'nowrap' }}>
                      {i === 0
                        ? '0 (vazio)'
                        : `${challenge.items[i - 1].emoji} (${challenge.items[i - 1].weight}kg, ${challenge.items[i - 1].value})`}
                    </th>
                    {row.map((val, w) => (
                      <td
                        key={w}
                        className={pathSet.has(`${i},${w}`) ? 'dp-path' : ''}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
