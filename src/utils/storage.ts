import type { UserProgress } from '../types';

const STORAGE_KEY = 'nihonggo-progress';

const defaultProgress: UserProgress = {
  completedLessons: [],
  quizScores: {},
  lastVisited: '',
  createdAt: new Date().toISOString()
};

export function getProgress(): UserProgress {
  if (typeof window === 'undefined') return defaultProgress;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProgress));
    return defaultProgress;
  }

  try {
    return JSON.parse(stored) as UserProgress;
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function markLessonComplete(slug: string): void {
  const progress = getProgress();
  if (!progress.completedLessons.includes(slug)) {
    progress.completedLessons.push(slug);
    progress.lastVisited = slug;
    saveProgress(progress);
  }
}

export function saveQuizScore(slug: string, score: number): void {
  const progress = getProgress();
  progress.quizScores[slug] = Math.max(progress.quizScores[slug] || 0, score);
  progress.lastVisited = slug;
  saveProgress(progress);
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function isLessonCompleted(slug: string): boolean {
  const progress = getProgress();
  return progress.completedLessons.includes(slug);
}

export function getQuizScore(slug: string): number | undefined {
  const progress = getProgress();
  return progress.quizScores[slug];
}
