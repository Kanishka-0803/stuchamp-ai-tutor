import dns from "node:dns";
// dns.setDefaultResultOrder("ipv4first");

import { GoogleGenAI } from "@google/genai";
import { feedbackResponseSchema } from "./schema.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateQuizFeedback({
  subject,
  unit,
  question_text,
  options,
  correct_option,
  student_option
}) {
  const isCorrect = student_option === correct_option;

  const systemInstruction = `
You are an expert Indian college engineering/science professor and tutor.
Evaluate the student's MCQ attempt strictly within the given Subject and Syllabus Unit.
Rules:
1. Keep explanations clear, exam-oriented, and concise.
2. If the student answered CORRECTLY:
   - Explain why the correct option is right and briefly clarify why the other 3 options are incorrect.
   - Return an empty array [] for "remedial_mcqs".
3. If the student answered WRONGLY:
   - Pinpoint the exact misconception behind their chosen option.
   - Explain the underlying concept clearly.
   - Generate 3 to 4 fresh, progressive MCQs (Easy -> Medium -> Exam-Level) testing the SAME concept so the student can practice interactively right away.
   - Ensure each generated MCQ has 4 distinct options (A, B, C, D) and one unambiguous correct answer.
`;

  const userPrompt = `
Subject: ${subject}
Syllabus Unit: ${unit}
Question: ${question_text}
Options:
A: ${options.A}
B: ${options.B}
C: ${options.C}
D: ${options.D}

Correct Option: ${correct_option}
Student Selected Option: ${student_option}
Status: ${isCorrect ? "CORRECT" : "WRONG"}
`;

  const response = await ai.models.generateContent({
    model: process.env.MODEL_NAME || "gemini-3.5-flash-lite",
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.3,
      responseMimeType: "application/json",
      responseSchema: feedbackResponseSchema,
      abortSignal: AbortSignal.timeout(90000)
    }
  });

  return JSON.parse(response.text);
}