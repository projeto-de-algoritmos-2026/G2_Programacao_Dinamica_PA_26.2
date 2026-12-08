import { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  RotateCcw,
  Undo2,
  ArrowRight,
  Cpu,
  Swords,
  Skull,
} from 'lucide-react';
import { solveLIS } from '../../algorithms/longestIncreasingSubsequence.js';
import { generateRuneArena } from '../../game/campaignData.js';
import { playClick, playError, playAttack, playHit } from '../../game/soundEffects.js';
import DpStepPlayer from './DpStepPlayer.jsx';

export default function ArcaneChainPhase({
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
  const [runes, setRunes] = useState(() =>
    generateRuneArena(floorData.runeCount, floorData.runeMax)
  );
  const [selected, setSelected] = useState([]);
  const [invalidIdx, setInvalidIdx] = useState(null);
  const [warning, setWarning] = useState('');
  const [resolved, setResolved] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [dpStep, setDpStep] = useState(-1);

  useEffect(() => {
    setRunes(generateRuneArena(floorData.runeCount, floorData.runeMax));
    setSelected([]);
    setInvalidIdx(null);
    setWarning('');
    setResolved(false);
    setLastResult(null);
    setDpStep(-1);
  }, [floorData.floor, floorData.runeCount, floorData.runeMax, turnNumber]);

  const solution = useMemo(() => solveLIS(runes), [runes]);
  const optimalSet = useMemo(
    () => new Set(solution.optimalIndices),
    [solution.optimalIndices]
  );

  const chainLen = selected.length;
  const isOverload = chainLen >= solution.maxLength;

  const rankInfo = useMemo(() => {
    const diff = solution.maxLength - chainLen;
    if (diff <= 0) {
      return { rank: 'S', label: 'SOBRECARGA ARCANA!', color: '#facc15', mult: 1.65 };
    }
    if (diff === 1) {
      return { rank: 'A', label: 'RESSONÂNCIA FORTE!', color: '#34d399', mult: 1.3 };
    }
    if (diff === 2) {
      return { rank: 'B', label: 'FEITIÇO ESTÁVEL', color: '#38bdf8', mult: 1.0 };
    }
    return { rank: 'C', label: 'ENERGIA DISPERSA', color: '#f43f5e', mult: 0.72 };
  }, [chainLen, solution.maxLength]);

  const spellDamage = Math.max(
    25,
    Math.round((40 + attackPower + chainLen * 11) * rankInfo.mult)
  );

  function triggerError(idx, msg) {
    playError();
    setInvalidIdx(idx);
    setWarning(msg);
    setTimeout(() => setInvalidIdx(null), 380);
  }

  function handleRuneClick(idx) {
    if (resolved) return;
    setWarning('');

    const pos = selected.indexOf(idx);
    if (pos !== -1) {
      playClick();
      setSelected(selected.slice(0, pos));
      return;
    }

    if (selected.length > 0) {
      const lastIdx = selected[selected.length - 1];
      if (idx <= lastIdx) {
        triggerError(idx, 'Canalize as runas seguindo da esquerda para a direita!');
        return;
      }
      if (runes[idx] <= runes[lastIdx]) {
        triggerError(
          idx,
          `A próxima runa precisa ter poder maior que ${runes[lastIdx]}!`
        );
        return;
      }
    }

    playClick();
    setSelected([...selected, idx]);
  }

  function handleCast() {
    if (selected.length === 0) {
      playError();
      setWarning('Ative pelo menos uma runa antes de lançar o golpe arcano!');
      return;
    }
    setResolved(true);
    const bossCounter = isOverload ? 0 : rankInfo.rank === 'A' ? 10 : rankInfo.rank === 'B' ? 18 : 26;
    if (bossCounter > 0 && heroHp - bossCounter <= 0) {
      playHit();
    } else {
      playAttack(isOverload);
    }

    const res = {
      damageDealt: spellDamage,
      damageTaken: bossCounter,
      rank: rankInfo.rank,
      isPerfect: isOverload,
      playerScore: chainLen,
      optimalScore: solution.maxLength,
    };
    setLastResult(res);
    onResolveTurn(res);
  }

  const activeStepInfo =
    dpStep >= 0 && dpStep < solution.steps.length ? solution.steps[dpStep] : null;
  const activeDp = activeStepInfo ? activeStepInfo.dpSnapshot : solution.dp;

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
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#e879f9',
              fontWeight: 700,
            }}
          >
            Andar {floorData.floor} — Quebra de Escudo Arcano (Turno {turnNumber})
          </div>
          <h2 className="font-display" style={{ fontSize: '1.35rem', marginTop: 2 }}>
            Canalize a Maior Cadeia de Runas
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 2 }}>
            Ative as runas da esquerda para a direita em{' '}
            <strong>ordem crescente de poder</strong> para amplificar seu golpe
            final e estilhaçar a defesa do chefe!
          </p>
        </div>

        {!resolved && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                playClick();
                setSelected((p) => p.slice(0, -1));
              }}
              disabled={selected.length === 0}
            >
              <Undo2 size={15} />
              Desfazer
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                playClick();
                setSelected([]);
                setWarning('');
              }}
              disabled={selected.length === 0}
            >
              <RotateCcw size={15} />
              Limpar
            </button>
            <button
              type="button"
              className="btn btn-arcane btn-sm"
              onClick={handleCast}
            >
              <Sparkles size={15} />
              Disparar Golpe Final!
            </button>
          </div>
        )}
      </div>

      {warning && (
        <div
          style={{
            display: 'inline-block',
            padding: '6px 12px',
            borderRadius: 999,
            background: 'rgba(244,63,94,0.16)',
            border: '1px solid rgba(244,63,94,0.45)',
            color: '#fda4af',
            fontSize: '0.84rem',
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          {warning}
        </div>
      )}

      {/* Arena de Runas */}
      <div className="rune-field">
        {runes.map((power, idx) => {
          const order = selected.indexOf(idx);
          const isChained = order !== -1;
          const isOptimal = optimalSet.has(idx);

          return (
            <button
              key={idx}
              type="button"
              className={`rune-stone ${isChained ? 'chained' : ''} ${
                invalidIdx === idx ? 'invalid' : ''
              } ${resolved && xrayMode && isOptimal ? 'optimal-reveal' : ''}`}
              onClick={() => handleRuneClick(idx)}
              disabled={resolved}
            >
              {isChained && <span className="rune-order">{order + 1}</span>}
              {resolved && xrayMode && isOptimal && (
                <span className="rune-optimal-star" title="Parte da LIS ótima">
                  ★
                </span>
              )}
              <span style={{ fontSize: '1.1rem' }}>🔮</span>
              <span className="rune-power">{power}</span>
              <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                RUNA {idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      {!resolved && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 12,
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            Combo Arcano:{' '}
            <strong style={{ color: '#e879f9' }}>x{chainLen}</strong>
          </span>
          <span>
            Sequência canalizada:{' '}
            <strong className="mono" style={{ color: '#fff' }}>
              {selected.length > 0
                ? selected.map((i) => runes[i]).join(' → ')
                : 'Nenhuma runa ativa'}
            </strong>
          </span>
        </div>
      )}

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
                  ? 'Você foi derrotado pela fúria arcana!'
                  : bossDead
                  ? `${rankInfo.label} — ${floorData.bossName} derrotado!`
                  : `${rankInfo.label} — O chefe resistiu com ${bossHp} HP!`}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Cadeia de <strong>{chainLen} runas</strong> disparou{' '}
                <strong style={{ color: '#fde047' }}>
                  {lastResult.damageDealt} de dano arcano
                </strong>
                {lastResult.damageTaken > 0
                  ? ` e você recebeu ${lastResult.damageTaken} de contra-ataque.`
                  : ' sem sofrer dano!'}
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
            <button type="button" className="btn btn-arcane" onClick={onNextTurn}>
              <Swords size={16} />
              <span>Próximo Turno (Turno {turnNumber + 1})</span>
            </button>
          )}
        </div>
      )}

      {/* Raio-X PA */}
      {xrayMode && (
        <div className="xray-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d8b4fe', fontWeight: 700 }}>
            <Cpu size={18} />
            <span>
              Raio-X PA — Motor Oculto: Maior Subsequência Crescente (LIS)
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Sua cadeia teve tamanho <code className="mono">{chainLen}</code>. O
            algoritmo LIS calculou que o máximo possível nesta arena é{' '}
            <code className="mono">{solution.maxLength}</code> (ex:{' '}
            <code className="mono">{solution.optimalValues.join(' → ')}</code>).
            {resolved && ' As runas da solução ótima estão marcadas com ★.'}
          </p>

          <DpStepPlayer
            steps={solution.steps}
            currentStep={dpStep}
            onStepChange={setDpStep}
            recurrence="dp[i] = 1 + max({ dp[j] : j < i e nums[j] < nums[i] })"
            complexity="Tempo: O(n²) · Espaço: O(n)"
          />

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>Runa</th>
                  {runes.map((v, i) => (
                    <th key={i}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>dp[i]</th>
                  {activeDp.map((d, i) => {
                    const isCurrent = activeStepInfo?.i === i;
                    const isCompare = activeStepInfo?.j === i;
                    const isPath = dpStep === -1 && optimalSet.has(i);
                    return (
                      <td
                        key={i}
                        className={
                          isCurrent
                            ? 'dp-current'
                            : isCompare
                            ? 'dp-compare'
                            : isPath
                            ? 'dp-path'
                            : ''
                        }
                      >
                        {d}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th>prev[i]</th>
                  {solution.prev.map((p, i) => (
                    <td key={i}>{p === -1 ? '∅' : p}</td>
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
