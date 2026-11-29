import { useState, useEffect } from 'react';
import type { QuizQuestion } from '../types';
import { saveQuizScore, markLessonComplete } from '../utils/storage';

interface QuizProps {
  questions: QuizQuestion[];
  lessonSlug: string;
}

export default function Quiz({ questions, lessonSlug }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [shuffledQuestions, setShuffledQuestions] = useState<QuizQuestion[]>([]);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const shuffled = [...questions].sort(() => Math.random() - 0.5).map(q => ({
      ...q,
      options: [...q.options].sort(() => Math.random() - 0.5),
      answer: q.options.indexOf(q.options.sort(() => Math.random() - 0.5)[q.answer])
    }));
    setShuffledQuestions(questions.map(q => ({
      ...q,
      options: [...q.options].sort(() => Math.random() - 0.5)
    })));
    setAnswers(new Array(questions.length).fill(null));
  }, [questions]);

  const handleSelect = (index: number) => {
    if (showResult) return;
    setSelected(index);
  };

  const handleNext = () => {
    if (selected === null) return;

    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);

    if (shuffledQuestions[current].options[selected] === shuffledQuestions[current].options[shuffledQuestions[current].answer]) {
      setScore(score + 1);
    }

    setSelected(null);
    setShowResult(true);

    setTimeout(() => {
      setShowResult(false);
      if (current < shuffledQuestions.length - 1) {
        setCurrent(current + 1);
      } else {
        setCompleted(true);
        const finalScore = Math.round(((newAnswers.filter((a, i) =>
          shuffledQuestions[i] && shuffledQuestions[i].options[a!] === shuffledQuestions[i].options[shuffledQuestions[i].answer]
        ).length) / shuffledQuestions.length) * 100);
        saveQuizScore(lessonSlug, finalScore);
        markLessonComplete(lessonSlug);
      }
    }, 1500);
  };

  const handleRestart = () => {
    setCurrent(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setAnswers(new Array(questions.length).fill(null));
    setCompleted(false);
  };

  if (shuffledQuestions.length === 0) return null;

  if (completed) {
    const finalScore = Math.round((score / shuffledQuestions.length) * 100);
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
          Ulangi Quiz
        </button>
      </div>
    );
  }

  const question = shuffledQuestions[current];
  const isCorrect = selected !== null && question.options[selected] === question.options[question.answer];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm text-gray-500">
          Pertanyaan {current + 1} dari {shuffledQuestions.length}
        </span>
        <div className="flex gap-1">
          {shuffledQuestions.map((_, i) => (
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
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              showResult
                ? i === question.answer
                  ? 'border-green-500 bg-green-50'
                  : selected === i
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-200'
                : selected === i
                ? 'border-primary bg-primary/10'
                : 'border-gray-200 hover:border-primary/50'
            }`}
          >
            <span className="font-japanese text-lg">{option}</span>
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
        onClick={handleNext}
        disabled={selected === null || showResult}
        className={`mt-6 w-full py-3 rounded-lg font-medium transition-colors ${
          selected === null || showResult
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-primary text-white hover:bg-primary/90'
        }`}
      >
        {current < shuffledQuestions.length - 1 ? 'Selanjutnya' : 'Selesai'}
      </button>
    </div>
  );
}
