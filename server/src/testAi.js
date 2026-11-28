import "dotenv/config";
import { generateQuizFeedback } from "./geminiService.js";

const sample = await generateQuizFeedback({
  subject: "Computer Programming",
  unit: "Object-Oriented Programming",
  question_text: "What is method overloading?",
  options: {
    A: "Deleting unused methods",
    B: "Redefining a class",
    C: "Defining multiple methods with the same name but different parameters",
    D: "Hiding all methods"
  },
  correct_option: "C",
  student_option: "B"
});

console.log(JSON.stringify(sample, null, 2));