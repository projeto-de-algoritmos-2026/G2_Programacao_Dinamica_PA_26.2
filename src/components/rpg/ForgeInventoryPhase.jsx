import { useState, useMemo } from 'react';
import { Hammer, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
import { solveKnapsack } from '../../algorithms/knapsack.js';

export default function ForgeInventoryPhase({
  floorData,
  xrayMode,
  onConfirmLoadout,
}) {
  const [equippedIds, setEquippedIds] = useState([]);

  const solution = useMemo(
    () => solveKnapsack(floorData.relics, floorData.bagCapacity),
    [floorData.relics, floorData.bagCapacity]
  );

  const pathSet = useMemo(() => new Set(solution.path), [solution.path]);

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

  function toggleRelic(id) {
    setEquippedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleEnterBattle() {
    if (isOverload) return;
    const isPerfectBuild = stats.power >= solution.optimalValue;
    onConfirmLoadout({
      attackPower: stats.power + (isPerfectBuild ? 10 : 0),
      isPerfectBuild,
      bonusHeal: isPerfectBuild ? 15 : 0,
    });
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
            Preparação — Andar {floorData.floor}
          </div>
          <h2 className="font-display" style={{ fontSize: '1.4rem', marginTop: 2 }}>
            <Hammer
              size={20}
              style={{ display: 'inline', marginRight: 8, verticalAlign: 'middle' }}
              color="#facc15"
            />
            Forja do Guardião
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 2 }}>
            Antes de encarar <strong>{floorData.bossName}</strong>, escolha as
            relíquias que vai carregar. Sua mochila suporta no máximo{' '}
            <strong className="mono">{floorData.bagCapacity} kg</strong>.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-gold"
          disabled={isOverload || equippedIds.length === 0}
          onClick={handleEnterBattle}
        >
          <span>Entrar na Arena</span>
          <ArrowRight size={16} />
        </button>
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
          return (
            <button
              key={relic.id}
              type="button"
              className={`relic-card ${isEquipped ? 'equipped' : ''}`}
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

      {/* Raio-X PA (Oculto por padrão) */}
      {xrayMode && (
        <div className="xray-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d8b4fe', fontWeight: 700 }}>
            <Cpu size={18} />
            <span>
              Raio-X PA — Motor Oculto: Problema da Mochila 0-1 (O(n × W))
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Poder atual: <code className="mono">{stats.power}</code> | Máximo
            possível com {floorData.bagCapacity} kg:{' '}
            <code className="mono">{solution.optimalValue}</code>. Se você
            atingir o ótimo, ativa o bônus oculto de{' '}
            <strong>Sinergia Perfeita (+10 ATK e +15 HP)</strong>!
          </p>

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
