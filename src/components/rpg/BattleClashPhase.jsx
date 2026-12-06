import { useState, useMemo } from 'react';
import { Swords, RotateCcw, ArrowRight, Cpu } from 'lucide-react';
import {
  DEFAULT_ALIGNMENT_SCORES,
  solveSequenceAlignment,
  evaluatePlayerAlignment,
} from '../../algorithms/sequenceAlignment.js';
import { COMBAT_MOVES, getCombatRank } from '../../game/campaignData.js';

export default function BattleClashPhase({
  floorData,
  nextFloorName,
  attackPower,
  xrayMode,
  onResolveClash,
}) {
  const [bossRow, setBossRow] = useState(() => floorData.enemyPattern.split(''));
  const [heroRow, setHeroRow] = useState(() => floorData.playerDeck.split(''));
  const [resolved, setResolved] = useState(false);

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
    setBossRow(floorData.enemyPattern.split(''));
    setHeroRow(floorData.playerDeck.split(''));
  }

  function handleExecute() {
    setResolved(true);
    onResolveClash({
      damageDealt: estimatedDamage,
      damageTaken: bossCounterDamage,
      rank: rankInfo.rank,
      isPerfect: rankInfo.rank === 'S',
    });
  }

  const crits = evaluation.columns.filter((c) => c.type === 'match').length;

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
            Andar {floorData.floor} — Duelo de Posturas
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
      {resolved && (
        <div className="rank-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="rank-letter" style={{ color: rankInfo.color }}>
              {rankInfo.rank}
            </div>
            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  color: rankInfo.color,
                }}
              >
                {rankInfo.label}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Você causou{' '}
                <strong style={{ color: '#fde047' }}>
                  {estimatedDamage} de dano
                </strong>{' '}
                no chefe
                {bossCounterDamage > 0
                  ? ` e recebeu ${bossCounterDamage} de contra-ataque.`
                  : ' sem sofrer nenhum arranhão!'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-gold"
            onClick={() => onResolveClash({ advance: true })}
          >
            <span>Subir para o Andar {floorData.floor + 1} ({nextFloorName})</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Raio-X do Algoritmo (só aparece se o usuário ativar o botão PA no topo) */}
      {xrayMode && (
        <div className="xray-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d8b4fe', fontWeight: 700 }}>
            <Cpu size={18} />
            <span>
              Raio-X PA — Motor Oculto: Alinhamento de Sequências (Needleman-Wunsch O(m×n))
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Sua postura gera pontuação <code className="mono">{evaluation.totalScore}</code>{' '}
            contra o ótimo global <code className="mono">{solution.optimalScore}</code>{' '}
            (alinhamento ótimo: <code className="mono">{solution.alignedA}</code> /{' '}
            <code className="mono">{solution.alignedB}</code>). É essa diferença que
            define o Rank ({rankInfo.rank}) e o dano real do golpe!
          </p>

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
                    {row.map((val, j) => (
                      <td
                        key={j}
                        className={pathSet.has(`${i},${j}`) ? 'dp-path' : ''}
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

