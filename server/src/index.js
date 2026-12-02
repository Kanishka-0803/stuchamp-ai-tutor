import "dotenv/config";
import express from "express";
import cors from "cors";
import { loadQuestionsFromExcel } from "./excelLoader.js";
import { generateQuizFeedback } from "./geminiService.js";

const app = express();
app.use(cors());
app.use(express.json());

let questionBank = [];
const correctAnswerCache = new Map();

try {
  questionBank = loadQuestionsFromExcel();
  console.log(`Loaded ${questionBank.length} questions from Excel.`);
} catch (err) {
  console.error("Excel load error:", err.message);
}

app.get("/api/v1/subjects", (req, res) => {
  const subjectMap = {};
  questionBank.forEach((q) => {
    if (!subjectMap[q.subject]) {
      subjectMap[q.subject] = {
        discipline: q.discipline,
        subject: q.subject,
        topics: new Set(),
        total_questions: 0,
      };
    }
    subjectMap[q.subject].topics.add(q.topic);
    subjectMap[q.subject].total_questions += 1;
  });

  const formatted = Object.values(subjectMap).map((item) => ({
    ...item,
    topics: Array.from(item.topics),
  }));
  res.json({ subjects: formatted });
});

app.get("/api/v1/quiz", (req, res) => {
  const { subject, topic } = req.query;
  let filtered = questionBank;
  if (subject) {
    filtered = filtered.filter(
      (q) => q.subject.toLowerCase() === subject.toLowerCase()
    );
  }
  if (topic) {
    filtered = filtered.filter(
      (q) => q.topic.toLowerCase() === topic.toLowerCase()
    );
  }
  res.json({ count: filtered.length, questions: filtered });
});

app.post("/api/v1/mcq-feedback", async (req, res) => {
  try {
    const { question_id, selected_option } = req.body;
    if (!question_id || !selected_option) {
      return res
        .status(400)
        .json({ error: "question_id and selected_option are required." });
    }

    const question = questionBank.find(
      (q) => q.question_id.toLowerCase() === String(question_id).trim().toLowerCase()
    );
    if (!question) {
      return res.status(404).json({ error: `Question ${question_id} not found.` });
    }

    const studentOption = String(selected_option).trim().toUpperCase();
    const isCorrect = studentOption === question.correct_option;

    // Serve cached response immediately if the student answered correctly
    if (isCorrect && correctAnswerCache.has(question.question_id)) {
      return res.json({
        question_id: question.question_id,
        is_correct: true,
        correct_option: question.correct_option,
        cached: true,
        ...correctAnswerCache.get(question.question_id),
      });
    }

    const aiFeedback = await generateQuizFeedback({
      subject: question.subject,
      unit: question.topic,
      question_text: question.question_text,
      options: question.options,
      correct_option: question.correct_option,
      student_option: studentOption,
    });

    if (isCorrect) {
      correctAnswerCache.set(question.question_id, aiFeedback);
    }

    res.json({
      question_id: question.question_id,
      is_correct: isCorrect,
      correct_option: question.correct_option,
      cached: false,
      ...aiFeedback,
    });
  } catch (err) {
    console.error("Feedback endpoint error:", err);
    res.status(500).json({ error: "Failed to generate AI tutor feedback." });
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Stuintel Backend running on http://localhost:${PORT}`);
});