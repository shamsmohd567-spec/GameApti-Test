import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface ScoreEntry {
    username: string;
    avatar_url: string | null;
    score: number;
}

export const useLeaderboard = (difficulty: 'easy' | 'medium' | 'hard') => {
    const [scores, setScores] = useState<ScoreEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchScores();
    }, [difficulty]);

    const fetchScores = async () => {
        setLoading(true);
        // Join profiles to get username
        const { data, error } = await supabase
            .from('scores')
            .select(`
        score,
        profiles (username, avatar_url)
      `)
            .eq('difficulty', difficulty)
            .order('score', { ascending: false })
            .limit(10);

        if (!error && data) {
            setScores(data.map((item: any) => ({
                username: item.profiles.username,
                avatar_url: item.profiles.avatar_url,
                score: item.score
            })));
        }
        setLoading(false);
    };

    const submitScore = async (userId: string, score: number) => {
        // Only insert if it's a high score? Or just log all attempts?
        // Let's log it.
        await supabase.from('scores').insert([
            { user_id: userId, difficulty, score }
        ]);
    };

    return { scores, loading, submitScore };
};
