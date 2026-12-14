"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { ListChecksIcon, ChatIcon, TrendUpIcon } from "../icons/dashboard-icons";
import type { StudyProgress } from "@/types/dashboard";

type ProgressViewProps = {
    onNavigate: (view: string) => void;
    onResume: () => void;
    onStudyTopic: (topic: string) => void;
};

export function ProgressView({ onNavigate, onResume, onStudyTopic }: ProgressViewProps) {
    const [progress, setProgress] = useState<StudyProgress | null>(null);
    const [topicBreakdown, setTopicBreakdown] = useState<Record<string, number>>({});
    const [insights, setInsights] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiFetch<{ studyProgress: StudyProgress, topicBreakdown: Record<string, number>, insights: string[] }>("/study-progress").then(data => {
            setProgress(data.studyProgress);
            setTopicBreakdown(data.topicBreakdown);
            setInsights(data.insights);
            setLoading(false);
        });
    }, []);

    if (loading) return <div className="text-ink2 p-8">Loading</div>;

    // Helper for improved progress bar
    const ProgressBar = ({ label, score }: { label: string, score: number }) => (
        <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
                <span className="font-medium text-ink2">{label}</span>
                <span className="font-medium text-ink">{Math.round(score)}%</span>
            </div>
            <div className="h-2 w-full bg-raised rounded-sm overflow-hidden">
                <div 
                    className={`h-full w-full origin-left transition-transform duration-200 ${score >= 80 ? 'bg-pos' : score >= 50 ? 'bg-highlight' : 'bg-neg'}`}
                    style={{ transform: `scaleX(${Math.min(Math.max(score, 0), 100) / 100})` }}
                />
            </div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-0 space-y-6 sm:space-y-8">
            <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 rounded-lg bg-raised text-ink2 shrink-0">
                    <TrendUpIcon className="h-6 w-6 sm:h-8 sm:w-8" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-medium text-ink truncate">Learning Analytics</h1>
                    <p className="text-sm text-ink2 truncate">Tracking your mastery and consistency</p>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Mastery Level</p>
                    <p className="text-3xl sm:text-4xl font-medium tabular-nums text-ink mt-2 sm:mt-3">{progress?.completedTopics ?? 0}</p>
                    <p className="text-xs text-muted mt-1">Topics fully mastered</p>
                </div>
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Quiz Performance</p>
                    <p className="text-3xl sm:text-4xl font-medium tabular-nums text-ink mt-2 sm:mt-3">{Math.round(progress?.averageScore ?? 0)}%</p>
                    <p className="text-xs text-muted mt-1">Overall accuracy</p>
                </div>
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Total Study Time</p>
                    <p className="text-3xl sm:text-4xl font-medium tabular-nums text-ink mt-2 sm:mt-3">{(progress as any)?.totalMinutes ?? 0}m</p>
                    <p className="text-xs text-muted mt-1">Actual minutes</p>
                </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="p-6 sm:p-8 rounded-lg bg-surface border border-line">
                    <h2 className="text-lg font-medium text-ink mb-6">Topic Proficiency</h2>
                    <div className="space-y-6 h-64 overflow-y-auto pr-2 sm:pr-4 scrollbar-hide">
                        {Object.entries(topicBreakdown).length === 0 ? (
                            <p className="text-muted text-sm  text-center py-10">No quizzes completed yet.</p>
                        ) : (
                            Object.entries(topicBreakdown)
                                .sort(([, a], [, b]) => b - a)
                                .map(([topic, score]) => (
                                    <ProgressBar key={topic} label={topic.charAt(0).toUpperCase() + topic.slice(1)} score={score} />
                                ))
                        )}
                    </div>
                </div>

                <div className="p-6 sm:p-8 rounded-lg bg-surface border border-line flex flex-col">
                    <h2 className="text-lg font-medium text-ink mb-6">Recent Insights</h2>
                    <div className="flex-1 overflow-y-auto space-y-4 max-h-100 pr-2 scrollbar-hide">
                        {insights.length === 0 ? (
                            <p className="text-muted text-sm  text-center py-10">No insights yet</p>
                        ) : insights.map((insight, index) => {
                            // Updated regex to be more flexible, allowing commas and spaces in the topic extraction
                            const reviewMatch = insight.match(/Consider reviewing\s+(.+?)(?=\,|\.|\s+is|\s+your|$)/i);
                            const extractedTopic = reviewMatch ? reviewMatch[1].trim() : null;

                            return (
                                <div key={index} className="flex flex-col gap-3 text-sm text-ink2 bg-raised/50 p-4 rounded-lg">
                                    <div className="flex gap-3">
                                        <ListChecksIcon className="h-5 w-5 text-accent mt-0.5 shrink-0" />
                                        <span className="leading-relaxed">{insight}</span>
                                    </div>
                                    {extractedTopic && (
                                        <button 
                                            onClick={() => onStudyTopic(extractedTopic)}
                                            className="w-full text-center text-xs font-medium text-accent hover:text-accent cursor-pointer transition-colors mt-1"
                                        >
                                            Study {extractedTopic} Now →
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6 pt-6 border-t border-line flex flex-col sm:flex-row gap-3">
                        <button onClick={() => onNavigate("quiz")} className="flex-1 px-4 py-3 bg-accentfill text-onaccent text-sm font-medium rounded-lg hover:bg-accentfill transition-colors cursor-pointer">
                           New Quiz
                        </button>
                        <button onClick={onResume} className="flex-1 px-4 py-3 bg-raised text-ink2 text-sm font-medium rounded-lg hover:bg-press transition-colors cursor-pointer">
                            Resume Chat
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
