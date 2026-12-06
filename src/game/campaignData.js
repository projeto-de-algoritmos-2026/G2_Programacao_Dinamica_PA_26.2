/**
 * Dados da campanha do RPG "Echo Blade: Torre de Aethelgard"
 * Cada andar possui um desafio único e avança imediatamente ao ser concluído.
 */

export const COMBAT_MOVES = {
  S: { code: 'S', name: 'Corte', icon: '⚔️', color: '#f43f5e' },
  G: { code: 'G', name: 'Escudo', icon: '🛡️', color: '#38bdf8' },
  F: { code: 'F', name: 'Chama', icon: '🔥', color: '#fb923c' },
  T: { code: 'T', name: 'Raio', icon: '⚡', color: '#facc15' },
  '-': { code: '-', name: 'Esquiva', icon: '💨', color: '#94a3b8' },
};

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
    type: 'arcane',
    shortName: 'Dragão',
    bossName: 'Aethel, o Dragão do Eco',
    bossTitle: 'Soberano da Torre',
    bossAvatar: '🐉',
    bossHp: 160,
    accent: '#a855f7',
    flavor: 'Canalize a maior cadeia crescente de runas para estilhaçar o escudo do Dragão!',
    runeCount: 9,
    runeMax: 45,
  },
];

export const HARD_TOWER_FLOORS = [
  {
    floor: 4,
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
    floor: 5,
    type: 'clash',
    shortName: 'Duelo Sombrio',
    bossName: 'General do Eclipse',
    bossTitle: 'Lâmina Imortal',
    bossAvatar: '🛡️',
    bossHp: 180,
    accent: '#f43f5e',
    flavor: 'Um padrão de ataques veloz e implacável. Cada esquiva conta!',
    enemyPattern: 'TFGSFTGS',
    playerDeck: 'TGSFGTFS',
  },
  {
    floor: 6,
    type: 'arcane',
    shortName: 'Eco Ancestral',
    bossName: 'Aethel Desperto',
    bossTitle: 'Forma Verdadeira',
    bossAvatar: '🔥',
    bossHp: 220,
    accent: '#e879f9',
    flavor: 'A provação final: encontre a maior ressonância crescente entre 12 runas!',
    runeCount: 12,
    runeMax: 70,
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
