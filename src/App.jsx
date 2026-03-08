import React, { useState, useEffect, useCallback } from 'react';
import Hub from './components/Hub';
import GameResults from './components/GameResults';
import TrafficLightSort from './games/TrafficLightSort';
import SpatialSequenceRecall from './games/SpatialSequenceRecall';
import DistractorTrailFollow from './games/DistractorTrailFollow';
import MentalRotationChallenge from './games/MentalRotationChallenge';
import './index.css';

// Views: 'hub' | 'game' | 'results'
function App() {
  const [view, setView] = useState('hub');
  const [activeGame, setActiveGame] = useState(null);
  const [lastResults, setLastResults] = useState(null);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('neuro-games-theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('neuro-games-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Game history: { sort: [{score, metrics, timestamp}], ... }
  const [gameHistory, setGameHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('neuro-games-history');
      return saved ? JSON.parse(saved) : { sort: [], sequence: [], trail: [], rotation: [] };
    } catch {
      return { sort: [], sequence: [], trail: [], rotation: [] };
    }
  });

  const saveHistory = (newHistory) => {
    setGameHistory(newHistory);
    try {
      localStorage.setItem('neuro-games-history', JSON.stringify(newHistory));
    } catch { /* ignore */ }
  };

  const handleSelectGame = useCallback((gameId) => {
    setActiveGame(gameId);
    setView('game');
  }, []);

  const handleBackToHub = useCallback(() => {
    setView('hub');
    setActiveGame(null);
    setLastResults(null);
  }, []);

  const handleGameFinish = useCallback((results) => {
    // Save to history
    const entry = {
      ...results,
      timestamp: Date.now(),
    };
    const newHistory = {
      ...gameHistory,
      [activeGame]: [...(gameHistory[activeGame] || []), entry],
    };
    saveHistory(newHistory);

    setLastResults(results);
    setView('results');
  }, [activeGame, gameHistory]);

  const handlePlayAgain = useCallback(() => {
    setView('game');
    setLastResults(null);
  }, []);

  const renderGame = () => {
    const props = {
      onBack: handleBackToHub,
      onFinish: handleGameFinish,
    };

    switch (activeGame) {
      case 'sort':
        return <TrafficLightSort key={Date.now()} {...props} />;
      case 'sequence':
        return <SpatialSequenceRecall key={Date.now()} {...props} />;
      case 'trail':
        return <DistractorTrailFollow key={Date.now()} {...props} />;
      case 'rotation':
        return <MentalRotationChallenge key={Date.now()} {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <button
        onClick={toggleTheme}
        style={{
          position: 'absolute',
          top: 24,
          right: 24,
          zIndex: 1000,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          color: 'var(--text-secondary)',
          borderRadius: 'var(--r-sm)',
          padding: '8px 12px',
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          fontWeight: 600,
          cursor: 'pointer',
          letterSpacing: '0.1em',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          transition: 'all 0.2s',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.color = 'var(--text)';
          e.currentTarget.style.borderColor = 'var(--border-strong)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.color = 'var(--text-secondary)';
          e.currentTarget.style.borderColor = 'var(--border)';
        }}
      >
        {theme === 'dark' ? '☀️ LIGHT MODE' : '🌙 DARK MODE'}
      </button>
      <div className="main-content">
        {view === 'hub' && (
          <Hub onSelectGame={handleSelectGame} gameHistory={gameHistory} />
        )}
        {view === 'game' && renderGame()}
        {view === 'results' && lastResults && (
          <GameResults
            gameId={activeGame}
            results={lastResults}
            onPlayAgain={handlePlayAgain}
            onBackToHub={handleBackToHub}
          />
        )}
      </div>
    </div>
  );
}

export default App;
