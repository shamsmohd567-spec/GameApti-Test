import { useState } from 'react';
import { useGameEngine } from './hooks/useGameEngine';
import { IntroScreen } from './screens/IntroScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HUD } from './components/HUD/HUD';
import { Bubble } from './components/Bubble/Bubble';
import { Particles } from './components/Effects/Particles';
import { AnimatePresence } from 'framer-motion';


import { useAuth } from './context/AuthContext';
import { AuthModal } from './components/Auth/AuthModal';
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from '@vercel/speed-insights/react';

function App() {
  const { gameState, startGame, onBubbleClick, quitGame } = useGameEngine();
  const [particles, setParticles] = useState<{ id: string, x: number, y: number, color: string }[]>([]);
  const { user, gamesPlayed, incrementGamesPlayed } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  // Intercept start game
  const handleStart = (difficulty: 'easy' | 'medium' | 'hard') => {
    // If not logged in and played >= 1 game, valid 
    if (!user && gamesPlayed >= 1) {
      setShowAuth(true);
      return;
    }
    startGame(difficulty);
  };

  const handleRestart = () => {
    // Logic for restart button in result screen
    if (!user && gamesPlayed >= 1) {
      setShowAuth(true);
      return;
    }
    incrementGamesPlayed();
    window.location.reload(); // Simple reload for now, or reset state
  }


  const handleBubbleClick = (id: string, e: React.MouseEvent) => {
    // Spawn particles
    const newId = Math.random().toString(36);
    setParticles(prev => [...prev, {
      id: newId,
      x: e.clientX,
      y: e.clientY,
      color: 'var(--accent-primary)' // Could be dynamic based on correctness if we knew it instantly
    }]);

    onBubbleClick(id);
  };

  const removeParticles = (id: string) => {
    setParticles(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="app-container" style={{ position: 'relative', width: '100%', height: '100%' }}>

      {/* Background Floating Orbs */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      {gameState.gameStatus === 'intro' && (
        <IntroScreen
          onStart={handleStart}
          onLogin={() => setShowAuth(true)}
          user={user}
        />
      )}

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />

      {gameState.gameStatus === 'playing' && (
        <>
          <HUD
            current={gameState.currentQuestionIndex}
            total={20}
            score={gameState.score}
            timeLeft={gameState.timeLeft}
            onQuit={quitGame}
          />
          <div className="game-canvas" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
            <AnimatePresence>
              {gameState.bubbles.filter(b => !gameState.clickOrder.includes(b.id)).map(bubble => (
                <Bubble
                  key={bubble.id}
                  data={bubble}
                  onClick={handleBubbleClick}
                />
              ))}
            </AnimatePresence>
          </div>
          <Particles items={particles} onComplete={removeParticles} />
        </>
      )}

      {gameState.gameStatus === 'results' && (
        <ResultScreen
          score={gameState.score}
          history={gameState.history}
          onRestart={handleRestart}
          onLogin={() => setShowAuth(true)}
        />
      )}
      <Analytics />
      <SpeedInsights />
    </div>
  );
}

export default App;
