"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { apiFetch, ensureCsrfToken } from "@/lib/api";
import type { Quiz } from "@/types/dashboard";
import { Toast } from "@/components/shared/toast";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Plus, Shuffle, X } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import gsap from "gsap";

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
   const [retakeTarget, setRetakeTarget] = useState<Quiz | null>(null);
   const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);

   // New quiz Form State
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
         setToast("Couldn't load topics from your files. Type one above.");
      } finally {
         setIsRandomizing(false);
      }
   };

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

   // Persist in-progress answers so a refresh does not wipe them
   useEffect(() => {
      if (!activeQuiz || submissionResult) return;
      try {
         sessionStorage.setItem(`quiz-progress-${activeQuiz.id}`, JSON.stringify({ answers: selectedAnswers, idx: currentQuestionIdx }));
      } catch {}
   }, [activeQuiz, selectedAnswers, currentQuestionIdx, submissionResult]);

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
         setToast("Enter a topic for the quiz");
         return;
      }
      if (isProcessing) return;
      setIsProcessing(true);
      setLoading(true);
      try {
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
         router.push(`${pathname}?view=quiz&quizId=${data.quiz.id}`);
      } catch (error) {
         console.error("Failed to create quiz:", error);
         setToast("Couldn't create the quiz. Try again.");
      } finally {
         setLoading(false);
         setIsProcessing(false);
      }
   };

   const loadQuiz = async (quizId: number) => {
      if (isProcessing) return;
      setIsProcessing(true);
      setLoading(true);
      try {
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
            setCurrentQuestionIdx(0);
         } else {
            setSubmissionResult(null);
            let restored: Record<number, number> = {};
            let restoredIdx = 0;
            try {
               const raw = sessionStorage.getItem(`quiz-progress-${quizId}`);
               if (raw) {
                  const saved = JSON.parse(raw);
                  if (saved && typeof saved.answers === "object") restored = saved.answers;
                  if (typeof saved?.idx === "number") restoredIdx = Math.min(Math.max(saved.idx, 0), Math.max(data.quiz.questions.length - 1, 0));
               }
            } catch {}
            setSelectedAnswers(restored);
            setCurrentQuestionIdx(restoredIdx);
         }
      } catch (error) {
         console.error("Failed to load quiz:", error);
         setToast("Couldn't load the quiz. Try again.");
      } finally {
         setLoading(false);
         setIsProcessing(false);
      }
   };

   const retakeQuiz = async (quizId: number) => {
      if (isProcessing) {
         setToast("A quiz is already being processed");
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
         try { sessionStorage.removeItem(`quiz-progress-${quizId}`); } catch {}
         window.dispatchEvent(new Event("refreshSidebar"));
         setActiveQuiz(data.quiz);
         setLoading(false);
         setIsProcessing(false);
         setToast("Quiz reset");
         router.push(`${pathname}?view=quiz&quizId=${data.quiz.id}`);
      } catch (error) {
         setIsProcessing(false);
         setLoading(false);
         setToast("Couldn't reset the quiz. Try again");
      }
   };

   const deleteQuiz = async (quizId: number) => {
      setDeleteTarget({ id: quizId, type: "quiz" });
   };

   const handleOptionClick = (questionId: number, optionId: number, ev?: React.MouseEvent<HTMLButtonElement>) => {
      if (submissionResult) return;
      setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionId }));
      if (ev && !prefersReducedMotion()) {
         gsap.fromTo(ev.currentTarget, { scale: 0.985 }, { scale: 1, duration: 0.18, ease: "power2.out", overwrite: true });
      }
   };

   const submitQuiz = async () => {
      if (!activeQuiz || isProcessing) return;

      const unansweredCount =
         activeQuiz.questions.length - Object.keys(selectedAnswers).length;
      if (unansweredCount > 0) {
         const firstUnanswered = activeQuiz.questions.findIndex((q) => selectedAnswers[q.id] === undefined);
         if (firstUnanswered >= 0) setCurrentQuestionIdx(firstUnanswered);
         setToast(`Question ${firstUnanswered + 1} is not answered yet.`);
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
         try { sessionStorage.removeItem(`quiz-progress-${activeQuiz.id}`); } catch {}
         window.dispatchEvent(new Event("refreshSidebar"));
      } catch (error) {
         console.error("Quiz submission failed:", error);
         setToast("Couldn't submit the quiz. Try again.");
      } finally {
         setIsProcessing(false);
      }
   };

   if (loading) return (
      <div className="flex items-center justify-center gap-3 p-8 text-sm text-ink2" aria-busy="true">
         <LoaderCircle className="h-5 w-5 animate-spin text-accent" strokeWidth={1.5} />
         Loading quiz
      </div>
   );

   if (!activeQuiz) {
      const pending = quizzes.filter((q) => q.state !== "COMPLETED");
      const completed = quizzes.filter((q) => q.state === "COMPLETED");

      if (showCreateForm) {
         return (
            <div className="max-w-2xl mx-auto py-4 sm:py-8 px-4 sm:px-0">
               {toast && (
                   <Toast message={toast} onClose={() => setToast(null)} />
               )}
               <h1 className="text-xl sm:text-2xl font-medium text-ink mb-4 sm:mb-6">
                  New quiz
               </h1>
               <div className="p-4 sm:p-8 rounded-2xl bg-surface border border-line space-y-5 sm:space-y-6">
                  <div className="relative flex gap-2">
                     <input
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        id="quiz-topic" aria-label="Quiz topic" placeholder="Topic"
                        className="flex-1 bg-surface p-3 sm:p-4 rounded-lg text-ink border border-line2 focus:border-accent outline-none transition-colors text-sm sm:text-base"
                     />
                     <button
                        onClick={randomizeTopic}
                        disabled={isRandomizing}
                        className="grid min-h-11 min-w-11 place-items-center rounded-lg border border-line2 bg-press/50 px-3 text-accent transition-colors duration-150 hover:border-accent hover:bg-press disabled:opacity-50 disabled:cursor-wait"
                        aria-label="Shuffle topic">
                        {isRandomizing ? (
                           <div className="w-5 h-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                        ) : (
                           <Shuffle className="h-5 w-5" strokeWidth={1.5} />
                        )}
                     </button>
                  </div>

                  {/* Questions Slider */}
                  <div className="space-y-2">
                     <div className="flex items-center justify-between">
                        <label htmlFor="question-count" className="block text-ink2 font-medium text-xs sm:text-xs">
                           Questions
                        </label>
                        <output htmlFor="question-count" className="text-accent font-medium text-xs">{questionCount} questions</output>
                     </div>
                     <input
                        type="range"
                        min="1"
                        max="10"
                        value={questionCount}
                        onChange={(e) =>
                           setQuestionCount(parseInt(e.target.value))
                        }
                        id="question-count" aria-label="Number of questions" className="w-full h-1.5 bg-press rounded-lg appearance-none cursor-pointer accent-accent hover:accent-accent transition-colors block"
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
                                    ? "bg-pos/15 border-pos text-ink"
                                    : "bg-press border-line2 text-ink2 hover:border-pos/50",
                              medium:
                                 difficulty === d
                                    ? "bg-accentsoft border-accent text-accent"
                                    : "bg-press border-line2 text-ink2 hover:border-highlight",
                              hard:
                                 difficulty === d
                                    ? "bg-neg/15 border-neg text-ink"
                                    : "bg-press border-line2 text-ink2 hover:border-neg/50",
                           };
                           return (
                              <button
                                 key={d}
                                 onClick={() => setDifficulty(d)}
                                 aria-pressed={difficulty === d}
                                 className={`min-h-11 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors duration-150 border ${colorStyles[d]} cursor-pointer`}>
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
                           className="w-full p-3.5 sm:p-4 rounded-lg bg-accentfill text-onaccent font-medium hover:bg-accentfill/90 active:scale-[0.98] cursor-pointer text-sm sm:text-base">
                           Create quiz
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
         
         {retakeTarget && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 p-4">
               <div role="dialog" aria-modal="true" aria-labelledby="retake-title" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
                  <h2 id="retake-title" className="text-lg font-medium text-ink">Retake this quiz?</h2>
                  <p className="mt-2 text-sm text-ink2">Your previous score ({retakeTarget.score}%) on {retakeTarget.quizTopic} will be replaced. This cannot be undone.</p>
                  <div className="mt-6 flex gap-3">
                     <button type="button" onClick={() => setRetakeTarget(null)} className="min-h-11 flex-1 rounded-lg border border-line2 bg-surface font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Cancel</button>
                     <button type="button" onClick={() => { const id = retakeTarget.id; setRetakeTarget(null); void retakeQuiz(id); }} className="min-h-11 flex-1 rounded-lg bg-accentfill font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]">Retake</button>
                  </div>
               </div>
            </div>
         )}
         {showAbandonConfirm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 p-4">
               <div role="dialog" aria-modal="true" aria-labelledby="abandon-title" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
                  <h2 id="abandon-title" className="text-lg font-medium text-ink">Leave this quiz?</h2>
                  <p className="mt-2 text-sm text-ink2">Your answers so far are saved on this device — you can come back and finish. Leaving will not submit anything.</p>
                  <div className="mt-6 flex gap-3">
                     <button type="button" onClick={() => setShowAbandonConfirm(false)} className="min-h-11 flex-1 rounded-lg border border-line2 bg-surface font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Keep going</button>
                     <button type="button" onClick={() => { setShowAbandonConfirm(false); doBack(); }} className="min-h-11 flex-1 rounded-lg bg-accentfill font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]">Leave quiz</button>
                  </div>
               </div>
            </div>
         )}
            <h1 className="text-xl font-medium text-ink">Quizzes</h1>
            <button
               onClick={() => setShowCreateForm(true)}
               className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accentfill px-5 py-3 text-base font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] cursor-pointer">
               <Plus className="h-4 w-4" strokeWidth={1.5} />
               Create new quiz
            </button>
            <div>
               <h2 className="text-lg font-medium text-ink mb-4">
                  Pending quizzes
               </h2>
               <div className="space-y-3">
                  {pending.length === 0 && (
                     <p className="text-muted text-sm">
                        No pending quizzes. Create one above when you are ready.
                     </p>
                  )}
                  {pending.map((q) => (
                     <div
                        key={q.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-xl bg-surface dark:bg-surface border border-line2 dark:border-line2 text-ink gap-4">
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
                              className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-accentfill text-onaccent text-sm font-medium hover:bg-accentfill/90 active:scale-[0.98] cursor-pointer">
                              Take now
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
                  <h2 className="text-lg font-medium text-ink">
                     Completed quizzes
                  </h2>
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                     <input
                        aria-label="Filter by topic" placeholder="Filter topics"
                        value={topicFilter}
                        onChange={(e) => setTopicFilter(e.target.value)}
                        className="flex-1 w-full bg-raised dark:bg-raised px-4 py-2.5 rounded-lg text-sm text-ink border border-line2 dark:border-line2 focus:ring-2 focus:ring-accent/20 outline-none transition-colors"
                     />
                     {/* Custom dropdown — avoids native select overlapping cards on mobile */}
                     <div className="relative w-full sm:w-40">
                        <button
                           type="button"
                           onClick={() => setDifficultyDropdownOpen((o) => !o)}
                            aria-expanded={difficultyDropdownOpen} aria-haspopup="listbox"
                           className="w-full flex items-center justify-between bg-raised dark:bg-raised px-4 py-2.5 rounded-lg text-sm text-ink border border-line2 dark:border-line2 focus:ring-2 focus:ring-accent/20 outline-none transition-colors cursor-pointer">
                           <span>
                              {difficultyFilter === "all"
                                 ? "All difficulty"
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
                                       key={opt} role="option" aria-selected={difficultyFilter === opt}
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
                                                              : "text-ink hover:bg-raised dark:hover:bg-press/50"
                                                        }`}>
                                       {opt === "all"
                                          ? "All difficulty"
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
                        No completed quizzes match your filters.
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
                              <p className="font-medium text-ink truncate">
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
                                 onClick={() => setRetakeTarget(q)}
                                 disabled={isProcessing}
                                 className="flex-1 md:flex-initial px-4 py-2 rounded-lg bg-raised dark:bg-raised text-ink text-sm font-medium hover:bg-raised dark:hover:bg-press transition-colors cursor-pointer">
                                 Retake
                              </button>
                              <button
                                 onClick={() => deleteQuiz(q.id)}
                                 disabled={isProcessing}
                                 aria-label={`Delete ${q.quizTopic}`} className="grid min-h-11 min-w-11 place-items-center rounded-lg bg-neg/10 p-2 text-sm font-medium text-neg transition-colors duration-150 hover:bg-neg/20 cursor-pointer">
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

   const correctCount = submissionResult
      ? submissionResult.questions.filter((q) => q.options.find((o) => o.id === selectedAnswers[q.id])?.isCorrect).length
      : 0;
   const firstWrongIdx = submissionResult
      ? submissionResult.questions.findIndex((q) => !q.options.find((o) => o.id === selectedAnswers[q.id])?.isCorrect)
      : -1;

   const doBack = () => {
      setActiveQuiz(null);
      setShowCreateForm(false);
      router.replace(`${pathname}?view=quiz`);
   };

   const handleBack = () => {
      if (!submissionResult && Object.keys(selectedAnswers).length > 0) {
         setShowAbandonConfirm(true);
         return;
      }
      doBack();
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
               className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-muted transition-colors duration-150 hover:bg-raised hover:text-ink cursor-pointer">
               <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
               Back
            </button>
            <h1 className="text-lg sm:text-xl font-medium text-ink truncate">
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
                  <span>Review mode</span>
               ) : (
                  <span>
                     {Math.round((answeredCount / totalQuestions) * 100)}%
                     complete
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
                        aria-label={`Question ${i + 1}${isCurrent ? ", current" : ""}${submissionResult ? (q.options.find((o) => o.id === selectedAnswers[q.id])?.isCorrect ? ", correct" : ", incorrect") : selectedAnswers[q.id] !== undefined ? ", answered" : ", not answered"}`} className={`h-11 w-11 sm:h-10 sm:w-10 rounded-full text-xs font-medium transition-colors duration-150 cursor-pointer border-2 ${
                           isCurrent
                              ? "border-accent bg-accentfill text-onaccent"
                              : stateClasses
                        }`}>
                        {i + 1}
                     </button>
                  );
               })}
            </div>
         </div>

         {submissionResult && (
             <div className="mb-6 rounded-xl border border-line bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                   <div>
                      <p className="text-xs font-medium text-muted">Your score</p>
                      <p className="mt-1 text-3xl font-medium tabular-nums text-ink">{submissionResult.score}%</p>
                      <p className="mt-1 text-sm text-ink2">{correctCount} of {totalQuestions} correct · Mastery by topic updated</p>
                   </div>
                   <div className="flex flex-wrap gap-2">
                      {firstWrongIdx >= 0 && (
                         <button type="button" onClick={() => setCurrentQuestionIdx(firstWrongIdx)} className="min-h-11 rounded-lg border border-line2 bg-surface px-4 font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Review mistakes</button>
                      )}
                      <button type="button" onClick={() => { setActiveQuiz(null); setSubmissionResult(null); setSelectedAnswers({}); setShowCreateForm(true); router.replace(`${pathname}?view=quiz`); }} className="min-h-11 rounded-lg bg-accentfill px-4 font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]">New quiz</button>
                      <button type="button" onClick={() => router.push(`${pathname}?view=chat`)} className="min-h-11 rounded-lg border border-line2 bg-surface px-4 font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Chat</button>
                   </div>
                </div>
             </div>
          )}
          <div className="w-full bg-surface dark:bg-surface border border-line2 dark:border-line2 rounded-xl p-6 sm:p-8 flex flex-col min-h-87.5 sm:min-h-100">
            <div className="grow">
               <h2 className="text-base sm:text-lg font-medium text-ink mb-6">
                  {currentQuestionIdx + 1}. {question.questionText}
               </h2>

               <div className="space-y-3" onKeyDown={(e) => {
                   if (submissionResult) return;
                   const options = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
                   const currentIdx = options.indexOf(document.activeElement as HTMLButtonElement);
                   if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const next = e.key === "ArrowDown" ? Math.min(currentIdx + 1, options.length - 1) : Math.max(currentIdx - 1, 0);
                      options[next >= 0 ? next : 0]?.focus();
                   } else if (/^[1-4]$/.test(e.key)) {
                      const opt = question.options[parseInt(e.key) - 1];
                      if (opt) { handleOptionClick(question.id, opt.id); options[parseInt(e.key) - 1]?.focus(); }
                   }
                }}>
                   {question.options.map((option) => {
                     const isSelected =
                        selectedAnswers[question.id] === option.id;
                     const isCorrect = option.isCorrect;

                     let baseClasses =
                        "w-full text-left px-4 sm:px-5 py-3 rounded-lg border transition-colors font-medium text-sm cursor-pointer";
                     let stateClasses =
                        "bg-raised dark:bg-raised border-line2 dark:border-line2 text-ink hover:border-accent";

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
                           onClick={(e) => handleOptionClick(question.id, option.id, e)}
                           disabled={!!submissionResult || isProcessing}
                           className={`${baseClasses} ${stateClasses} flex justify-between items-center`}>
                           <span className="flex-1 pr-2">
                              {option.optionText}
                           </span>
                           {submissionResult && isCorrect && (
                              <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                           )}
                           {submissionResult && isSelected && !isCorrect && (
                              <X className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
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
