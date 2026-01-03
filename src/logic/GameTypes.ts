export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  expression: string;
  value: number;
}

export interface BubbleData extends Question {
  x: number;
  y: number;
  size: number;
  speed: number;
}

export interface RoundRecord {
  roundNumber: number;
  bubbles: BubbleData[];
  userClickOrder: string[]; // IDs of clicked bubbles
  correctOrder: string[]; // IDs sorted by value
  isCorrect: boolean;
  isTimeout: boolean;
}

export interface GameState {
  currentQuestionIndex: number;
  score: number;
  streak: number;
  timeLeft: number;
  isPlaying: boolean;
  gameStatus: 'intro' | 'playing' | 'results';
  difficulty: Difficulty;
  bubbles: BubbleData[];
  clickOrder: string[]; // IDs
  history: RoundRecord[];
}
