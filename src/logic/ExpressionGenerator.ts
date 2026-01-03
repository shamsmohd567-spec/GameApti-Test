import type { Difficulty, Question } from './GameTypes';

// Helper to get random integer between min and max (inclusive)
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// Helper to get random operator
const randomOp = (ops: string[]) => ops[randomInt(0, ops.length - 1)];

/**
 * Generates a valid expression and its value.
 * Ensures:
 * - Result is non-negative integer
 * - No division (to avoid decimals easily, unless specifically handled) - for now NO division to keep it clean integral logic
 * - Respects difficulty constraints
 */
const generateExpression = (difficulty: Difficulty): { expression: string; value: number } => {
    let expression = '';
    let value = -1;

    // Retry until valid
    while (value < 0 || !Number.isInteger(value)) {
        if (difficulty === 'easy') {
            // Simple: A op B (1-10)
            const a = randomInt(1, 10);
            const b = randomInt(1, 10);
            const op = randomOp(['+', '-', '*']);
            expression = `${a} ${op} ${b}`;
            // eslint-disable-next-line no-eval
            value = eval(expression); // Simple enough to use eval for generated strings, or use a parser. Eval is safe here as we control input.
        }
        else if (difficulty === 'medium') {
            // Medium: (A op B) op C or A op B op C
            // Numbers 1-20
            const structure = randomInt(1, 2);
            const a = randomInt(1, 20);
            const b = randomInt(1, 20);
            const c = randomInt(1, 10);
            const op1 = randomOp(['+', '-']);
            const op2 = randomOp(['+', '-', '*']);

            if (structure === 1) {
                expression = `(${a} ${op1} ${b}) ${op2} ${c}`;
            } else {
                expression = `${a} ${op1} ${b} ${op2} ${c}`;
            }
            // eslint-disable-next-line no-eval
            value = eval(expression);
        }
        else if (difficulty === 'hard') {
            // Hard: Mixed ops, larger numbers 1-30, maybe 3 ops
            const a = randomInt(5, 30);
            const b = randomInt(2, 20);
            const c = randomInt(2, 15);
            const d = randomInt(1, 10);
            const op1 = randomOp(['+', '-', '*']);
            const op2 = randomOp(['+', '-']);
            const op3 = randomOp(['+', '-']);

            expression = `${a} ${op1} ${b} ${op2} ${c} ${op3} ${d}`;
            // eslint-disable-next-line no-eval
            value = eval(expression);
        }
    }

    return { expression, value };
};

/**
 * Generates a set of 3 bubbles ensuring unique values for clarity in "ascending" order if possible, 
 * OR strictly defined difficulty where we might want close values.
 */
export const generateQuestionSet = (difficulty: Difficulty): Question[] => {
    const questions: Question[] = [];
    const usedValues = new Set<number>();

    while (questions.length < 3) {
        const { expression, value } = generateExpression(difficulty);

        // For Easy/Medium, avoid duplicate values to make it unambiguous
        if ((difficulty !== 'hard') && usedValues.has(value)) continue;

        // For Hard, we might actually WANT close or identical values to trick? 
        // But user requirement says "Ascending order", so identical values would be ambiguous order.
        // So we MUST ensure unique values to strictly satisfy "Ascending Order".
        if (usedValues.has(value)) continue;

        usedValues.add(value);
        questions.push({
            id: Math.random().toString(36).substr(2, 9),
            expression,
            value
        });
    }

    return questions;
};
