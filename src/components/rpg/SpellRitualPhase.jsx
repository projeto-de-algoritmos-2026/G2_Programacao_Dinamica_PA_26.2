import { useState, useMemo, useEffect } from 'react';
import {
  Clock,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Cpu,
  Swords,
  Skull,
} from 'lucide-react';
import {
  hasOverlap,
  solveWeightedIntervalScheduling,
} from '../../algorithms/weightedIntervalScheduling.js';
import { getRatioRank } from '../../game/campaignData.js';
import { playClick, playError, playAttack, playHit } from '../../game/soundEffects.js';
import DpStepPlayer from './DpStepPlayer.jsx';

export default function SpellRitualPhase({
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
  const [selectedIds, setSelectedIds] = useState([]);
  const [conflictId, setConflictId] = useState(null);
  const [warning, setWarning] = useState('');
  const [resolved, setResolved] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [dpStep, setDpStep] = useState(-1);

  useEffect(() => {
    setSelectedIds([]);
    setConflictId(null);
    setWarning('');
    setResolved(false);
    setLastResult(null);
    setDpStep(-1);
  }, [floorData, turnNumber]);

  const solution = useMemo(
    () => solveWeightedIntervalScheduling(floorData.spells),
    [floorData.spells]
  );

  const optimalIdSet = useMemo(
    () => new Set(solution.optimalIds),
    [solution.optimalIds]
  );

  const selectedSpells = useMemo(
    () => floorData.spells.filter((s) => selectedIds.includes(s.id)),
    [floorData.spells, selectedIds]
  );

  const playerPower = useMemo(
    () => selectedSpells.reduce((sum, s) => sum + s.value, 0),
    [selectedSpells]
  );

  const rankInfo = useMemo(
    () => getRatioRank(playerPower, solution.optimalValue),
    [playerPower, solution.optimalValue]
  );

  const estimatedDamage = useMemo(() => {
    const base = 30 + Math.round(attackPower * 0.7) + playerPower;
    return Math.max(20, Math.round(base * (rankInfo.multiplier * 0.75)));
  }, [attackPower, playerPower, rankInfo.multiplier]);

  const bossCounterDamage = useMemo(() => {
    if (rankInfo.rank === 'S') return 0;
    if (rankInfo.rank === 'A') return 10;
    if (rankInfo.rank === 'B') return 18;
    return 26;
  }, [rankInfo.rank]);

  function handleToggleSpell(spell) {
    if (resolved) return;
    setWarning('');

    if (selectedIds.includes(spell.id)) {
      playClick();
      setSelectedIds((prev) => prev.filter((id) => id !== spell.id));
      return;
    }

    const colliding = selectedSpells.find((s) => hasOverlap(s, spell));
    if (colliding) {
      playError();
      setConflictId(spell.id);
      setWarning(
        `Conflito de tempo! "${spell.name}" [${spell.start}h–${spell.end}h] sobrepõe "${colliding.name}" [${colliding.start}h–${colliding.end}h].`
      );
      setTimeout(() => setConflictId(null), 400);
      return;
    }

    playClick();
    setSelectedIds((prev) => [...prev, spell.id]);
  }

  function handleCastRitual() {
    if (selectedIds.length === 0) {
      playError();
      setWarning('Selecione pelo menos um feitiço na linha do tempo!');
      return;
    }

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
      playerScore: playerPower,
      optimalScore: solution.optimalValue,
    };
    setLastResult(res);
    onResolveTurn(res);
  }

  const timelineMax = floorData.timelineMax || 12;
  const ticks = Array.from({ length: timelineMax + 1 }, (_, i) => i);

  // Snapshot DP ativo no Raio-X
  const activeDp =
    dpStep >= 0 && dpStep < solution.steps.length
      ? solution.steps[dpStep].dpSnapshot
      : solution.dp;
  const activeStepInfo =
    dpStep >= 0 && dpStep < solution.steps.length ? solution.steps[dpStep] : null;
  const optimalSortedSet = useMemo(
    () => new Set(solution.optimalSortedIndices),
    [solution.optimalSortedIndices]
  );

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
              color: '#38bdf8',
              fontWeight: 700,
            }}
          >
            Andar {floorData.floor} — Ritual de Feitiços (Turno {turnNumber})
          </div>
          <h2 className="font-display" style={{ fontSize: '1.35rem', marginTop: 2 }}>
            <Clock
              size={20}
              style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }}
              color="#38bdf8"
            />
            Agende a Sequência de Maior Poder
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 2 }}>
            Clique nos feitiços na linha do tempo para conjurá-los. Feitiços não
            podem se sobrepor — maximize o poder total!
          </p>
        </div>

        {!resolved && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
                playClick();
                setSelectedIds([]);
                setWarning('');
              }}
              disabled={selectedIds.length === 0}
            >
              <RotateCcw size={15} />
              Limpar
            </button>
            <button
              type="button"
              className="btn btn-arcane btn-sm"
              onClick={handleCastRitual}
            >
              <Sparkles size={15} />
              Conjurar Ritual!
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
            marginBottom: 10,
          }}
        >
          {warning}
        </div>
      )}

      {/* Linha do Tempo Interativa */}
      <div className="ritual-timeline-wrapper">
        <div className="ritual-ticks">
          {ticks.map((t) => (
            <span key={t} className="ritual-tick mono">
              {t}h
            </span>
          ))}
        </div>

        <div className="ritual-tracks">
          {solution.sorted.map((spell) => {
            const isSelected = selectedIds.includes(spell.id);
            const isOptimal = optimalIdSet.has(spell.id);
            const conflictsWithSelected =
              !isSelected &&
              selectedSpells.some((sel) => hasOverlap(sel, spell));
            const leftPct = (spell.start / timelineMax) * 100;
            const widthPct = ((spell.end - spell.start) / timelineMax) * 100;

            return (
              <div key={spell.id} className="ritual-track-row">
                <button
                  type="button"
                  disabled={resolved}
                  onClick={() => handleToggleSpell(spell)}
                  className={`spell-bar ${isSelected ? 'selected' : ''} ${
                    conflictsWithSelected && !resolved ? 'dimmed' : ''
                  } ${conflictId === spell.id ? 'invalid' : ''} ${
                    resolved && xrayMode && isOptimal ? 'optimal-reveal' : ''
                  }`}
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    borderColor: isSelected ? '#facc15' : spell.color,
                  }}
                  title={`${spell.name} (${spell.start}h–${spell.end}h) • Poder +${spell.value}`}
                >
                  <span className="spell-bar-name">
                    <span>{spell.icon}</span>
                    <span>{spell.name}</span>
                  </span>
                  <span className="spell-bar-meta mono">
                    [{spell.start}–{spell.end}h] +{spell.value}
                    {resolved && xrayMode && isOptimal ? ' ★' : ''}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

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
            Feitiços agendados:{' '}
            <strong className="mono" style={{ color: '#38bdf8' }}>
              {selectedIds.length}
            </strong>
          </span>
          <span>
            Poder do Ritual:{' '}
            <strong className="mono" style={{ color: 'var(--gold)' }}>
              +{playerPower}
            </strong>
          </span>
        </div>
      )}

      {/* Banner de resultado do turno */}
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
                  ? 'Você sucumbiu ao contra-ataque!'
                  : bossDead
                  ? `${rankInfo.label} — ${floorData.bossName} derrotado!`
                  : `${rankInfo.label} — O chefe resistiu com ${bossHp} HP!`}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Poder do ritual:{' '}
                <strong className="mono" style={{ color: '#fff' }}>
                  {playerPower} / {solution.optimalValue}
                </strong>{' '}
                → causou{' '}
                <strong style={{ color: '#fde047' }}>
                  {lastResult.damageDealt} de dano
                </strong>
                {lastResult.damageTaken > 0
                  ? ` e sofreu ${lastResult.damageTaken} de contra-ataque.`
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
              Raio-X PA — Motor Oculto: Weighted Interval Scheduling
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Os feitiços foram ordenados pelo tempo de término. Seu poder atual é{' '}
            <code className="mono">{playerPower}</code> contra o ótimo global{' '}
            <code className="mono">{solution.optimalValue}</code> (
            <code className="mono">{solution.optimalIds.length}</code> feitiços).
            {resolved && ' Os feitiços ótimos estão marcados com ★ na linha do tempo.'}
          </p>

          <DpStepPlayer
            steps={solution.steps}
            currentStep={dpStep}
            onStepChange={setDpStep}
            recurrence="dp[i] = max(dp[i-1], valor[i] + dp[p(i)])"
            complexity="Tempo: O(n log n) · Espaço: O(n)"
          />

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>i</th>
                  <th>0</th>
                  {solution.sorted.map((sp, idx) => (
                    <th key={sp.id} title={`${sp.name} [${sp.start}-${sp.end}h]`}>
                      {idx + 1} ({sp.icon})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Intervalo</th>
                  <td>∅</td>
                  {solution.sorted.map((sp) => (
                    <td key={sp.id}>
                      {sp.start}–{sp.end}h
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Valor</th>
                  <td>0</td>
                  {solution.sorted.map((sp) => (
                    <td key={sp.id}>+{sp.value}</td>
                  ))}
                </tr>
                <tr>
                  <th>p(i)</th>
                  <td>0</td>
                  {solution.sorted.map((sp, idx) => (
                    <td key={sp.id}>{solution.p[idx + 1]}</td>
                  ))}
                </tr>
                <tr>
                  <th>dp[i]</th>
                  <td>{activeDp[0]}</td>
                  {solution.sorted.map((sp, idx) => {
                    const colIdx = idx + 1;
                    const isCurrentCell = activeStepInfo?.i === colIdx;
                    const isHidden =
                      activeStepInfo && colIdx > activeStepInfo.i;
                    const isPath =
                      dpStep === -1 && optimalSortedSet.has(colIdx);

                    return (
                      <td
                        key={sp.id}
                        className={
                          isCurrentCell
                            ? 'dp-current'
                            : isPath
                            ? 'dp-path'
                            : ''
                        }
                      >
                        {isHidden ? '·' : activeDp[colIdx]}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
