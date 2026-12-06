import {
  Dna,
  TrendingUp,
  Backpack,
  ArrowRight,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const MODES = [
  {
    id: 'alignment',
    title: 'Alinhamento de Sequências',
    subtitle: 'Needleman-Wunsch',
    description:
      'Insira e remova lacunas (gaps) em duas fitas de DNA para maximizar a pontuação de alinhamento global e compare sua jogada com a matriz DP ótima.',
    complexity: 'O(m × n)',
    badge: 'badge-indigo',
    icon: Dna,
    iconBg: 'rgba(99, 102, 241, 0.2)',
    iconColor: '#a5b4fc',
  },
  {
    id: 'lis',
    title: 'Maior Subsequência Crescente',
    subtitle: 'LIS — Trilha de Energia',
    description:
      'Selecione cristais numéricos da esquerda para a direita formando a maior sequência estritamente crescente possível e visualize o preenchimento do vetor dp[].',
    complexity: 'O(n²)',
    badge: 'badge-cyan',
    icon: TrendingUp,
    iconBg: 'rgba(34, 211, 238, 0.16)',
    iconColor: '#67e8f9',
  },
  {
    id: 'knapsack',
    title: 'Mochila 0-1 (Bônus)',
    subtitle: 'Carga Espacial',
    description:
      'Escolha os módulos mais valiosos sem ultrapassar a capacidade da nave e confira o caminho de backtracking na tabela de Programação Dinâmica.',
    complexity: 'O(n × W)',
    badge: 'badge-emerald',
    icon: Backpack,
    iconBg: 'rgba(16, 185, 129, 0.18)',
    iconColor: '#6ee7b7',
  },
];

export default function HomeHub({ onSelectMode, historyCount, optimalCount }) {
  return (
    <div>
      <section className="hero">
        <span className="badge badge-indigo">
          <Sparkles size={14} /> Projeto de Algoritmos — Programação Dinâmica
        </span>
        <h1>Domine Programação Dinâmica Jogando</h1>
        <p>
          Resolva desafios clássicos manualmente, dispute contra a solução ótima e
          explore passo a passo como as tabelas e subproblemas da Programação
          Dinâmica encontram a melhor resposta.
        </p>
      </section>

      <section className="modes-grid">
        {MODES.map((mode) => {
          const Icon = mode.icon;
          return (
            <article key={mode.id} className="card mode-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  className="mode-icon"
                  style={{ background: mode.iconBg, color: mode.iconColor }}
                >
                  <Icon size={24} />
                </div>
                <span className={`badge ${mode.badge} mono`}>
                  {mode.complexity}
                </span>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {mode.subtitle}
                </div>
                <h2>{mode.title}</h2>
              </div>

              <p>{mode.description}</p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onSelectMode(mode.id)}
              >
                <span>Jogar desafio</span>
                <ArrowRight size={16} />
              </button>
            </article>
          );
        })}
      </section>

      <section className="card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <BookOpen size={20} color="#67e8f9" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            Como funciona a Programação Dinâmica nos jogos?
          </h3>
        </div>
        <div className="stats-strip" style={{ marginBottom: 0 }}>
          <div className="card-subtle">
            <strong style={{ color: '#a5b4fc' }}>1. Subestrutura Ótima</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginTop: 4 }}>
              Cada decisão ótima é construída a partir das soluções ótimas de
              subproblemas menores (prefixos ou capacidades reduzidas).
            </p>
          </div>
          <div className="card-subtle">
            <strong style={{ color: '#67e8f9' }}>2. Subproblemas Sobrepostos</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginTop: 4 }}>
              Os resultados intermediários são armazenados na matriz/vetor{' '}
              <code className="mono">dp</code> para evitar recálculos exponenciais.
            </p>
          </div>
          <div className="card-subtle">
            <strong style={{ color: '#6ee7b7' }}>3. Reconstrução (Backtracking)</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginTop: 4 }}>
              Após preencher a tabela, percorremos as decisões inversamente para
              exibir a solução exata e compará-la com a sua.
            </p>
          </div>
          <div className="card-subtle">
            <strong style={{ color: '#fcd34d' }}>Seu Progresso</strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginTop: 4 }}>
              Você completou <strong style={{ color: '#fff' }}>{historyCount}</strong>{' '}
              partidas e atingiu a solução ótima em{' '}
              <strong style={{ color: '#6ee7b7' }}>{optimalCount}</strong> delas.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
