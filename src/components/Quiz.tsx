import { useState, useEffect, useRef } from 'react';
import type { QuizQuestion } from '../types';
import { saveQuizScore, markLessonComplete, getQuizScore } from '../utils/storage';

interface QuizProps {
  questions: QuizQuestion[];
  lessonSlug: string;
  nextHref?: string;
  nextTitle?: string;
}

interface PreparedQuestion {
  question: string;
  explanation?: string;
  options: string[];
  correctIndex: number;
}

interface AnswerRecord {
  question: PreparedQuestion;
  selected: number;
  correct: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareQuestions(questions: QuizQuestion[]): PreparedQuestion[] {
  return shuffle(questions).map((q) => {
    const options = shuffle(q.options.map((text, index) => ({ text, correct: index === q.answer })));
    return {
      question: q.question,
      explanation: q.explanation,
      options: options.map((o) => o.text),
      correctIndex: options.findIndex((o) => o.correct)
    };
  });
}

export default function Quiz({ questions, lessonSlug, nextHref, nextTitle }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [completed, setCompleted] = useState(false);
  const [prepared, setPrepared] = useState<PreparedQuestion[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [bestBefore, setBestBefore] = useState<number | undefined>(undefined);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPrepared(prepareQuestions(questions));
    setBestBefore(getQuizScore(lessonSlug));
  }, [questions, attempt, lessonSlug]);

  useEffect(() => {
    if (checked) nextBtnRef.current?.focus({ preventScroll: true });
  }, [checked]);

  const question = prepared[current];
  const isCorrect = checked && question && selected === question.correctIndex;
  const score = answers.filter((a) => a.correct).length;
  const isLast = current === prepared.length - 1;

  const handleSelect = (index: number) => {
    if (checked) return;
    setSelected(index);
  };

  const handleCheck = () => {
    if (selected === null || !question || checked) return;
    const correct = selected === question.correctIndex;
    setAnswers((a) => [...a, { question, selected, correct }]);
    setChecked(true);
  };

