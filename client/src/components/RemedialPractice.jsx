import { useState, useEffect } from "react";
import "../styles/aiFeedback.css";

export default function RemedialPractice({ remedialMcqs, questionId }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useEffect(() => {
    setSelectedAnswers({});
  }, [questionId]);

  if (!remedialMcqs || remedialMcqs.length === 0) return null;

  const handleSelect = (mcqKey, optionKey) => {
    if (selectedAnswers[mcqKey]) return;
    setSelectedAnswers((prev) => ({ ...prev, [mcqKey]: optionKey }));
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = remedialMcqs.reduce((acc, item, idx) => {
    const key = item.id || `rem_${idx}`;
    return selectedAnswers[key] === item.correct_option ? acc + 1 : acc;
  }, 0);

  return (
    <div className="remedial-section">
      <div className="remedial-top-bar">
        <div>
          <h3>Targeted Practice Questions (Master This Concept)</h3>
          <p className="remedial-subtitle">
            Complete these {remedialMcqs.length} AI-generated questions before moving on:
          </p>
        </div>
        <div className="remedial-score-pill">
          Mastery: <strong>{correctCount} / {remedialMcqs.length}</strong> ({answeredCount} attempted)
        </div>
      </div>

      {remedialMcqs.map((item, idx) => {
        const mcqKey = item.id || `rem_${idx}`;
        const chosen = selectedAnswers[mcqKey];
        const isAnswered = Boolean(chosen);
        const isCorrect = chosen === item.correct_option;
        const diffSlug = (item.difficulty || "easy").toLowerCase().replace(/[^a-z]/g, "");

        return (
          <div key={mcqKey} className="remedial-card">
            <div className="remedial-header">
              <span className="remedial-num">Practice Q{idx + 1}</span>
              <span className={`diff-badge diff-${diffSlug}`}>{item.difficulty}</span>
            </div>

            <p className="remedial-question">{item.question_text}</p>

            <div className="remedial-options">
              {Object.entries(item.options).map(([optKey, text]) => {
                let btnClass = "remedial-opt-btn";
                if (isAnswered) {
                  if (optKey === item.correct_option) btnClass += " opt-correct";
                  else if (optKey === chosen) btnClass += " opt-wrong";
                }

                return (
                  <button
                    key={optKey}
                    type="button"
                    className={btnClass}
                    onClick={() => handleSelect(mcqKey, optKey)}
                    disabled={isAnswered}
                  >
                    <strong>{optKey}.</strong> {text}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className={`remedial-explanation ${isCorrect ? "exp-ok" : "exp-warn"}`}>
                <strong>
                  {isCorrect ? "✓ Spot on!" : `✕ Not quite — Correct Option is ${item.correct_option}`}
                </strong>
                <p>{item.explanation}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}