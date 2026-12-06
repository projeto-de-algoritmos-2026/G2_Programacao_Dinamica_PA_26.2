import { useState, useMemo, useEffect } from 'react';
import {
  TrendingUp,
  RotateCcw,
  Undo2,
  Shuffle,
  CheckCircle2,
  Eye,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import {
  solveLIS,
  generateLisChallenge,
} from '../algorithms/longestIncreasingSubsequence.js';

const DIFFICULTIES = [
  { id: 'facil', label: 'Fácil' },
  { id: 'medio', label: 'Médio' },
  { id: 'dificil', label: 'Difícil' },
];

export default function LisGame({ onCompleteMatch }) {
  const [difficulty, setDifficulty] = useState('facil');
  const [nums, setNums] = useState(() => generateLisChallenge('facil'));
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [invalidIdx, setInvalidIdx] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showDp, setShowDp] = useState(false);

  // Modo personalizado
  const [customOpen, setCustomOpen] = useState(false);
  const [customInput, setCustomInput] = useState('10, 9, 2, 5, 3, 7, 101, 18');

  // Animação passo a passo do vetor dp[]
  const [stepIdx, setStepIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const solution = useMemo(() => solveLIS(nums), [nums]);
  const optimalSet = useMemo(
    () => new Set(solution.optimalIndices),
    [solution.optimalIndices]
  );

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= solution.steps.length - 1) {
          setIsPlaying(false);
          return -1;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [isPlaying, solution.steps.length]);

  function loadNewChallenge(nextDiff = difficulty) {
    setDifficulty(nextDiff);
    setNums(generateLisChallenge(nextDiff));
    setSelectedIndices([]);
    setFeedbackMsg('');
    setSubmitted(false);
    setShowDp(false);
    setStepIdx(-1);
    setIsPlaying(false);
  }

  function triggerInvalid(idx, reason) {
    setInvalidIdx(idx);
    setFeedbackMsg(reason);
    setTimeout(() => setInvalidIdx(null), 400);
  }

  function handleNodeClick(idx) {
    setFeedbackMsg('');
    const existingPos = selectedIndices.indexOf(idx);

    // Clicar em um cristal já selecionado remove dele em diante
    if (existingPos !== -1) {
      setSelectedIndices(selectedIndices.slice(0, existingPos));
      setSubmitted(false);
      return;
    }

    if (selectedIndices.length > 0) {
      const lastIdx = selectedIndices[selectedIndices.length - 1];
      if (idx <= lastIdx) {
        triggerInvalid(
          idx,
          'Escolha um elemento à direita do último cristal selecionado.'
        );
        return;
      }
      if (nums[idx] <= nums[lastIdx]) {
        triggerInvalid(
          idx,
          `O valor ${nums[idx]} precisa ser estritamente maior que ${nums[lastIdx]}.`
        );
        return;
      }
    }

    setSelectedIndices([...selectedIndices, idx]);
    setSubmitted(false);
  }

  function handleUndo() {
    setSelectedIndices((prev) => prev.slice(0, -1));
    setFeedbackMsg('');
    setSubmitted(false);
  }

  function handleClear() {
    setSelectedIndices([]);
    setFeedbackMsg('');
    setSubmitted(false);
  }

  function handleApplyCustom(e) {
    e.preventDefault();
    const parsed = customInput
      .split(/[\s,;]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .slice(0, 16);

    if (parsed.length < 3) {
      setFeedbackMsg('Informe pelo menos 3 números válidos separados por vírgula.');
      return;
    }

    setNums(parsed);
    setSelectedIndices([]);
    setFeedbackMsg('');
    setSubmitted(false);
    setShowDp(false);
    setStepIdx(-1);
    setIsPlaying(false);
    setCustomOpen(false);
  }

  function handleSubmit() {
    if (selectedIndices.length === 0) {
      setFeedbackMsg('Selecione pelo menos um número antes de verificar.');
      return;
    }

    setSubmitted(true);
    setShowDp(true);

    const isOptimal = selectedIndices.length >= solution.maxLength;
    const diff = Math.max(0, solution.maxLength - selectedIndices.length);
    const awarded = isOptimal ? 100 : Math.max(25, 100 - diff * 20);

    onCompleteMatch({
      mode: 'Maior Subsequência Crescente',
      difficulty,
      playerResult: `Tamanho ${selectedIndices.length}`,
      optimalResult: `Tamanho ${solution.maxLength}`,
      isOptimal,
      points: awarded,
    });
  }

  const activeStep =
    stepIdx >= 0 && stepIdx < solution.steps.length
      ? solution.steps[stepIdx]
      : null;

  const displayedDp = activeStep ? activeStep.dpSnapshot : solution.dp;
  const isOptimal = selectedIndices.length >= solution.maxLength;

  return (
    <div>
      <div className="game-header">
        <div className="game-title-group">
          <h1>
            <TrendingUp size={26} color="#67e8f9" />
            Maior Subsequência Crescente (LIS)
          </h1>
          <p>
            Clique nos cristais da esquerda para a direita formando a maior
            sequência estritamente crescente possível.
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
            onClick={() => setCustomOpen((v) => !v)}
          >
            <SlidersHorizontal size={15} />
            Personalizar
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => loadNewChallenge(difficulty)}
          >
            <Shuffle size={15} />
            Nova Trilha
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-label">Tamanho Atual</div>
          <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>
            {selectedIndices.length}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Tamanho Ótimo (LIS)</div>
          <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>
            {submitted || showDp ? solution.maxLength : '???'}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Sua Subsequência</div>
          <div
            className="stat-value"
            style={{ fontSize: '1rem', color: 'var(--text-primary)' }}
          >
            {selectedIndices.length > 0
              ? selectedIndices.map((i) => nums[i]).join(' → ')
              : 'Nenhum'}
          </div>
        </div>
      </div>

      {/* Trilha Interativa */}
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
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Clique em um número para adicioná-lo. Clique em um já selecionado para
            cortar a trilha a partir dele.
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleUndo}
              disabled={selectedIndices.length === 0}
            >
              <Undo2 size={15} />
              Desfazer
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleClear}
              disabled={selectedIndices.length === 0}
            >
              <RotateCcw size={15} />
              Limpar
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowDp((v) => !v)}
            >
              <Eye size={15} />
              {showDp ? 'Ocultar Vetor DP' : 'Ver Vetor DP'}
            </button>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleSubmit}
            >
              <CheckCircle2 size={15} />
              Verificar Sequência
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <div
            className="badge badge-rose"
            style={{ marginTop: 12, padding: '6px 12px', fontSize: '0.84rem' }}
          >
            {feedbackMsg}
          </div>
        )}

        <div className="lis-track">
          {nums.map((val, idx) => {
            const orderPos = selectedIndices.indexOf(idx);
            const isSelected = orderPos !== -1;
            const isOptimalHighlight =
              showDp && stepIdx === -1 && optimalSet.has(idx);
            const isActiveStepI = activeStep && activeStep.i === idx;
            const isActiveStepJ = activeStep && activeStep.j === idx;

            return (
              <button
                key={idx}
                type="button"
                className={`lis-node ${isSelected ? 'selected' : ''} ${
                  isOptimalHighlight ? 'optimal-node' : ''
                } ${invalidIdx === idx ? 'invalid-shake' : ''}`}
                style={
                  isActiveStepI
                    ? {
                        borderColor: '#6366f1',
                        boxShadow: '0 0 20px rgba(99,102,241,0.5)',
                      }
                    : isActiveStepJ
                    ? {
                        borderColor: '#f59e0b',
                        boxShadow: '0 0 18px rgba(245,158,11,0.4)',
                      }
                    : undefined
                }
                onClick={() => handleNodeClick(idx)}
              >
                {isSelected && (
                  <span className="lis-order-badge">{orderPos + 1}</span>
                )}
                <span className="lis-node-index">i={idx}</span>
                <span className="lis-node-val">{val}</span>
                {showDp && (
                  <span className="lis-node-dp">dp={displayedDp[idx]}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Formulário Personalizado */}
        {customOpen && (
          <form className="custom-form" onSubmit={handleApplyCustom}>
            <div className="field" style={{ flex: 1, minWidth: 240 }}>
              <label htmlFor="lis-custom">
                Sequência de números (separados por vírgula, máx. 16)
              </label>
              <input
                id="lis-custom"
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Ex: 10, 9, 2, 5, 3, 7, 101, 18"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Aplicar Sequência
            </button>
          </form>
        )}
      </div>

      {/* Resultado */}
      {submitted && (
        <div
          className={`result-banner ${
            isOptimal
              ? 'optimal'
              : solution.maxLength - selectedIndices.length === 1
              ? 'good'
              : 'try-again'
          }`}
        >
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {isOptimal
                ? '🏆 Maior Subsequência Crescente Encontrada!'
                : '🔎 Existe uma subsequência crescente ainda maior!'}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Seu tamanho: <strong className="mono">{selectedIndices.length}</strong>{' '}
              | Tamanho ótimo:{' '}
              <strong className="mono" style={{ color: '#6ee7b7' }}>
                {solution.maxLength}
              </strong>{' '}
              — Exemplo ótimo:{' '}
              <code className="mono" style={{ color: '#fff' }}>
                {solution.optimalValues.join(' → ')}
              </code>
            </p>
          </div>
          {!isOptimal && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedIndices(solution.optimalIndices)}
            >
              Mostrar Caminho Ótimo
            </button>
          )}
        </div>
      )}

      {/* Visualizador Passo a Passo do Vetor DP */}
      {showDp && (
        <div className="card" style={{ marginTop: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                Evolução do Vetor <code className="mono">dp[]</code> — Programação
                Dinâmica O(n²)
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Para cada índice <code className="mono">i</code>, verificamos todos os{' '}
                <code className="mono">j &lt; i</code> com{' '}
                <code className="mono">nums[j] &lt; nums[i]</code> e aplicamos{' '}
                <code className="mono">dp[i] = max(dp[i], dp[j] + 1)</code>.
              </p>
            </div>

            <div className="controls-bar">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((prev) => (prev <= 0 ? 0 : prev - 1));
                }}
                title="Passo anterior"
              >
                <SkipBack size={14} />
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    if (stepIdx === -1 || stepIdx >= solution.steps.length - 1) {
                      setStepIdx(0);
                    }
                    setIsPlaying(true);
                  }
                }}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                {isPlaying ? 'Pausar' : 'Animar DP'}
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((prev) =>
                    prev === -1
                      ? 0
                      : Math.min(solution.steps.length - 1, prev + 1)
                  );
                }}
                title="Próximo passo"
              >
                <SkipForward size={14} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(-1);
                }}
              >
                Ver Final
              </button>
            </div>
          </div>

          {activeStep && (
            <div
              className="card-subtle"
              style={{ marginTop: 12, fontSize: '0.86rem', color: '#67e8f9' }}
            >
              <strong>
                Passo {stepIdx + 1}/{solution.steps.length}:
              </strong>{' '}
              {activeStep.explanation}
            </div>
          )}

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>Índice</th>
                  {nums.map((_, idx) => (
                    <th key={idx}>{idx}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Valor</th>
                  {nums.map((val, idx) => (
                    <td key={idx}>{val}</td>
                  ))}
                </tr>
                <tr>
                  <th>dp[i]</th>
                  {displayedDp.map((dVal, idx) => {
                    const isCurrent = activeStep && activeStep.i === idx;
                    const isPath = stepIdx === -1 && optimalSet.has(idx);
                    return (
                      <td
                        key={idx}
                        className={
                          isCurrent ? 'dp-current' : isPath ? 'dp-path' : ''
                        }
                      >
                        {dVal}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>prev[i]</th>
                  {solution.prev.map((pVal, idx) => (
                    <td key={idx} style={{ color: 'var(--text-muted)' }}>
                      {pVal === -1 ? '∅' : pVal}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
