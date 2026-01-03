import React from 'react';
import './HUD.css';

interface HUDProps {
    timeLeft: number;
    score: number;
    current: number;
    total: number;
    onQuit: () => void;
}

export const HUD: React.FC<HUDProps> = ({ timeLeft, score, current, total, onQuit }) => {
    const progress = (timeLeft / 14) * 100;

    return (
        <div className="hud-container">
            <div className="hud-top">
                <button onClick={onQuit} className="hud-quit-btn">✕ Quit</button>
                <div className="hud-center-info">
                    <div className="question-counter">Question {current} / {total}</div>
                </div>
                <div className="score-display">Score: {score}</div>
            </div>

            <div className="timer-section">
                <div className="timer-text">{timeLeft}s</div>
                <div className="timer-bar-container">
                    <div
                        className="timer-bar-fill"
                        style={{ width: `${progress}%`, backgroundColor: timeLeft < 4 ? 'var(--accent-error)' : 'var(--accent-primary)' }}
                    />
                </div>
            </div>
        </div>
    );
};

