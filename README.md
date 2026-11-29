# 🇯🇵 Basic Nihonggo

Aplikasi web belajar bahasa Jepang dasar yang **ringan, interaktif, dan gratis** untuk di-deploy. Dibangun dengan Spec Driven Development — materi dan soal disimpan sebagai file Markdown, tanpa database.

## ✨ Fitur

- **Materi Markdown** — semua konten (Hiragana, Katakana, Kosakata, Grammar) berupa file `.md`
- **Quiz pilihan ganda** interaktif dengan pengacakan soal & feedback langsung
- **Flashcard** 3D flip dengan mode shuffle & tandai hafal
- **Progress tracking** tersimpan di `localStorage` (tanpa database, tanpa login)
- **Static site** — 0 server, cepat, SEO-friendly
- **Responsive** — mobile-first

## 📚 Konten

| Kategori | Topik |
|----------|-------|
| Hiragana | 12 materi (vokal, k/s/t/n/h/m/y/r/w-row, dakuten, kombinasi) |
| Katakana | 12 materi (termasuk kata serapan & huruf spesial) |
| Kosakata | 8 topik (angka, warna, keluarga, tubuh, makanan, pakaian, binatang, pekerjaan) |
| Grammar | 10 topik (desu, wa/ga, no, wo, ni, de, verba, adjektiva, negatif, pertanyaan) |

## 🛠️ Tech Stack

- [Astro](https://astro.build) — static site generator dengan partial hydration
- [React](https://react.dev) — islands untuk komponen interaktif (Quiz, Flashcard)
- [Tailwind CSS](https://tailwindcss.com) — styling
- TypeScript — strict mode

## 🚀 Development

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # output ke dist/
npm run preview  # preview hasil build
```

## 📝 Menambah Materi

Buat file baru di `src/content/<kategori>/nama-materi.md`:

```yaml
---
title: "Judul Materi"
category: "hiragana"
order: 13
difficulty: "beginner"
quiz:
  - question: "Pertanyaan?"
    options: ["A", "B", "C", "D"]
    answer: 0
    explanation: "Penjelasan jawaban"
flashcards:
  - front: "あ"
    back: "A"
    hint: "Opsional"
---

## Isi materi (Markdown)
```

Halaman, navigasi, quiz, dan flashcard otomatis dibuat dari frontmatter.

## ☁️ Deploy

### Vercel
Push ke GitHub → import repo di Vercel → framework terdeteksi otomatis (`vercel.json`).

### Netlify
Push ke GitHub → import repo di Netlify → build command `npm run build`, publish `dist/` (sudah ada `netlify.toml`).

Keduanya **gratis** untuk proyek personal.

## 📄 Struktur

```
src/
├── components/   Quiz.tsx, Flashcard.tsx, Progress.astro, Navigation.astro
├── content/      hiragana/ katakana/ kosakata/ grammar/  (file .md)
├── layouts/      BaseLayout.astro
├── pages/        index, [kategori]/index, [kategori]/[slug], progress
├── types/        index.ts
└── utils/        storage.ts, slug.ts
```
