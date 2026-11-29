import { useState, useEffect } from 'react';
import type { QuizQuestion } from '../types';
import { saveQuizScore, markLessonComplete } from '../utils/storage';

interface QuizProps {
  questions: QuizQuestion[];
  lessonSlug: string;
}

interface PreparedQuestion {
  question: string;
  explanation?: string;
  options: string[];
  correctIndex: number;
}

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
    const options = shuffle(
      q.options.map((text, index) => ({ text, correct: index === q.answer }))
    );
    return {
      question: q.question,
      explanation: q.explanation,
      options: options.map((o) => o.text),
      correctIndex: options.findIndex((o) => o.correct)
    };
  });
}

export default function Quiz({ questions, lessonSlug }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [prepared, setPrepared] = useState<PreparedQuestion[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setPrepared(prepareQuestions(questions));
  }, [questions, attempt]);

  const question = prepared[current];
  const isCorrect = selected !== null && question && selected === question.correctIndex;

  const handleSelect = (index: number) => {
    if (showResult) return;
    setSelected(index);
  };

  const handleSubmit = () => {
    if (selected === null || !question) return;

    const correct = selected === question.correctIndex;
    if (correct) setScore((s) => s + 1);
    setShowResult(true);

    setTimeout(() => {
      setShowResult(false);
      setSelected(null);
      if (current < prepared.length - 1) {
        setCurrent((c) => c + 1);
      } else {
        const finalScore = Math.round(((score + (correct ? 1 : 0)) / prepared.length) * 100);
        saveQuizScore(lessonSlug, finalScore);
        markLessonComplete(lessonSlug);
        setCompleted(true);
      }
    }, 1500);
  };

  const handleRestart = () => {
    setCurrent(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setCompleted(false);
    setAttempt((a) => a + 1);
  };

  if (prepared.length === 0) return null;

  if (completed) {
    const finalScore = Math.round((score / prepared.length) * 100);
    return (
      <div className="bg-white rounded-xl p-8 shadow-lg text-center">
        <div className="text-6xl mb-4">
          {finalScore >= 80 ? '🎉' : finalScore >= 60 ? '👍' : '💪'}
        </div>
        <h3 className="text-2xl font-bold mb-2">Quiz Selesai!</h3>
        <p className="text-4xl font-bold text-primary mb-4">{finalScore}%</p>
        <p className="text-gray-600 mb-6">
          {finalScore >= 80
            ? 'Luar biasa! Kamu sudah menguasai materi ini!'
            : finalScore >= 60
            ? 'Bagus! Terus berlatih untuk hasil yang lebih baik!'
            : 'Jangan menyerah! Coba pelajari materi lagi dan ulangi quiz.'}
        </p>
        <button
          onClick={handleRestart}
          className="bg-secondary text-white px-6 py-3 rounded-lg font-medium hover:bg-secondary/80 transition-colors"
        >
          Ulangi Quiz (acak ulang)
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-gray-500">
          Pertanyaan {current + 1} dari {prepared.length}
        </span>
        <div className="flex gap-1">
          {prepared.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i < current ? 'bg-secondary' : i === current ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <h3 className="text-xl font-medium mb-6 font-japanese">{question.question}</h3>

      <div className="space-y-3">
        {question.options.map((option, i) => (
          <button
            key={i}
            onClick={() => handleSelect(i)}
            disabled={showResult}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all font-japanese text-lg ${
              showResult
                ? i === question.correctIndex
                  ? 'border-green-500 bg-green-50'
                  : selected === i
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200'
                : selected === i
                ? 'border-primary bg-primary/10'
                : 'border-gray-200 hover:border-primary/50'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {showResult && (
        <div className={`mt-4 p-4 rounded-lg ${isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          <p className="font-medium">{isCorrect ? '✓ Benar!' : '✗ Kurang tepat'}</p>
          {question.explanation && <p className="mt-1 text-sm">{question.explanation}</p>}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={selected === null || showResult}
        className={`mt-6 w-full py-3 rounded-lg font-medium transition-colors ${
          selected === null || showResult
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-primary text-white hover:bg-primary/90'
        }`}
      >
        {current < prepared.length - 1 ? 'Selanjutnya' : 'Selesai'}
      </button>
    </div>
  );
}
