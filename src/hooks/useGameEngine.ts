import { useState, useEffect } from 'react';
import type { Difficulty, GameState, BubbleData, RoundRecord } from '../logic/GameTypes';
import { generateQuestionSet } from '../logic/ExpressionGenerator';

const TOTAL_QUESTIONS = 20;
const ROUND_TIME = 14;

export const useGameEngine = () => {
    const [gameState, setGameState] = useState<GameState>({
        currentQuestionIndex: 0,
        score: 0,
        streak: 0,
        timeLeft: ROUND_TIME,
        isPlaying: false,
        gameStatus: 'intro',
        difficulty: 'easy',
        bubbles: [],
        clickOrder: [],
        history: []
    });

    // Timer
    useEffect(() => {
        let interval: number;
        if (gameState.isPlaying && gameState.timeLeft > 0) {
            interval = window.setInterval(() => {
                setGameState(prev => ({
                    ...prev,
                    timeLeft: Math.max(0, prev.timeLeft - 1)
                }));
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [gameState.isPlaying, gameState.timeLeft]);

    // Timeout check
    useEffect(() => {
        if (gameState.isPlaying && gameState.timeLeft === 0) {
            handleRoundEnd(true); // true = isTimeout
        }
    }, [gameState.timeLeft, gameState.isPlaying]);

    const startGame = (difficulty: Difficulty) => {
        setGameState({
            currentQuestionIndex: 1,
            score: 0,
            streak: 0,
            timeLeft: ROUND_TIME,
            isPlaying: true,
            gameStatus: 'playing',
            difficulty,
            bubbles: generateBubbles(difficulty),
            clickOrder: [],
            history: []
        });
    };

    const generateBubbles = (difficulty: Difficulty): BubbleData[] => {
        const questions = generateQuestionSet(difficulty);
        const bubbles: BubbleData[] = [];

        questions.forEach(q => {
            let x = 50;
            let y = 50;
            let safe = false;
            let attempts = 0;

            // Try to find a non-overlapping position
            while (!safe && attempts < 20) {
                // Constrain to safe area: x (10-80%), y (20-80%)
                // Avoid top 20% for HUD
                x = Math.random() * 70 + 10;
                y = Math.random() * 60 + 20;

                // Simple collision check based on percentage distance
                // Assuming roughly circular exclusion zone of 15% radius
                // This is an approximation as aspect ratio varies
                safe = true;
                for (const b of bubbles) {
                    const dx = b.x - x;
                    const dy = b.y - y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 18) { // Ensure ~18% separation
                        safe = false;
                        break;
                    }
                }
                attempts++;
            }

            bubbles.push({
                ...q,
                x,
                y,
                size: 0, // Size is handled by CSS now
                speed: 1
            });
        });

        return bubbles;
    };

    const handleRoundEnd = (isTimeout: boolean) => {
        setGameState(prev => {
            // Calculate correctness for history
            // Correct order is sorting bubbles by value
            const sortedBubbles = [...prev.bubbles].sort((a, b) => a.value - b.value);
            const correctOrderIds = sortedBubbles.map(b => b.id);

            // User is correct ONLY if:
            // 1. Not timeout
            // 2. Clicked all 3
            // 3. Order matches exactly
            const userClickOrder = prev.clickOrder;
            const isCorrect = !isTimeout &&
                userClickOrder.length === 3 &&
                userClickOrder.every((id, index) => id === correctOrderIds[index]);

            const record: RoundRecord = {
                roundNumber: prev.currentQuestionIndex,
                bubbles: prev.bubbles,
                userClickOrder: prev.clickOrder,
                correctOrder: correctOrderIds,
                isCorrect,
                isTimeout
            };

            const newHistory = [...prev.history, record];
            const newScore = isCorrect ? prev.score + 10 : prev.score;
            const newStreak = isCorrect ? prev.streak + 1 : 0;

            if (prev.currentQuestionIndex >= TOTAL_QUESTIONS) {
                return {
                    ...prev,
                    isPlaying: false,
                    gameStatus: 'results',
                    history: newHistory,
                    score: newScore,
                    streak: newStreak
                };
            }

            return {
                ...prev,
                currentQuestionIndex: prev.currentQuestionIndex + 1,
                timeLeft: ROUND_TIME,
                bubbles: generateBubbles(prev.difficulty),
                clickOrder: [], // Reset for next round
                history: newHistory,
                score: newScore,
                streak: newStreak
            };
        });
    };

    const onBubbleClick = (id: string) => {
        if (!gameState.isPlaying) return;

        // Just record the click. Logic for correctness is deferred to end of round.
        // Check if already clicked to prevent double clicks
        if (gameState.clickOrder.includes(id)) return;

        const newClickOrder = [...gameState.clickOrder, id];

        // Update state first
        setGameState(prev => ({
            ...prev,
            clickOrder: newClickOrder
        }));

        // Check if round complete (3 clicks)
        if (newClickOrder.length === 3) {
            // We need to defer nextRound slightly to let React update? 
            // Or just call the updater function.
            // Since 'onBubbleClick' has access to the *closure* 'gameState' which is old,
            // but 'handleRoundEnd' uses functional setGameState, so it's safeish.
            // BUT: 'handleRoundEnd' needs the LATEST clickOrder. 
            // The current state in 'setGameState' inside handleRoundEnd will have the old clickOrder 
            // unless we pass it explicitly or update it before calling handle.

            // Let's manually trigger handleRoundEnd but we need to ensure the state update for 'clickOrder' 
            // is processed OR we pass the final clickOrder to handleRoundEnd.

            // Better approach: Effect checks clickOrder length? 
            // Or pass final clickOrder to handleRoundEnd.

            // Let's separate the concern. 
            // We'll use a specialized internal function that knows the "just added" click.
            finalizeRound(newClickOrder);
        }
    };

    const finalizeRound = (finalClickOrder: string[]) => {
        // We invoke the state update logic, overriding the clickOrder read from 'prev' with our known final.
        setGameState(prev => {
            const sortedBubbles = [...prev.bubbles].sort((a, b) => a.value - b.value);
            const correctOrderIds = sortedBubbles.map(b => b.id);
            const isCorrect = finalClickOrder.length === 3 &&
                finalClickOrder.every((id, index) => id === correctOrderIds[index]);

            const record: RoundRecord = {
                roundNumber: prev.currentQuestionIndex,
                bubbles: prev.bubbles,
                userClickOrder: finalClickOrder,
                correctOrder: correctOrderIds,
                isCorrect,
                isTimeout: false
            };

            const newHistory = [...prev.history, record];
            const newScore = isCorrect ? prev.score + 10 : prev.score;
            const newStreak = isCorrect ? prev.streak + 1 : 0;

            if (prev.currentQuestionIndex >= TOTAL_QUESTIONS) {
                return {
                    ...prev,
                    isPlaying: false,
                    gameStatus: 'results',
                    history: newHistory,
                    score: newScore,
                    streak: newStreak,
                    clickOrder: finalClickOrder // Update visual for a split second if needed, but we move statuses
                };
            }

            return {
                ...prev,
                currentQuestionIndex: prev.currentQuestionIndex + 1,
                timeLeft: ROUND_TIME,
                bubbles: generateBubbles(prev.difficulty),
                clickOrder: [],
                history: newHistory,
                score: newScore,
                streak: newStreak
            };
        });
    };

    const quitGame = () => {
        setGameState(prev => ({
            ...prev,
            isPlaying: false,
            gameStatus: 'intro',
            history: [],
            score: 0,
            streak: 0,
            clickOrder: []
        }));
    };

    return {
        gameState,
        startGame,
        onBubbleClick,
        quitGame
    };
};
