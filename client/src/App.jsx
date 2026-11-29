import React, { useState, useEffect } from 'react';
import { Clock, Flame, Gem, Trophy, CheckCircle2, XCircle, Sparkles, RotateCcw, ArrowRight } from 'lucide-react';
import { MOCK_QUESTIONS, MOCK_AI_FEEDBACK } from './data/mockQuiz';

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [xp, setXp] = useState(120);
  const [gems, setGems] = useState(15);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = MOCK_QUESTIONS[currentIndex];
  const progressPercent = ((currentIndex + (isSubmitted ? 1 : 0)) / MOCK_QUESTIONS.length) * 100;

  useEffect(() => {
    if (isSubmitted || quizFinished) return;
    if (timeLeft <= 0) {
      setIsSubmitted(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, quizFinished]);

  const handleCheckAnswer = () => {
    if (!selectedOption) return;
    setIsSubmitted(true);
    if (selectedOption === currentQuestion.correctOption) {
      setScore((prev) => prev + 1);
      setXp((prev) => prev + currentQuestion.xpReward);
      setGems((prev) => prev + 2);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < MOCK_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setTimeLeft(60);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setTimeLeft(60);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF8F5] rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col min-h-[720px]">
        {/* Top Maroon Header */}
        <div className="bg-[#7A1C24] text-white px-5 pt-5 pb-6 rounded-b-3xl shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="bg-white/15 p-2 rounded-xl">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none">StuChamp</h1>
                <span className="text-xs text-rose-200">{currentQuestion.subject}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1 bg-black/25 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
                <span>{xp} XP</span>
              </div>
              <div className="flex items-center gap-1 bg-black/25 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Gem className="w-4 h-4 text-sky-300 fill-sky-300" />
                <span>{gems}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar & Timer */}
          {!quizFinished && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-rose-100">
                <span>Question {currentIndex + 1} of {MOCK_QUESTIONS.length}</span>
                <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${timeLeft <= 10 ? 'bg-red-500 text-white animate-pulse' : 'bg-white/15 text-white'}`}>
                  <Clock className="w-3.5 h-3.5" />
                  00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                </span>
              </div>
              <div className="w-full h-2.5 bg-black/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Body Content */}
        {quizFinished ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center shadow-inner">
              <Trophy className="w-10 h-10 text-[#7A1C24]" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-stone-800">Quiz Complete!</h2>
              <p className="text-sm text-stone-500 mt-1">Great session on {currentQuestion.subject}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full pt-2">
              <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-400 font-medium">Score</p>
                <p className="text-lg font-extrabold text-[#7A1C24]">{score}/{MOCK_QUESTIONS.length}</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-400 font-medium">Total XP</p>
                <p className="text-lg font-extrabold text-orange-500">{xp}</p>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-400 font-medium">Gems</p>
                <p className="text-lg font-extrabold text-sky-500">{gems}</p>
              </div>
            </div>

            <button
              onClick={handleRestart}
              className="w-full mt-4 py-3.5 px-6 bg-[#7A1C24] hover:bg-[#61151C] text-white font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Practice Again
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between p-5">
            <div className="space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#7A1C24] bg-rose-100 px-3 py-1 rounded-full">
                {currentQuestion.topic}
              </span>
              <h2 className="text-lg font-bold text-stone-800 leading-snug">
                {currentQuestion.question}
              </h2>

              {/* Options */}
              <div className="space-y-3 pt-2">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isCorrect = opt.id === currentQuestion.correctOption;

                  let cardStyle = "bg-white border-stone-200 text-stone-700 hover:border-[#7A1C24]/50";
                  if (isSubmitted) {
                    if (isCorrect) {
                      cardStyle = "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold";
                    } else if (isSelected && !isCorrect) {
                      cardStyle = "bg-rose-50 border-rose-500 text-rose-900";
                    } else {
                      cardStyle = "bg-white/60 border-stone-200 text-stone-400";
                    }
                  } else if (isSelected) {
                    cardStyle = "bg-rose-50/80 border-[#7A1C24] text-[#7A1C24] font-semibold shadow-sm";
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isSubmitted}
                      onClick={() => setSelectedOption(opt.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold ${isSelected || (isSubmitted && isCorrect) ? 'bg-[#7A1C24] text-white' : 'bg-stone-100 text-stone-600'}`}>
                          {opt.id}
                        </span>
                        <span className="text-sm">{opt.text}</span>
                      </div>
                      {isSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* AI Tutor Feedback Box */}
              {isSubmitted && (
                <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-stone-800 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>StuChamp AI Tutor</span>
                  </div>
                  <p className="text-xs leading-relaxed text-stone-700">
                    {selectedOption === currentQuestion.correctOption
                      ? MOCK_AI_FEEDBACK.B
                      : MOCK_AI_FEEDBACK.default}
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Action Button */}
            <div className="pt-4">
              {!isSubmitted ? (
                <button
                  onClick={handleCheckAnswer}
                  disabled={!selectedOption}
                  className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm transition shadow-md ${
                    selectedOption
                      ? 'bg-[#7A1C24] hover:bg-[#61151C] text-white cursor-pointer'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  Check Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full py-3.5 px-6 bg-[#7A1C24] hover:bg-[#61151C] text-white font-bold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <span>{currentIndex + 1 < MOCK_QUESTIONS.length ? 'Next Question' : 'View Results'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}