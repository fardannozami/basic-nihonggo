import { useState, useEffect } from 'react';
import type { Flashcard as FlashcardType } from '../types';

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

export default function Flashcard({ cards }: FlashcardProps) {
  const [current, setCurrent] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [deck, setDeck] = useState<FlashcardType[]>([]);
  const [mastered, setMastered] = useState<Set<string>>(new Set());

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
    setIsFlipped(false);
    goToNextUnmastered(current, nextMastered);
  };

  const move = (direction: 1 | -1) => {
    if (unmastered.length === 0) return;
    setIsFlipped(false);
    const position = unmastered.indexOf(current);
    const nextPosition =
      position === -1
        ? 0
        : (position + direction + unmastered.length) % unmastered.length;
    setCurrent(unmastered[nextPosition]);
  };

  const handleShuffle = () => {
    const shuffled = shuffle(deck);
    setDeck(shuffled);
    setIsFlipped(false);
    const firstUnmastered = shuffled.findIndex((c) => !mastered.has(cardKey(c)));
    setCurrent(firstUnmastered === -1 ? 0 : firstUnmastered);
  };

  const handleReset = () => {
    setMastered(new Set());
    setDeck(shuffle(deck));
    setCurrent(0);
    setIsFlipped(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleFlip();
    }
  };

  if (deck.length === 0) return null;

  if (allMastered) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-lg text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h3 className="text-2xl font-bold mb-2">Selesai!</h3>
        <p className="text-gray-600 mb-6">
          Semua {deck.length} kartu sudah kamu hafal. Kerja bagus!
        </p>
        <button
          onClick={handleReset}
          className="bg-secondary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary/80 transition-colors"
        >
          Ulangi dari awal
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          Sisa {unmastered.length} dari {deck.length} kartu
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleShuffle}
            className="text-sm text-gray-500 hover:text-primary transition-colors"
          >
            🔀 Shuffle
          </button>
          <span className="text-sm text-gray-500">✅ {mastered.size} Hafal</span>
        </div>
      </div>

      <div
        onClick={handleFlip}
        className="relative h-64 cursor-pointer perspective-1000"
      >
        <div
          className={`absolute inset-0 transition-transform duration-500 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-primary to-secondary rounded-xl flex flex-col items-center justify-center text-white p-6">
            <span className="text-6xl font-japanese">{card.front}</span>
            {card.hint && <span className="text-sm mt-4 opacity-75">{card.hint}</span>}
          </div>
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white border-2 border-secondary rounded-xl flex flex-col items-center justify-center p-6">
            <span className="text-4xl font-bold text-secondary">{card.back}</span>
          </div>
        </div>
      </div>

      <p className="text-center text-sm text-gray-400 mt-4">
        Klik kartu atau tekan Spasi untuk membalik
      </p>

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => move(-1)}
          className="px-4 py-2 rounded-lg border border-gray-200 hover:border-primary transition-colors"
        >
          ← Sebelumnya
        </button>

        <button
          onClick={handleMastered}
          className="px-4 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors"
        >
          ✓ Tandai Hafal
        </button>

        <button
          onClick={() => move(1)}
          className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
        >
          Selanjutnya →
        </button>
      </div>

      <div className="flex justify-center gap-1 mt-4">
        {deck.map((c, i) => {
          const isMastered = mastered.has(cardKey(c));
          return (
            <button
              key={i}
              onClick={() => {
                if (isMastered) return;
                setIsFlipped(false);
                setCurrent(i);
              }}
              disabled={isMastered}
              className={`w-2 h-2 rounded-full transition-colors ${
                isMastered
                  ? 'bg-green-500'
                  : i === current
                  ? 'bg-primary'
                  : 'bg-gray-200 cursor-pointer'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
