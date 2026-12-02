import { useState } from "react";
import "../styles/aiFeedback.css";

export default function FeedbackPanel({ feedback, studentOption, correctOption }) {
  const [showAllOptions, setShowAllOptions] = useState(true);

  if (!feedback) return null;

  const {
    is_correct,
    concept_summary,
    why_chosen_option_result,
    option_breakdown
  } = feedback;

  return (
    <div className={`feedback-panel ${is_correct ? "feedback-correct" : "feedback-wrong"}`}>
      <div className="feedback-banner">
        <span className="feedback-status-badge">
          {is_correct ? "✓ Correct Answer!" : `✕ Incorrect (You chose ${studentOption}, Correct: ${correctOption})`}
        </span>
      </div>

      <div className="feedback-block">
        <h4>{is_correct ? "Why Your Answer Works" : "Misconception Check"}</h4>
        <p>{why_chosen_option_result}</p>
      </div>

      <div className="feedback-block concept-box">
        <h4>Key Concept Summary</h4>
        <p>{concept_summary}</p>
      </div>

      {option_breakdown && (
        <div className="feedback-block">
          <button
            type="button"
            className="toggle-breakdown-btn"
            onClick={() => setShowAllOptions((prev) => !prev)}
          >
            {showAllOptions ? "Hide Option-by-Option Breakdown ▲" : "Show Option-by-Option Breakdown ▼"}
          </button>

          {showAllOptions && (
            <div className="breakdown-list">
              {["A", "B", "C", "D"].map((key) => {
                const isRightOpt = key === correctOption;
                const isWrongPick = !is_correct && key === studentOption;
                let rowClass = "breakdown-item";
                if (isRightOpt) rowClass += " breakdown-right";
                else if (isWrongPick) rowClass += " breakdown-wrong";

                return (
                  <div key={key} className={rowClass}>
                    <strong>Option {key}:</strong> <span>{option_breakdown[key]}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}