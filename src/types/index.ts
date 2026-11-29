export type Category = 'hiragana' | 'katakana' | 'kosakata' | 'grammar';
export type Difficulty = 'beginner' | 'intermediate';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
}

export interface Flashcard {
  front: string;
  back: string;
  hint?: string;
}

export interface LessonFrontmatter {
  title: string;
  category: Category;
  order: number;
  difficulty: Difficulty;
  quiz?: QuizQuestion[];
  flashcards?: Flashcard[];
}

export interface Lesson extends LessonFrontmatter {
  slug: string;
  content: string;
}

export interface UserProgress {
  completedLessons: string[];
  quizScores: Record<string, number>;
  lastVisited: string;
  createdAt: string;
}
