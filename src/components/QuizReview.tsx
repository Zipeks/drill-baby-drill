import { useState } from "react";
import type { Quiz } from "@/lib/types";
import Question from "./Question";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconArrowLeft, IconStar, IconStarFilled } from "@tabler/icons-react";

interface Props {
  quiz: Quiz;
  onClose: () => void;
  onToggleFavourite: (originalIndex: number) => void;
}

export default function QuizReview({
  quiz,
  onClose,
  onToggleFavourite,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const favouritesCount = quiz.questions.filter((q) => q.is_favourite).length;

  const filteredQuestions = quiz.questions
    .map((question, originalIndex) => ({ question, originalIndex }))
    .filter(({ question }) => {
      if (onlyFavourites && !question.is_favourite) return false;
      if (!normalizedQuery) return true;

      return (
        question.description.toLowerCase().includes(normalizedQuery) ||
        question.answers.some((answer) =>
          answer.text.toLowerCase().includes(normalizedQuery),
        )
      );
    });

  const isFiltered = onlyFavourites || normalizedQuery.length > 0;

  return (
    <div className="flex flex-col gap-6 w-full max-w-[600px] mx-auto mt-3 sm:mt-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">{quiz.name}</h2>
          <p className="text-sm text-muted-foreground">
            {isFiltered
              ? `Review · ${filteredQuestions.length} of ${quiz.questions.length} questions`
              : `Review · ${quiz.questions.length} questions`}
          </p>
        </div>
        <Button variant="outline" onClick={onClose}>
          <IconArrowLeft />
          Back
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="search"
          placeholder="Search questions or answers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <Button
          type="button"
          variant={onlyFavourites ? "default" : "outline"}
          onClick={() => setOnlyFavourites((prev) => !prev)}
        >
          <IconStar />
          Favourites ({favouritesCount})
        </Button>
      </div>

      <div className="flex flex-col gap-6">
        {filteredQuestions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No matching questions.
          </p>
        ) : (
          filteredQuestions.map(({ question, originalIndex }) => (
            <div
              key={originalIndex}
              className="flex flex-col gap-4 p-6 border rounded-lg w-full"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  Question {originalIndex + 1} out of {quiz.questions.length}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-muted-foreground"
                  onClick={() => onToggleFavourite(originalIndex)}
                  aria-label="Toggle favourite"
                >
                  {question.is_favourite ? <IconStarFilled /> : <IconStar />}
                </Button>
              </div>
              <Question question={question} mode="review" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
