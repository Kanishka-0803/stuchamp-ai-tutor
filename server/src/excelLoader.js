import XLSX from "xlsx";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function loadQuestionsFromExcel() {
  const filePath = path.join(__dirname, "../data/stuintel_questions.xlsx");
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  return rawRows.map((row, index) => ({
    question_id: String(row.question_id || `Q${index + 1}`).trim(),
    discipline: String(row.discipline || "Information Technology").trim(),
    subject: String(row.subject || "General").trim(),
    topic: String(row.topic || "General").trim(),
    difficulty: String(row.difficulty || "Beginner").trim(),
    question_text: String(row.question_text || "").trim(),
    options: {
      A: String(row.option_a || "").trim(),
      B: String(row.option_b || "").trim(),
      C: String(row.option_c || "").trim(),
      D: String(row.option_d || "").trim(),
    },
    correct_option: String(row.correct_option || "").trim().toUpperCase(),
  }));
}