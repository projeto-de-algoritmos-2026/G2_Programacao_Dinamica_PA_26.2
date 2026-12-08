import { useState, useMemo, useEffect } from 'react';
import { Swords, RotateCcw, ArrowRight, Cpu, Skull } from 'lucide-react';
import {
  DEFAULT_ALIGNMENT_SCORES,
  solveSequenceAlignment,
  evaluatePlayerAlignment,
} from '../../algorithms/sequenceAlignment.js';
import { COMBAT_MOVES, getCombatRank } from '../../game/campaignData.js';
import { playClick, playAttack, playHit } from '../../game/soundEffects.js';
import DpStepPlayer from './DpStepPlayer.jsx';

export default function BattleClashPhase({
  floorData,
  nextFloorName,
  isLastFloor,
  attackPower,
  bossHp,
  heroHp,
  turnNumber,
  xrayMode,
  onResolveTurn,
  onNextTurn,
  onAdvanceFloor,
  onGameOver,
}) {
  const [bossRow, setBossRow] = useState(() => floorData.enemyPattern.split(''));
  const [heroRow, setHeroRow] = useState(() => floorData.playerDeck.split(''));
  const [resolved, setResolved] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [dpStep, setDpStep] = useState(-1);

  useEffect(() => {
    setBossRow(floorData.enemyPattern.split(''));
    setHeroRow(floorData.playerDeck.split(''));
    setResolved(false);
    setLastResult(null);
    setDpStep(-1);
  }, [floorData.enemyPattern, floorData.playerDeck, turnNumber]);

  const solution = useMemo(
    () =>
      solveSequenceAlignment(
        floorData.enemyPattern,
        floorData.playerDeck,
        DEFAULT_ALIGNMENT_SCORES
      ),
    [floorData.enemyPattern, floorData.playerDeck]
  );

  const evaluation = useMemo(
    () => evaluatePlayerAlignment(bossRow, heroRow, DEFAULT_ALIGNMENT_SCORES),
    [bossRow, heroRow]
  );

  const pathSet = useMemo(() => new Set(solution.path), [solution.path]);

  const rankInfo = useMemo(
    () => getCombatRank(evaluation.totalScore, solution.optimalScore),
    [evaluation.totalScore, solution.optimalScore]
  );

  const estimatedDamage = useMemo(() => {
    const base = 36 + attackPower;
    const raw = Math.round(base * rankInfo.multiplier);
    return Math.max(18, raw);
  }, [attackPower, rankInfo.multiplier]);

  const bossCounterDamage = useMemo(() => {
    if (rankInfo.rank === 'S') return 0;
    if (rankInfo.rank === 'A') return 10;
    if (rankInfo.rank === 'B') return 20;
    return 30;
  }, [rankInfo.rank]);

  function insertPause(side, idx) {
    if (resolved) return;
    playClick();
    if (side === 'boss') {
      const next = [...bossRow];
      next.splice(idx, 0, '-');
      setBossRow(next);
    } else {
      const next = [...heroRow];
      next.splice(idx, 0, '-');
      setHeroRow(next);
    }
  }

  function removePause(side, idx) {
    if (resolved) return;
    playClick();
    if (side === 'boss' && bossRow[idx] === '-') {
      const next = [...bossRow];
      next.splice(idx, 1);
      setBossRow(next);
    } else if (side === 'hero' && heroRow[idx] === '-') {
      const next = [...heroRow];
      next.splice(idx, 1);
      setHeroRow(next);
    }
  }

  function handleReset() {
    if (resolved) return;
    playClick();
    setBossRow(floorData.enemyPattern.split(''));
    setHeroRow(floorData.playerDeck.split(''));
  }

  function handleExecute() {
    setResolved(true);
    const isPerfect = rankInfo.rank === 'S';
    if (bossCounterDamage > 0 && heroHp - bossCounterDamage <= 0) {
      playHit();
    } else {
      playAttack(isPerfect);
    }

    const res = {
      damageDealt: estimatedDamage,
      damageTaken: bossCounterDamage,
      rank: rankInfo.rank,
      isPerfect,
      playerScore: evaluation.totalScore,
      optimalScore: solution.optimalScore,
    };
    setLastResult(res);
    onResolveTurn(res);
  }

  const crits = evaluation.columns.filter((c) => c.type === 'match').length;

  // Mapa de passos para animação da matriz DP
  const stepCoordMap = useMemo(() => {
    const map = new Map();
    solution.steps.forEach((st, idx) => {
      map.set(`${st.i},${st.j}`, idx);
    });
    return map;
  }, [solution.steps]);

  const activeStepInfo =
    dpStep >= 0 && dpStep < solution.steps.length ? solution.steps[dpStep] : null;

  const heroDead = heroHp <= 0;
  const bossDead = bossHp <= 0;

  return (
    <div className="panel">
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--amber)',
              fontWeight: 700,
            }}
          >
            Andar {floorData.floor} — Duelo de Posturas (Turno {turnNumber})
          </div>
          <h2 className="font-display" style={{ fontSize: '1.35rem', marginTop: 2 }}>
            Sincronize seus Contra-Ataques
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 2 }}>
            Use <strong>+ Esquiva</strong> ou <strong>+ Brecha</strong> para
            alinhar seus golpes com os do chefe e causar <strong>Críticos</strong>.
            Cada esquiva consome um pouco de fôlego, então use com estratégia!
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {!resolved && (
            <>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={handleReset}
              >
                <RotateCcw size={15} />
                Resetar Postura
              </button>
              <button
                type="button"
                className="btn btn-crimson btn-sm"
                onClick={handleExecute}
              >
                <Swords size={15} />
                Executar Combo!
              </button>
            </>
          )}
        </div>
      </div>

      {/* Trilha de Combate */}
      <div className="clash-track">
        <div className="clash-columns">
          {evaluation.columns.map((col, idx) => {
            const bossMove = COMBAT_MOVES[col.chA] || COMBAT_MOVES['-'];
            const heroMove = COMBAT_MOVES[col.chB] || COMBAT_MOVES['-'];

            const tileState =
              col.type === 'match'
                ? 'crit'
                : col.type === 'mismatch'
                ? 'blocked'
                : 'dodge';

            return (
              <div key={idx} className="clash-col">
                {/* Botão de brecha na postura do chefe */}
                {!resolved &&
                  (bossRow[idx] === '-' ? (
                    <button
                      type="button"
                      className="dodge-btn remove"
                      onClick={() => removePause('boss', idx)}
                      title="Remover brecha"
                    >
                      × Brecha
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="dodge-btn"
                      onClick={() => insertPause('boss', idx)}
                      title="Criar brecha antes deste golpe do chefe"
                    >
                      + Brecha
                    </button>
                  ))}

                {/* Golpe do Chefe */}
                <div
                  className={`move-tile ${
                    col.chA === '-' ? 'dodge' : tileState
                  }`}
                >
                  <span className="move-emoji">
                    {col.chA === '-' ? '⏳' : bossMove.icon}
                  </span>
                  <span className="move-label">
                    {col.chA === '-' ? 'Brecha' : bossMove.name}
                  </span>
                </div>

                {/* Resultado do choque */}
                <span
                  className="clash-outcome"
                  style={
                    col.type === 'match'
                      ? { background: 'rgba(250,204,21,0.18)', color: '#fde047' }
                      : col.type === 'mismatch'
                      ? { background: 'rgba(244,63,94,0.18)', color: '#fda4af' }
                      : { background: 'rgba(148,163,184,0.14)', color: '#cbd5e1' }
                  }
                >
                  {col.type === 'match'
                    ? 'CRÍTICO'
                    : col.type === 'mismatch'
                    ? 'BLOQ.'
                    : 'TIMING'}
                </span>

                {/* Golpe do Herói */}
                <div
                  className={`move-tile ${
                    col.chB === '-' ? 'dodge' : tileState
                  }`}
                >
                  <span className="move-emoji">{heroMove.icon}</span>
                  <span className="move-label">{heroMove.name}</span>
                </div>

                {/* Botão de esquiva do herói */}
                {!resolved &&
                  (heroRow[idx] === '-' ? (
                    <button
                      type="button"
                      className="dodge-btn remove"
                      onClick={() => removePause('hero', idx)}
                      title="Remover esquiva"
                    >
                      × Esquiva
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="dodge-btn"
                      onClick={() => insertPause('hero', idx)}
                      title="Inserir esquiva antes deste golpe"
                    >
                      + Esquiva
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Resumo ao vivo antes de atacar */}
      {!resolved && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            Acertos Críticos preparados:{' '}
            <strong style={{ color: 'var(--gold)' }}>{crits}</strong>
          </span>
          <span>
            Ritmo de Combate:{' '}
            <strong className="mono" style={{ color: '#fff' }}>
              {evaluation.totalScore > 0
                ? `+${evaluation.totalScore}`
                : evaluation.totalScore}
            </strong>
          </span>
        </div>
      )}

      {/* Banner após executar o combo */}
      {resolved && lastResult && (
        <div className="rank-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              className="rank-letter"
              style={{ color: heroDead ? '#f43f5e' : rankInfo.color }}
            >
              {heroDead ? '💀' : rankInfo.rank}
            </div>
            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  color: heroDead ? '#fda4af' : rankInfo.color,
                }}
              >
                {heroDead
                  ? 'Você foi derrotado pelo contra-ataque!'
                  : bossDead
                  ? `${rankInfo.label} — ${floorData.bossName} derrotado!`
                  : `${rankInfo.label} — O chefe resistiu com ${bossHp} HP!`}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Você causou{' '}
                <strong style={{ color: '#fde047' }}>
                  {lastResult.damageDealt} de dano
                </strong>{' '}
                no chefe
                {lastResult.damageTaken > 0
                  ? ` e recebeu ${lastResult.damageTaken} de contra-ataque.`
                  : ' sem sofrer nenhum arranhão!'}
              </p>
            </div>
          </div>

          {heroDead ? (
            <button type="button" className="btn btn-crimson" onClick={onGameOver}>
              <Skull size={16} />
              <span>Ver Resultado</span>
            </button>
          ) : bossDead ? (
            <button type="button" className="btn btn-gold" onClick={onAdvanceFloor}>
              <span>
                {isLastFloor
                  ? 'Conquistar a Torre!'
                  : `Subir para o Andar ${floorData.floor + 1} (${nextFloorName})`}
              </span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-crimson" onClick={onNextTurn}>
              <Swords size={16} />
              <span>Próximo Turno (Turno {turnNumber + 1})</span>
            </button>
          )}
        </div>
      )}

      {/* Raio-X do Algoritmo */}
      {xrayMode && (
        <div className="xray-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d8b4fe', fontWeight: 700 }}>
            <Cpu size={18} />
            <span>
              Raio-X PA — Motor Oculto: Alinhamento de Sequências (Needleman-Wunsch)
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Sua postura gera pontuação <code className="mono">{evaluation.totalScore}</code>{' '}
            contra o ótimo global <code className="mono">{solution.optimalScore}</code>{' '}
            (alinhamento ótimo: <code className="mono">{solution.alignedA}</code> /{' '}
            <code className="mono">{solution.alignedB}</code>).
          </p>

          <DpStepPlayer
            steps={solution.steps}
            currentStep={dpStep}
            onStepChange={setDpStep}
            recurrence="dp[i][j] = max(dp[i-1][j-1] + s(aᵢ,bⱼ), dp[i-1][j] + gap, dp[i][j-1] + gap)"
            complexity="Tempo: O(m × n) · Espaço: O(m × n)"
          />

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>DP</th>
                  <th>∅</th>
                  {solution.seqB.split('').map((c, j) => (
                    <th key={j}>{COMBAT_MOVES[c]?.icon || c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {solution.dp.map((row, i) => (
                  <tr key={i}>
                    <th>
                      {i === 0
                        ? '∅'
                        : COMBAT_MOVES[solution.seqA[i - 1]]?.icon ||
                          solution.seqA[i - 1]}
                    </th>
                    {row.map((val, j) => {
                      const key = `${i},${j}`;
                      const stepIdx = stepCoordMap.get(key);
                      const isCurrent =
                        activeStepInfo &&
                        activeStepInfo.i === i &&
                        activeStepInfo.j === j;
                      const isHidden =
                        dpStep >= 0 && stepIdx !== undefined && stepIdx > dpStep;
                      const isPath = dpStep === -1 && pathSet.has(key);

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
                        >
                          {isHidden ? '·' : val}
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
