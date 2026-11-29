import type { UserProgress } from '../types';

const STORAGE_KEY = 'nihonggo-progress';
export const PROGRESS_EVENT = 'nihonggo:progress';

function createDefault(): UserProgress {
  return {
    completedLessons: [],
    quizScores: {},
    lastVisited: '',
    createdAt: new Date().toISOString()
  };
}

export function getProgress(): UserProgress {
  if (typeof window === 'undefined') return createDefault();

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return createDefault();
    const parsed = JSON.parse(stored) as Partial<UserProgress>;
    return { ...createDefault(), ...parsed };
  } catch {
    return createDefault();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* storage penuh / diblokir — abaikan */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

export function markLessonComplete(slug: string): void {
  const progress = getProgress();
  if (!progress.completedLessons.includes(slug)) {
    progress.completedLessons.push(slug);
  }
  progress.lastVisited = slug;
  saveProgress(progress);
}

export function setLastVisited(slug: string): void {
  const progress = getProgress();
  if (progress.lastVisited === slug) return;
  progress.lastVisited = slug;
  saveProgress(progress);
}

export function saveQuizScore(slug: string, score: number): void {
  const progress = getProgress();
  progress.quizScores[slug] = Math.max(progress.quizScores[slug] || 0, score);
  progress.lastVisited = slug;
  saveProgress(progress);
}

export function resetProgress(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* abaikan */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
}

export function isLessonCompleted(slug: string): boolean {
  return getProgress().completedLessons.includes(slug);
}

export function getQuizScore(slug: string): number | undefined {
  return getProgress().quizScores[slug];
}

/** Ucapkan teks Jepang memakai Web Speech API (jika tersedia). */
export function speakJapanese(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const clean = text.replace(/[（(].*?[)）]/g, '').trim();
  if (!clean) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = 'ja-JP';
  utter.rate = 0.85;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('ja'));
  if (voice) utter.voice = voice;
  window.speechSynthesis.speak(utter);
  return true;
}

export const hasJapanese = (s: string) => /[぀-ヿ一-龯]/.test(s);
