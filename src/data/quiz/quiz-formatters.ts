import type { QuizFormatType, QuizQuestionData } from "./quiz-types.ts";

export function formatYaml(q: QuizQuestionData): string {
  return `question: "${q.question.replace(/"/g, '\\"')}"
answers:
  - "${q.answers[0]?.replace(/"/g, '\\"') || ""}"
  - "${q.answers[1]?.replace(/"/g, '\\"') || ""}"
  - "${q.answers[2]?.replace(/"/g, '\\"') || ""}"
  - "${q.answers[3]?.replace(/"/g, '\\"') || ""}"
correctIndex: ${q.correctIndex}
explanation: "${q.explanation.replace(/"/g, '\\"')}"`;
}

export function formatMarkdown(q: QuizQuestionData): string {
  return `# Question
${q.question}

## Answers
- [${q.correctIndex === 0 ? "x" : " "}] ${q.answers[0] || ""}
- [${q.correctIndex === 1 ? "x" : " "}] ${q.answers[1] || ""}
- [${q.correctIndex === 2 ? "x" : " "}] ${q.answers[2] || ""}
- [${q.correctIndex === 3 ? "x" : " "}] ${q.answers[3] || ""}

## Explanation
${q.explanation}`;
}

export function formatQuestion(
  q: QuizQuestionData,
  format: QuizFormatType,
): string {
  if (format === "json") {
    return JSON.stringify(q, null, 2);
  }
  if (format === "yaml") {
    return formatYaml(q);
  }
  return formatMarkdown(q);
}

export function validateQuestion(q: QuizQuestionData): ReadonlyArray<string> {
  const errs: Array<string> = [];
  if (!q.question.trim()) {
    errs.push("Question text is required.");
  }
  if (!q.answers || q.answers.length !== 4) {
    errs.push(
      `Exactly 4 answers are required (currently ${q.answers?.length || 0}).`,
    );
  } else {
    q.answers.forEach((ans, i) => {
      if (!ans.trim()) {
        errs.push(`Answer ${String.fromCharCode(65 + i)} cannot be empty.`);
      }
    });
  }
  if (q.correctIndex < 0 || q.correctIndex > 3) {
    errs.push("One answer must be marked as correct.");
  }
  if (!q.explanation.trim()) {
    errs.push("Explanation is required.");
  }
  return errs;
}

export function parseText(text: string): {
  readonly data: QuizQuestionData | null;
  readonly errors: ReadonlyArray<string>;
  readonly format: QuizFormatType;
} {
  const trimmedText = text.trim();

  // 1. JSON Detection
  if (trimmedText.startsWith("{") || trimmedText.startsWith("[")) {
    try {
      const obj = JSON.parse(trimmedText) as Record<string, unknown>;
      const question = (obj.question ?? "").toString();
      const answers = Array.isArray(obj.answers)
        ? obj.answers.map((a: unknown) => (a ?? "").toString())
        : [];
      let correctIndex = -1;
      if (typeof obj.correctIndex === "number") {
        correctIndex = obj.correctIndex;
      } else if (typeof obj.correctAnswer === "string" && answers.length > 0) {
        correctIndex = answers.indexOf(obj.correctAnswer);
      }
      const explanation = (obj.explanation ?? "").toString();

      const qObj: QuizQuestionData = {
        question,
        answers,
        correctIndex,
        explanation,
      };
      return {
        data: qObj,
        errors: validateQuestion(qObj),
        format: "json",
      };
    } catch (e: unknown) {
      return {
        data: null,
        errors: [
          "Invalid JSON format: " +
            (e instanceof Error ? e.message : String(e)),
        ],
        format: "json",
      };
    }
  }

  // 2. YAML Detection
  if (trimmedText.includes("question:") && trimmedText.includes("answers:")) {
    try {
      const lines = text.split("\n");
      let question = "";
      const answers: Array<string> = [];
      let correctIndex = -1;
      let explanation = "";
      let currentSection = "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;

        if (trimmed.startsWith("question:")) {
          question = trimmed
            .substring("question:".length)
            .trim()
            .replace(/^['"]|['"]$/g, "");
          currentSection = "question";
        } else if (trimmed.startsWith("answers:")) {
          currentSection = "answers";
        } else if (trimmed.startsWith("correctIndex:")) {
          correctIndex = parseInt(
            trimmed.substring("correctIndex:".length).trim(),
            10,
          );
          currentSection = "correctIndex";
        } else if (trimmed.startsWith("explanation:")) {
          explanation = trimmed
            .substring("explanation:".length)
            .trim()
            .replace(/^['"]|['"]$/g, "");
          currentSection = "explanation";
        } else if (trimmed.startsWith("-") && currentSection === "answers") {
          const ans = trimmed
            .substring(1)
            .trim()
            .replace(/^['"]|['"]$/g, "");
          answers.push(ans);
        } else {
          if (currentSection === "question") {
            question += " " + trimmed.replace(/^['"]|['"]$/g, "");
          } else if (currentSection === "explanation") {
            explanation += " " + trimmed.replace(/^['"]|['"]$/g, "");
          }
        }
      }

      const qObj: QuizQuestionData = {
        question,
        answers,
        correctIndex,
        explanation,
      };
      return {
        data: qObj,
        errors: validateQuestion(qObj),
        format: "yaml",
      };
    } catch (e: unknown) {
      return {
        data: null,
        errors: [
          "Invalid YAML format: " +
            (e instanceof Error ? e.message : String(e)),
        ],
        format: "yaml",
      };
    }
  }

  // 3. Fallback to Markdown
  try {
    const lines = text.split("\n");
    let currentSec = "";
    const qLines: Array<string> = [];
    const eLines: Array<string> = [];
    const answers: Array<string> = [];
    let correctIndex = -1;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.toLowerCase().startsWith("# question")) {
        currentSec = "question";
        continue;
      } else if (
        trimmed.toLowerCase().startsWith("## answers") ||
        trimmed.toLowerCase().startsWith("# answers")
      ) {
        currentSec = "answers";
        continue;
      } else if (
        trimmed.toLowerCase().startsWith("## explanation") ||
        trimmed.toLowerCase().startsWith("# explanation")
      ) {
        currentSec = "explanation";
        continue;
      }

      if (currentSec === "question") {
        if (trimmed !== "") qLines.push(trimmed);
      } else if (currentSec === "explanation") {
        if (trimmed !== "") eLines.push(trimmed);
      } else if (currentSec === "answers") {
        const match = trimmed.match(/^[-*]\s*\[\s*([xX\s]?)\s*\]\s*(.*)$/);
        if (match) {
          const isCorrect = match[1].toLowerCase() === "x";
          const ansText = match[2].trim();
          if (isCorrect) {
            correctIndex = answers.length;
          }
          answers.push(ansText);
        } else if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          answers.push(trimmed.substring(1).trim());
        }
      }
    }

    const question = qLines.join("\n").trim();
    const explanation = eLines.join("\n").trim();

    const qObj: QuizQuestionData = {
      question,
      answers,
      correctIndex,
      explanation,
    };
    return {
      data: qObj,
      errors: validateQuestion(qObj),
      format: "markdown",
    };
  } catch (e: unknown) {
    return {
      data: null,
      errors: [
        "Invalid Markdown format: " +
          (e instanceof Error ? e.message : String(e)),
      ],
      format: "markdown",
    };
  }
}
