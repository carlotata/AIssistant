import { SparklesIcon, ListChecksIcon } from "../icons/dashboard-icons";

type Recommendation = { topic: string, questions: number };

type AIDashboardPanelProps = {
    onTakeQuiz: (topic: string) => void;
    onReviewWeakTopics: () => void;
    recommendations: Recommendation[];
};

export function AIDashboardPanel({ onTakeQuiz, onReviewWeakTopics, recommendations }: AIDashboardPanelProps) {
    return (
        <aside className="w-full lg:w-80 lg:border-l border-line bg-surface/50 lg:bg-surface p-6 flex flex-col gap-6 rounded-xl lg:rounded-none">
            <div className="flex items-center gap-2 text-accent">
                <SparklesIcon className="h-6 w-6 shrink-0" />
                <h2 className="text-lg font-medium text-ink">AI Study Companion</h2>
            </div>

            <div className="space-y-4">
                <h3 className="text-xs font-medium text-muted">Recommended Quizzes</h3>
                <div className="space-y-3">
                    {recommendations.length > 0 ? recommendations.map((s, i) => (
                        <button 
                            key={i}
                            onClick={() => onTakeQuiz(s.topic)}
                            className="w-full text-left bg-raised hover:bg-press transition-colors duration-150 hover:shadow-md rounded-lg p-5 border border-line cursor-pointer group"
                        >
                            <p className="text-sm font-medium text-ink mb-1 group-hover:text-accent transition-colors">{s.topic}</p>
                            <p className="text-xs text-ink2">{s.questions} Questions</p>
                        </button>
                    )) : (
                        <p className="text-xs text-muted ">No recommendations yet.</p>
                    )}
                </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-line">
                <h3 className="text-xs font-medium text-muted">Quick Actions</h3>
                <button 
                    onClick={onReviewWeakTopics}
                    className="w-full p-4 rounded-lg bg-raised border border-line hover:border-accent transition-colors duration-150 hover:shadow-md text-ink2 text-sm font-medium cursor-pointer"
                >
                    Review Weak Topics
                </button>
            </div>
        </aside>
    );
}
