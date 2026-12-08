/**
 * Dados da campanha e geradores procedurais do RPG "Echo Blade: Torre de Aethelgard"
 * Quatro mecânicas de Programação Dinâmica:
 *  - forge  → Mochila 0-1 (Knapsack)
 *  - clash  → Alinhamento de Sequências (Needleman-Wunsch)
 *  - ritual → Agendamento de Intervalos com Peso (Weighted Interval Scheduling)
 *  - arcane → Maior Subsequência Crescente (LIS)
 */

export const COMBAT_MOVES = {
  S: { code: 'S', name: 'Corte', icon: '⚔️', color: '#f43f5e' },
  G: { code: 'G', name: 'Escudo', icon: '🛡️', color: '#38bdf8' },
  F: { code: 'F', name: 'Chama', icon: '🔥', color: '#fb923c' },
  T: { code: 'T', name: 'Raio', icon: '⚡', color: '#facc15' },
  '-': { code: '-', name: 'Esquiva', icon: '💨', color: '#94a3b8' },
};

const MOVE_KEYS = ['S', 'G', 'F', 'T'];

const RELIC_POOL = [
  { name: 'Lâmina de Rubi', icon: '🗡️' },
  { name: 'Amuleto Solar', icon: '☀️' },
  { name: 'Elmo de Ferro', icon: '🪖' },
  { name: 'Anel do Vento', icon: '💍' },
  { name: 'Tomo Antigo', icon: '📜' },
  { name: 'Escudo Rúnico', icon: '🛡️' },
  { name: 'Lâmina do Eco', icon: '⚡' },
  { name: 'Coroa Astral', icon: '👑' },
  { name: 'Coração de Dragão', icon: '❤️‍🔥' },
  { name: 'Grimório Proibido', icon: '📖' },
  { name: 'Adaga Espectral', icon: '🔪' },
  { name: 'Cristal do Tempo', icon: '⏳' },
];

const SPELL_POOL = [
  { name: 'Raio Carmesim', icon: '⚡', color: '#facc15' },
  { name: 'Chama do Abismo', icon: '🔥', color: '#fb923c' },
  { name: 'Lança Gélida', icon: '❄️', color: '#38bdf8' },
  { name: 'Selo Astral', icon: '✨', color: '#e879f9' },
  { name: 'Pulso Sombrio', icon: '🌑', color: '#a855f7' },
  { name: 'Golpe Solar', icon: '☀️', color: '#f59e0b' },
  { name: 'Lâmina Espectral', icon: '🗡️', color: '#f43f5e' },
  { name: 'Vórtice Rúnico', icon: '🌀', color: '#34d399' },
  { name: 'Impacto Arcano', icon: '🔮', color: '#c084fc' },
  { name: 'Eco Temporal', icon: '⏳', color: '#60a5fa' },
];

export const TOWER_FLOORS = [
  {
    floor: 1,
    type: 'forge',
    shortName: 'Forja',
    bossName: 'Ferreiro Espectral',
    bossTitle: 'Guardião do Arsenal',
    bossAvatar: '⚒️',
    accent: '#f59e0b',
    flavor: 'Escolha suas relíquias com sabedoria antes de subir aos salões de combate.',
    bagCapacity: 9,
    relics: [
      { id: 'r1', name: 'Lâmina de Rubi', icon: '🗡️', weight: 3, value: 20, desc: '+20 Poder de Ataque' },
      { id: 'r2', name: 'Amuleto Solar', icon: '☀️', weight: 2, value: 15, desc: '+15 Poder de Ataque' },
      { id: 'r3', name: 'Elmo de Ferro', icon: '🪖', weight: 4, value: 25, desc: '+25 Poder de Ataque' },
      { id: 'r4', name: 'Anel do Vento', icon: '💍', weight: 1, value: 10, desc: '+10 Poder de Ataque' },
      { id: 'r5', name: 'Tomo Antigo', icon: '📜', weight: 3, value: 18, desc: '+18 Poder de Ataque' },
      { id: 'r6', name: 'Escudo Rúnico', icon: '🛡️', weight: 5, value: 30, desc: '+30 Poder de Ataque' },
    ],
  },
  {
    floor: 2,
    type: 'clash',
    shortName: 'Duelo',
    bossName: 'Cavaleiro das Cinzas',
    bossTitle: 'Espadachim Caído',
    bossAvatar: '⚔️',
    bossHp: 120,
    accent: '#fb923c',
    flavor: 'Sincronize suas esquivas e golpes para romper a guarda do Cavaleiro.',
    enemyPattern: 'SGFTSG',
    playerDeck: 'SGTSFG',
  },
  {
    floor: 3,
    type: 'ritual',
    shortName: 'Ritual',
    bossName: 'Oráculo do Tempo',
    bossTitle: 'Tecelão de Cronos',
    bossAvatar: '⏳',
    bossHp: 150,
    accent: '#38bdf8',
    flavor: 'Encaixe feitiços na linha do tempo sem sobrepor conjurações para maximizar o dano!',
    timelineMax: 12,
    spells: [
      { id: 's1', name: 'Raio Carmesim', icon: '⚡', color: '#facc15', start: 0, end: 3, value: 22 },
      { id: 's2', name: 'Chama do Abismo', icon: '🔥', color: '#fb923c', start: 1, end: 5, value: 35 },
      { id: 's3', name: 'Lança Gélida', icon: '❄️', color: '#38bdf8', start: 3, end: 6, value: 26 },
      { id: 's4', name: 'Selo Astral', icon: '✨', color: '#e879f9', start: 4, end: 9, value: 42 },
      { id: 's5', name: 'Pulso Sombrio', icon: '🌑', color: '#a855f7', start: 6, end: 9, value: 28 },
      { id: 's6', name: 'Golpe Solar', icon: '☀️', color: '#f59e0b', start: 8, end: 11, value: 24 },
      { id: 's7', name: 'Eco Temporal', icon: '⏳', color: '#60a5fa', start: 9, end: 12, value: 30 },
    ],
  },
  {
    floor: 4,
    type: 'arcane',
    shortName: 'Dragão',
    bossName: 'Aethel, o Dragão do Eco',
    bossTitle: 'Soberano da Torre',
    bossAvatar: '🐉',
    bossHp: 185,
    accent: '#a855f7',
    flavor: 'Canalize a maior cadeia crescente de runas para estilhaçar o escudo do Dragão!',
    runeCount: 9,
    runeMax: 45,
  },
];

