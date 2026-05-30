import { anthropic } from "@/lib/anthropic";
import { aiQuizResponseSchema } from "@/lib/validators";
import type { QuizType, Subject } from "@/types";

export async function generateQuizQuestions(
  subject: Subject,
  quizType: QuizType,
  count: number,
  topic?: string,
  previousQuestions?: string[]
) {
  const typeInstructions = {
    multiple_choice:
      'For each question, provide exactly 4 options in the "options" array, including the correct answer. The correct answer must be one of the options.',
    true_false:
      'Each question should be a statement. The correctAnswer must be exactly "True" or "False".',
    one_word:
      "Each question should have a one-word or very short phrase (max 3 words) answer. Answers should be unambiguous.",
  };

  const prompt = `Generate exactly ${count} ${quizType.replace("_", " ")} questions for A-level ${subject}.
${topic ? `Focus on the topic: ${topic}.` : "Cover a range of topics from the A-level syllabus."}

${typeInstructions[quizType]}

Each question must have a clear, detailed explanation of why the answer is correct (2-3 sentences).
${previousQuestions && previousQuestions.length > 0 ? `
IMPORTANT: The following questions have already been asked on this topic. Generate DIFFERENT questions that do not repeat or closely paraphrase any of these:
${previousQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n")}
` : ""}
Return ONLY valid JSON matching this exact schema, with no other text:
{
  "questions": [
    {
      "question": "string",
      "correctAnswer": "string",
      ${quizType === "multiple_choice" ? '"options": ["string", "string", "string", "string"],' : ""}
      "explanation": "string"
    }
  ]
}`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    system:
      "You are an expert A-level exam question writer for UK students. Generate high-quality, curriculum-aligned questions. Return ONLY valid JSON with no markdown formatting or code blocks.",
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Try to parse, stripping any markdown code blocks if present
  const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(cleaned);
  const validated = aiQuizResponseSchema.parse(parsed);

  return validated.questions;
}
