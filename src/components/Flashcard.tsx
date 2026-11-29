import { useState, useEffect, useRef } from 'react';
import type { Flashcard as FlashcardType } from '../types';
import { speakJapanese, hasJapanese } from '../utils/storage';

interface FlashcardProps {
  cards: FlashcardType[];
  lessonSlug: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cardKey(card: FlashcardType): string {
  return `${card.front}||${card.back}`;
}

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

export default function Flashcard({ cards }: FlashcardProps) {
  const [current, setCurrent] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [deck, setDeck] = useState<FlashcardType[]>([]);
  const [mastered, setMastered] = useState<Set<string>>(new Set());
  const [turn, setTurn] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDeck(shuffle(cards));
    setMastered(new Set());
    setCurrent(0);
    setIsFlipped(false);
  }, [cards]);

  const unmastered = deck
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => !mastered.has(cardKey(card)))
    .map(({ index }) => index);

  const allMastered = deck.length > 0 && unmastered.length === 0;
  const card = deck[current];

  const resetView = () => {
    setIsFlipped(false);
    setShowHint(false);
    setTurn((t) => t + 1);
  };

  const goToNextUnmastered = (from: number, currentMastered: Set<string>) => {
    const remaining = deck
      .map((c, index) => ({ c, index }))
      .filter(({ c }) => !currentMastered.has(cardKey(c)))
      .map(({ index }) => index);

    if (remaining.length === 0) return;
    const next = remaining.find((index) => index > from) ?? remaining[0];
    setCurrent(next);
  };

  const handleFlip = () => setIsFlipped((f) => !f);

  const handleMastered = () => {
    if (!card) return;
    const nextMastered = new Set(mastered);
    nextMastered.add(cardKey(card));
    setMastered(nextMastered);
    resetView();
    goToNextUnmastered(current, nextMastered);
  };

  const move = (direction: 1 | -1) => {
    if (unmastered.length === 0) return;
    resetView();
    const position = unmastered.indexOf(current);
    const nextPosition =
      position === -1 ? 0 : (position + direction + unmastered.length) % unmastered.length;
    setCurrent(unmastered[nextPosition]);
  };

  const handleShuffle = () => {
    const shuffled = shuffle(deck);
    setDeck(shuffled);
    resetView();
    const firstUnmastered = shuffled.findIndex((c) => !mastered.has(cardKey(c)));
    setCurrent(firstUnmastered === -1 ? 0 : firstUnmastered);
  };

  const handleReset = () => {
    setMastered(new Set());
    setDeck(shuffle(deck));
    setCurrent(0);
    resetView();
  };

  const speak = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    if (card) speakJapanese(hasJapanese(card.front) ? card.front : card.back);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'ArrowLeft') move(-1);
    else if (e.key === 'ArrowRight') move(1);
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleFlip();
    } else if (e.key.toLowerCase() === 'h') handleMastered();
    else if (e.key.toLowerCase() === 's') speak();
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
  };

  if (deck.length === 0) return null;

  const masteredPct = Math.round((mastered.size / deck.length) * 100);

  if (allMastered) {
    return (
      <div className="card p-8 md:p-10 text-center animate-pop">
        <div className="text-6xl mb-4" aria-hidden="true">🎉</div>
        <h3 className="text-2xl font-bold mb-2">Semua kartu hafal!</h3>
        <p className="text-muted mb-6">
          Kamu sudah menghafal {deck.length} kartu. Lanjut uji pemahamanmu di quiz.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="#quiz" className="btn-primary">Lanjut ke Quiz ↓</a>
          <button onClick={handleReset} className="btn-ghost">↺ Ulangi kartu</button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="card p-4 sm:p-6 outline-none"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Flashcard. Spasi untuk membalik, panah untuk pindah kartu, H untuk tandai hafal."
    >
      {/* Header: progress */}
      <div className="flex items-center justify-between gap-3 mb-3 text-sm">
        <span className="text-muted">
          <span className="font-semibold text-ink">{mastered.size}</span> / {deck.length} hafal
        </span>
        <button
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-muted hover:text-ink hover:bg-surface-2 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
          Acak
        </button>
      </div>
      <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden mb-5">
        <div className="h-full bg-success rounded-full transition-all duration-500" style={{ width: `${masteredPct}%` }} />
      </div>

      {/* Kartu */}
      <div
        key={turn}
        onClick={handleFlip}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative h-72 sm:h-80 cursor-pointer perspective-1000 select-none animate-pop"
        role="button"
        aria-pressed={isFlipped}
        aria-label={isFlipped ? `Jawaban: ${card.back}` : `Kartu: ${card.front}. Ketuk untuk membalik.`}
      >
        <div
          className={`absolute inset-0 transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Depan */}
          <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-primary to-accent text-white flex flex-col items-center justify-center p-6 shadow-lift overflow-hidden">
            <div className="absolute inset-0 bg-pattern opacity-30" />
            <span className="relative font-japanese font-bold text-6xl sm:text-7xl text-center break-all leading-tight">
              {card.front}
            </span>
            {card.hint && (
              <div className="relative mt-5 h-8">
                {showHint ? (
                  <span className="inline-block bg-white/20 rounded-full px-4 py-1.5 text-sm animate-fade-up">
                    💡 {card.hint}
                  </span>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint(true);
                    }}
                    className="text-sm bg-white/15 hover:bg-white/25 rounded-full px-4 py-1.5 transition-colors"
                  >
                    💡 Lihat petunjuk
                  </button>
                )}
              </div>
            )}
            <span className="absolute bottom-4 text-xs text-white/75">Ketuk untuk membalik</span>
          </div>

          {/* Belakang */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-surface border-2 border-secondary/40 flex flex-col items-center justify-center p-6 shadow-lift">
            <span className="font-japanese text-2xl text-muted mb-2">{card.front}</span>
            <span className="text-3xl sm:text-4xl font-bold text-secondary text-center">{card.back}</span>
            {card.hint && <span className="mt-3 text-sm text-muted">{card.hint}</span>}
          </div>
        </div>

        {canSpeak && (
          <button
            onClick={speak}
            className={`absolute top-3 right-3 z-10 grid place-items-center w-10 h-10 rounded-full transition-colors ${
              isFlipped ? 'bg-surface-2 text-ink hover:bg-line' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            aria-label="Dengarkan pengucapan"
            title="Dengarkan (S)"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
            </svg>
          </button>
        )}
      </div>

      {/* Aksi */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-3 mt-5">
        <button
          onClick={() => move(-1)}
          className="btn-ghost !px-3.5"
          aria-label="Kartu sebelumnya"
          disabled={unmastered.length < 2}
        >
          ←
        </button>

        {isFlipped ? (
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button onClick={() => move(1)} className="btn-ghost !px-2">
              <span aria-hidden="true">🤔</span> Belum
            </button>
            <button onClick={handleMastered} className="btn bg-success text-white hover:bg-success/90 !px-2">
              <span aria-hidden="true">✓</span> Hafal
            </button>
          </div>
        ) : (
          <button onClick={handleFlip} className="btn-secondary">
            Balik kartu
          </button>
        )}

        <button
          onClick={() => move(1)}
          className="btn-ghost !px-3.5"
          aria-label="Kartu selanjutnya"
          disabled={unmastered.length < 2}
        >
          →
        </button>
      </div>

      {/* Indikator kartu */}
      <div className="flex flex-wrap justify-center gap-1.5 mt-5">
        {deck.map((c, i) => {
          const isMastered = mastered.has(cardKey(c));
          return (
            <button
              key={i}
              onClick={() => {
                if (isMastered) return;
                resetView();
                setCurrent(i);
              }}
              disabled={isMastered}
              aria-label={`Kartu ${i + 1}${isMastered ? ' (hafal)' : ''}`}
              className={`h-2 rounded-full transition-all ${
                isMastered
                  ? 'w-2 bg-success'
                  : i === current
                  ? 'w-6 bg-primary'
                  : 'w-2 bg-line hover:bg-muted cursor-pointer'
              }`}
            />
          );
        })}
      </div>

      <p className="hidden md:flex items-center justify-center gap-3 text-xs text-muted mt-5">
        <span><kbd className="kbd">Spasi</kbd> balik</span>
        <span><kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd> pindah</span>
        <span><kbd className="kbd">H</kbd> hafal</span>
        {canSpeak && <span><kbd className="kbd">S</kbd> suara</span>}
      </p>
      <p className="md:hidden text-center text-xs text-muted mt-4">Geser kartu ke kiri/kanan untuk pindah</p>
    </div>
  );
}
