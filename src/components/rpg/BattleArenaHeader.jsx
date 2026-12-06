export default function BattleArenaHeader({
  floorData,
  totalFloors,
  heroHp,
  heroMaxHp,
  bossHp,
  bossMaxHp,
  attackPower,
  synergyBonus,
  combatFeedback,
  hitTarget,
}) {
  const heroPct = Math.max(0, Math.round((heroHp / heroMaxHp) * 100));
  const bossPct = Math.max(0, Math.round((bossHp / bossMaxHp) * 100));

  return (
    <section className="battle-arena">
      {/* Herói */}
      <div className="combatant">
        <div
          className={`avatar-box ${
            hitTarget === 'hero' ? 'hit' : hitTarget === 'boss' ? 'attack' : ''
          }`}
        >
          🧙‍♂️
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
            Lâmina do Eco
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            ATK <strong className="mono" style={{ color: 'var(--gold)' }}>+{attackPower}</strong>
            {synergyBonus && (
              <span style={{ color: '#34d399', marginLeft: 8, fontWeight: 700 }}>
                ✦ Sinergia Perfeita
              </span>
            )}
          </div>
          <div className="hp-bar-track">
            <div className="hp-bar-fill hp-hero" style={{ width: `${heroPct}%` }} />
          </div>
          <div className="mono" style={{ fontSize: '0.76rem', color: '#6ee7b7', marginTop: 3 }}>
            HP {heroHp} / {heroMaxHp}
          </div>
        </div>
      </div>

      {/* Centro VS / Andar */}
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '0.7rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
            marginBottom: 4,
          }}
        >
          Andar {floorData.floor} / {totalFloors}
        </div>
        <div className="vs-badge">VS</div>
        {combatFeedback && (
          <div
            style={{
              marginTop: 6,
              fontSize: '0.76rem',
              fontWeight: 700,
              color: 'var(--gold)',
              maxWidth: 160,
            }}
          >
            {combatFeedback}
          </div>
        )}
      </div>

      {/* Chefe */}
      <div className="combatant boss">
        <div
          className={`avatar-box ${
            hitTarget === 'boss' ? 'hit' : hitTarget === 'hero' ? 'attack' : ''
          }`}
          style={{ borderColor: floorData.accent }}
        >
          {floorData.bossAvatar}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
            {floorData.bossName}
          </div>
          <div style={{ fontSize: '0.78rem', color: floorData.accent }}>
            {floorData.bossTitle}
          </div>
          <div className="hp-bar-track">
            <div className="hp-bar-fill hp-boss" style={{ width: `${bossPct}%` }} />
          </div>
          <div className="mono" style={{ fontSize: '0.76rem', color: '#fda4af', marginTop: 3 }}>
            HP {bossHp} / {bossMaxHp}
          </div>
        </div>
      </div>
    </section>
  );
}

