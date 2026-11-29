import type { Category } from '../types';

export interface CategoryMeta {
  key: Category;
  title: string;
  icon: string;
  tagline: string;
  description: string;
  /** Kelas Tailwind lengkap (statis) agar terdeteksi JIT */
  text: string;
  bg: string;
  softBg: string;
  border: string;
  gradient: string;
}

export const CATEGORIES: Record<Category, CategoryMeta> = {
  hiragana: {
    key: 'hiragana',
    title: 'Hiragana',
    icon: 'あ',
    tagline: 'Huruf dasar',
    description: 'Huruf dasar Jepang untuk menulis kata-kata asli Jepang. Mulai dari sini!',
    text: 'text-primary',
    bg: 'bg-primary',
    softBg: 'bg-primary/10',
    border: 'border-primary',
    gradient: 'from-primary to-accent'
  },
  katakana: {
    key: 'katakana',
    title: 'Katakana',
    icon: 'ア',
    tagline: 'Kata serapan',
    description: 'Huruf untuk menulis kata serapan asing seperti コーヒー (kōhī). Pelajari setelah Hiragana.',
    text: 'text-secondary',
    bg: 'bg-secondary',
    softBg: 'bg-secondary/10',
    border: 'border-secondary',
    gradient: 'from-secondary to-fuji'
  },
  kosakata: {
    key: 'kosakata',
    title: 'Kosakata',
    icon: '語',
    tagline: 'Kata sehari-hari',
    description: 'Perluas kosakata dengan kata-kata yang sering dipakai sehari-hari.',
    text: 'text-matcha',
    bg: 'bg-matcha',
    softBg: 'bg-matcha/10',
    border: 'border-matcha',
    gradient: 'from-matcha to-accent'
  },
  grammar: {
    key: 'grammar',
    title: 'Grammar',
    icon: '文',
    tagline: 'Tata bahasa',
    description: 'Pahami partikel dan pola kalimat dasar untuk mulai menyusun kalimat sendiri.',
    text: 'text-fuji',
    bg: 'bg-fuji',
    softBg: 'bg-fuji/10',
    border: 'border-fuji',
    gradient: 'from-fuji to-secondary'
  }
};

export const CATEGORY_ORDER: Category[] = ['hiragana', 'katakana', 'kosakata', 'grammar'];

export function difficultyLabel(d: 'beginner' | 'intermediate') {
  return d === 'beginner'
    ? { label: 'Pemula', cls: 'bg-success/10 text-success' }
    : { label: 'Menengah', cls: 'bg-accent/15 text-accent' };
}
