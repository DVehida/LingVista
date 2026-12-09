import { z } from 'zod';

const text = limit => z.string().trim().min(1).max(limit);
const category = z.enum(['Grammar', 'Vocabulary', 'Communication']);

export const coachInput = z.strictObject({
  language: z.enum(['de', 'en']),
  locale: z.enum(['de', 'en']),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  scenario: z.enum(['meetings', 'service', 'presentations', 'culture']),
  job: z.enum(['service', 'it', 'management', 'sales', 'other']),
  goal: z.enum(['confidence', 'grammar', 'professional', 'culture']),
  totalTurns: z.number().int().min(1).max(3),
  turns: z.array(z.strictObject({ prompt: text(320), reply: text(1000) })).min(1).max(3),
}).refine(input => input.turns.length <= input.totalTurns);

export const coachOutput = z.strictObject({
  feedback: z.strictObject({
    accepted: z.boolean(),
    grammar: text(260),
    vocabulary: text(260),
    expression: text(260),
    issues: z.array(z.strictObject({
      category,
      kind: z.enum(['error', 'style']),
      original: text(160),
      suggestion: text(240),
      explanation: text(260),
    })).max(3),
    example: text(320),
    encouragement: text(220),
  }),
  next: z.strictObject({ prompt: text(320), hint: text(180) }).nullable(),
  exercises: z.array(z.strictObject({
    category,
    question: text(280),
    choices: z.array(text(220)).length(3),
    correct: z.number().int().min(0).max(2),
    explanation: text(280),
  })).max(2),
});

export const finalTurn = input => input.turns.length === input.totalTurns;

export function fitsTurn(result, input) {
  return finalTurn(input)
    ? result.next === null && result.exercises.length > 0 && result.exercises.every(exercise =>
      new Set(exercise.choices.map(choice => choice.normalize('NFKC').toLowerCase())).size === 3)
    : result.next !== null && result.exercises.length === 0;
}
