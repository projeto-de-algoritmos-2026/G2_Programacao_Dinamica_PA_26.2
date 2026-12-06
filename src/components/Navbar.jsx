import {
  Cpu,
  Dna,
  TrendingUp,
  Backpack,
  Trophy,
  Home,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'alignment', label: 'Alinhamento', icon: Dna },
  { id: 'lis', label: 'Maior Crescente', icon: TrendingUp },
  { id: 'knapsack', label: 'Mochila 0-1', icon: Backpack },
  { id: 'ranking', label: 'Placar', icon: Trophy },
];

export default function Navbar({ activeTab, onSelectTab, totalPoints, optimalCount }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div
          className="brand"
          role="button"
          tabIndex={0}
          onClick={() => onSelectTab('home')}
          onKeyDown={(e) => e.key === 'Enter' && onSelectTab('home')}
        >
          <div className="brand-icon">
            <Cpu size={22} />
          </div>
          <div>
            <div className="brand-title">DP Arena</div>
            <div className="brand-sub">Programação Dinâmica Interativa</div>
          </div>
        </div>

        <nav className="nav-pills" aria-label="Navegação principal">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-pill ${activeTab === id ? 'active' : ''}`}
              onClick={() => onSelectTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="player-badge" title="Pontos acumulados nas partidas">
          <Trophy size={16} color="#f59e0b" />
          <span className="player-score">{totalPoints} pts</span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ color: 'var(--accent-emerald)', fontSize: '0.8rem' }}>
            {optimalCount} ótimos
          </span>
        </div>
      </div>
    </header>
  );
}
