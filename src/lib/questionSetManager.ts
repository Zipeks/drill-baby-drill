import type { Question, Quiz, Answer, FileType } from "./types.tsx";
import { genUniqueId } from "./utils.ts";

export function loadQuestions(): Quiz[] {
  const saved = localStorage.getItem("setsOfQuestions");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Error while reading localStorage", error);
      return [];
    }
  }
  return [];
}

export function parseImportedFile(content: string, filename: string): Quiz {
  if (filename.endsWith(".json")) {
    try {
      const parsed = JSON.parse(content);
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error("Incorrect JSON format.");
      }
      return parsed as Quiz;
    } catch {
      throw new Error("Error while reading JSON.");
    }
  }
  const lines = content.split(/\r?\n/);
  const questions: Question[] = [];

  let currentDesc = "";
  let currentAnswers: Answer[] = [];
  let currentUsesPrefixes = false;
  let inCodeBlock = false;

  const pushCurrentQuestion = () => {
    if (currentDesc.trim() && currentAnswers.length > 0) {
      questions.push({
        description: currentDesc.trim(),
        answers: currentAnswers,
        stats: { times_shown: 0, times_wrong: 0 },
        is_favourite: false,
      });
    }
    currentDesc = "";
    currentAnswers = [];
    currentUsesPrefixes = false;
    inCodeBlock = false;
  };

  const extractAnswerText = (rawLine: string, lineHasPrefix: boolean) => {
    let text = rawLine.replace(/^>>>\s*/, "");
    if (lineHasPrefix) {
      text = text.replace(/^[A-Z][.)]\s*/i, "");
    }
    return text.trim();
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (currentAnswers.length === 0 && line.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      currentDesc = currentDesc ? currentDesc + "\n" + line : line;
      continue;
    }

    if (inCodeBlock) {
      currentDesc = currentDesc + "\n" + rawLine;
      continue;
    }

    if (!line) {
      pushCurrentQuestion();
      continue;
    }

    const isCorrect = line.startsWith(">>>");
    const hasPrefix = /^(?:>>>)?\s*(?:[A-Z]\)|[A-Z]\.(?:\s|$))/i.test(line);

    if (currentAnswers.length === 0) {
      if (isCorrect || hasPrefix) {
        currentUsesPrefixes = hasPrefix;
        currentAnswers.push({
          text: extractAnswerText(line, hasPrefix),
          is_correct: isCorrect,
        });
      } else {
        currentDesc = currentDesc ? currentDesc + "\n" + line : line;
      }
    } else if (currentUsesPrefixes) {
      if (hasPrefix || isCorrect) {
        currentAnswers.push({
          text: extractAnswerText(line, hasPrefix),
          is_correct: isCorrect,
        });
      } else {
        pushCurrentQuestion();
        currentDesc = line;
      }
    } else {
      currentAnswers.push({
        text: extractAnswerText(line, hasPrefix),
        is_correct: isCorrect,
      });
    }
  }

  pushCurrentQuestion();
  const hasMultipleCorrect = questions.some(
    (q) => q.answers.filter((a) => a.is_correct).length > 1,
  );

  return {
    id: genUniqueId(),
    name: filename.replace(/\.[^/.]+$/, ""),
    type: hasMultipleCorrect ? "MULTIPLE_CHOICE" : "SINGLE_CHOICE",
    questions: questions,
  };
}
export function exportQuiz(quiz: Quiz, fileType: FileType) {
  if (fileType === "JSON") {
    const data = JSON.stringify(quiz);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${quiz.name}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  } else {
    const data = quiz.questions
      .map((question) => {
        const answersText = question.answers
          .map(
            (ans, index) =>
              `${ans.is_correct ? ">>>" : ""}${String.fromCharCode(65 + index)}) ${ans.text}`,
          )
          .join("\n");
        return `${question.description}\n${answersText}`;
      })
      .join("\n\n");
    const blob = new Blob([data], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${quiz.name}_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
  }
}

export const createEmptyAnswer = (text = "", is_correct = false): Answer => ({
  text,
  is_correct,
});

export const createEmptyQuestion = (): Question => ({
  description: "",
  answers: [createEmptyAnswer("", true), createEmptyAnswer("", false)],
  stats: {
    times_shown: 0,
    times_wrong: 0,
  },
  is_favourite: false,
});

export const createEmptyQuiz = (name = "New Quiz"): Quiz => ({
  id: crypto.randomUUID(),
  type: "SINGLE_CHOICE",
  name: name,
  questions: [createEmptyQuestion()],
});
