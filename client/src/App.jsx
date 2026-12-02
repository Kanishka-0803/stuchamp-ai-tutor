import React, { useState, useEffect } from "react";
import {
  Clock,
  Flame,
  Gem,
  Trophy,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  ArrowRight,
  BookOpen,
  Loader2,
} from "lucide-react";
import FeedbackPanel from "./components/FeedbackPanel";
import RemedialPractice from "./components/RemedialPractice";
import "./styles/aiFeedback.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);
  const [feedbackError, setFeedbackError] = useState("");

  const [timeLeft, setTimeLeft] = useState(60);
  const [xp, setXp] = useState(120);
  const [gems, setGems] = useState(15);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // 1. Fetch available subjects from Excel backend on load
  useEffect(() => {
    async function loadSubjects() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/subjects`);
        const data = await res.json();
        const list = data.subjects || [];
        setSubjects(list);
        if (list.length > 0) {
          setSelectedSubject(list[0].subject);
        } else {
          setLoadingQuiz(false);
        }
      } catch (err) {
        setLoadError(
          "Cannot connect to Stuintel backend on port 5001. Make sure server is running."
        );
        setLoadingQuiz(false);
      }
    }
    loadSubjects();
  }, []);

  // 2. Fetch MCQs whenever selectedSubject changes
  useEffect(() => {
    if (!selectedSubject) return;
    async function loadQuestions() {
      setLoadingQuiz(true);
      setLoadError("");
      try {
        const url = `${API_BASE_URL}/api/v1/quiz?subject=${encodeURIComponent(
          selectedSubject
        )}`;
        const res = await fetch(url);
        const data = await res.json();
        setQuestions(data.questions || []);
        setCurrentIndex(0);
        setSelectedOption(null);
        setIsSubmitted(false);
        setAiFeedback(null);
        setFeedbackError("");
        setTimeLeft(60);
        setScore(0);
        setQuizFinished(false);
      } catch (err) {
        setLoadError("Failed to load questions from Excel backend.");
      } finally {
        setLoadingQuiz(false);
      }
    }
    loadQuestions();
  }, [selectedSubject]);

  const currentQuestion = questions[currentIndex];
  const progressPercent =
    questions.length > 0
      ? ((currentIndex + (isSubmitted ? 1 : 0)) / questions.length) * 100
      : 0;

  // Countdown timer
  useEffect(() => {
    if (loadingQuiz || !currentQuestion || isSubmitted || quizFinished) return;
    if (timeLeft <= 0) {
      setIsSubmitted(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, quizFinished, loadingQuiz, currentQuestion]);

  // 3. Submit answer to Gemini AI backend
  const handleCheckAnswer = async () => {
    if (!selectedOption || !currentQuestion) return;
    setIsSubmitted(true);
    setLoadingFeedback(true);
    setFeedbackError("");
    setAiFeedback(null);

    if (selectedOption === currentQuestion.correct_option) {
      setScore((prev) => prev + 1);
      setXp((prev) => prev + 20);
      setGems((prev) => prev + 2);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/mcq-feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: currentQuestion.question_id,
          selected_option: selectedOption,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI feedback request failed");
      }
      setAiFeedback(data);
    } catch (err) {
      setFeedbackError(
        err.message || "Could not fetch Gemini AI explanation."
      );
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setAiFeedback(null);
      setFeedbackError("");
      setTimeLeft(60);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setAiFeedback(null);
    setFeedbackError("");
    setTimeLeft(60);
    setScore(0);
    setQuizFinished(false);
  };

  const optionEntries = currentQuestion?.options
    ? Object.entries(currentQuestion.options)
    : [];

  return (
    <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#FAF8F5] rounded-3xl shadow-2xl overflow-hidden border border-stone-200 flex flex-col min-h-[720px]">
        {/* Top Maroon Header */}
        <div className="bg-[#7A1C24] text-white px-6 pt-5 pb-6 rounded-b-3xl shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="bg-white/15 p-2 rounded-xl">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight leading-none">
                  StuChamp AI Tutor
                </h1>
                <span className="text-xs text-rose-200">
                  {selectedSubject || "Loading Curriculum..."}
                </span>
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

          {/* Subject Switcher Pills */}
          {subjects.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {subjects.map((sub) => {
                const active = sub.subject === selectedSubject;
                return (
                  <button
                    key={sub.subject}
                    onClick={() => setSelectedSubject(sub.subject)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-amber-400 text-[#4a0e14]"
                        : "bg-white/15 text-rose-100 hover:bg-white/25"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{sub.subject}</span>
                    <span className="opacity-75">({sub.total_questions})</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Progress Bar & Timer */}
          {!loadingQuiz && currentQuestion && !quizFinished && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-rose-100">
                <span>
                  Question {currentIndex + 1} of {questions.length} •{" "}
                  {currentQuestion.difficulty}
                </span>
                <span
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                    timeLeft <= 10
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-white/15 text-white"
                  }`}
                >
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
        {loadingQuiz ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-stone-500 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#7A1C24]" />
            <p className="text-sm font-medium">
              Loading questions from Stuintel question bank...
            </p>
          </div>
        ) : loadError ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-rose-700 gap-3">
            <XCircle className="w-10 h-10 text-rose-600" />
            <p className="font-semibold text-sm">{loadError}</p>
          </div>
        ) : quizFinished ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center shadow-inner">
              <Trophy className="w-10 h-10 text-[#7A1C24]" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-stone-800">
                Quiz Complete!
              </h2>
              <p className="text-sm text-stone-500 mt-1">
                Great session on {selectedSubject}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full pt-2">
              <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-400 font-medium">Score</p>
                <p className="text-lg font-extrabold text-[#7A1C24]">
                  {score}/{questions.length}
                </p>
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
        ) : currentQuestion ? (
          <div className="flex-1 flex flex-col justify-between p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#7A1C24] bg-rose-100 px-3 py-1 rounded-full">
                  {currentQuestion.topic}
                </span>
                <span className="text-xs font-mono text-stone-400">
                  {currentQuestion.question_id}
                </span>
              </div>

              <h2 className="text-lg font-bold text-stone-800 leading-snug">
                {currentQuestion.question_text}
              </h2>

              {/* Options */}
              <div className="space-y-3 pt-2">
                {optionEntries.map(([optId, optText]) => {
                  const isSelected = selectedOption === optId;
                  const isCorrect = optId === currentQuestion.correct_option;

                  let cardStyle =
                    "bg-white border-stone-200 text-stone-700 hover:border-[#7A1C24]/50";
                  if (isSubmitted) {
                    if (isCorrect) {
                      cardStyle =
                        "bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold";
                    } else if (isSelected && !isCorrect) {
                      cardStyle =
                        "bg-rose-50 border-rose-500 text-rose-900";
                    } else {
                      cardStyle =
                        "bg-white/60 border-stone-200 text-stone-400";
                    }
                  } else if (isSelected) {
                    cardStyle =
                      "bg-rose-50/80 border-[#7A1C24] text-[#7A1C24] font-semibold shadow-sm";
                  }

                  return (
                    <button
                      key={optId}
                      disabled={isSubmitted}
                      onClick={() => setSelectedOption(optId)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                            isSelected || (isSubmitted && isCorrect)
                              ? "bg-[#7A1C24] text-white"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {optId}
                        </span>
                        <span className="text-sm">{optText}</span>
                      </div>
                      {isSubmitted && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Loading Gemini AI Tutor */}
              {isSubmitted && loadingFeedback && (
                <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-900">
                  <Loader2 className="w-5 h-5 animate-spin text-amber-600 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> StuChamp AI Tutor is
                      analyzing your answer...
                    </p>
                    <p className="text-amber-700 mt-0.5">
                      Generating concept breakdown and targeted practice
                      questions.
                    </p>
                  </div>
                </div>
              )}

              {/* Feedback Error */}
              {isSubmitted && feedbackError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {feedbackError}
                </div>
              )}

              {/* Live Gemini AI Feedback + Remedial Practice Cards */}
              {isSubmitted && aiFeedback && (
                <>
                  <FeedbackPanel
                    feedback={aiFeedback}
                    studentOption={selectedOption}
                    correctOption={currentQuestion.correct_option}
                  />
                  <RemedialPractice
                    remedialMcqs={aiFeedback.remedial_mcqs}
                    questionId={currentQuestion.question_id}
                  />
                </>
              )}
            </div>

            {/* Bottom Action Button */}
            <div className="pt-6">
              {!isSubmitted ? (
                <button
                  onClick={handleCheckAnswer}
                  disabled={!selectedOption}
                  className={`w-full py-3.5 px-6 rounded-2xl font-bold text-sm transition shadow-md ${
                    selectedOption
                      ? "bg-[#7A1C24] hover:bg-[#61151C] text-white cursor-pointer"
                      : "bg-stone-200 text-stone-400 cursor-not-allowed"
                  }`}
                >
                  Check Answer with AI Tutor
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={loadingFeedback}
                  className="w-full py-3.5 px-6 bg-[#7A1C24] hover:bg-[#61151C] text-white font-bold text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {currentIndex + 1 < questions.length
                      ? "Next Question"
                      : "View Results"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}