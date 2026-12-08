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
  Volume2,
  VolumeX,
  Infinity as InfinityIcon,
  Shuffle,
  Award,
  Trash2,
} from 'lucide-react';
import {
  TOWER_FLOORS,
  HARD_TOWER_FLOORS,
  randomizeCampaignFloors,
  generateInfiniteFloor,
  generateClashPatterns,
  generateSpellRitual,
} from './game/campaignData.js';
import {
  isSoundMuted,
  setSoundMuted,
  playClick,
  playVictory,
  playDefeat,
} from './game/soundEffects.js';
import { loadRecords, saveRunRecord, clearRecords } from './game/storage.js';
import BattleArenaHeader from './components/rpg/BattleArenaHeader.jsx';
import ForgeInventoryPhase from './components/rpg/ForgeInventoryPhase.jsx';
import BattleClashPhase from './components/rpg/BattleClashPhase.jsx';
import SpellRitualPhase from './components/rpg/SpellRitualPhase.jsx';
import ArcaneChainPhase from './components/rpg/ArcaneChainPhase.jsx';

const HERO_MAX_HP = 100;

export default function App() {
  const [screen, setScreen] = useState('title'); // 'title' | 'playing' | 'victory' | 'gameover'
  const [gameMode, setGameMode] = useState('normal'); // 'normal' | 'hard' | 'infinite'
  const [proceduralCampaign, setProceduralCampaign] = useState(false);
  const [floors, setFloors] = useState(TOWER_FLOORS);
  const [floorIndex, setFloorIndex] = useState(0);
  const [turnNumber, setTurnNumber] = useState(1);

  const [heroHp, setHeroHp] = useState(HERO_MAX_HP);
  const [bossHp, setBossHp] = useState(0);
  const [attackPower, setAttackPower] = useState(0);
  const [synergyBonus, setSynergyBonus] = useState(false);
  const [score, setScore] = useState(0);
  const [perfectRanks, setPerfectRanks] = useState(0);
  const [floorHistory, setFloorHistory] = useState([]);

  const [combatFeedback, setCombatFeedback] = useState('');
  const [hitTarget, setHitTarget] = useState(null);
  const [xrayMode, setXrayMode] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [records, setRecords] = useState(() => loadRecords());

  const floorData = floors[floorIndex];
  const nextFloor = floors[floorIndex + 1] || null;
  const totalFloorsLabel =
    gameMode === 'infinite'
      ? '∞'
      : floors[floors.length - 1]?.floor ?? floors.length;

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playClick();
  }

  function triggerHit(target, msg) {
    setHitTarget(target);
    setCombatFeedback(msg);
    setTimeout(() => setHitTarget(null), 500);
  }

  function finalizeRun(victory, finalScore = score, finalPerfects = perfectRanks) {
    const updated = saveRunRecord({
      mode: gameMode,
      score: finalScore,
      perfectRanks: finalPerfects,
      maxFloor: floorData?.floor || 1,
      victory,
    });
    setRecords(updated);
    if (victory) {
      playVictory();
      setScreen('victory');
    } else {
      playDefeat();
      setScreen('gameover');
    }
  }

  function startExpedition(mode = 'normal') {
    playClick();
    let initialFloors;
    if (mode === 'infinite') {
      initialFloors = [generateInfiniteFloor(1), generateInfiniteFloor(2)];
    } else if (mode === 'hard') {
      initialFloors = proceduralCampaign
        ? randomizeCampaignFloors(HARD_TOWER_FLOORS, 4)
        : HARD_TOWER_FLOORS.map((f) => ({ ...f }));
    } else {
      initialFloors = proceduralCampaign
        ? randomizeCampaignFloors(TOWER_FLOORS, 0)
        : TOWER_FLOORS.map((f) => ({ ...f }));
    }

    setGameMode(mode);
    setFloors(initialFloors);
    setFloorIndex(0);
    setTurnNumber(1);
    setHeroHp(HERO_MAX_HP);
    setBossHp(initialFloors[0].bossHp || 0);
    setAttackPower(0);
    setSynergyBonus(false);
    if (mode !== 'hard') {
      setScore(0);
      setPerfectRanks(0);
      setFloorHistory([]);
    }
    setCombatFeedback('');
    setScreen('playing');
  }

  function recordFloorSummary(entry) {
    setFloorHistory((prev) => {
      const existingIdx = prev.findIndex((item) => item.floor === entry.floor);
      if (existingIdx !== -1) {
        const clone = [...prev];
        const curr = clone[existingIdx];
        clone[existingIdx] = {
          ...curr,
          rank: entry.rank,
          turns: curr.turns + 1,
          damageDealt: curr.damageDealt + (entry.damageDealt || 0),
          playerScore: entry.playerScore,
          optimalScore: entry.optimalScore,
        };
        return clone;
      }
      return [...prev, { ...entry, turns: 1 }];
    });
  }

  function handleConfirmLoadout({
    attackPower: atk,
    isPerfectBuild,
    bonusHeal,
    rank,
    playerScore,
    optimalScore,
  }) {
    setAttackPower(atk);
    setSynergyBonus(isPerfectBuild);
    if (bonusHeal > 0) {
      setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + bonusHeal));
      setScore((s) => s + 150);
      setPerfectRanks((p) => p + 1);
    } else {
      setScore((s) => s + atk);
    }

    recordFloorSummary({
      floor: floorData.floor,
      shortName: floorData.shortName,
      bossName: floorData.bossName,
      algorithm: 'Mochila 0-1',
      rank,
      playerScore,
      optimalScore,
      damageDealt: 0,
    });
  }

  function handleResolveCombatTurn(result, algorithmLabel, scoreMult = 3) {
    const nextBossHp = Math.max(0, bossHp - result.damageDealt);
    const nextHeroHp = Math.max(0, heroHp - result.damageTaken);
    const gainedScore =
      result.damageDealt * scoreMult + (result.isPerfect ? 200 : 0);

    setBossHp(nextBossHp);
    setHeroHp(nextHeroHp);
    setScore((s) => s + gainedScore);
    if (result.isPerfect) setPerfectRanks((p) => p + 1);

    recordFloorSummary({
      floor: floorData.floor,
      shortName: floorData.shortName,
      bossName: floorData.bossName,
      algorithm: algorithmLabel,
      rank: result.rank,
      playerScore: result.playerScore,
      optimalScore: result.optimalScore,
      damageDealt: result.damageDealt,
    });

    if (nextHeroHp <= 0) {
      triggerHit('hero', 'Você caiu em combate!');
    } else if (nextBossHp <= 0) {
      triggerHit('boss', `${floorData.bossName} derrotado! (Rank ${result.rank})`);
    } else {
      triggerHit(
        result.damageTaken > 0 ? 'hero' : 'boss',
        `-${result.damageDealt} HP no chefe! (${nextBossHp} HP restante)`
      );
    }
  }

  function handleNextTurn() {
    playClick();
    // Gera uma nova instância do desafio para o próximo turno no mesmo chefe
    setFloors((prev) => {
      const updated = [...prev];
      const curr = { ...updated[floorIndex] };
      if (curr.type === 'clash') {
        const nextPatterns = generateClashPatterns(curr.enemyPattern.length);
        curr.enemyPattern = nextPatterns.enemyPattern;
        curr.playerDeck = nextPatterns.playerDeck;
      } else if (curr.type === 'ritual') {
        const tier = Math.max(1, Math.ceil(curr.floor / 4));
        const nextRitual = generateSpellRitual(
          curr.spells.length,
          curr.timelineMax,
          tier
        );
        curr.spells = nextRitual.spells;
      }
      updated[floorIndex] = curr;
      return updated;
    });
    setTurnNumber((t) => t + 1);
    setCombatFeedback(`Turno ${turnNumber + 1}: o chefe prepara novo ataque!`);
  }

  function handleAdvanceFloor() {
    playClick();
    if (heroHp <= 0) {
      finalizeRun(false);
      return;
    }

    if (gameMode === 'infinite') {
      const nextIdx = floorIndex + 1;
      const nextFloorNum = floorData.floor + 1;
      setFloors((prev) => {
        const list = [...prev];
        if (!list[nextIdx]) {
          list.push(generateInfiniteFloor(nextFloorNum));
        }
        if (!list[nextIdx + 1]) {
          list.push(generateInfiniteFloor(nextFloorNum + 1));
        }
        return list;
      });
      const upcoming = floors[nextIdx] || generateInfiniteFloor(nextFloorNum);
      setFloorIndex(nextIdx);
      setTurnNumber(1);
      setBossHp(upcoming.bossHp || 0);
      setCombatFeedback(upcoming.flavor);
      return;
    }

    if (floorIndex + 1 < floors.length) {
      const nextIdx = floorIndex + 1;
      const nextF = floors[nextIdx];
      setFloorIndex(nextIdx);
      setTurnNumber(1);
      setBossHp(nextF.bossHp || 0);
      setCombatFeedback(nextF.flavor);
    } else {
      finalizeRun(true);
    }
  }

  function handleGameOver() {
    finalizeRun(false);
  }

  const modeLabel =
    gameMode === 'infinite'
      ? 'Modo Infinito'
      : gameMode === 'hard'
      ? 'Torre Sombria'
      : 'Torre de Aethelgard';

  // No Modo Infinito, mostra uma janela dos últimos 4 andares no stepper
  const visibleStepperFloors =
    gameMode === 'infinite'
      ? floors.slice(Math.max(0, floorIndex - 2), floorIndex + 2)
      : floors;

  return (
    <div className="game-shell">
      {/* HUD Superior */}
      <header className="hud-bar">
        <div className="hud-inner">
          <div
            className="game-logo"
            role="button"
            tabIndex={0}
            onClick={() => {
              playClick();
              setScreen('title');
            }}
            onKeyDown={(e) => e.key === 'Enter' && setScreen('title')}
          >
            <div className="logo-emblem">⚔️</div>
            <div>
              <div className="logo-title">ECHO BLADE</div>
              <div className="logo-sub">{modeLabel}</div>
            </div>
          </div>

          <div className="hud-stats">
            {screen !== 'title' && floorData && (
              <>
                <span className="hud-chip">
                  <Heart size={14} color="#34d399" />
                  <span className="mono">{heroHp} HP</span>
                </span>
                <span className="hud-chip">
                  <Shield size={14} color="#38bdf8" />
                  <span>
                    Andar {floorData.floor}/{totalFloorsLabel}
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
              className="sound-toggle"
              onClick={toggleMute}
              title={muted ? 'Ativar efeitos sonoros' : 'Silenciar efeitos sonoros'}
              aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

            <button
              type="button"
              className={`xray-toggle ${xrayMode ? 'active' : ''}`}
              onClick={() => {
                playClick();
                setXrayMode((v) => !v);
              }}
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
              Escale os quatro andares da <strong>Torre de Aethelgard</strong>.
              Equipe-se na Forja, vença o Duelo do Cavaleiro, domine o Ritual do
              Oráculo do Tempo e quebre o Escudo Arcano do Dragão do Eco!
            </p>

            <div className="title-actions">
              <button
                type="button"
                className="btn btn-gold"
                style={{ fontSize: '1.02rem', padding: '14px 28px' }}
                onClick={() => startExpedition('normal')}
              >
                <Swords size={20} />
                <span>Iniciar Campanha</span>
              </button>

              <button
                type="button"
                className="btn btn-arcane"
                style={{ fontSize: '0.96rem', padding: '14px 24px' }}
                onClick={() => startExpedition('infinite')}
              >
                <InfinityIcon size={19} />
                <span>Modo Infinito</span>
              </button>
            </div>

            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                className={`mode-toggle-chip ${proceduralCampaign ? 'active' : ''}`}
                onClick={() => {
                  playClick();
                  setProceduralCampaign((v) => !v);
                }}
              >
                <Shuffle size={14} />
                <span>
                  Desafios Procedurais na Campanha:{' '}
                  <strong>{proceduralCampaign ? 'ATIVADO' : 'Clássico'}</strong>
                </span>
              </button>
            </div>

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

            {/* Painel de Recordes Locais */}
            {records.totalRuns > 0 && (
              <div className="records-panel">
                <div className="records-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Award size={18} color="#facc15" />
                    <strong className="font-display" style={{ fontSize: '1rem' }}>
                      Hall da Fama Local
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => {
                      playClick();
                      setRecords(clearRecords());
                    }}
                    title="Limpar histórico local"
                  >
                    <Trash2 size={13} />
                    <span>Limpar</span>
                  </button>
                </div>

                <div className="records-stats">
                  <div className="hud-chip">
                    <Trophy size={14} color="#facc15" />
                    <span>
                      Recorde: <strong className="mono">{records.bestScore} pts</strong>
                    </span>
                  </div>
                  <div className="hud-chip">
                    <Sparkles size={14} color="#34d399" />
                    <span>
                      Máx. Rank S: <strong className="mono">{records.bestPerfectRanks}</strong>
                    </span>
                  </div>
                  {records.bestInfiniteFloor > 0 && (
                    <div className="hud-chip">
                      <InfinityIcon size={14} color="#a855f7" />
                      <span>
                        Infinito: <strong className="mono">Andar {records.bestInfiniteFloor}</strong>
                      </span>
                    </div>
                  )}
                  {records.normalCleared && (
                    <span className="badge-pill gold">👑 Aethelgard</span>
                  )}
                  {records.hardCleared && (
                    <span className="badge-pill crimson">🔥 Torre Sombria</span>
                  )}
                </div>

                {records.recentRuns.length > 0 && (
                  <div className="dp-table-wrapper">
                    <table className="summary-table">
                      <thead>
                        <tr>
                          <th>Data</th>
                          <th>Modo</th>
                          <th>Andar</th>
                          <th>Rank S</th>
                          <th>Pontos</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {records.recentRuns.map((run) => (
                          <tr key={run.id}>
                            <td className="mono">{run.date}</td>
                            <td>
                              {run.mode === 'infinite'
                                ? 'Infinito'
                                : run.mode === 'hard'
                                ? 'Torre Sombria'
                                : 'Campanha'}
                            </td>
                            <td className="mono">Andar {run.maxFloor}</td>
                            <td className="mono">{run.perfectRanks}</td>
                            <td className="mono" style={{ color: '#fde047' }}>
                              {run.score}
                            </td>
                            <td>
                              <span
                                style={{
                                  color: run.victory ? '#34d399' : '#fda4af',
                                  fontWeight: 700,
                                }}
                              >
                                {run.victory ? 'Vitória' : 'Derrota'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Expedição Ativa */}
        {screen === 'playing' && floorData && (
          <>
            {/* Barra visual de progresso dos andares */}
            <nav className="tower-stepper" aria-label="Progresso na Torre">
              {visibleStepperFloors.map((f, idx) => {
                const isCurrent = f.floor === floorData.floor;
                const isCleared = f.floor < floorData.floor;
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
                    {idx < visibleStepperFloors.length - 1 && (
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
                onAdvanceFloor={handleAdvanceFloor}
              />
            )}

            {(floorData.type === 'clash' ||
              floorData.type === 'ritual' ||
              floorData.type === 'arcane') && (
              <>
                <BattleArenaHeader
                  floorData={floorData}
                  totalFloors={totalFloorsLabel}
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
                    isLastFloor={gameMode !== 'infinite' && !nextFloor}
                    attackPower={attackPower}
                    bossHp={bossHp}
                    heroHp={heroHp}
                    turnNumber={turnNumber}
                    xrayMode={xrayMode}
                    onResolveTurn={(res) =>
                      handleResolveCombatTurn(res, 'Needleman-Wunsch', 3)
                    }
                    onNextTurn={handleNextTurn}
                    onAdvanceFloor={handleAdvanceFloor}
                    onGameOver={handleGameOver}
                  />
                )}

                {floorData.type === 'ritual' && (
                  <SpellRitualPhase
                    key={`ritual-${floorData.floor}`}
                    floorData={floorData}
                    nextFloorName={nextFloor?.bossName || 'Próximo Andar'}
                    isLastFloor={gameMode !== 'infinite' && !nextFloor}
                    attackPower={attackPower}
                    bossHp={bossHp}
                    heroHp={heroHp}
                    turnNumber={turnNumber}
                    xrayMode={xrayMode}
                    onResolveTurn={(res) =>
                      handleResolveCombatTurn(res, 'Weighted Interval', 3)
                    }
                    onNextTurn={handleNextTurn}
                    onAdvanceFloor={handleAdvanceFloor}
                    onGameOver={handleGameOver}
                  />
                )}

                {floorData.type === 'arcane' && (
                  <ArcaneChainPhase
                    key={`arcane-${floorData.floor}`}
                    floorData={floorData}
                    nextFloorName={nextFloor?.bossName || 'Próximo Andar'}
                    isLastFloor={gameMode !== 'infinite' && !nextFloor}
                    attackPower={attackPower}
                    bossHp={bossHp}
                    heroHp={heroHp}
                    turnNumber={turnNumber}
                    xrayMode={xrayMode}
                    onResolveTurn={(res) =>
                      handleResolveCombatTurn(res, 'LIS', 4)
                    }
                    onNextTurn={handleNextTurn}
                    onAdvanceFloor={handleAdvanceFloor}
                    onGameOver={handleGameOver}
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
            style={{ textAlign: 'center', maxWidth: 760, margin: '24px auto' }}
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
                ? gameMode === 'hard'
                  ? 'Torre Sombria Conquistada!'
                  : 'Torre de Aethelgard Conquistada!'
                : 'Você Caiu na Torre'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '10px 0 24px' }}>
              {screen === 'victory'
                ? gameMode === 'hard'
                  ? 'Você superou até a forma verdadeira do Dragão do Eco!'
                  : 'Aethel, o Dragão do Eco, foi derrotado! Pronto para encarar a Torre Sombria (Andares 5–8)?'
                : `Você chegou até o Andar ${floorData?.floor} (${floorData?.bossName}). Ajuste sua estratégia e tente novamente!`}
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

            {/* Resumo detalhado por andar */}
            {floorHistory.length > 0 && (
              <div
                style={{
                  textAlign: 'left',
                  marginBottom: 24,
                  background: 'rgba(15, 20, 36, 0.7)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 14,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--gold)',
                    marginBottom: 10,
                  }}
                >
                  Resumo por Andar
                </div>
                <div className="dp-table-wrapper" style={{ marginTop: 0 }}>
                  <table className="summary-table">
                    <thead>
                      <tr>
                        <th>Andar</th>
                        <th>Desafio</th>
                        <th>Algoritmo DP</th>
                        <th>Turnos</th>
                        <th>Você / Ótimo</th>
                        <th>Rank</th>
                      </tr>
                    </thead>
                    <tbody>
                      {floorHistory.map((item) => (
                        <tr key={item.floor}>
                          <td className="mono">#{item.floor}</td>
                          <td>{item.bossName}</td>
                          <td style={{ color: '#d8b4fe' }}>{item.algorithm}</td>
                          <td className="mono">{item.turns}</td>
                          <td className="mono">
                            {item.playerScore} / {item.optimalScore}
                          </td>
                          <td>
                            <span className={`rank-pill rank-${item.rank}`}>
                              {item.rank}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {screen === 'victory' && gameMode === 'normal' && (
                <button
                  type="button"
                  className="btn btn-crimson"
                  onClick={() => startExpedition('hard')}
                >
                  <Flame size={16} />
                  <span>Desafiar Torre Sombria (Andares 5–8)</span>
                </button>
              )}
              <button
                type="button"
                className="btn btn-gold"
                onClick={() =>
                  startExpedition(gameMode === 'infinite' ? 'infinite' : 'normal')
                }
              >
                <RotateCcw size={16} />
                <span>Jogar Novamente</span>
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => {
                  playClick();
                  setXrayMode((v) => !v);
                }}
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
                      Andar 3 (Ritual) → Weighted Interval Scheduling (O(n log n))
                    </strong>
                    : ordenou os feitiços por término e usou busca binária + DP
                    para encontrar o maior poder possível sem sobreposição.
                  </li>
                  <li>
                    <strong>
                      Andar 4 (Dragão) → Maior Subsequência Crescente / LIS (O(n²))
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
