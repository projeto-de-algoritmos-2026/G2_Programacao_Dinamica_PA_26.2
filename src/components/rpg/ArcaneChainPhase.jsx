import { useState, useMemo } from 'react';
import { Sparkles, RotateCcw, Undo2, ArrowRight, Cpu } from 'lucide-react';
import { solveLIS } from '../../algorithms/longestIncreasingSubsequence.js';
import { generateRuneArena } from '../../game/campaignData.js';

export default function ArcaneChainPhase({
  floorData,
  isLastFloor,
  attackPower,
  xrayMode,
  onResolveArcane,
}) {
  const [runes] = useState(() =>
    generateRuneArena(floorData.runeCount, floorData.runeMax)
  );
  const [selected, setSelected] = useState([]);
  const [invalidIdx, setInvalidIdx] = useState(null);
  const [warning, setWarning] = useState('');
  const [resolved, setResolved] = useState(false);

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
      return { rank: 'S', label: 'SOBRECARGA ARCANA!', color: '#facc15', mult: 1.7 };
    }
    if (diff === 1) {
      return { rank: 'A', label: 'RESSONÂNCIA FORTE!', color: '#34d399', mult: 1.35 };
    }
    if (diff === 2) {
      return { rank: 'B', label: 'FEITIÇO ESTÁVEL', color: '#38bdf8', mult: 1.05 };
    }
    return { rank: 'C', label: 'ENERGIA DISPERSA', color: '#f43f5e', mult: 0.75 };
  }, [chainLen, solution.maxLength]);

  const spellDamage = Math.max(
    25,
    Math.round((45 + attackPower + chainLen * 12) * rankInfo.mult)
  );

  function triggerError(idx, msg) {
    setInvalidIdx(idx);
    setWarning(msg);
    setTimeout(() => setInvalidIdx(null), 380);
  }

  function handleRuneClick(idx) {
    if (resolved) return;
    setWarning('');

    const pos = selected.indexOf(idx);
    if (pos !== -1) {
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

    setSelected([...selected, idx]);
  }

  function handleCast() {
    if (selected.length === 0) {
      setWarning('Ative pelo menos uma runa antes de lançar o golpe arcano!');
      return;
    }
    setResolved(true);
    const bossCounter = isOverload ? 0 : rankInfo.rank === 'A' ? 8 : 18;
    onResolveArcane({
      damageDealt: spellDamage,
      damageTaken: bossCounter,
      rank: rankInfo.rank,
      isPerfect: isOverload,
    });
  }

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
            Andar {floorData.floor} — Quebra de Escudo Arcano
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
              onClick={() => setSelected((p) => p.slice(0, -1))}
              disabled={selected.length === 0}
            >
              <Undo2 size={15} />
              Desfazer
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => {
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

          return (
            <button
              key={idx}
              type="button"
              className={`rune-stone ${isChained ? 'chained' : ''} ${
                invalidIdx === idx ? 'invalid' : ''
              }`}
              onClick={() => handleRuneClick(idx)}
              disabled={resolved}
            >
              {isChained && <span className="rune-order">{order + 1}</span>}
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
                Cadeia de <strong>{chainLen} runas</strong> disparou{' '}
                <strong style={{ color: '#fde047' }}>
                  {spellDamage} de dano arcano!
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-gold"
            onClick={() => onResolveArcane({ advance: true })}
          >
            <span>
              {isLastFloor
                ? 'Conquistar a Torre!'
                : `Subir para o Andar ${floorData.floor + 1}`}
            </span>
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
              Raio-X PA — Motor Oculto: Maior Subsequência Crescente (LIS O(n²))
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Sua cadeia teve tamanho <code className="mono">{chainLen}</code>. O
            algoritmo LIS calculou que o máximo possível nesta arena é{' '}
            <code className="mono">{solution.maxLength}</code> (ex:{' '}
            <code className="mono">{solution.optimalValues.join(' → ')}</code>).
          </p>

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
                  {solution.dp.map((d, i) => (
                    <td key={i} className={optimalSet.has(i) ? 'dp-path' : ''}>
                      {d}
                    </td>
                  ))}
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

