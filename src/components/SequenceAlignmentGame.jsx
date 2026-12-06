import { useState, useMemo, useEffect } from 'react';
import {
  Dna,
  RotateCcw,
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
  DEFAULT_ALIGNMENT_SCORES,
  solveSequenceAlignment,
  evaluatePlayerAlignment,
  generateAlignmentChallenge,
} from '../algorithms/sequenceAlignment.js';

const DIR_ARROW = {
  diag: '↖',
  up: '↑',
  left: '←',
  start: '•',
};

const DIFFICULTIES = [
  { id: 'facil', label: 'Fácil' },
  { id: 'medio', label: 'Médio' },
  { id: 'dificil', label: 'Difícil' },
];

export default function SequenceAlignmentGame({ onCompleteMatch }) {
  const [difficulty, setDifficulty] = useState('facil');
  const [challenge, setChallenge] = useState(() =>
    generateAlignmentChallenge('facil')
  );
  const [rowA, setRowA] = useState(() => challenge.seqA.split(''));
  const [rowB, setRowB] = useState(() => challenge.seqB.split(''));
  const [submitted, setSubmitted] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);

  // Modo personalizado
  const [customOpen, setCustomOpen] = useState(false);
  const [customA, setCustomA] = useState(challenge.seqA);
  const [customB, setCustomB] = useState(challenge.seqB);

  // Animação passo a passo da matriz DP
  const [stepIdx, setStepIdx] = useState(-1); // -1 = tabela completa
  const [isPlaying, setIsPlaying] = useState(false);

  const solution = useMemo(
    () =>
      solveSequenceAlignment(
        challenge.seqA,
        challenge.seqB,
        DEFAULT_ALIGNMENT_SCORES
      ),
    [challenge.seqA, challenge.seqB]
  );

  const evaluation = useMemo(
    () => evaluatePlayerAlignment(rowA, rowB, DEFAULT_ALIGNMENT_SCORES),
    [rowA, rowB]
  );

  const pathSet = useMemo(() => new Set(solution.path), [solution.path]);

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
    }, 320);
    return () => clearInterval(timer);
  }, [isPlaying, solution.steps.length]);

  function loadNewChallenge(nextDiff = difficulty) {
    const next = generateAlignmentChallenge(nextDiff, challenge.seqA);
    setDifficulty(nextDiff);
    setChallenge(next);
    setRowA(next.seqA.split(''));
    setRowB(next.seqB.split(''));
    setCustomA(next.seqA);
    setCustomB(next.seqB);
    setSubmitted(false);
    setShowMatrix(false);
    setStepIdx(-1);
    setIsPlaying(false);
  }

  function handleResetGaps() {
    setRowA(challenge.seqA.split(''));
    setRowB(challenge.seqB.split(''));
    setSubmitted(false);
  }

  function insertGap(row, index) {
    if (row === 'A') {
      const next = [...rowA];
      next.splice(index, 0, '-');
      setRowA(next);
    } else {
      const next = [...rowB];
      next.splice(index, 0, '-');
      setRowB(next);
    }
    setSubmitted(false);
  }

  function removeGap(row, index) {
    if (row === 'A' && rowA[index] === '-') {
      const next = [...rowA];
      next.splice(index, 1);
      setRowA(next);
    } else if (row === 'B' && rowB[index] === '-') {
      const next = [...rowB];
      next.splice(index, 1);
      setRowB(next);
    }
    setSubmitted(false);
  }

  function handleApplyCustom(e) {
    e.preventDefault();
    const cleanA = customA.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 12);
    const cleanB = customB.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 12);
    if (cleanA.length < 2 || cleanB.length < 2) return;

    setChallenge({
      seqA: cleanA,
      seqB: cleanB,
      label: 'Sequência Personalizada',
    });
    setRowA(cleanA.split(''));
    setRowB(cleanB.split(''));
    setSubmitted(false);
    setShowMatrix(false);
    setStepIdx(-1);
    setIsPlaying(false);
    setCustomOpen(false);
  }

  function handleSubmit() {
    setSubmitted(true);
    setShowMatrix(true);

    const isOptimal = evaluation.totalScore >= solution.optimalScore;
    const diff = Math.max(0, solution.optimalScore - evaluation.totalScore);
    const awarded = isOptimal ? 100 : Math.max(20, 100 - diff * 12);

    onCompleteMatch({
      mode: 'Alinhamento de Sequências',
      difficulty,
      playerResult: `${evaluation.totalScore} pts`,
      optimalResult: `${solution.optimalScore} pts`,
      isOptimal,
      points: awarded,
    });
  }

  function applyOptimalToBoard() {
    setRowA(solution.alignedA.split(''));
    setRowB(solution.alignedB.split(''));
    setSubmitted(true);
    setShowMatrix(true);
  }

  const activeStep =
    stepIdx >= 0 && stepIdx < solution.steps.length
      ? solution.steps[stepIdx]
      : null;

  const isCellRevealed = (i, j) => {
    if (stepIdx === -1) return true;
    if (i === 0 && j === 0) return true;
    const idx = solution.steps.findIndex((s) => s.i === i && s.j === j);
    return idx !== -1 && idx <= stepIdx;
  };

  const isOptimal = evaluation.totalScore >= solution.optimalScore;
  const scoreDiff = solution.optimalScore - evaluation.totalScore;

  return (
    <div>
      <div className="game-header">
        <div className="game-title-group">
          <h1>
            <Dna size={26} color="#a5b4fc" />
            Alinhamento de Sequências
          </h1>
          <p>
            Insira lacunas (<code className="mono">-</code>) nas fitas abaixo para
            maximizar a pontuação global. Match:{' '}
            <strong style={{ color: '#6ee7b7' }}>+{DEFAULT_ALIGNMENT_SCORES.match}</strong>{' '}
            • Mismatch:{' '}
            <strong style={{ color: '#fda4af' }}>{DEFAULT_ALIGNMENT_SCORES.mismatch}</strong>{' '}
            • Gap:{' '}
            <strong style={{ color: '#fcd34d' }}>{DEFAULT_ALIGNMENT_SCORES.gap}</strong>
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
            Novo Desafio
          </button>
        </div>
      </div>

      {/* Estatísticas da partida */}
      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-label">Amostra</div>
          <div className="stat-value" style={{ fontSize: '1rem', fontFamily: 'var(--font-sans)' }}>
            {challenge.label}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Sua Pontuação</div>
          <div
            className="stat-value"
            style={{
              color:
                evaluation.totalScore >= 0
                  ? 'var(--accent-cyan)'
                  : 'var(--accent-rose)',
            }}
          >
            {evaluation.totalScore > 0
              ? `+${evaluation.totalScore}`
              : evaluation.totalScore}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Meta Ótima (DP)</div>
          <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>
            {submitted || showMatrix
              ? solution.optimalScore > 0
                ? `+${solution.optimalScore}`
                : solution.optimalScore
              : '???'}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Colunas Alinhadas</div>
          <div className="stat-value">{evaluation.columns.length}</div>
        </div>
      </div>

      {/* Tabuleiro Interativo */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 10,
          }}
        >
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Clique em <strong style={{ color: '#a5b4fc' }}>+</strong> para inserir
            um gap antes da letra, ou em{' '}
            <strong style={{ color: '#fda4af' }}>×</strong> para remover um gap.
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleResetGaps}
            >
              <RotateCcw size={15} />
              Limpar Gaps
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowMatrix((v) => !v)}
            >
              <Eye size={15} />
              {showMatrix ? 'Ocultar Matriz DP' : 'Ver Matriz DP'}
            </button>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleSubmit}
            >
              <CheckCircle2 size={15} />
              Verificar Alinhamento
            </button>
          </div>
        </div>

        <div className="alignment-board">
          <div className="alignment-columns">
            {evaluation.columns.map((col, idx) => {
              const cellClass =
                col.type === 'match'
                  ? 'match'
                  : col.type === 'mismatch'
                  ? 'mismatch'
                  : 'gap-penalty';

              const pillColor =
                col.type === 'match'
                  ? { bg: 'var(--accent-emerald-bg)', color: '#6ee7b7' }
                  : col.type === 'mismatch'
                  ? { bg: 'var(--accent-rose-bg)', color: '#fda4af' }
                  : { bg: 'var(--accent-amber-bg)', color: '#fcd34d' };

              return (
                <div key={idx} className="align-col">
                  {/* Controle Fita A */}
                  {rowA[idx] === '-' ? (
                    <button
                      type="button"
                      className="gap-btn remove"
                      title="Remover gap da Fita A"
                      onClick={() => removeGap('A', idx)}
                    >
                      ×
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="gap-btn"
                      title="Inserir gap na Fita A nesta posição"
                      onClick={() => insertGap('A', idx)}
                    >
                      +
                    </button>
                  )}

                  {/* Caractere Fita A */}
                  <div
                    className={`align-cell ${
                      col.chA === '-' ? 'is-gap' : cellClass
                    }`}
                  >
                    {col.chA}
                  </div>

                  {/* Pontuação da coluna */}
                  <span
                    className="align-score-pill"
                    style={{ background: pillColor.bg, color: pillColor.color }}
                  >
                    {col.points > 0 ? `+${col.points}` : col.points}
                  </span>

                  {/* Caractere Fita B */}
                  <div
                    className={`align-cell ${
                      col.chB === '-' ? 'is-gap' : cellClass
                    }`}
                  >
                    {col.chB}
                  </div>

                  {/* Controle Fita B */}
                  {rowB[idx] === '-' ? (
                    <button
                      type="button"
                      className="gap-btn remove"
                      title="Remover gap da Fita B"
                      onClick={() => removeGap('B', idx)}
                    >
                      ×
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="gap-btn"
                      title="Inserir gap na Fita B nesta posição"
                      onClick={() => insertGap('B', idx)}
                    >
                      +
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Formulário Personalizado */}
        {customOpen && (
          <form className="custom-form" onSubmit={handleApplyCustom}>
            <div className="field">
              <label htmlFor="seqA-input">Sequência A (2 a 12 letras)</label>
              <input
                id="seqA-input"
                type="text"
                value={customA}
                maxLength={12}
                onChange={(e) => setCustomA(e.target.value)}
                placeholder="Ex: GATTACA"
              />
            </div>
            <div className="field">
              <label htmlFor="seqB-input">Sequência B (2 a 12 letras)</label>
              <input
                id="seqB-input"
                type="text"
                value={customB}
                maxLength={12}
                onChange={(e) => setCustomB(e.target.value)}
                placeholder="Ex: GCATGCA"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Aplicar Sequências
            </button>
          </form>
        )}
      </div>

      {/* Banner de Resultado */}
      {submitted && (
        <div
          className={`result-banner ${
            isOptimal ? 'optimal' : scoreDiff <= 3 ? 'good' : 'try-again'
          }`}
        >
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              {isOptimal
                ? '🎯 Alinhamento Ótimo Alcançado!'
                : scoreDiff <= 3
                ? '✨ Muito perto da solução ótima!'
                : '🔍 Ainda é possível melhorar o alinhamento!'}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 4 }}>
              Sua pontuação: <strong className="mono">{evaluation.totalScore}</strong>{' '}
              | Ótimo (Needleman-Wunsch):{' '}
              <strong className="mono" style={{ color: '#6ee7b7' }}>
                {solution.optimalScore}
              </strong>
              {' — '}
              Alinhamento ótimo:{' '}
              <code className="mono" style={{ color: '#fff' }}>
                {solution.alignedA}
              </code>{' '}
              /{' '}
              <code className="mono" style={{ color: '#67e8f9' }}>
                {solution.alignedB}
              </code>
            </p>
          </div>
          {!isOptimal && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={applyOptimalToBoard}
            >
              Aplicar Solução Ótima
            </button>
          )}
        </div>
      )}

      {/* Visualizador da Matriz DP */}
      {showMatrix && (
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
                Matriz de Programação Dinâmica (Needleman-Wunsch)
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Células em verde destacam o caminho ótimo encontrado por backtracking.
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
                Ver Completa
              </button>
            </div>
          </div>

          {activeStep && (
            <div
              className="card-subtle"
              style={{ marginTop: 12, fontSize: '0.86rem', color: '#c7d2fe' }}
            >
              <strong>
                Passo {stepIdx + 1}/{solution.steps.length} — Célula [{activeStep.i},{' '}
                {activeStep.j}]:
              </strong>{' '}
              {activeStep.explanation}
            </div>
          )}

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>DP</th>
                  <th>∅</th>
                  {solution.seqB.split('').map((ch, j) => (
                    <th key={j}>{ch}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {solution.dp.map((row, i) => (
                  <tr key={i}>
                    <th>{i === 0 ? '∅' : solution.seqA[i - 1]}</th>
                    {row.map((val, j) => {
                      const revealed = isCellRevealed(i, j);
                      const isCurrent =
                        activeStep && activeStep.i === i && activeStep.j === j;
                      const isPath =
                        stepIdx === -1 && pathSet.has(`${i},${j}`);

                      return (
                        <td
                          key={j}
                          className={
                            isCurrent
                              ? 'dp-current'
                              : isPath
                              ? 'dp-path'
                              : ''
                          }
                          title={`dp[${i}][${j}] = ${val}`}
                        >
                          {revealed ? (
                            <>
                              <span
                                style={{
                                  fontSize: '0.68rem',
                                  opacity: 0.7,
                                  marginRight: 3,
                                }}
                              >
                                {DIR_ARROW[solution.directions[i][j]]}
                              </span>
                              {val}
                            </>
                          ) : (
                            '·'
                          )}
                        </td>
                      );
                    })}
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
