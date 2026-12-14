"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { apiFetch, ensureCsrfToken } from "@/lib/api";
import type { Quiz } from "@/types/dashboard";
import { Toast } from "@/components/shared/toast";

type QuizQuestion = {
   id: number;
   questionText: string;
   options: Array<{ id: number; optionText: string; isCorrect: boolean }>;
   selectedOptionId?: number | null;
   answer?: { selectedOptionId: number; isCorrect: boolean } | null;
};

type FullQuiz = Quiz & { questions: QuizQuestion[] };

export function QuizView({
   quizzes,
   setDeleteTarget,
}: {
   quizzes: Quiz[];
   setDeleteTarget: (
      target: { id: number; type: "conversation" | "quiz" } | null,
   ) => void;
}) {
   const searchParams = useSearchParams();
   const router = useRouter();
   const pathname = usePathname();

   const [activeQuiz, setActiveQuiz] = useState<FullQuiz | null>(null);
   const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
   const [selectedAnswers, setSelectedAnswers] = useState<
      Record<number, number>
   >({});
   const [loading, setLoading] = useState(false);
   const [submissionResult, setSubmissionResult] = useState<FullQuiz | null>(
      null,
   );
   const [isProcessing, setIsProcessing] = useState(false);
   const [toast, setToast] = useState<string | null>(null);
   const [topicFilter, setTopicFilter] = useState("");
   const [difficultyFilter, setDifficultyFilter] = useState<
      "all" | "easy" | "medium" | "hard"
   >("all");
   const [difficultyDropdownOpen, setDifficultyDropdownOpen] = useState(false);

   // New Quiz Form State
   const [showCreateForm, setShowCreateForm] = useState(false);
   const [topic, setTopic] = useState("");
   const [questionCount, setQuestionCount] = useState(5);
   const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">(
      "medium",
   );
   const [isRandomizing, setIsRandomizing] = useState(false);

   const randomizeTopic = async () => {
      setIsRandomizing(true);
      try {
         const data = await apiFetch<{ topics: string[] }>(
            "/quizzes/topics/random",
         );
         const topics = data.topics;
         setTopic(topics[Math.floor(Math.random() * topics.length)]);
      } catch (error) {
         console.error("Failed to fetch random topics:", error);
         // Fallback
         const fallback = [
            "Quantum Physics",
            "World History",
            "Calculus",
            "JavaScript Closures",
            "Photosynthesis",
            "Macroeconomics",
            "Web Development",
            "Artificial Intelligence",
            "Organic Chemistry",
            "Art History",
         ];
         setTopic(fallback[Math.floor(Math.random() * fallback.length)]);
      } finally {
         setIsRandomizing(false);
      }
   };

   // Auto-dismiss toast
   useEffect(() => {
      if (toast) {
         const timer = setTimeout(() => setToast(null), 3000);
         return () => clearTimeout(timer);
      }
   }, [toast]);

   useEffect(() => {
      const topicParam = searchParams.get("topic");
      const quizIdParam = searchParams.get("quizId");

      console.log("DEBUG QuizView useEffect:", { topicParam, quizIdParam });

      if (quizIdParam) {
         loadQuiz(parseInt(quizIdParam));
      } else if (topicParam) {
         setTopic(topicParam);
         setShowCreateForm(true);
         setLoading(false);
      } else {
         setLoading(false);
      }
   }, [searchParams]);

   // Listen for quiz deletion event to reset active state
   useEffect(() => {
      const handleQuizDeleted = () => {
         setActiveQuiz(null);
      };
      window.addEventListener("quizDeleted", handleQuizDeleted);
      return () => window.removeEventListener("quizDeleted", handleQuizDeleted);
   }, []);

   const createQuiz = async () => {
      if (!topic.trim()) {
         setToast("Please enter a topic for the quiz.");
         return;
      }
      if (isProcessing) return;
      setIsProcessing(true);
      setLoading(true);
      await ensureCsrfToken();
      const data = await apiFetch<{ quiz: FullQuiz }>("/quizzes", {
         method: "POST",
         body: JSON.stringify({ quizTopic: topic, questionCount, difficulty }),
      });
      window.dispatchEvent(new Event("refreshSidebar"));
      setShowCreateForm(false);
      setActiveQuiz(data.quiz);
      setTopic("");
      setQuestionCount(5);
      setDifficulty("medium");
      setLoading(false);
      setIsProcessing(false);
      router.push(`${pathname}?view=quiz&quizId=${data.quiz.id}`);
   };

   const loadQuiz = async (quizId: number) => {
      if (isProcessing) return;
      setIsProcessing(true);
      setLoading(true);
      const data = await apiFetch<{ quiz: FullQuiz }>("/quizzes/" + quizId);
      setActiveQuiz(data.quiz);

      if (data.quiz.state === "COMPLETED") {
         setSubmissionResult(data.quiz);
         const initialAnswers: Record<number, number> = {};
         data.quiz.questions.forEach((q) => {
            if (q.selectedOptionId) {
               initialAnswers[q.id] = q.selectedOptionId;
            }
         });
         setSelectedAnswers(initialAnswers);
      } else {
         setSubmissionResult(null);
         setSelectedAnswers({});
      }

      setCurrentQuestionIdx(0);
      setLoading(false);
      setIsProcessing(false);
   };

   const retakeQuiz = async (quizId: number) => {
      if (isProcessing) {
         setToast("A quiz is already being processed...");
         return;
      }

      setIsProcessing(true);
      setLoading(true);
      setToast("Resetting quiz...");

      await ensureCsrfToken();
      try {
         const data = await apiFetch<{ quiz: FullQuiz }>(
            `/quizzes/${quizId}/reset`,
            {
               method: "POST",
            },
         );
         window.dispatchEvent(new Event("refreshSidebar"));
         setActiveQuiz(data.quiz);
         setLoading(false);
         setIsProcessing(false);
         setToast("Quiz reset");
         router.push(`${pathname}?view=quiz&quizId=${data.quiz.id}`);
      } catch (error) {
         setIsProcessing(false);
         setLoading(false);
         setToast("Failed to reset quiz. Please try again.");
      }
   };

   const deleteQuiz = async (quizId: number) => {
      setDeleteTarget({ id: quizId, type: "quiz" });
   };

   const handleOptionClick = (questionId: number, optionId: number) => {
      if (submissionResult) return;
      setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
   };

   const submitQuiz = async () => {
      if (!activeQuiz || isProcessing) return;

      const unansweredCount =
         activeQuiz.questions.length - Object.keys(selectedAnswers).length;
      if (unansweredCount > 0) {
         setToast(
            `Please answer ${unansweredCount} more question${unansweredCount === 1 ? "" : "s"}.`,
         );
         return;
      }

      setIsProcessing(true);
      const answers = Object.entries(selectedAnswers).map(([qId, oId]) => ({
         quizQuestionId: parseInt(qId),
         selectedOptionId: oId,
      }));
      await ensureCsrfToken();
      try {
         const data = await apiFetch<{ quiz: FullQuiz }>(
            "/quizzes/" + activeQuiz.id + "/submit",
            {
               method: "POST",
               body: JSON.stringify({ answers }),
            },
         );
         setSubmissionResult(data.quiz);
         window.dispatchEvent(new Event("refreshSidebar"));
      } catch (error) {
         console.error("Quiz submission failed:", error);
      } finally {
         setIsProcessing(false);
      }
   };

   if (loading) return <div className="text-ink2 p-8">Loading</div>;

   if (!activeQuiz) {
      const pending = quizzes.filter((q) => q.state !== "COMPLETED");
      const completed = quizzes.filter((q) => q.state === "COMPLETED");

      if (showCreateForm) {
         return (
            <div className="max-w-2xl mx-auto py-4 sm:py-8 px-4 sm:px-0">
               {toast && (
                   <Toast message={toast} onClose={() => setToast(null)} />
               )}
               <h1 className="text-xl sm:text-2xl font-medium text-foreground mb-4 sm:mb-6">
                  Create New Quiz
               </h1>
               <div className="p-4 sm:p-8 rounded-2xl bg-surface border border-line space-y-5 sm:space-y-6">
                  <div className="relative flex gap-2">
                     <input
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="Topic"
                        className="flex-1 bg-surface p-3 sm:p-4 rounded-lg text-foreground border border-line2 focus:border-accent outline-none transition-colors text-sm sm:text-base"
                     />
                     <button
                        onClick={randomizeTopic}
                        disabled={isRandomizing}
                        className="px-3 sm:px-4 rounded-lg bg-press/50 text-accent hover:bg-press hover:text-accent transition-colors border border-line2 hover:border-accent cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                        title="Randomize Topic">
                        {isRandomizing ? (
                           <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                        ) : (
                           <svg
                              className="w-5 h-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth="2"
                                 d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                              />
                           </svg>
                        )}
                     </button>
                  </div>

                  {/* Questions Slider */}
                  <div className="space-y-2">
                     <div className="flex items-center justify-between">
                        <label className="block text-ink2 font-medium text-xs sm:text-xs">
                           Questions
                        </label>
                        <span className="text-accent font-medium text-xs">
                           {questionCount}
                        </span>
                     </div>
                     <input
                        type="range"
                        min="1"
                        max="10"
                        value={questionCount}
                        onChange={(e) =>
                           setQuestionCount(parseInt(e.target.value))
                        }
                        className="w-full h-1.5 bg-press rounded-lg appearance-none cursor-pointer accent-accent hover:accent-accent transition-colors block"
                     />
                  </div>

                  {/* Difficulty Checklist */}
                  <div className="space-y-2">
                     <span className="text-ink2 font-medium text-xs sm:text-xs">
                        Difficulty
                     </span>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(
                           ["easy", "medium", "hard"] as (
                              | "easy"
                              | "medium"
                              | "hard"
                           )[]
                        ).map((d) => {
                           // Color mapping
                           const colorStyles = {
                              easy:
                                 difficulty === d
                                    ? "bg-pos border-pos text-onaccent"
                                    : "bg-press border-line2 text-ink2 hover:border-pos/50",
                              medium:
                                 difficulty === d
                                    ? "bg-accentsoft border-accent text-accent"
                                    : "bg-press border-line2 text-ink2 hover:border-highlight",
                              hard:
                                 difficulty === d
                                    ? "bg-neg border-neg text-onaccent"
                                    : "bg-press border-line2 text-ink2 hover:border-neg/50",
                           };
                           return (
                              <button
                                 key={d}
                                 onClick={() => setDifficulty(d)}
                                 className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-colors border ${colorStyles[d]} cursor-pointer`}>
                                 {d}
                              </button>
                           );
                        })}
                     </div>
                  </div>

                  <div className="border-t border-line2 pt-4">
                     <div className="flex flex-col gap-3">
                        <button
                           onClick={createQuiz}
                           disabled={isProcessing}
                           className="w-full p-3.5 sm:p-4 rounded-lg bg-accentfill text-onaccent font-medium hover:bg-accentfill cursor-pointer text-sm sm:text-base">
                           Create Quiz
                        </button>
                        <button
                           onClick={() => {
                              setShowCreateForm(false);
                              router.replace(`${pathname}?view=quiz`);
                           }}
                           disabled={isProcessing}
                           className="w-full p-3.5 sm:p-4 rounded-lg bg-press text-ink2 font-medium hover:bg-press cursor-pointer text-sm sm:text-base">
                           Cancel
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         );
      }

      return (
         <div className="max-w-2xl mx-auto py-4 sm:py-8 space-y-8">
            <button
               onClick={() => setShowCreateForm(true)}
               className="w-full p-6 rounded-xl bg-accentfill text-onaccent font-medium text-lg hover:bg-accentfill transition-colors shadow-lg cursor-pointer">
               Create New Quiz +
            </button>
            <div>
               <h1 className="text-lg font-medium text-foreground mb-4">
                  Pending Quizzes
               </h1>
               <div className="space-y-3">
                  {pending.length === 0 && (
                     <p className="text-muted text-sm">
                        No pending quizzes.
                     </p>
                  )}
                  {pending.map((q) => (
                     <div
                        key={q.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl bg-surface dark:bg-surface border border-line2 dark:border-line2 text-foreground gap-4">
                        <span className="font-medium truncate">
                           {q.quizTopic}{" "}
                           <span className="text-xs text-muted">
                              ({q.difficulty})
                           </span>
                        </span>
                        <div className="flex gap-2 w-full sm:w-auto">
                           <button
                              onClick={() => loadQuiz(q.id)}
                              disabled={isProcessing}
                              className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-accentfill text-onaccent text-sm font-medium hover:bg-accentfill cursor-pointer">
                              Take Now
                           </button>
                           <button
                              onClick={() => deleteQuiz(q.id)}
                              disabled={isProcessing}
                              className="px-4 py-2 rounded-lg bg-neg/10 text-neg dark:text-neg text-sm font-medium hover:bg-neg/20 cursor-pointer">
                              Delete
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
            <div>
               <div className="flex flex-col gap-3 mb-4">
                  <h1 className="text-lg font-medium text-foreground">
                     Completed Quizzes
                  </h1>
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                     <input
                        placeholder="Filter topics"
                        value={topicFilter}
                        onChange={(e) => setTopicFilter(e.target.value)}
                        className="flex-1 w-full bg-raised dark:bg-raised px-4 py-2.5 rounded-lg text-sm text-foreground border border-line2 dark:border-line2 focus:ring-2 focus:ring-accent/20 outline-none transition-colors"
                     />
                     {/* Custom dropdown — avoids native select overlapping cards on mobile */}
                     <div className="relative w-full sm:w-40">
                        <button
                           type="button"
                           onClick={() => setDifficultyDropdownOpen((o) => !o)}
                           className="w-full flex items-center justify-between bg-raised dark:bg-raised px-4 py-2.5 rounded-lg text-sm text-foreground border border-line2 dark:border-line2 focus:ring-2 focus:ring-accent/20 outline-none transition-colors cursor-pointer">
                           <span>
                              {difficultyFilter === "all"
                                 ? "All Difficulty"
                                 : difficultyFilter.charAt(0).toUpperCase() +
                                   difficultyFilter.slice(1)}
                           </span>
                           <svg
                              className={`h-4 w-4 text-ink2 transition-transform duration-200 ${difficultyDropdownOpen ? "rotate-180" : ""}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                 strokeLinecap="round"
                                 strokeLinejoin="round"
                                 strokeWidth="2"
                                 d="M19 9l-7 7-7-7"
                              />
                           </svg>
                        </button>
                        {difficultyDropdownOpen && (
                           <>
                              {/* Backdrop to close on outside click */}
                              <div
                                 className="fixed inset-0 z-10"
                                 onClick={() =>
                                    setDifficultyDropdownOpen(false)
                                 }
                              />
                              <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-surface dark:bg-raised border border-line2 dark:border-line2 rounded-lg shadow-lg overflow-hidden">
                                 {(
                                    ["all", "easy", "medium", "hard"] as const
                                 ).map((opt) => (
                                    <button
                                       key={opt}
                                       type="button"
                                       onClick={() => {
                                          setDifficultyFilter(opt);
                                          setDifficultyDropdownOpen(false);
                                       }}
                                       className={`w-full text-left px-4 py-2.5 text-sm transition-colors cursor-pointer
                                                        ${
                                                           difficultyFilter ===
                                                           opt
                                                              ? "bg-accentsoft text-accent dark:text-accent font-medium"
                                                              : "text-foreground hover:bg-raised dark:hover:bg-press/50"
                                                        }`}>
                                       {opt === "all"
                                          ? "All Difficulty"
                                          : opt.charAt(0).toUpperCase() +
                                            opt.slice(1)}
                                    </button>
                                 ))}
                              </div>
                           </>
                        )}
                     </div>
                  </div>
               </div>
               <div className="space-y-4">
                  {completed
                     .filter((q) =>
                        q.quizTopic
                           .toLowerCase()
                           .includes(topicFilter.toLowerCase()),
                     )
                     .filter(
                        (q) =>
                           difficultyFilter === "all" ||
                           q.difficulty === difficultyFilter,
                     ).length === 0 && (
                     <p className="text-muted text-sm ">
                        No matching completed quizzes found.
                     </p>
                  )}
                  {completed
                     .filter((q) =>
                        q.quizTopic
                           .toLowerCase()
                           .includes(topicFilter.toLowerCase()),
                     )
                     .filter(
                        (q) =>
                           difficultyFilter === "all" ||
                           q.difficulty === difficultyFilter,
                     )
                     .map((q) => (
                        <div
                           key={q.id}
                           className="bg-surface dark:bg-surface border border-line2 dark:border-line2 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between group transition-shadow hover:shadow-sm gap-4">
                           <div className="space-y-1 flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">
                                 {q.quizTopic}
                              </p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                                 <span
                                    className={`capitalize ${q.difficulty === "easy" ? "text-pos" : q.difficulty === "medium" ? "text-accent" : "text-neg"}`}>
                                    {q.difficulty}
                                 </span>
                                 <span>
                                    Score:{" "}
                                    <strong
                                       className={
                                          Number(q.score) >= 70
                                             ? "text-pos dark:text-pos"
                                             : "text-accent dark:text-accent"
                                       }>
                                       {q.score}%
                                    </strong>
                                 </span>
                                 <span>
                                    Completed:{" "}
                                    {new Date(q.updatedAt).toLocaleDateString()}
                                 </span>
                              </div>
                           </div>
                           <div className="flex flex-wrap gap-2">
                              <button
                                 onClick={() => loadQuiz(q.id)}
                                 disabled={isProcessing}
                                 className="flex-1 md:flex-initial px-4 py-2 rounded-lg bg-pos/10 text-pos dark:text-pos text-sm font-medium hover:bg-pos/20 transition-colors cursor-pointer">
                                 Review
                              </button>
                              <button
                                 onClick={() => retakeQuiz(q.id)}
                                 disabled={isProcessing}
                                 className="flex-1 md:flex-initial px-4 py-2 rounded-lg bg-raised dark:bg-raised text-foreground text-sm font-medium hover:bg-raised dark:hover:bg-press transition-colors cursor-pointer">
                                 Retake
                              </button>
                              <button
                                 onClick={() => deleteQuiz(q.id)}
                                 disabled={isProcessing}
                                 className="p-2 rounded-lg bg-neg/10 text-neg dark:text-neg text-sm font-medium hover:bg-neg/20 transition-colors cursor-pointer">
                                 <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24">
                                    <path
                                       strokeLinecap="round"
                                       strokeLinejoin="round"
                                       strokeWidth="2"
                                       d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                 </svg>
                              </button>
                           </div>
                        </div>
                     ))}
               </div>
            </div>
         </div>
      );
   }

   const quizToDisplay = submissionResult || activeQuiz;
   const question = quizToDisplay.questions[currentQuestionIdx];
   const totalQuestions = quizToDisplay.questions.length;
   const answeredCount = Object.keys(selectedAnswers).length;

   const handleBack = () => {
      setActiveQuiz(null);
      setShowCreateForm(false);
      router.replace(`${pathname}?view=quiz`);
   };

   return (
      <div className="max-w-2xl mx-auto py-4 sm:py-8">
         {toast && (
             <Toast message={toast} onClose={() => setToast(null)} />
         )}

         <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <button
               onClick={handleBack}
               disabled={isProcessing}
               className="text-muted hover:text-foreground cursor-pointer shrink-0">
               ← Back
            </button>
            <h1 className="text-lg sm:text-xl font-medium text-foreground truncate">
               {quizToDisplay.quizTopic}
            </h1>
            {submissionResult && (
               <span className="ml-auto text-base sm:text-lg font-medium text-accent dark:text-accent whitespace-nowrap">
                  {submissionResult.score}%
               </span>
            )}
         </div>

         {/* Question Navigation Dots */}
         <div className="mb-8 space-y-3 sm:space-y-4">
            <div className="flex justify-between text-xs font-medium text-ink2 px-1">
               <span>
                  Question {currentQuestionIdx + 1} of {totalQuestions}
               </span>
               {submissionResult ? (
                  <span>Review Mode</span>
               ) : (
                  <span>
                     {Math.round((answeredCount / totalQuestions) * 100)}%
                     Complete
                  </span>
               )}
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
               {quizToDisplay.questions.map((q, i) => {
                  const isCurrent = currentQuestionIdx === i;
                  let stateClasses =
                     "border-line2 bg-raised text-ink2";

                  if (submissionResult) {
                     const isCorrect = q.options.find(
                        (o) => o.id === selectedAnswers[q.id],
                     )?.isCorrect;
                     stateClasses = isCorrect
                        ? "border-pos/50 bg-pos/10 text-pos"
                        : "border-neg/50 bg-neg/10 text-neg";
                  } else if (selectedAnswers[q.id] !== undefined) {
                     stateClasses =
                        "border-accent bg-accentsoft text-accent";
                  }

                  return (
                     <button
                        key={q.id}
                        onClick={() => setCurrentQuestionIdx(i)}
                        className={`h-8 w-8 sm:h-10 sm:w-10 rounded-full text-xs sm:text-xs font-medium transition-colors duration-200 cursor-pointer border-2 ${
                           isCurrent
                              ? "border-accent bg-accentfill text-onaccent shadow-lg scale-105"
                              : stateClasses
                        }`}>
                        {i + 1}
                     </button>
                  );
               })}
            </div>
         </div>

         <div className="w-full bg-surface dark:bg-surface border border-line2 dark:border-line2 rounded-xl p-6 sm:p-8 shadow-lg flex flex-col min-h-87.5 sm:min-h-100">
            <div className="grow">
               <h2 className="text-base sm:text-lg font-medium text-foreground mb-6">
                  {currentQuestionIdx + 1}. {question.questionText}
               </h2>

               <div className="space-y-3">
                  {question.options.map((option) => {
                     const isSelected =
                        selectedAnswers[question.id] === option.id;
                     const isCorrect = option.isCorrect;

                     let baseClasses =
                        "w-full text-left px-4 sm:px-5 py-3 rounded-lg border transition-colors font-medium text-sm cursor-pointer";
                     let stateClasses =
                        "bg-raised dark:bg-raised border-line2 dark:border-line2 text-foreground hover:border-accent";

                     if (submissionResult) {
                        if (isCorrect) {
                           stateClasses =
                              "border-pos bg-pos/10 text-pos dark:text-pos";
                        } else if (isSelected && !isCorrect) {
                           stateClasses =
                              "border-neg bg-neg/10 text-neg dark:text-neg";
                        } else {
                           stateClasses =
                              "bg-raised dark:bg-surface/50 border-line2 dark:border-line2 text-muted";
                        }
                     } else if (isSelected) {
                        stateClasses =
                           "bg-accentfill border-accent text-onaccent";
                     }

                     return (
                        <button
                           key={option.id}
                           onClick={() =>
                              handleOptionClick(question.id, option.id)
                           }
                           disabled={!!submissionResult || isProcessing}
                           className={`${baseClasses} ${stateClasses} flex justify-between items-center`}>
                           <span className="flex-1 pr-2">
                              {option.optionText}
                           </span>
                           {submissionResult && isCorrect && (
                              <span className="font-medium shrink-0">✓</span>
                           )}
                           {submissionResult && isSelected && !isCorrect && (
                              <span className="font-medium shrink-0">✕</span>
                           )}
                        </button>
                     );
                  })}
               </div>
            </div>

            <div className="mt-8 flex justify-between border-t border-line2 dark:border-line2 pt-6 sm:pt-8 gap-3 sm:gap-4">
               <button
                  disabled={currentQuestionIdx === 0 || isProcessing}
                  onClick={() => setCurrentQuestionIdx((p) => p - 1)}
                  className="px-4 sm:px-6 py-2.5 rounded-lg bg-surface dark:bg-surface border border-line2 dark:border-line2 text-muted dark:text-ink2 disabled:opacity-50 hover:bg-raised dark:hover:bg-raised transition-colors font-medium text-sm shadow-sm cursor-pointer">
                  Previous
               </button>
               {submissionResult &&
               currentQuestionIdx === quizToDisplay.questions.length - 1 ? (
                  <button
                     onClick={() => {
                        setActiveQuiz(null);
                        router.replace(`${pathname}?view=quiz`);
                     }}
                     disabled={isProcessing}
                     className="px-4 sm:px-6 py-2.5 rounded-lg bg-raised dark:bg-press text-ink font-medium hover:bg-surface dark:hover:bg-press transition-colors text-sm shadow-sm cursor-pointer">
                     Done
                  </button>
               ) : (
                  <button
                     disabled={
                        (!submissionResult &&
                           !selectedAnswers[question.id] &&
                           currentQuestionIdx !==
                              quizToDisplay.questions.length - 1) ||
                        isProcessing
                     }
                     onClick={() =>
                        currentQuestionIdx ===
                        quizToDisplay.questions.length - 1
                           ? submitQuiz()
                           : setCurrentQuestionIdx((p) => p + 1)
                     }
                     className="px-4 sm:px-6 py-2.5 rounded-lg bg-accentfill text-onaccent font-medium hover:bg-accentfill transition-colors text-sm shadow-lg disabled:opacity-50 cursor-pointer">
                     {currentQuestionIdx === quizToDisplay.questions.length - 1
                        ? "Submit"
                        : "Next"}
                  </button>
               )}
            </div>
         </div>
      </div>
   );
}
