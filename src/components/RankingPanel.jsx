import { Trophy, Trash2, CheckCircle2, Sparkles } from 'lucide-react';

const DIFF_LABELS = {
  facil: 'Fácil',
  medio: 'Médio',
  dificil: 'Difícil',
};

export default function RankingPanel({ history, onClearHistory }) {
  const totalPoints = history.reduce((acc, item) => acc + (item.points || 0), 0);
  const optimalCount = history.filter((item) => item.isOptimal).length;
  const accuracy =
    history.length > 0 ? Math.round((optimalCount / history.length) * 100) : 0;

  return (
    <div>
      <div className="game-header">
        <div className="game-title-group">
          <h1>
            <Trophy size={26} color="#f59e0b" />
            Placar & Histórico de Partidas
          </h1>
          <p>
            Acompanhe sua evolução nos desafios de Programação Dinâmica.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClearHistory}
          >
            <Trash2 size={15} />
            Limpar Histórico
          </button>
        )}
      </div>

      <div className="stats-strip">
        <div className="stat-box">
          <div className="stat-label">Pontuação Total</div>
          <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>
            {totalPoints}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Partidas Jogadas</div>
          <div className="stat-value">{history.length}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Soluções Ótimas</div>
          <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>
            {optimalCount}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Taxa de Otimização</div>
          <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>
            {accuracy}%
          </div>
        </div>
      </div>

      <div className="card">
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 12px', color: 'var(--text-secondary)' }}>
            <Sparkles size={28} color="#a5b4fc" style={{ marginBottom: 8 }} />
            <p>
              Nenhuma partida registrada ainda. Jogue qualquer desafio para
              começar a pontuar!
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="ranking-table">
              <thead>
                <tr>
                  <th>Modo</th>
                  <th>Dificuldade</th>
                  <th>Seu Resultado</th>
                  <th>Solução Ótima</th>
                  <th>Status</th>
                  <th>Pontos</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.mode}</td>
                    <td>
                      <span className="badge badge-indigo">
                        {DIFF_LABELS[item.difficulty] || item.difficulty}
                      </span>
                    </td>
                    <td className="mono">{item.playerResult}</td>
                    <td className="mono" style={{ color: '#6ee7b7' }}>
                      {item.optimalResult}
                    </td>
                    <td>
                      {item.isOptimal ? (
                        <span className="badge badge-emerald">
                          <CheckCircle2 size={13} /> Ótimo
                        </span>
                      ) : (
                        <span className="badge badge-amber">Subótimo</span>
                      )}
                    </td>
                    <td className="mono" style={{ fontWeight: 700, color: '#fcd34d' }}>
                      +{item.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
