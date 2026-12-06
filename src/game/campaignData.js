/**
 * Dados da campanha do RPG "Echo Blade: Torre de Aethelgard"
 * As mecânicas reais de combate, combo arcano e inventário usam
 * Programação Dinâmica por baixo dos panos.
 */

export const COMBAT_MOVES = {
  S: { code: 'S', name: 'Corte', icon: '⚔️', color: '#f43f5e' },
  G: { code: 'G', name: 'Escudo', icon: '🛡️', color: '#38bdf8' },
  F: { code: 'F', name: 'Chama', icon: '🔥', color: '#fb923c' },
  T: { code: 'T', name: 'Raio', icon: '⚡', color: '#facc15' },
  '-': { code: '-', name: 'Esquiva', icon: '💨', color: '#94a3b8' },
};

export const FLOORS = [
  {
    floor: 1,
    bossName: 'Guardião de Quartzo',
    bossTitle: 'Sentinela do Pátio',
    bossAvatar: '🗿',
    bossHp: 120,
    accent: '#38bdf8',
    flavor: 'Seus golpes são pesados e rítmicos. Observe o padrão antes de contra-atacar.',
    enemyPattern: 'SGFTSG',
    playerDeck: 'SGTSFG',
    runeCount: 7,
    runeMax: 30,
    bagCapacity: 8,
    relics: [
      { id: 'r1', name: 'Lâmina de Rubi', icon: '🗡️', weight: 3, value: 18, desc: '+18 Poder de Ataque' },
      { id: 'r2', name: 'Amuleto Solar', icon: '☀️', weight: 2, value: 14, desc: '+14 Poder de Ataque' },
      { id: 'r3', name: 'Elmo de Ferro', icon: '🪖', weight: 4, value: 22, desc: '+22 Poder de Ataque' },
      { id: 'r4', name: 'Anel do Vento', icon: '💍', weight: 1, value: 9, desc: '+9 Poder de Ataque' },
      { id: 'r5', name: 'Tomo Antigo', icon: '📜', weight: 3, value: 16, desc: '+16 Poder de Ataque' },
    ],
  },
  {
    floor: 2,
    bossName: 'Cavaleiro das Cinzas',
    bossTitle: 'Espadachim Caído',
    bossAvatar: '⚔️',
    bossHp: 170,
    accent: '#fb923c',
    flavor: 'Alterna investidas flamejantes com defesas fechadas. Use esquivas no tempo certo.',
    enemyPattern: 'FSGTFSG',
    playerDeck: 'SGFTSFG',
    runeCount: 9,
    runeMax: 45,
    bagCapacity: 10,
    relics: [
      { id: 'r6', name: 'Espada Vulcânica', icon: '🔥', weight: 4, value: 28, desc: '+28 Poder de Ataque' },
      { id: 'r7', name: 'Manto Sombrio', icon: '🧥', weight: 3, value: 21, desc: '+21 Poder de Ataque' },
      { id: 'r8', name: 'Orbe de Gelo', icon: '🔮', weight: 2, value: 16, desc: '+16 Poder de Ataque' },
      { id: 'r9', name: 'Botas Aladas', icon: '🥾', weight: 2, value: 15, desc: '+15 Poder de Ataque' },
      { id: 'r10', name: 'Escudo Rúnico', icon: '🛡️', weight: 5, value: 32, desc: '+32 Poder de Ataque' },
      { id: 'r11', name: 'Poção de Fúria', icon: '🧪', weight: 1, value: 10, desc: '+10 Poder de Ataque' },
    ],
  },
  {
    floor: 3,
    bossName: 'Aethel, o Dragão do Eco',
    bossTitle: 'Soberano da Torre',
    bossAvatar: '🐉',
    bossHp: 230,
    accent: '#a855f7',
    flavor: 'O senhor final distorce o tempo. Apenas uma sincronia impecável e uma cadeia arcana perfeita podem derrubá-lo.',
    enemyPattern: 'TFGSFTGS',
    playerDeck: 'TGSFGTFS',
    runeCount: 11,
    runeMax: 65,
    bagCapacity: 12,
    relics: [
      { id: 'r12', name: 'Lâmina do Eco', icon: '⚡', weight: 5, value: 42, desc: '+42 Poder de Ataque' },
      { id: 'r13', name: 'Coroa Astral', icon: '👑', weight: 3, value: 27, desc: '+27 Poder de Ataque' },
      { id: 'r14', name: 'Coração de Dragão', icon: '❤️‍🔥', weight: 4, value: 34, desc: '+34 Poder de Ataque' },
      { id: 'r15', name: 'Grimório Proibido', icon: '📖', weight: 3, value: 25, desc: '+25 Poder de Ataque' },
      { id: 'r16', name: 'Adaga Espectral', icon: '🗡️', weight: 2, value: 19, desc: '+19 Poder de Ataque' },
      { id: 'r17', name: 'Cristal do Tempo', icon: '⏳', weight: 2, value: 18, desc: '+18 Poder de Ataque' },
    ],
  },
];

export function generateRuneArena(count, maxVal) {
  const runes = [];
  for (let i = 0; i < count; i++) {
    runes.push(Math.floor(Math.random() * maxVal) + 5);
  }
  return runes;
}

export function getCombatRank(playerScore, optimalScore) {
  const diff = optimalScore - playerScore;
  if (diff <= 0) return { rank: 'S', label: 'SINCRONIA PERFEITA!', color: '#facc15', multiplier: 1.5 };
  if (diff <= 2) return { rank: 'A', label: 'CONTRA-ATAQUE PRECISO!', color: '#34d399', multiplier: 1.25 };
  if (diff <= 5) return { rank: 'B', label: 'BOM GOLPE', color: '#38bdf8', multiplier: 1.0 };
  return { rank: 'C', label: 'POSTURA QUEBRADA', color: '#f43f5e', multiplier: 0.7 };
}
