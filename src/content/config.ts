import { defineCollection, z } from 'astro:content';

const lessonCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    category: z.enum(['hiragana', 'katakana', 'kosakata', 'grammar']),
    order: z.number(),
    difficulty: z.enum(['beginner', 'intermediate']),
    quiz: z.array(z.object({
      question: z.string(),
      options: z.array(z.string()),
      answer: z.number(),
      explanation: z.string().optional()
    })).optional(),
    flashcards: z.array(z.object({
      front: z.string(),
      back: z.string(),
      hint: z.string().optional()
    })).optional()
  })
});

export const collections = {
  hiragana: lessonCollection,
  katakana: lessonCollection,
  kosakata: lessonCollection,
  grammar: lessonCollection
};
