import { useState } from 'react';
import { Swords, Shield, Heart, Trophy, Cpu, RotateCcw, Sparkles } from 'lucide-react';
import { FLOORS } from './game/campaignData.js';
import BattleArenaHeader from './components/rpg/BattleArenaHeader.jsx';
import ForgeInventoryPhase from './components/rpg/ForgeInventoryPhase.jsx';
import BattleClashPhase from './components/rpg/BattleClashPhase.jsx';
import ArcaneChainPhase from './components/rpg/ArcaneChainPhase.jsx';

const HERO_MAX_HP = 100;

export default function App() {
  const [screen, setScreen] = useState('title'); // 'title' | 'forge' | 'clash' | 'arcane' | 'victory' | 'gameover'
  const [floorIndex, setFloorIndex] = useState(0);
  const [heroHp, setHeroHp] = useState(HERO_MAX_HP);
  const [bossHp, setBossHp] = useState(FLOORS[0].bossHp);
  const [attackPower, setAttackPower] = useState(0);
  const [synergyBonus, setSynergyBonus] = useState(false);
  const [score, setScore] = useState(0);
  const [perfectRanks, setPerfectRanks] = useState(0);
  const [combatFeedback, setCombatFeedback] = useState('');
  const [hitTarget, setHitTarget] = useState(null);
  const [xrayMode, setXrayMode] = useState(false);

  const floorData = FLOORS[floorIndex];

  function triggerHit(target, msg) {
    setHitTarget(target);
    setCombatFeedback(msg);
    setTimeout(() => setHitTarget(null), 500);
  }

  function startExpedition() {
    setFloorIndex(0);
    setHeroHp(HERO_MAX_HP);
    setBossHp(FLOORS[0].bossHp);
    setAttackPower(0);
    setSynergyBonus(false);
    setScore(0);
    setPerfectRanks(0);
    setCombatFeedback('');
    setScreen('forge');
  }

  function handleConfirmLoadout({ attackPower: atk, isPerfectBuild, bonusHeal }) {
    setAttackPower(atk);
    setSynergyBonus(isPerfectBuild);
    if (bonusHeal > 0) {
      setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + bonusHeal));
      setScore((s) => s + 150);
      setPerfectRanks((p) => p + 1);
      setCombatFeedback('Sinergia Perfeita! +10 ATK');
    } else {
      setCombatFeedback(floorData.flavor);
    }
    setBossHp(floorData.bossHp);
    setScreen('clash');
  }

  function handleResolveClash(result) {
    if (result.advance) {
      if (heroHp <= 0) {
        setScreen('gameover');
      } else {
        setScreen('arcane');
      }
      return;
    }

    const nextBossHp = Math.max(15, bossHp - result.damageDealt);
    const nextHeroHp = Math.max(0, heroHp - result.damageTaken);
    setBossHp(nextBossHp);
    setHeroHp(nextHeroHp);
    setScore((s) => s + result.damageDealt * 3 + (result.isPerfect ? 200 : 0));
    if (result.isPerfect) setPerfectRanks((p) => p + 1);

    triggerHit(
      result.damageTaken > 0 ? 'hero' : 'boss',
      `Rank ${result.rank}! -${result.damageDealt} HP no Chefe`
    );
  }

  function handleResolveArcane(result) {
    if (result.advance) {
      if (heroHp <= 0) {
        setScreen('gameover');
        return;
      }
      if (floorIndex + 1 < FLOORS.length) {
        const nextIdx = floorIndex + 1;
        setFloorIndex(nextIdx);
        setBossHp(FLOORS[nextIdx].bossHp);
        setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + 25)); // descanso entre andares
        setCombatFeedback('');
        setScreen('forge');
      } else {
        setScreen('victory');
      }
      return;
    }

    const nextBossHp = Math.max(0, bossHp - result.damageDealt);
    const nextHeroHp = Math.max(0, heroHp - result.damageTaken);
    setBossHp(nextBossHp);
    setHeroHp(nextHeroHp);
    setScore((s) => s + result.damageDealt * 4 + (result.isPerfect ? 250 : 0));
    if (result.isPerfect) setPerfectRanks((p) => p + 1);

    triggerHit(
      'boss',
      nextBossHp === 0
        ? `${floorData.bossName} derrotado!`
        : `Golpe Arcano! -${result.damageDealt} HP`
    );
  }

  return (
    <div className="game-shell">
      {/* HUD Superior */}
      <header className="hud-bar">
        <div className="hud-inner">
          <div
            className="game-logo"
            role="button"
            tabIndex={0}
            onClick={() => setScreen('title')}
            onKeyDown={(e) => e.key === 'Enter' && setScreen('title')}
          >
            <div className="logo-emblem">⚔️</div>
            <div>
              <div className="logo-title">ECHO BLADE</div>
              <div className="logo-sub">Torre de Aethelgard</div>
            </div>
          </div>

          <div className="hud-stats">
            {screen !== 'title' && (
              <>
                <span className="hud-chip">
                  <Heart size={14} color="#34d399" />
                  <span className="mono">{heroHp} HP</span>
                </span>
                <span className="hud-chip">
                  <Shield size={14} color="#38bdf8" />
                  <span>Andar {floorIndex + 1}/3</span>
                </span>
                <span className="hud-chip">
                  <Trophy size={14} color="#facc15" />
                  <span className="mono">{score} pts</span>
                </span>
              </>
            )}

            <button
              type="button"
              className={`xray-toggle ${xrayMode ? 'active' : ''}`}
              onClick={() => setXrayMode((v) => !v)}
              title="Revelar os algoritmos de Programação Dinâmica rodando por baixo do jogo"
            >
              <Cpu size={14} />
              <span>{xrayMode ? 'Raio-X PA: ATIVO' : 'Raio-X PA'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="stage-container">
        {/* Tela de Título */}
        {screen === 'title' && (
          <section className="title-screen">
            <div className="title-crest">⚔️</div>
            <h1>ECHO BLADE</h1>
            <p className="title-lore">
              Escale os três andares da <strong>Torre de Aethelgard</strong>.
              Escolha suas relíquias na forja, sincronize suas posturas contra os
              golpes dos guardiões e canalize cadeias arcanas crescentes para
              derrubar o Dragão do Eco.
            </p>

            <button
              type="button"
              className="btn btn-gold"
              style={{ fontSize: '1.05rem', padding: '14px 32px' }}
              onClick={startExpedition}
            >
              <Swords size={20} />
              <span>Iniciar Expedição</span>
            </button>

            <div className="floor-preview-grid">
              {FLOORS.map((f) => (
                <div key={f.floor} className="floor-card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: '1.8rem' }}>{f.bossAvatar}</span>
                    <span
                      className="mono"
                      style={{
                        fontSize: '0.75rem',
                        color: f.accent,
                        fontWeight: 700,
                      }}
                    >
                      ANDAR {f.floor}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                    {f.bossName}
                  </div>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginTop: 4,
                    }}
                  >
                    {f.flavor}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Forja antes do Chefe */}
        {screen === 'forge' && (
          <ForgeInventoryPhase
            key={`forge-${floorData.floor}`}
            floorData={floorData}
            xrayMode={xrayMode}
            onConfirmLoadout={handleConfirmLoadout}
          />
        )}

        {/* Arena de Batalha (Fases 1 e 2) */}
        {(screen === 'clash' || screen === 'arcane') && (
          <>
            <BattleArenaHeader
              floorData={floorData}
              heroHp={heroHp}
              heroMaxHp={HERO_MAX_HP}
              bossHp={bossHp}
              bossMaxHp={floorData.bossHp}
              attackPower={attackPower}
              synergyBonus={synergyBonus}
              combatFeedback={combatFeedback}
              hitTarget={hitTarget}
            />

            {screen === 'clash' && (
              <BattleClashPhase
                key={`clash-${floorData.floor}`}
                floorData={floorData}
                attackPower={attackPower}
                xrayMode={xrayMode}
                onResolveClash={handleResolveClash}
              />
            )}

            {screen === 'arcane' && (
              <ArcaneChainPhase
                key={`arcane-${floorData.floor}`}
                floorData={floorData}
                attackPower={attackPower}
                xrayMode={xrayMode}
                onResolveArcane={handleResolveArcane}
              />
            )}
          </>
        )}

        {/* Tela de Vitória ou Derrota */}
        {(screen === 'victory' || screen === 'gameover') && (
          <section className="panel panel-gold" style={{ textAlign: 'center', maxWidth: 660, margin: '24px auto' }}>
            <div style={{ fontSize: '3.2rem', marginBottom: 10 }}>
              {screen === 'victory' ? '👑' : '💀'}
            </div>
            <h1 className="font-display" style={{ fontSize: '2rem', color: screen === 'victory' ? '#fde047' : '#fda4af' }}>
              {screen === 'victory'
                ? 'Torre Conquistada!'
                : 'Você Caiu na Torre'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '10px 0 24px' }}>
              {screen === 'victory'
                ? 'Aethel, o Dragão do Eco, foi derrotado e o silêncio retornou a Aethelgard.'
                : `Você chegou até o Andar ${floorIndex + 1} (${floorData.bossName}). Ajuste suas relíquias e tente novamente!`}
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 16,
                flexWrap: 'wrap',
                marginBottom: 24,
              }}
            >
              <div className="hud-chip" style={{ padding: '10px 18px' }}>
                <Trophy size={16} color="#facc15" />
                <span className="mono">{score} Pontos</span>
              </div>
              <div className="hud-chip" style={{ padding: '10px 18px' }}>
                <Sparkles size={16} color="#34d399" />
                <span className="mono">{perfectRanks} Perfeições (Rank S)</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-gold"
                onClick={startExpedition}
              >
                <RotateCcw size={16} />
                <span>Jogar Novamente</span>
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => setXrayMode((v) => !v)}
              >
                <Cpu size={16} />
                <span>{xrayMode ? 'Ocultar Bastidores PA' : 'Ver Algoritmos Usados'}</span>
              </button>
            </div>

            {xrayMode && (
              <div className="xray-panel" style={{ textAlign: 'left' }}>
                <strong style={{ color: '#d8b4fe' }}>
                  Algoritmos de Programação Dinâmica escondidos nesta partida:
                </strong>
                <ul style={{ marginTop: 8, paddingLeft: 20, fontSize: '0.86rem', color: 'var(--text-secondary)', display: 'grid', gap: 6 }}>
                  <li>
                    <strong>Forja do Guardião → Mochila 0-1 (O(n × W))</strong>: calculou a combinação ótima de relíquias para conceder o bônus secreto de Sinergia Perfeita.
                  </li>
                  <li>
                    <strong>Duelo de Posturas → Alinhamento de Sequências / Needleman-Wunsch (O(m × n))</strong>: comparou suas esquivas e golpes contra a matriz ótima para definir o Rank (S/A/B/C) e o dano crítico.
                  </li>
                  <li>
                    <strong>Quebra de Escudo Arcano → Maior Subsequência Crescente / LIS (O(n²))</strong>: determinou a maior cadeia crescente possível na arena de runas para ativar a Sobrecarga Arcana.
                  </li>
                </ul>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
