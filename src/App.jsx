import { useState, useMemo } from 'react';
import Navbar from './components/Navbar.jsx';
import HomeHub from './components/HomeHub.jsx';
import SequenceAlignmentGame from './components/SequenceAlignmentGame.jsx';
import LisGame from './components/LisGame.jsx';
import KnapsackGame from './components/KnapsackGame.jsx';
import RankingPanel from './components/RankingPanel.jsx';
import {
  loadHistory,
  saveMatchRecord,
  clearHistory,
} from './utils/storage.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [history, setHistory] = useState(() => loadHistory());

  const stats = useMemo(() => {
    const totalPoints = history.reduce((acc, item) => acc + (item.points || 0), 0);
    const optimalCount = history.filter((item) => item.isOptimal).length;
    return { totalPoints, optimalCount };
  }, [history]);

  function handleCompleteMatch(record) {
    const updated = saveMatchRecord(record);
    setHistory(updated);
  }

  function handleClearHistory() {
    const updated = clearHistory();
    setHistory(updated);
  }

  return (
    <div className="app-shell">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalPoints={stats.totalPoints}
        optimalCount={stats.optimalCount}
      />

      <main className="main-content">
        {activeTab === 'home' && (
          <HomeHub
            onSelectMode={setActiveTab}
            historyCount={history.length}
            optimalCount={stats.optimalCount}
          />
        )}

        {activeTab === 'alignment' && (
          <SequenceAlignmentGame onCompleteMatch={handleCompleteMatch} />
        )}

        {activeTab === 'lis' && (
          <LisGame onCompleteMatch={handleCompleteMatch} />
        )}

        {activeTab === 'knapsack' && (
          <KnapsackGame onCompleteMatch={handleCompleteMatch} />
        )}

        {activeTab === 'ranking' && (
          <RankingPanel
            history={history}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <footer className="footer">
        DP Arena — Trabalho de Projeto de Algoritmos (Programação Dinâmica) •
        Desenvolvido com Vite + React
      </footer>
    </div>
  );
}
