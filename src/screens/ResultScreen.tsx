import React from 'react';
import { motion } from 'framer-motion';
import type { RoundRecord } from '../logic/GameTypes';
import './ResultScreen.css';
import { Leaderboard } from '../components/Leaderboard/Leaderboard';
import { useAuth } from '../context/AuthContext';

interface ResultsProps {
    score: number;
    history: RoundRecord[];
    onRestart: () => void;
    onLogin: () => void;
}

export const ResultScreen: React.FC<ResultsProps> = ({ score, history, onRestart, onLogin }) => {
    const { user } = useAuth();

    return (
        <div className="results-container">
            <motion.h2
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="results-title"
            >
                Assessment Complete
            </motion.h2>

            <div className="score-summary">
                Score: <span style={{ color: 'var(--accent-primary)' }}>{score}</span>
            </div>

            {!user && (
                <div style={{
                    padding: '1rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    borderRadius: '8px',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    margin: '1rem auto',
                    maxWidth: '400px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px'
                }}>
                    <span>Login to save your score to the leaderboard!</span>
                    <button
                        onClick={onLogin}
                        style={{
                            background: 'var(--accent-primary)',
                            color: 'black',
                            border: 'none',
                            padding: '6px 12px',
                            fontWeight: 'bold',
                            borderRadius: '6px',
                            cursor: 'pointer'
                        }}
                    >
                        Login Now
                    </button>
                </div>
            )}

            <Leaderboard />

            <div className="history-list">
                {history.map((record) => {
                    // Sort bubbles by correct value for the "Correct Answer" reference? 
                    // OR display them as they appeared and annotate?
                    // User asked: "show what question they choose ... with red colour for wrong ... with number ... and show right answer with bubble green"

                    // Let's display the 3 bubbles in a row.
                    // For each bubble:
                    // - Show Expression = Value
                    // - If clicked by user: Show badge "You: #1/2/3"
                    // - If User choice was wrong order index: Red
                    // - If User choice was correct order index: Green
                    // - Also show badge "Correct: #1/2/3" to show truth.

                    // Map bubble ID to correct rank (1, 2, 3)
                    const sortedIds = [...record.bubbles].sort((a, b) => a.value - b.value).map(b => b.id);
                    const getCorrectRank = (id: string) => sortedIds.indexOf(id) + 1; // 1, 2, 3

                    // Map bubble ID to user rank
                    const getUserRank = (id: string) => record.userClickOrder.indexOf(id) + 1; // 1, 2, 3, or 0 if not clicked (timeout)

                    return (
                        <div
                            key={record.roundNumber}
                            className="history-item"
                            style={{ animationDelay: `${record.roundNumber * 0.1}s` }}
                        >
                            <div className="history-header">
                                <span>Question {record.roundNumber}</span>
                                <span style={{
                                    color: record.isCorrect ? 'var(--accent-success)' : 'var(--accent-error)',
                                    fontWeight: 'bold'
                                }}>
                                    {record.isTimeout ? 'TIMEOUT' : (record.isCorrect ? 'CORRECT' : 'WRONG')}
                                </span>
                            </div>

                            <div className="history-bubbles">
                                {record.bubbles.map((bubble) => {
                                    const correctRank = getCorrectRank(bubble.id);
                                    const userRank = getUserRank(bubble.id);
                                    const isUserCorrectForThisRank = userRank === correctRank;

                                    // Style logic
                                    // Base: Glass
                                    // If User clicked:
                                    //   If userRank == correctRank: Green border/bg tint
                                    //   If userRank != correctRank: Red border/bg tint
                                    // Always show correctRank badge

                                    let borderColor = 'rgba(255,255,255,0.2)';
                                    let bgColor = 'rgba(255,255,255,0.05)';

                                    if (userRank > 0) {
                                        if (isUserCorrectForThisRank) {
                                            borderColor = 'var(--accent-success)';
                                            bgColor = 'rgba(74, 222, 128, 0.2)';
                                        } else {
                                            borderColor = 'var(--accent-error)';
                                            bgColor = 'rgba(248, 113, 113, 0.2)';
                                        }
                                    }

                                    return (
                                        <div
                                            key={bubble.id}
                                            className="history-bubble"
                                            style={{ border: `2px solid ${borderColor}`, background: bgColor }}
                                        >
                                            <div className="hb-val">{bubble.expression} = {bubble.value}</div>

                                            <div className="hb-badges">
                                                {userRank > 0 && (
                                                    <div className="badge user-badge" style={{ background: isUserCorrectForThisRank ? 'var(--accent-success)' : 'var(--accent-error)' }}>
                                                        You: #{userRank}
                                                    </div>
                                                )}
                                                <div className="badge correct-badge">
                                                    Right: #{correctRank}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={onRestart}
                className="restart-btn"
            >
                Restart Assessment
            </motion.button>
        </div>
    );
};
