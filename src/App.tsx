import { useState, useEffect } from "react";
import Header from "./components/Header.tsx";
import { type Quiz } from "@/lib/types.ts";
import { createEmptyQuiz } from "./lib/questionSetManager.ts";
import Dashboard from "./components/Dashboard.tsx";
import QuizActive from "./components/QuizActive.tsx";
import { loadQuestions } from "./lib/questionSetManager.ts";
import { Route, Routes, useNavigate, Navigate } from "react-router-dom";
import EditQuiz from "./components/EditQuiz.tsx";
import { Toaster } from "./components/ui/toast.tsx";
import FileFormat from "./components/FileFormat.tsx";
import Footer from "./components/Footer.tsx";
import QuizReview from "./components/QuizReview.tsx";

export function App() {
  const navigate = useNavigate();
  const [quizes, setQuizes] = useState<Quiz[]>(loadQuestions());

  const [activeQuiz, setActiveQuiz] = useState<{
    quiz: Quiz;
    order: number[];
    sessionId: number;
  } | null>(null);

  const [editedQuiz, setEditedQuiz] = useState<Quiz>();
  const [reviewedQuizId, setReviewedQuizId] = useState<string | null>(null);
  const reviewedQuiz = quizes.find((q) => q.id === reviewedQuizId) ?? null;
  useEffect(() => {
    localStorage.setItem("setsOfQuestions", JSON.stringify(quizes));
  }, [quizes]);

  const handleToggleFavourite = (
    setName: string,
    questionOriginalIndex: number,
  ) => {
    setQuizes((prevSets) =>
      prevSets.map((set) => {
        if (set.name === setName) {
          const newQuestions = [...set.questions];
          newQuestions[questionOriginalIndex] = {
            ...newQuestions[questionOriginalIndex],
            is_favourite: !newQuestions[questionOriginalIndex].is_favourite,
          };

          const updatedSet = { ...set, questions: newQuestions };
          setActiveQuiz((prev) =>
            prev ? { ...prev, quiz: updatedSet } : null,
          );

          return updatedSet;
        }
        return set;
      }),
    );
  };

  const handleStartQuiz = (quiz: Quiz, order: number[]) => {
    setActiveQuiz({ quiz, order, sessionId: Date.now() });
    navigate("/quiz");
  };

  const handleCloseQuiz = () => {
    setActiveQuiz(null);
    navigate("/");
  };

  const handleEditQuiz = (quiz: Quiz) => {
    setEditedQuiz(quiz);
    navigate("/edit");
  };

  const handleReviewQuiz = (quiz: Quiz) => {
    setReviewedQuizId(quiz.id);
    navigate("/review");
  };
  const handleSaveQuiz = (updatedQuiz: Quiz) => {
    setQuizes((prevSets) => {
      const exists = prevSets.some((set) => set.id === updatedQuiz.id);

      if (exists) {
        return prevSets.map((set) =>
          set.id === updatedQuiz.id ? updatedQuiz : set,
        );
      } else {
        return [...prevSets, updatedQuiz];
      }
    });
  };
  const handleCreateQuiz = () => {
    setEditedQuiz(createEmptyQuiz());
    navigate("/edit");
  };

  const handleDeleteQuiz = (deletedQuiz: Quiz) => {
    setQuizes((prevSets) =>
      prevSets.filter((set) => set.id !== deletedQuiz.id),
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div className="mx-auto max-w-[1200px] w-full mt-5 sm:mt-10 px-4 flex flex-col gap-6 flex-1 mb-8">
        <Header
          onHandleCloseQuiz={handleCloseQuiz}
          isQuizActive={Boolean(activeQuiz)}
        />
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                entries={quizes}
                onStartQuiz={handleStartQuiz}
                onReviewQuiz={handleReviewQuiz}
                onEditQuiz={(quiz) => {
                  handleEditQuiz(quiz);
                }}
                onHandleImport={(newSet) =>
                  setQuizes((prev) => [...prev, newSet])
                }
                onHandleCreate={handleCreateQuiz}
                onHandleDelete={(quiz) => handleDeleteQuiz(quiz)}
              />
            }
          />
          <Route
            path="/edit"
            element={
              editedQuiz ? (
                <EditQuiz quiz={editedQuiz} onSave={(q) => handleSaveQuiz(q)} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/quiz"
            element={
              activeQuiz ? (
                <QuizActive
                  key={activeQuiz.sessionId}
                  quiz={activeQuiz.quiz}
                  order={activeQuiz.order}
                  onClose={handleCloseQuiz}
                  onToggleFavourite={(originalIndex) =>
                    handleToggleFavourite(activeQuiz.quiz.name, originalIndex)
                  }
                  repeatIncorrect={handleStartQuiz}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route path="/fileformat" element={<FileFormat />} />
          <Route
            path="/review"
            element={
              reviewedQuiz ? (
                <QuizReview
                  quiz={reviewedQuiz}
                  onClose={() => navigate("/")}
                  onToggleFavourite={(originalIndex) =>
                    handleToggleFavourite(reviewedQuiz.name, originalIndex)
                  }
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route path="*" element={<div>Error: page not found (404)</div>} />
        </Routes>
      </div>
      <Footer />
      <Toaster />
    </div>
  );
}

export default App;
