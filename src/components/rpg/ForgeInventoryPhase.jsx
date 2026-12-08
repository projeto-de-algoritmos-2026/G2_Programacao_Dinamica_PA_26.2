import { useState, useMemo, useEffect } from 'react';
import { Hammer, ArrowRight, ShieldCheck, Cpu, Sparkles } from 'lucide-react';
import { solveKnapsack } from '../../algorithms/knapsack.js';
import { getRatioRank } from '../../game/campaignData.js';
import { playEquip, playAttack } from '../../game/soundEffects.js';
import DpStepPlayer from './DpStepPlayer.jsx';

export default function ForgeInventoryPhase({
  floorData,
  nextFloorName,
  xrayMode,
  onConfirmLoadout,
  onAdvanceFloor,
}) {
  const [equippedIds, setEquippedIds] = useState([]);
  const [confirmed, setConfirmed] = useState(false);
  const [dpStep, setDpStep] = useState(-1);

  useEffect(() => {
    setEquippedIds([]);
    setConfirmed(false);
    setDpStep(-1);
  }, [floorData]);

  const solution = useMemo(
    () => solveKnapsack(floorData.relics, floorData.bagCapacity),
    [floorData.relics, floorData.bagCapacity]
  );

  const pathSet = useMemo(() => new Set(solution.path), [solution.path]);
  const optimalItemSet = useMemo(
    () => new Set(solution.optimalItemIds),
    [solution.optimalItemIds]
  );

  const stats = useMemo(() => {
    return floorData.relics.reduce(
      (acc, r) => {
        if (equippedIds.includes(r.id)) {
          acc.weight += r.weight;
          acc.power += r.value;
        }
        return acc;
      },
      { weight: 0, power: 0 }
    );
  }, [floorData.relics, equippedIds]);

  const isOverload = stats.weight > floorData.bagCapacity;
  const fillPct = Math.min(
    100,
    Math.round((stats.weight / floorData.bagCapacity) * 100)
  );

  const rankInfo = useMemo(
    () => getRatioRank(stats.power, solution.optimalValue),
    [stats.power, solution.optimalValue]
  );

  const isPerfectBuild = stats.power >= solution.optimalValue;

  function toggleRelic(id) {
    if (confirmed) return;
    const willEquip = !equippedIds.includes(id);
    playEquip(willEquip);
    setEquippedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleConfirm() {
    if (isOverload || equippedIds.length === 0 || confirmed) return;
    setConfirmed(true);
    playAttack(isPerfectBuild);
    onConfirmLoadout({
      attackPower: stats.power + (isPerfectBuild ? 10 : 0),
      isPerfectBuild,
      bonusHeal: isPerfectBuild ? 15 : 0,
      rank: rankInfo.rank,
      playerScore: stats.power,
      optimalScore: solution.optimalValue,
    });
  }

  // Calcula até qual célula (i, w) está visível na animação do Raio-X
  const activeStepInfo =
    dpStep >= 0 && dpStep < solution.steps.length ? solution.steps[dpStep] : null;
  const colsCount = floorData.bagCapacity + 1;

  function isCellVisible(i, w) {
    if (!activeStepInfo) return true;
    if (i === 0) return true;
    const cellIdx = (i - 1) * colsCount + w;
    return cellIdx <= dpStep;
  }

  return (
    <div className="panel panel-gold">
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--gold)',
              fontWeight: 700,
            }}
          >
            Andar {floorData.floor} — Arsenal da Torre
          </div>
          <h2 className="font-display" style={{ fontSize: '1.4rem', marginTop: 2 }}>
            <Hammer
              size={20}
              style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }}
              color="#facc15"
            />
            {floorData.bossName}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 2 }}>
            {floorData.flavor} Sua mochila suporta no máximo{' '}
            <strong className="mono">{floorData.bagCapacity} kg</strong>.
          </p>
        </div>

        {!confirmed && (
          <button
            type="button"
            className="btn btn-gold"
            disabled={isOverload || equippedIds.length === 0}
            onClick={handleConfirm}
          >
            <Sparkles size={16} />
            <span>Forjar Equipamento</span>
          </button>
        )}
      </div>

      {/* Medidor de Peso da Mochila */}
      <div style={{ marginTop: 18 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.86rem',
            fontWeight: 600,
          }}
        >
          <span>
            Carga:{' '}
            <strong
              className="mono"
              style={{ color: isOverload ? 'var(--crimson)' : 'var(--cyan)' }}
            >
              {stats.weight} / {floorData.bagCapacity} kg
            </strong>
            {isOverload && (
              <span style={{ color: 'var(--crimson)', marginLeft: 10 }}>
                (Pesado demais! Remova uma relíquia)
              </span>
            )}
          </span>
          <span>
            Poder Equipado:{' '}
            <strong className="mono" style={{ color: 'var(--gold)' }}>
              +{stats.power} ATK
            </strong>
          </span>
        </div>
        <div className="bag-meter">
          <div
            className={`bag-meter-fill ${isOverload ? 'heavy' : ''}`}
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* Relíquias */}
      <div className="relic-grid">
        {floorData.relics.map((relic) => {
          const isEquipped = equippedIds.includes(relic.id);
          const isOptimal = optimalItemSet.has(relic.id);
          return (
            <button
              key={relic.id}
              type="button"
              disabled={confirmed}
              className={`relic-card ${isEquipped ? 'equipped' : ''} ${
                confirmed && xrayMode && isOptimal ? 'optimal-reveal' : ''
              }`}
              onClick={() => toggleRelic(relic.id)}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '1.6rem' }}>{relic.icon}</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {confirmed && xrayMode && isOptimal && (
                    <span className="optimal-pill">★ Ótimo</span>
                  )}
                  {isEquipped && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#fde047',
                      }}
                    >
                      <ShieldCheck size={14} /> Equipado
                    </span>
                  )}
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                {relic.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {relic.desc}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 4,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                }}
              >
                <span className="mono" style={{ color: '#7dd3fc' }}>
                  ⚖️ {relic.weight} kg
                </span>
                <span className="mono" style={{ color: '#fde047' }}>
                  ⚡ +{relic.value}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Banner de feedback imediato da Forja */}
      {confirmed && (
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
                {isPerfectBuild
                  ? '✦ SINERGIA PERFEITA ATIVADA!'
                  : 'Equipamento Forjado!'}
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {isPerfectBuild ? (
                  <>
                    Você atingiu o poder máximo possível (
                    <strong className="mono" style={{ color: '#fde047' }}>
                      {stats.power} / {solution.optimalValue}
                    </strong>
                    ) e ganhou <strong style={{ color: '#34d399' }}>+10 ATK bônus</strong> e{' '}
                    <strong style={{ color: '#34d399' }}>+15 HP</strong>!
                  </>
                ) : (
                  <>
                    Poder equipado:{' '}
                    <strong className="mono" style={{ color: '#fde047' }}>
                      +{stats.power} ATK
                    </strong>{' '}
                    (ótimo da mochila: <strong className="mono">{solution.optimalValue}</strong>).
                  </>
                )}
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-gold" onClick={onAdvanceFloor}>
            <span>Subir para o Andar {floorData.floor + 1} ({nextFloorName})</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Raio-X PA (Oculto por padrão) */}
      {xrayMode && (
        <div className="xray-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d8b4fe', fontWeight: 700 }}>
            <Cpu size={18} />
            <span>
              Raio-X PA — Motor Oculto: Problema da Mochila 0-1
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Poder atual: <code className="mono">{stats.power}</code> | Máximo
            possível com {floorData.bagCapacity} kg:{' '}
            <code className="mono">{solution.optimalValue}</code>. Ao atingir o
            ótimo, ativa <strong>Sinergia Perfeita (+10 ATK e +15 HP)</strong>.
          </p>

          <DpStepPlayer
            steps={solution.steps}
            currentStep={dpStep}
            onStepChange={setDpStep}
            recurrence="dp[i][w] = max(dp[i-1][w], dp[i-1][w - peso[i]] + valor[i])"
            complexity="Tempo: O(n × W) · Espaço: O(n × W)"
          />

          <div className="dp-table-wrapper">
            <table className="dp-table">
              <thead>
                <tr>
                  <th>Relíquia \ kg</th>
                  {Array.from({ length: floorData.bagCapacity + 1 }, (_, w) => (
                    <th key={w}>{w}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {solution.dp.map((row, i) => (
                  <tr key={i}>
                    <th style={{ textAlign: 'left', whiteSpace: 'nowrap' }}>
                      {i === 0
                        ? '0'
                        : `${floorData.relics[i - 1].icon} (${floorData.relics[i - 1].weight}kg)`}
                    </th>
                    {row.map((val, w) => {
                      const isCurrent =
                        activeStepInfo &&
                        activeStepInfo.i === i &&
                        activeStepInfo.w === w;
                      const visible = isCellVisible(i, w);
                      const isPath = dpStep === -1 && pathSet.has(`${i},${w}`);

                      return (
                        <td
                          key={w}
                          className={
                            isCurrent
                              ? 'dp-current'
                              : isPath
                              ? 'dp-path'
                              : ''
                          }
                        >
                          {visible ? val : '·'}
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
