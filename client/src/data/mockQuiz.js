export const MOCK_QUESTIONS = [
  {
    id: 1,
    subject: "Computer Science",
    topic: "Data Structures",
    question: "Which data structure uses LIFO (Last In, First Out) ordering?",
    options: [
      { id: "A", text: "Queue" },
      { id: "B", text: "Stack" },
      { id: "C", text: "Linked List" },
      { id: "D", text: "Binary Tree" }
    ],
    correctOption: "B",
    xpReward: 20
  },
  {
    id: 2,
    subject: "Computer Science",
    topic: "Algorithms",
    question: "What is the worst-case time complexity of Binary Search on a sorted array?",
    options: [
      { id: "A", text: "O(n)" },
      { id: "B", text: "O(n log n)" },
      { id: "C", text: "O(log n)" },
      { id: "D", text: "O(1)" }
    ],
    correctOption: "C",
    xpReward: 20
  },
  {
    id: 3,
    subject: "Computer Science",
    topic: "Networking",
    question: "Which protocol is used to securely transfer web pages over the internet?",
    options: [
      { id: "A", text: "FTP" },
      { id: "B", text: "HTTP" },
      { id: "C", text: "SMTP" },
      { id: "D", text: "HTTPS" }
    ],
    correctOption: "D",
    xpReward: 20
  }
];

export const MOCK_AI_FEEDBACK = {
  B: "Spot on! A Stack pushes and pops elements from the top, following Last In, First Out (LIFO).",
  default: "Not quite! Remember that a Stack works like a pile of plates—the last one placed on top is the first one removed (LIFO)."
};