export const HARD_TOWER_FLOORS = [
  {
    floor: 5,
    type: 'forge',
    shortName: 'Forja Sombria',
    bossName: 'Alquimista do Abismo',
    bossTitle: 'Mestre das Relíquias',
    bossAvatar: '🧪',
    accent: '#f59e0b',
    flavor: 'Relíquias mais pesadas e poderosas aguardam na Torre Sombria.',
    bagCapacity: 12,
    relics: [
      { id: 'h1', name: 'Lâmina do Eco', icon: '⚡', weight: 5, value: 42, desc: '+42 Poder de Ataque' },
      { id: 'h2', name: 'Coroa Astral', icon: '👑', weight: 3, value: 27, desc: '+27 Poder de Ataque' },
      { id: 'h3', name: 'Coração de Dragão', icon: '❤️‍🔥', weight: 4, value: 34, desc: '+34 Poder de Ataque' },
      { id: 'h4', name: 'Grimório Proibido', icon: '📖', weight: 3, value: 25, desc: '+25 Poder de Ataque' },
      { id: 'h5', name: 'Adaga Espectral', icon: '🗡️', weight: 2, value: 19, desc: '+19 Poder de Ataque' },
      { id: 'h6', name: 'Cristal do Tempo', icon: '⏳', weight: 2, value: 18, desc: '+18 Poder de Ataque' },
    ],
  },
  {
    floor: 6,
    type: 'clash',
    shortName: 'Duelo Sombrio',
    bossName: 'General do Eclipse',
    bossTitle: 'Lâmina Imortal',
    bossAvatar: '🛡️',
    bossHp: 190,
    accent: '#f43f5e',
    flavor: 'Um padrão de ataques veloz e implacável. Cada esquiva conta!',
    enemyPattern: 'TFGSFTGS',
    playerDeck: 'TGSFGTFS',
  },
  {
    floor: 7,
    type: 'ritual',
    shortName: 'Ritual Proibido',
    bossName: 'Cronomante do Abismo',
    bossTitle: 'Senhor das Eras',
    bossAvatar: '🌀',
    bossHp: 215,
    accent: '#06b6d4',
    flavor: 'Nove feitiços colidem no tempo. Encontre a combinação sem conflitos de maior poder!',
    timelineMax: 14,
    spells: [
      { id: 'hs1', name: 'Raio Carmesim', icon: '⚡', color: '#facc15', start: 0, end: 3, value: 24 },
      { id: 'hs2', name: 'Chama do Abismo', icon: '🔥', color: '#fb923c', start: 1, end: 4, value: 30 },
      { id: 'hs3', name: 'Lança Gélida', icon: '❄️', color: '#38bdf8', start: 2, end: 6, value: 44 },
      { id: 'hs4', name: 'Selo Astral', icon: '✨', color: '#e879f9', start: 4, end: 7, value: 32 },
      { id: 'hs5', name: 'Pulso Sombrio', icon: '🌑', color: '#a855f7', start: 5, end: 9, value: 46 },
      { id: 'hs6', name: 'Golpe Solar', icon: '☀️', color: '#f59e0b', start: 6, end: 10, value: 38 },
      { id: 'hs7', name: 'Lâmina Espectral', icon: '🗡️', color: '#f43f5e', start: 7, end: 11, value: 36 },
      { id: 'hs8', name: 'Vórtice Rúnico', icon: '🌀', color: '#34d399', start: 9, end: 13, value: 42 },
      { id: 'hs9', name: 'Eco Temporal', icon: '⏳', color: '#60a5fa', start: 11, end: 14, value: 35 },
    ],
  },
  {
    floor: 8,
    type: 'arcane',
    shortName: 'Eco Ancestral',
    bossName: 'Aethel Desperto',
    bossTitle: 'Forma Verdadeira',
    bossAvatar: '🔥',
    bossHp: 240,
    accent: '#e879f9',
    flavor: 'A provação final: encontre a maior ressonância crescente entre 12 runas!',
    runeCount: 12,
    runeMax: 70,
  },
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateRuneArena(count, maxVal) {
  const runes = [];
  for (let i = 0; i < count; i++) {
    runes.push(Math.floor(Math.random() * maxVal) + 5);
  }
  return runes;
}

export function generateForgeRelics(count = 6, tier = 1) {
  const shuffled = [...RELIC_POOL].sort(() => Math.random() - 0.5);
  const bagCapacity = 8 + tier * 2;
  const maxWeight = Math.min(6, 3 + tier);
  const relics = shuffled.slice(0, count).map((meta, idx) => {
    const weight = randInt(1, maxWeight);
    // Garante variedade de razão valor/peso para que o guloso nem sempre vença
    const value = weight * randInt(5, 8) + randInt(2, 10) + tier * 4;
    return {
      id: `proc-r-${tier}-${idx}-${Date.now()}`,
      name: meta.name,
      icon: meta.icon,
      weight,
      value,
      desc: `+${value} Poder de Ataque`,
    };
  });

  return { bagCapacity, relics };
}

export function generateClashPatterns(length = 6) {
  const enemy = [];
  for (let i = 0; i < length; i++) {
    enemy.push(MOVE_KEYS[randInt(0, MOVE_KEYS.length - 1)]);
  }
  // Cria deck do jogador a partir de uma mutação do padrão do chefe para garantir alinhamento interessante
  const player = [...enemy];
  const swaps = Math.max(2, Math.floor(length / 3));
  for (let s = 0; s < swaps; s++) {
    const idxA = randInt(0, length - 1);
    const idxB = randInt(0, length - 1);
    [player[idxA], player[idxB]] = [player[idxB], player[idxA]];
  }
  // Altera 1 golpe aleatoriamente
  player[randInt(0, length - 1)] = MOVE_KEYS[randInt(0, MOVE_KEYS.length - 1)];

  return {
    enemyPattern: enemy.join(''),
    playerDeck: player.join(''),
  };
}

export function generateSpellRitual(count = 7, timelineMax = 12, tier = 1) {
  const shuffled = [...SPELL_POOL].sort(() => Math.random() - 0.5);
  const spells = [];

  for (let i = 0; i < count; i++) {
    const meta = shuffled[i % shuffled.length];
    const duration = randInt(2, Math.min(5, Math.floor(timelineMax / 2)));
    const start = randInt(0, timelineMax - duration);
    const end = start + duration;
    const value = duration * randInt(7, 12) + randInt(5, 16) + tier * 5;
    spells.push({
      id: `proc-s-${tier}-${i}-${Date.now()}`,
      name: meta.name,
      icon: meta.icon,
      color: meta.color,
      start,
      end,
      value,
    });
  }

  return { timelineMax, spells };
}

export function randomizeCampaignFloors(baseFloors, tierOffset = 0) {
  return baseFloors.map((floor) => {
    const tier = Math.ceil((floor.floor + tierOffset) / 4);
    if (floor.type === 'forge') {
      const generated = generateForgeRelics(floor.relics.length, tier);
      return { ...floor, ...generated };
    }
    if (floor.type === 'clash') {
      const generated = generateClashPatterns(floor.enemyPattern.length);
      return { ...floor, ...generated };
    }
    if (floor.type === 'ritual') {
      const generated = generateSpellRitual(
        floor.spells.length,
        floor.timelineMax,
        tier
      );
      return { ...floor, ...generated };
    }
    return { ...floor };
  });
}

const INFINITE_BOSSES = {
  forge: [
    { name: 'Ferreiro Espectral', title: 'Arsenal Infinito', avatar: '⚒️' },
    { name: 'Alquimista do Abismo', title: 'Forja das Sombras', avatar: '🧪' },
  ],
  clash: [
    { name: 'Cavaleiro das Cinzas', title: 'Espadachim Eterno', avatar: '⚔️' },
    { name: 'General do Eclipse', title: 'Lâmina Imortal', avatar: '🛡️' },
  ],
  ritual: [
    { name: 'Oráculo do Tempo', title: 'Tecelão de Cronos', avatar: '⏳' },
    { name: 'Cronomante do Abismo', title: 'Senhor das Eras', avatar: '🌀' },
  ],
  arcane: [
    { name: 'Aethel, o Dragão do Eco', title: 'Guardião Arcano', avatar: '🐉' },
    { name: 'Aethel Desperto', title: 'Fúria Ancestral', avatar: '🔥' },
  ],
};

export function generateInfiniteFloor(floorNumber) {
  const cycle = ['forge', 'clash', 'ritual', 'arcane'];
  const type = cycle[(floorNumber - 1) % cycle.length];
  const tier = Math.floor((floorNumber - 1) / cycle.length) + 1;
  const bossList = INFINITE_BOSSES[type];
  const boss = bossList[(tier - 1) % bossList.length];

  if (type === 'forge') {
    const generated = generateForgeRelics(Math.min(8, 5 + tier), tier);
    return {
      floor: floorNumber,
      type: 'forge',
      shortName: `Forja #${tier}`,
      bossName: boss.name,
      bossTitle: `${boss.title} (Ciclo ${tier})`,
      bossAvatar: boss.avatar,
      accent: '#f59e0b',
      flavor: `Ciclo ${tier}: reequipe sua mochila para enfrentar inimigos ainda mais fortes!`,
      ...generated,
    };
  }

  if (type === 'clash') {
    const len = Math.min(9, 5 + tier);
    const generated = generateClashPatterns(len);
    return {
      floor: floorNumber,
      type: 'clash',
      shortName: `Duelo #${tier}`,
      bossName: boss.name,
      bossTitle: `${boss.title} (Ciclo ${tier})`,
      bossAvatar: boss.avatar,
      bossHp: 110 + tier * 40,
      accent: '#fb923c',
      flavor: 'Alinhe seus golpes contra um padrão procedural de ataques!',
      ...generated,
    };
  }

  if (type === 'ritual') {
    const count = Math.min(10, 6 + tier);
    const timelineMax = Math.min(16, 10 + tier * 2);
    const generated = generateSpellRitual(count, timelineMax, tier);
    return {
      floor: floorNumber,
      type: 'ritual',
      shortName: `Ritual #${tier}`,
      bossName: boss.name,
      bossTitle: `${boss.title} (Ciclo ${tier})`,
      bossAvatar: boss.avatar,
      bossHp: 130 + tier * 45,
      accent: '#38bdf8',
      flavor: 'Combine feitiços sem sobreposição na linha do tempo para máxima potência!',
      ...generated,
    };
  }

  return {
    floor: floorNumber,
    type: 'arcane',
    shortName: `Dragão #${tier}`,
    bossName: boss.name,
    bossTitle: `${boss.title} (Ciclo ${tier})`,
    bossAvatar: boss.avatar,
    bossHp: 155 + tier * 50,
    accent: '#a855f7',
    flavor: 'Canalize a maior cadeia crescente de runas para romper o escudo arcano!',
    runeCount: Math.min(14, 8 + tier * 2),
    runeMax: 40 + tier * 15,
  };
}

export function getCombatRank(playerScore, optimalScore) {
  const diff = optimalScore - playerScore;
  if (diff <= 0) return { rank: 'S', label: 'SINCRONIA PERFEITA!', color: '#facc15', multiplier: 1.5 };
  if (diff <= 2) return { rank: 'A', label: 'CONTRA-ATAQUE PRECISO!', color: '#34d399', multiplier: 1.25 };
  if (diff <= 5) return { rank: 'B', label: 'BOM GOLPE', color: '#38bdf8', multiplier: 1.0 };
  return { rank: 'C', label: 'POSTURA QUEBRADA', color: '#f43f5e', multiplier: 0.7 };
}

export function getRatioRank(playerValue, optimalValue) {
  if (optimalValue <= 0 || playerValue >= optimalValue) {
    return { rank: 'S', label: 'SINERGIA ÓTIMA!', color: '#facc15', multiplier: 1.6 };
  }
  const ratio = playerValue / optimalValue;
  if (ratio >= 0.85) return { rank: 'A', label: 'CONJURAÇÃO PRECISA!', color: '#34d399', multiplier: 1.3 };
  if (ratio >= 0.65) return { rank: 'B', label: 'CONJURAÇÃO ESTÁVEL', color: '#38bdf8', multiplier: 1.0 };
  return { rank: 'C', label: 'FLUXO INSTÁVEL', color: '#f43f5e', multiplier: 0.72 };
}
