import { anthropic } from "@/lib/anthropic";
import { aiExamFeedbackSchema } from "@/lib/validators";
import type { ExamFeedback } from "@/types";

export async function markExamAnswer(
  subject: string,
  question: string,
  markScheme: string,
  totalMarks: number,
  studentAnswer: string
): Promise<ExamFeedback> {
  const prompt = `Mark the following A-level ${subject} student answer against the provided mark scheme.
Be fair but rigorous. Follow the mark scheme closely.

QUESTION:
${question}

TOTAL MARKS AVAILABLE: ${totalMarks}

MARK SCHEME:
${markScheme}

STUDENT ANSWER:
---
${studentAnswer}
---

Return ONLY valid JSON matching this exact schema:
{
  "marksAwarded": <number>,
  "totalMarks": ${totalMarks},
  "breakdown": [
    {
      "criterion": "What was being assessed",
      "marksGiven": <number>,
      "marksAvailable": <number>,
      "comment": "Specific feedback on this criterion"
    }
  ],
  "strengths": ["Specific things the student did well"],
  "improvements": ["Specific, actionable advice to gain more marks"],
  "modelParagraph": "An improved version of the student's weakest section, demonstrating better technique"
}

Guidelines:
- Be specific in feedback, referencing the student's actual words
- Improvements should be actionable and reference the mark scheme
- The model paragraph should demonstrate the level needed for full marks
- marksAwarded must not exceed ${totalMarks}`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
    system: `You are an experienced A-level ${subject} examiner providing detailed, constructive feedback to help students improve. Return ONLY valid JSON with no markdown formatting.`,
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(cleaned);
  return aiExamFeedbackSchema.parse(parsed);
}
