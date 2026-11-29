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

export default function Flashcard({ cards }: FlashcardProps) {
  const [current, setCurrent] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledCards, setShuffledCards] = useState<FlashcardType[]>([]);
  const [mastered, setMastered] = useState<Set<number>>(new Set());
  const [showMastered, setShowMastered] = useState(false);

  useEffect(() => {
    setShuffledCards(shuffle(cards));
    setCurrent(0);
    setIsFlipped(false);
  }, [cards]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrent((current + 1) % shuffledCards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrent((current - 1 + shuffledCards.length) % shuffledCards.length);
    }, 150);
  };

  const handleMastered = () => {
    const newMastered = new Set(mastered);
    if (mastered.has(current)) {
      newMastered.delete(current);
    } else {
      newMastered.add(current);
    }
    setMastered(newMastered);
  };

  const handleShuffle = () => {
    setShuffledCards(shuffle(shuffledCards));
    setCurrent(0);
    setIsFlipped(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleFlip();
    }
  };

  if (shuffledCards.length === 0) return null;

  const card = shuffledCards[current];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-500">
          Kartu {current + 1} dari {shuffledCards.length}
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleShuffle}
            className="text-sm text-gray-500 hover:text-primary transition-colors"
          >
            🔀 Shuffle
          </button>
          <button
            onClick={() => setShowMastered(!showMastered)}
            className="text-sm text-gray-500 hover:text-primary transition-colors"
          >
            ✅ {mastered.size} Hafal
          </button>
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
          onClick={handlePrev}
          className="px-4 py-2 rounded-lg border border-gray-200 hover:border-primary transition-colors"
        >
          ← Sebelumnya
        </button>

        <button
          onClick={handleMastered}
          className={`px-4 py-2 rounded-lg transition-colors ${
            mastered.has(current)
              ? 'bg-green-500 text-white'
              : 'bg-gray-100 hover:bg-green-100'
          }`}
        >
          {mastered.has(current) ? '✓ Sudah Hafal' : 'Tandai Hafal'}
        </button>

        <button
          onClick={handleNext}
          className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors"
        >
          Selanjutnya →
        </button>
      </div>

      <div className="flex justify-center gap-1 mt-4">
        {shuffledCards.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setIsFlipped(false);
              setCurrent(i);
            }}
            className={`w-2 h-2 rounded-full transition-colors ${
              mastered.has(i)
                ? 'bg-green-500'
                : i === current
                ? 'bg-primary'
                : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
