import React, { useState } from 'react';
import { useLeaderboard } from '../../hooks/useLeaderboard';
// import { motion } from 'framer-motion';
import './Leaderboard.css';

export const Leaderboard: React.FC = () => {
    const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
    const { scores, loading } = useLeaderboard(difficulty);

    return (
        <div className="leaderboard-card">
            <h3>Global Leaders</h3>

            <div className="difficulty-tabs">
                {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button
                        key={d}
                        className={difficulty === d ? 'active' : ''}
                        onClick={() => setDifficulty(d)}
                    >
                        {d}
                    </button>
                ))}
            </div>

            <div className="scores-list">
                {loading ? (
                    <p>Loading...</p>
                ) : (
                    scores.map((s, i) => (
                        <div key={i} className="score-row">
                            <span className="rank">#{i + 1}</span>
                            <span className="user">{s.username?.split('@')[0] || 'Anonymous'}</span>
                            <span className="points">{s.score}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
