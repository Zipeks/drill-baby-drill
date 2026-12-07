import type { Question as QuestionType, Answer } from "@/lib/types";
import {
  Field,
  FieldGroup,
  FieldSet,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { IconCheck, IconX } from "@tabler/icons-react";
import MarkdownContent from "./MarkdownContent";
interface QuestionProps {
  question: QuestionType;
  selectedAnswers?: string[];
  onAnswerToggle?: (answerText: string) => void;
  isAnswered?: boolean;
  mode?: "quiz" | "review";
}

export default function Question({
  question,
  selectedAnswers = [],
  onAnswerToggle,
  isAnswered = false,
  mode = "quiz",
}: QuestionProps) {
  const { description, answers } = question;
  const isReview = mode === "review";

  return (
    <FieldSet className="min-w-0">
      <div className="w-full min-w-0">
        <MarkdownContent content={description} />
      </div>

      <FieldGroup className="gap-2.5">
        {answers.map((answer: Answer, index) => {
          const isChecked = selectedAnswers.includes(answer.text);

          return (
            <Field
              key={index}
              orientation="horizontal"
              className={cn(
                "flex items-center justify-between gap-3 border p-3.5 rounded-xl transition-colors text-sm font-medium",
                !isReview && "select-none",

                isReview && [
                  "cursor-default",
                  answer.is_correct
                    ? "bg-green-500/20 border-green-600 text-green-800 dark:text-green-300"
                    : "opacity-50 border-border bg-muted/20",
                ],

                !isReview &&
                  !isAnswered && [
                    "cursor-pointer hover:bg-muted/60",
                    isChecked
                      ? "border-primary bg-primary/10 ring-2 ring-primary shadow-sm"
                      : "border-border bg-card",
                  ],

                !isReview &&
                  isAnswered && [
                    "cursor-default pointer-events-none",
                    answer.is_correct &&
                      isChecked &&
                      "bg-green-500/25 border-green-600 ring-2 ring-green-600 text-green-800 dark:text-green-300 shadow-sm",
                    answer.is_correct &&
                      !isChecked &&
                      "bg-green-500/10 border-green-600/80 border-dashed text-green-800 dark:text-green-300",
                    !answer.is_correct &&
                      isChecked &&
                      "bg-red-500/20 border-red-600 ring-2 ring-red-600/70 text-red-800 dark:text-red-300 opacity-85",
                    !answer.is_correct &&
                      !isChecked &&
                      "opacity-50 border-border bg-muted/20",
                  ],
              )}
              onClick={() =>
                !isReview && !isAnswered && onAnswerToggle?.(answer.text)
              }
            >
              <MarkdownContent
                content={answer.text}
                inline
                className={cn(
                  !isReview &&
                    isAnswered &&
                    !answer.is_correct &&
                    isChecked &&
                    "line-through",
                )}
              />
              {isReview ? (
                answer.is_correct && (
                  <IconCheck
                    aria-label="Correct answer"
                    className="size-4 shrink-0 text-green-600 dark:text-green-400"
                  />
                )
              ) : (
                <span
                  aria-hidden={!isAnswered || !isChecked}
                  className={cn(
                    "inline-flex items-center gap-1 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                    isAnswered && isChecked
                      ? answer.is_correct
                        ? "bg-green-600/20 text-green-800 dark:text-green-200"
                        : "bg-red-600/20 text-red-800 dark:text-red-200"
                      : "invisible",
                  )}
                >
                  {isAnswered && !answer.is_correct ? (
                    <IconX className="size-3.5" />
                  ) : (
                    <IconCheck className="size-3.5" />
                  )}
                  Selected
                </span>
              )}
            </Field>
          );
        })}
      </FieldGroup>
    </FieldSet>
  );
}
