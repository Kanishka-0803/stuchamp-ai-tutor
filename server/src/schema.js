import { Type } from "@google/genai";

export const feedbackResponseSchema = {
  type: Type.OBJECT,
  properties: {
    is_correct: { type: Type.BOOLEAN },
    concept_summary: {
      type: Type.STRING,
      description: "Clear 2-3 sentence explanation of the core syllabus concept."
    },
    why_chosen_option_result: {
      type: Type.STRING,
      description: "Why the student's selected option is right, or the exact misconception behind why it is wrong."
    },
    option_breakdown: {
      type: Type.OBJECT,
      properties: {
        A: { type: Type.STRING },
        B: { type: Type.STRING },
        C: { type: Type.STRING },
        D: { type: Type.STRING }
      },
      required: ["A", "B", "C", "D"]
    },
    remedial_mcqs: {
      type: Type.ARRAY,
      description: "Empty array if student answered correctly. If wrong, generate 3 to 4 progressive MCQs targeting the missed concept.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Exam-Level"] },
          question_text: { type: Type.STRING },
          options: {
            type: Type.OBJECT,
            properties: {
              A: { type: Type.STRING },
              B: { type: Type.STRING },
              C: { type: Type.STRING },
              D: { type: Type.STRING }
            },
            required: ["A", "B", "C", "D"]
          },
          correct_option: { type: Type.STRING, enum: ["A", "B", "C", "D"] },
          explanation: { type: Type.STRING }
        },
        required: ["id", "difficulty", "question_text", "options", "correct_option", "explanation"]
      }
    }
  },
  required: [
    "is_correct",
    "concept_summary",
    "why_chosen_option_result",
    "option_breakdown",
    "remedial_mcqs"
  ]
};