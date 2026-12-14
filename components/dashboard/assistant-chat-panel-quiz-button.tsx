import { useState } from "react";
import { apiFetch, ensureCsrfToken } from "@/lib/api";
import type { Quiz } from "@/types/dashboard";

type Difficulty = 'easy' | 'medium' | 'hard';

export function QuizGeneratorButton({ topic, count, conversationId, onNavigate, recentQuizzes }: { topic: string, count: number, conversationId: number, onNavigate: (v: string) => void, recentQuizzes: Quiz[] }) {
    const [quizQuestionCount, setQuizQuestionCount] = useState(count);
    const [difficulty, setDifficulty] = useState<Difficulty>('medium');
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmRetake, setConfirmRetake] = useState(false);
    
    const capitalizedTopic = topic.charAt(0).toUpperCase() + topic.slice(1);

    const existingQuiz = recentQuizzes.find(q => 
        q.quizTopic.toLowerCase().includes(topic.toLowerCase()) && 
        Number((q as any).conversationId) === Number(conversationId)
    );

    return (
        <div className="mt-4 p-5 rounded-2xl bg-surface border border-line space-y-4">
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-accent font-medium text-sm truncate max-w-[70%]">Quiz: {capitalizedTopic}</span>
                {(!existingQuiz || existingQuiz.state !== 'COMPLETED') && (
                    <button 
                        onClick={() => setShowSettings(!showSettings)}
                        aria-expanded={showSettings} className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-medium text-ink2 transition-colors duration-150 hover:bg-raised hover:text-ink cursor-pointer whitespace-nowrap"
                    >
                        {showSettings ? "Close settings" : "Quiz settings"}
                    </button>
                )}
            </div>
            
            {showSettings && (!existingQuiz || existingQuiz.state !== 'COMPLETED') && (
                <div className="space-y-5 animate-in slide-in-from-top-2 duration-200 border-t border-line2 pt-4">
                    {/* Questions Slider */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label htmlFor="chat-quiz-count" className="text-ink2 font-medium text-xs">Questions</label>
                            <output htmlFor="chat-quiz-count" className="text-accent font-medium text-xs">{quizQuestionCount} questions</output>
                        </div>
                        <input 
                            id="chat-quiz-count" aria-label="Number of questions" type="range" min="1" max="10" value={quizQuestionCount} 
                            onChange={e => setQuizQuestionCount(parseInt(e.target.value))} 
                            className="w-full h-1.5 bg-press rounded-lg appearance-none cursor-pointer accent-accent hover:accent-accent transition-colors" 
                        />
                    </div>
                    
                    {/* Difficulty Checklist */}
                    <div className="space-y-2">
                        <span className="text-ink2 font-medium text-xs">Difficulty</span>
                        <div className="grid grid-cols-3 gap-2">
                            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => {
                                // Color mapping
                                const colorStyles = {
                                    easy: difficulty === d ? 'bg-pos/15 border-pos text-ink' : 'bg-press border-line2 text-ink2 hover:border-pos/50',
                                    medium: difficulty === d ? 'bg-accentsoft border-accent text-accent' : 'bg-press border-line2 text-ink2 hover:border-highlight',
                                    hard: difficulty === d ? 'bg-neg/15 border-neg text-ink' : 'bg-press border-line2 text-ink2 hover:border-neg/50'
                                };
                                return (
                                    <button
                                        key={d}
                                        onClick={() => setDifficulty(d)}
                                        aria-pressed={difficulty === d}
                                        className={`min-h-11 px-2 py-2 rounded-lg text-xs font-medium transition-colors duration-150 border ${colorStyles[d]} cursor-pointer`}
                                    >
                                        {d}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
            
            {!existingQuiz || existingQuiz.state !== 'COMPLETED' ? (
                <button 
                    onClick={async () => {
                        setError(null);
                        setIsGenerating(true);
                        try {
                            await ensureCsrfToken();
                            const response = await apiFetch<{ quiz: { id: number } }>("/quizzes", {
                                method: "POST",
                                body: JSON.stringify({ quizTopic: topic, questionCount: quizQuestionCount, difficulty, conversationId })
                            });
                            window.dispatchEvent(new Event('refreshSidebar'));
                            onNavigate(`quiz&quizId=${response.quiz.id}`);
                        } catch (err) {
                            console.error("Failed to generate quiz:", err);
                            setError("Couldn't generate the quiz. Try again.");
                        } finally {
                            setIsGenerating(false);
                        }
                    }}
                    disabled={isGenerating}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accentfill px-4 py-3 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                    {isGenerating ? (
                        <>
                            <div className="h-4 w-4 border-2 border-line border-t-onaccent rounded-full animate-spin" />
                            Generating
                        </>
                    ) : (
                        "Take practice quiz"
                    )}
                </button>
            ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                    <button 
                        onClick={() => onNavigate(`quiz&quizId=${existingQuiz.id}`)}
                        className="min-h-11 w-full flex-1 rounded-lg bg-pos px-4 py-2.5 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-pos/90 active:scale-[0.98] cursor-pointer"
                    >
                        View results
                    </button>
                    <button 
                        onClick={() => setConfirmRetake(true)}
                        disabled={isGenerating}
                        className="flex min-h-11 w-full flex-1 items-center justify-center gap-2 rounded-lg bg-press px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    >
                        {isGenerating ? <div className="h-4 w-4 border-2 border-line border-t-onaccent rounded-full animate-spin" /> : "Retake"}
                    </button>
                </div>
            )}
            {error && <p role="alert" className="text-sm text-neg">{error}</p>}
            {confirmRetake && existingQuiz && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 p-4">
                    <div role="dialog" aria-modal="true" aria-labelledby="chat-retake-title" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
                        <h2 id="chat-retake-title" className="text-lg font-medium text-ink">Retake this quiz?</h2>
                        <p className="mt-2 text-sm text-ink2">Your previous score ({existingQuiz.score}%) on {existingQuiz.quizTopic} will be replaced. This cannot be undone.</p>
                        <div className="mt-6 flex gap-3">
                            <button type="button" onClick={() => setConfirmRetake(false)} className="min-h-11 flex-1 rounded-lg border border-line2 bg-surface font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Cancel</button>
                            <button type="button" disabled={isGenerating} onClick={async () => {
                                setConfirmRetake(false);
                                setError(null);
                                setIsGenerating(true);
                                try {
                                    await ensureCsrfToken();
                                    const response = await apiFetch<{ quiz: { id: number } }>(`/quizzes/${existingQuiz.id}/reset`, { method: "POST" });
                                    window.dispatchEvent(new Event('refreshSidebar'));
                                    onNavigate(`quiz&quizId=${response.quiz.id}`);
                                } catch (err) {
                                    console.error("Failed to retake quiz:", err);
                                    setError("Couldn't retake the quiz. Try again.");
                                } finally {
                                    setIsGenerating(false);
                                }
                            }} className="min-h-11 flex-1 rounded-lg bg-accentfill font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] disabled:opacity-50">Retake</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
