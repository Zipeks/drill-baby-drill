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
  selectedAnswers: string[];
  onAnswerToggle: (answerText: string) => void;
  isAnswered: boolean;
}

export default function Question({
  question,
  selectedAnswers,
  onAnswerToggle,
  isAnswered,
}: QuestionProps) {
  const { description, answers } = question;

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
                "flex items-center justify-between gap-3 border p-3.5 rounded-xl transition-all select-none text-sm font-medium",

                !isAnswered && [
                  "cursor-pointer hover:bg-muted/60",
                  isChecked
                    ? "border-primary bg-primary/10 ring-2 ring-primary shadow-sm"
                    : "border-border bg-card",
                ],

                isAnswered && [
                  "cursor-default pointer-events-none",
                  answer.is_correct &&
                    isChecked &&
                    "bg-green-500/25 border-green-600 ring-2 ring-green-600 text-green-800 dark:text-green-300 font-semibold shadow-sm",
                  answer.is_correct &&
                    !isChecked &&
                    "bg-green-500/10 border-green-600/80 border-dashed text-green-800 dark:text-green-300 font-semibold",
                  !answer.is_correct &&
                    isChecked &&
                    "bg-red-500/20 border-red-600 ring-2 ring-red-600/70 text-red-800 dark:text-red-300 opacity-85",
                  !answer.is_correct &&
                    !isChecked &&
                    "opacity-50 border-border bg-muted/20",
                ],
              )}
              onClick={() => !isAnswered && onAnswerToggle(answer.text)}
            >
              <MarkdownContent
                content={answer.text}
                inline
                className={cn(
                  isAnswered && !answer.is_correct && isChecked && "line-through",
                )}
              />
              {isAnswered && isChecked && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                    answer.is_correct
                      ? "bg-green-600/20 text-green-800 dark:text-green-200"
                      : "bg-red-600/20 text-red-800 dark:text-red-200",
                  )}
                >
                  {answer.is_correct ? (
                    <IconCheck className="size-3.5" />
                  ) : (
                    <IconX className="size-3.5" />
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