  const handleNext = () => {
    if (!checked) return;
    if (!isLast) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setChecked(false);
      return;
    }
    const finalScore = Math.round((score / prepared.length) * 100);
    saveQuizScore(lessonSlug, finalScore);
    markLessonComplete(lessonSlug);
    setCompleted(true);
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRestart = () => {
    setCurrent(0);
    setSelected(null);
    setChecked(false);
    setAnswers([]);
    setCompleted(false);
    setAttempt((a) => a + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (completed || !question) return;
    const key = e.key.toUpperCase();
    const num = Number(key);
    if (num >= 1 && num <= question.options.length) return handleSelect(num - 1);
    const letterIndex = LETTERS.indexOf(key);
    if (letterIndex !== -1 && letterIndex < question.options.length) return handleSelect(letterIndex);

    if (e.key === 'Enter') {
      const optAttr = (e.target as HTMLElement).dataset?.option;
      if (optAttr !== undefined && !checked && Number(optAttr) !== selected) return; // biarkan memilih
      e.preventDefault();
      if (checked) handleNext();
      else handleCheck();
    }
  };

  if (prepared.length === 0) return null;

  if (completed) {
    const finalScore = Math.round((score / prepared.length) * 100);
    const wrong = answers.filter((a) => !a.correct);
    const tier =
      finalScore >= 80
        ? { emoji: '🎉', title: 'Luar biasa!', msg: 'Kamu sudah menguasai materi ini.', color: 'text-success', stroke: 'stroke-success' }
        : finalScore >= 60
        ? { emoji: '👍', title: 'Bagus!', msg: 'Sedikit lagi! Ulangi untuk hasil yang lebih baik.', color: 'text-accent', stroke: 'stroke-accent' }
        : { emoji: '💪', title: 'Jangan menyerah!', msg: 'Baca materinya lagi lalu coba quiz sekali lagi.', color: 'text-primary', stroke: 'stroke-primary' };
    const circumference = 2 * Math.PI * 52;
    const isNewBest = bestBefore === undefined || finalScore > bestBefore;

    return (
      <div ref={rootRef} className="card p-6 md:p-10 animate-pop scroll-mt-32">
        <div className="text-center">
          <div className="relative w-36 h-36 mx-auto mb-4">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-surface-2" />
              <circle
                cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round"
                className={`${tier.stroke} transition-all duration-1000`}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - finalScore / 100)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-extrabold ${tier.color}`}>{finalScore}%</span>
              <span className="text-xs text-muted">{score}/{prepared.length} benar</span>
            </div>
          </div>
          <h3 className="text-2xl font-bold">
            <span aria-hidden="true">{tier.emoji}</span> {tier.title}
          </h3>
          <p className="text-muted mt-1">{tier.msg}</p>
          {isNewBest ? (
            <p className="chip bg-accent/15 text-accent mt-3">★ Skor terbaik baru!</p>
          ) : (
            <p className="text-xs text-muted mt-3">Skor terbaikmu: {bestBefore}%</p>
          )}
        </div>

        {wrong.length > 0 && (
          <div className="mt-8">
            <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-muted">Yang perlu diulang</h4>
            <ul className="space-y-2">
              {wrong.map((a, i) => (
                <li key={i} className="rounded-xl border border-line bg-surface-2/50 p-4">
                  <p className="font-japanese font-medium">{a.question.question}</p>
                  <p className="text-sm mt-1.5">
                    <span className="text-danger line-through font-japanese">{a.question.options[a.selected]}</span>
                    <span className="mx-2 text-muted">→</span>
                    <span className="text-success font-semibold font-japanese">{a.question.options[a.question.correctIndex]}</span>
                  </p>
                  {a.question.explanation && <p className="text-sm text-muted mt-1">{a.question.explanation}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          {nextHref && (
            <a href={nextHref} className="btn-primary">
              {nextTitle ? `Lanjut: ${nextTitle}` : 'Materi berikutnya'} <span aria-hidden="true">→</span>
            </a>
          )}
          <button onClick={handleRestart} className="btn-ghost">↺ Ulangi quiz</button>
        </div>
      </div>
    );
  }

  const progressPct = ((current + (checked ? 1 : 0)) / prepared.length) * 100;

  return (
    <div ref={rootRef} className="card p-5 sm:p-7 scroll-mt-32" onKeyDown={handleKeyDown}>
      <div className="flex justify-between items-center mb-3 text-sm">
        <span className="font-semibold">
          Soal {current + 1} <span className="text-muted font-normal">dari {prepared.length}</span>
        </span>
        <span className="text-muted">
          Benar: <span className="font-semibold text-success">{score}</span>
        </span>
      </div>
      <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
      </div>

      <h3 key={`q-${current}-${attempt}`} className="text-xl sm:text-2xl font-semibold mb-6 font-japanese animate-fade-up">
        {question.question}
      </h3>

      <div className="grid gap-3" role="radiogroup" aria-label="Pilihan jawaban">
        {question.options.map((option, i) => {
          const isSel = selected === i;
          const isAns = i === question.correctIndex;
          let style = 'border-line hover:border-primary/50 hover:bg-primary/5';
          let letterStyle = 'bg-surface-2 text-muted';
          if (checked && isAns) {
            style = 'border-success bg-success/10';
            letterStyle = 'bg-success text-white';
          } else if (checked && isSel) {
            style = 'border-danger bg-danger/10 animate-shake';
            letterStyle = 'bg-danger text-white';
          } else if (checked) {
            style = 'border-line opacity-60';
          } else if (isSel) {
            style = 'border-primary bg-primary/10';
            letterStyle = 'bg-primary text-white';
          }
          return (
            <button
              key={i}
              data-option={i}
              role="radio"
              aria-checked={isSel}
              onClick={() => handleSelect(i)}
              disabled={checked}
              className={`w-full flex items-center gap-3 text-left p-3.5 sm:p-4 rounded-xl border-2 transition-all font-japanese text-lg disabled:cursor-default ${style}`}
            >
              <span className={`grid place-items-center w-8 h-8 shrink-0 rounded-lg text-sm font-bold font-body transition-colors ${letterStyle}`}>
                {checked && isAns ? '✓' : checked && isSel ? '✗' : LETTERS[i]}
              </span>
              <span className="flex-1">{option}</span>
            </button>
          );
        })}
      </div>

      {checked && (
        <div
          role="status"
          className={`mt-5 p-4 rounded-xl border animate-fade-up ${
            isCorrect ? 'bg-success/10 border-success/30' : 'bg-danger/10 border-danger/30'
          }`}
        >
          <p className={`font-bold ${isCorrect ? 'text-success' : 'text-danger'}`}>
            {isCorrect ? '✓ Benar! Hebat!' : '✗ Kurang tepat'}
          </p>
          {!isCorrect && (
            <p className="text-sm mt-1">
              Jawaban benar: <span className="font-semibold font-japanese">{question.options[question.correctIndex]}</span>
            </p>
          )}
          {question.explanation && <p className="mt-1 text-sm text-muted">{question.explanation}</p>}
        </div>
      )}

      {checked ? (
        <button ref={nextBtnRef} onClick={handleNext} className="btn-primary w-full mt-6">
          {isLast ? 'Lihat hasil' : 'Lanjut'} <span aria-hidden="true">→</span>
        </button>
      ) : (
        <button onClick={handleCheck} disabled={selected === null} className="btn-secondary w-full mt-6">
          Periksa jawaban
        </button>
      )}

      <p className="hidden md:flex items-center justify-center gap-3 text-xs text-muted mt-4">
        <span><kbd className="kbd">1</kbd>–<kbd className="kbd">{question.options.length}</kbd> pilih</span>
        <span><kbd className="kbd">Enter</kbd> periksa / lanjut</span>
      </p>
    </div>
  );
}
