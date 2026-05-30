import { anthropic } from "@/lib/anthropic";
import type { ExamBoard, Subject } from "@/types";

interface GeneratedExamQuestion {
  question: string;
  totalMarks: number;
  markScheme: {
    points: { description: string; marks: number }[];
    levelDescriptors?: { level: string; marks: string; description: string }[];
  };
}

export async function generateExamQuestion(
  subject: Subject,
  totalMarks: number,
  examBoard: ExamBoard,
  topic?: string,
  previousQuestions?: string[]
): Promise<GeneratedExamQuestion> {
  const commandWordGuidance =
    totalMarks <= 6
      ? 'Use command words like "Outline", "Describe", or "Explain".'
      : totalMarks <= 12
        ? 'Use command words like "Analyse", "Explain", or "Discuss".'
        : 'Use command words like "Evaluate", "To what extent", or "Assess".';

  const prompt = `Generate one A-level ${subject} exam question worth ${totalMarks} marks.
Exam board style: ${examBoard.toUpperCase()}.
${topic ? `Topic: ${topic}.` : "Choose an appropriate topic from the A-level syllabus."}

${commandWordGuidance}

The question should be realistic and match the style of actual ${examBoard.toUpperCase()} past papers.
${previousQuestions && previousQuestions.length > 0 ? `
IMPORTANT: The following questions have already been asked on this topic. Generate a DIFFERENT question that does not repeat or closely paraphrase any of these:
${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
` : ""}
Return ONLY valid JSON matching this exact schema:
{
  "question": "The full question text",
  "totalMarks": ${totalMarks},
  "markScheme": {
    "points": [
      { "description": "Key point or skill being assessed", "marks": 2 }
    ],
    "levelDescriptors": [
      { "level": "Level 3", "marks": "9-12", "description": "Thorough analysis with sustained evaluation..." }
    ]
  }
}

For questions worth 4-8 marks, use point-based marking (no level descriptors needed).
For questions worth 9+ marks, include both points and level descriptors.
Ensure the marks in the scheme sum to exactly ${totalMarks}.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
    system: `You are an experienced ${examBoard.toUpperCase()} A-level ${subject} examiner. Generate realistic exam questions with detailed mark schemes. Return ONLY valid JSON with no markdown formatting.`,
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleaned) as GeneratedExamQuestion;
}
