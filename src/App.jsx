import { useState } from 'react';
import {
  Swords,
  Shield,
  Heart,
  Trophy,
  Cpu,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import { TOWER_FLOORS, HARD_TOWER_FLOORS } from './game/campaignData.js';
import BattleArenaHeader from './components/rpg/BattleArenaHeader.jsx';
import ForgeInventoryPhase from './components/rpg/ForgeInventoryPhase.jsx';
import BattleClashPhase from './components/rpg/BattleClashPhase.jsx';
import ArcaneChainPhase from './components/rpg/ArcaneChainPhase.jsx';

const HERO_MAX_HP = 100;

export default function App() {
  const [screen, setScreen] = useState('title'); // 'title' | 'playing' | 'victory' | 'gameover'
  const [isHardMode, setIsHardMode] = useState(false);
  const [floorIndex, setFloorIndex] = useState(0);
  const [heroHp, setHeroHp] = useState(HERO_MAX_HP);
  const [bossHp, setBossHp] = useState(0);
  const [attackPower, setAttackPower] = useState(0);
  const [synergyBonus, setSynergyBonus] = useState(false);
  const [score, setScore] = useState(0);
  const [perfectRanks, setPerfectRanks] = useState(0);
  const [combatFeedback, setCombatFeedback] = useState('');
  const [hitTarget, setHitTarget] = useState(null);
  const [xrayMode, setXrayMode] = useState(false);

  const activeFloors = isHardMode ? HARD_TOWER_FLOORS : TOWER_FLOORS;
  const floorData = activeFloors[floorIndex];
  const nextFloor = activeFloors[floorIndex + 1] || null;
  const totalFloors = activeFloors[activeFloors.length - 1].floor;

  function triggerHit(target, msg) {
    setHitTarget(target);
    setCombatFeedback(msg);
    setTimeout(() => setHitTarget(null), 500);
  }

  function startExpedition(hard = false) {
    const list = hard ? HARD_TOWER_FLOORS : TOWER_FLOORS;
    setIsHardMode(hard);
    setFloorIndex(0);
    setHeroHp(HERO_MAX_HP);
    setBossHp(list[0].bossHp || 0);
    setAttackPower(0);
    setSynergyBonus(false);
    if (!hard) {
      setScore(0);
      setPerfectRanks(0);
    }
    setCombatFeedback('');
    setScreen('playing');
  }

  function advanceToNextFloor() {
    if (heroHp <= 0) {
      setScreen('gameover');
      return;
    }

    if (floorIndex + 1 < activeFloors.length) {
      const nextIdx = floorIndex + 1;
      const nextF = activeFloors[nextIdx];
      setFloorIndex(nextIdx);
      setBossHp(nextF.bossHp || 0);
      setCombatFeedback(nextF.flavor);
    } else {
      setScreen('victory');
    }
  }

  function handleConfirmLoadout({ attackPower: atk, isPerfectBuild, bonusHeal }) {
    setAttackPower(atk);
    setSynergyBonus(isPerfectBuild);
    if (bonusHeal > 0) {
      setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + bonusHeal));
      setScore((s) => s + 150);
      setPerfectRanks((p) => p + 1);
    }
    advanceToNextFloor();
  }

  function handleResolveClash(result) {
    if (result.advance) {
      advanceToNextFloor();
      return;
    }

    const nextHeroHp = Math.max(0, heroHp - result.damageTaken);
    setBossHp(0); // Chefe derrotado neste andar
    setHeroHp(nextHeroHp);
    setScore((s) => s + result.damageDealt * 3 + (result.isPerfect ? 200 : 0));
    if (result.isPerfect) setPerfectRanks((p) => p + 1);

    triggerHit(
      result.damageTaken > 0 ? 'hero' : 'boss',
      `${floorData.bossName} derrotado! (Rank ${result.rank})`
    );
  }

  function handleResolveArcane(result) {
    if (result.advance) {
      advanceToNextFloor();
      return;
    }

    const nextHeroHp = Math.max(0, heroHp - result.damageTaken);
    setBossHp(0); // Chefe final derrotado
    setHeroHp(nextHeroHp);
    setScore((s) => s + result.damageDealt * 4 + (result.isPerfect ? 250 : 0));
    if (result.isPerfect) setPerfectRanks((p) => p + 1);

    triggerHit(
      'boss',
      `${floorData.bossName} derrotado! (Rank ${result.rank})`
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
              <div className="logo-sub">
                {isHardMode ? 'Torre Sombria' : 'Torre de Aethelgard'}
              </div>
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
                  <span>
                    Andar {floorData.floor}/{totalFloors}
                  </span>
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
              Cada andar traz uma provação única: equipe-se na Forja, vença o
              Duelo do Cavaleiro e quebre o Escudo Arcano do Dragão do Eco!
            </p>

            <button
              type="button"
              className="btn btn-gold"
              style={{ fontSize: '1.05rem', padding: '14px 32px' }}
              onClick={() => startExpedition(false)}
            >
              <Swords size={20} />
              <span>Iniciar Expedição</span>
            </button>

            <div className="floor-preview-grid">
              {TOWER_FLOORS.map((f) => (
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

        {/* Expedição Ativa */}
        {screen === 'playing' && (
          <>
            {/* Barra visual de progresso dos andares */}
            <nav className="tower-stepper" aria-label="Progresso na Torre">
              {activeFloors.map((f, idx) => {
                const isCurrent = idx === floorIndex;
                const isCleared = idx < floorIndex;
                return (
                  <div
                    key={f.floor}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
                  >
                    <div
                      className={`tower-step ${
                        isCurrent ? 'current' : isCleared ? 'cleared' : ''
                      }`}
                    >
                      {isCleared ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <span>{f.bossAvatar}</span>
                      )}
                      <span>
                        Andar {f.floor}: {f.shortName}
                      </span>
                    </div>
                    {idx < activeFloors.length - 1 && (
                      <span className="tower-step-arrow">→</span>
                    )}
                  </div>
                );
              })}
            </nav>

            {floorData.type === 'forge' && (
              <ForgeInventoryPhase
                key={`forge-${floorData.floor}`}
                floorData={floorData}
                nextFloorName={nextFloor?.bossName || 'Próximo Andar'}
                xrayMode={xrayMode}
                onConfirmLoadout={handleConfirmLoadout}
              />
            )}

            {(floorData.type === 'clash' || floorData.type === 'arcane') && (
              <>
                <BattleArenaHeader
                  floorData={floorData}
                  totalFloors={totalFloors}
                  heroHp={heroHp}
                  heroMaxHp={HERO_MAX_HP}
                  bossHp={bossHp}
                  bossMaxHp={floorData.bossHp}
                  attackPower={attackPower}
                  synergyBonus={synergyBonus}
                  combatFeedback={combatFeedback}
                  hitTarget={hitTarget}
                />

                {floorData.type === 'clash' && (
                  <BattleClashPhase
                    key={`clash-${floorData.floor}`}
                    floorData={floorData}
                    nextFloorName={nextFloor?.bossName || 'Próximo Andar'}
                    attackPower={attackPower}
                    xrayMode={xrayMode}
                    onResolveClash={handleResolveClash}
                  />
                )}

                {floorData.type === 'arcane' && (
                  <ArcaneChainPhase
                    key={`arcane-${floorData.floor}`}
                    floorData={floorData}
                    isLastFloor={!nextFloor}
                    attackPower={attackPower}
                    xrayMode={xrayMode}
                    onResolveArcane={handleResolveArcane}
                  />
                )}
              </>
            )}
          </>
        )}

        {/* Tela de Vitória ou Derrota */}
        {(screen === 'victory' || screen === 'gameover') && (
          <section
            className="panel panel-gold"
            style={{ textAlign: 'center', maxWidth: 680, margin: '24px auto' }}
          >
            <div style={{ fontSize: '3.2rem', marginBottom: 10 }}>
              {screen === 'victory' ? '👑' : '💀'}
            </div>
            <h1
              className="font-display"
              style={{
                fontSize: '2rem',
                color: screen === 'victory' ? '#fde047' : '#fda4af',
              }}
            >
              {screen === 'victory'
                ? isHardMode
                  ? 'Torre Sombria Conquistada!'
                  : 'Torre de Aethelgard Conquistada!'
                : 'Você Caiu na Torre'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '10px 0 24px' }}>
              {screen === 'victory'
                ? isHardMode
                  ? 'Você superou até a forma verdadeira do Dragão do Eco!'
                  : 'Aethel, o Dragão do Eco, foi derrotado! Pronto para encarar a Torre Sombria (Andares 4–6)?'
                : `Você chegou até o Andar ${floorData.floor} (${floorData.bossName}). Ajuste suas relíquias e tente novamente!`}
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

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {screen === 'victory' && !isHardMode && (
                <button
                  type="button"
                  className="btn btn-crimson"
                  onClick={() => startExpedition(true)}
                >
                  <Flame size={16} />
                  <span>Desafiar Torre Sombria (Andares 4–6)</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => startExpedition(false)}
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
                <span>
                  {xrayMode ? 'Ocultar Bastidores PA' : 'Ver Algoritmos Usados'}
                </span>
              </button>
            </div>

            {xrayMode && (
              <div className="xray-panel" style={{ textAlign: 'left' }}>
                <strong style={{ color: '#d8b4fe' }}>
                  Algoritmos de Programação Dinâmica escondidos nesta partida:
                </strong>
                <ul
                  style={{
                    marginTop: 8,
                    paddingLeft: 20,
                    fontSize: '0.86rem',
                    color: 'var(--text-secondary)',
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <li>
                    <strong>Andar 1 (Forja) → Mochila 0-1 (O(n × W))</strong>:
                    calculou a combinação ótima de relíquias para conceder o bônus
                    secreto de Sinergia Perfeita.
                  </li>
                  <li>
                    <strong>
                      Andar 2 (Duelo) → Alinhamento de Sequências / Needleman-Wunsch
                      (O(m × n))
                    </strong>
                    : comparou suas esquivas e golpes contra a matriz ótima para
                    definir o Rank (S/A/B/C) e o dano crítico.
                  </li>
                  <li>
                    <strong>
                      Andar 3 (Dragão) → Maior Subsequência Crescente / LIS (O(n²))
                    </strong>
                    : determinou a maior cadeia crescente possível na arena de runas
                    para ativar a Sobrecarga Arcana.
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
