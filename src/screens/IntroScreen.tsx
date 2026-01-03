import React from 'react';
import type { Difficulty } from '../logic/GameTypes';
import { motion } from 'framer-motion';

interface IntroProps {
    onStart: (difficulty: Difficulty) => void;
    onLogin: () => void;
    user: any; // Using explicit type would be better but keeping it simple for now to avoid import loops or duplicated types
}

export const IntroScreen: React.FC<IntroProps> = ({ onStart, onLogin, user }) => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            textAlign: 'center',
            zIndex: 20,
            position: 'relative'
        }}>
            <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
                {!user ? (
                    <button
                        onClick={onLogin}
                        style={{
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white',
                            padding: '8px 16px',
                            borderRadius: '20px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        Login / Signup
                    </button>
                ) : (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'rgba(16, 185, 129, 0.2)',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        border: '1px solid rgba(16, 185, 129, 0.4)'
                    }}>
                        <span style={{ fontSize: '0.9rem', color: '#a7f3d0' }}>
                            {user.email?.split('@')[0]}
                        </span>
                    </div>
                )}
            </div>

            <motion.h1
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                style={{ fontSize: '3rem', marginBottom: '2rem', textShadow: '0 0 20px var(--accent-primary)' }}
            >
                Bubble Logic
            </motion.h1>

            <p style={{ maxWidth: '600px', marginBottom: '3rem', lineHeight: '1.6' }}>
                Test your logical reasoning and speed. Click the bubbles in ascending numerical order of their expression's value.
            </p>

            <div style={{ display: 'flex', gap: '2rem' }}>
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                    <motion.button
                        key={diff}
                        whileHover={{ scale: 1.05, boxShadow: '0 0 15px var(--accent-secondary)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onStart(diff)}
                        style={{
                            padding: '1.5rem 2.5rem',
                            fontSize: '1.2rem',
                            backgroundColor: 'var(--glass-bg)',
                            border: '1px solid var(--glass-border)',
                            color: 'white',
                            borderRadius: '12px',
                            backdropFilter: 'blur(10px)',
                            textTransform: 'capitalize'
                        }}
                    >
                        {diff}
                    </motion.button>
                ))}
            </div>
        </div>
    );
};
