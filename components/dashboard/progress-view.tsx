"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import gsap from "gsap";
import { apiFetch } from "@/lib/api";
import { ListChecksIcon, ChatIcon, TrendUpIcon } from "../icons/dashboard-icons";
import type { StudyProgress } from "@/types/dashboard";

type ProgressViewProps = {
    onNavigate: (view: string) => void;
    onResume: () => void;
    onStudyTopic: (topic: string) => void;
};

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    useEffect(() => {
       const el = ref.current;
       if (!el) return;
       if (prefersReducedMotion()) { el.textContent = `${Math.round(value)}${suffix}`; return; }
       const obj = { v: 0 };
       const tween = gsap.to(obj, { v: value, duration: 0.7, ease: "power2.out", onUpdate: () => { el.textContent = `${Math.round(obj.v)}${suffix}`; } });
       return () => { tween.kill(); };
    }, [value, suffix]);
    return <span ref={ref}>{Math.round(value)}{suffix}</span>;
}

function AnimatedProgressBar({ label, score, delay = 0 }: { label: string; score: number; delay?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const pct = Math.min(Math.max(score, 0), 100);
    useEffect(() => {
       const el = ref.current;
       if (!el) return;
       if (prefersReducedMotion()) { el.style.transform = `scaleX(${pct / 100})`; return; }
       const tween = gsap.fromTo(el, { scaleX: 0 }, { scaleX: pct / 100, duration: 0.8, delay, ease: "power2.out" });
       return () => { tween.kill(); };
    }, [pct, delay]);
    return (
       <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
             <span className="font-medium text-ink2">{label}</span>
             <span className="font-medium tabular-nums text-ink">{Math.round(score)}%</span>
          </div>
          <div role="progressbar" aria-label={`${label} mastery`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(score)} className="h-2 w-full overflow-hidden rounded-sm bg-raised">
             <div ref={ref} style={{ transform: `scaleX(${pct / 100})` }} className={`h-full w-full origin-left ${score >= 80 ? "bg-pos" : score >= 50 ? "bg-highlight" : "bg-neg"}`} />
          </div>
       </div>
    );
}

export function ProgressView({ onNavigate, onResume, onStudyTopic }: ProgressViewProps) {
    const [progress, setProgress] = useState<StudyProgress | null>(null);
    const [topicBreakdown, setTopicBreakdown] = useState<Record<string, number>>({});
    const [insights, setInsights] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const [loadError, setLoadError] = useState(false);

    const fetchProgress = async () => {
        const data = await apiFetch<{ studyProgress: StudyProgress, topicBreakdown: Record<string, number>, insights: string[] }>("/study-progress");
        setProgress(data.studyProgress);
        setTopicBreakdown(data.topicBreakdown);
        setInsights(data.insights);
    };

    const loadProgress = () => {
        setLoading(true);
        setLoadError(false);
        fetchProgress()
            .catch(() => setLoadError(true))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        let cancelled = false;
        fetchProgress()
            .catch(() => { if (!cancelled) setLoadError(true); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center gap-3 p-8 text-sm text-ink2" aria-busy="true">
            <LoaderCircle className="h-5 w-5 animate-spin text-accent" strokeWidth={1.5} />
            Loading progress
        </div>
    );

    if (loadError && !progress) return (
        <div className="mx-auto max-w-md py-16 text-center">
            <p className="text-ink2">Could not load your progress. Check your connection.</p>
            <button type="button" onClick={() => loadProgress()} className="mt-4 min-h-11 rounded-lg border border-line2 bg-surface px-4 font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Retry</button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto py-4 sm:py-8 px-4 sm:px-0 space-y-6 sm:space-y-8">
            <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 rounded-lg bg-raised text-ink2 shrink-0">
                    <TrendUpIcon className="h-6 w-6 sm:h-8 sm:w-8" />
                </div>
                <div className="min-w-0">
                    <h1 className="text-xl sm:text-2xl font-medium text-ink truncate">Learning analytics</h1>
                    <p className="text-sm text-ink2 truncate">Tracking your mastery and consistency</p>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Mastery level</p>
                    <p className="mt-2 sm:mt-3 text-3xl font-medium tabular-nums text-ink sm:text-4xl"><AnimatedNumber value={progress?.completedTopics ?? 0} /></p>
                    <p className="text-xs text-muted mt-1">Topics fully mastered</p>
                </div>
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Quiz performance</p>
                    <p className="mt-2 sm:mt-3 text-3xl font-medium tabular-nums text-ink sm:text-4xl"><AnimatedNumber value={Math.round(progress?.averageScore ?? 0)} suffix="%" /></p>
                    <p className="text-xs text-muted mt-1">Overall accuracy</p>
                </div>
                <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line shadow-sm">
                    <p className="text-xs font-medium text-muted">Total study time</p>
                    <p className="mt-2 sm:mt-3 text-3xl font-medium tabular-nums text-ink sm:text-4xl"><AnimatedNumber value={(progress as any)?.totalMinutes ?? 0} suffix="m" /></p>
                    <p className="text-xs text-muted mt-1">Counts while a study tab is open</p>
                </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="p-6 sm:p-8 rounded-lg bg-surface border border-line">
                    <h2 className="text-lg font-medium text-ink">Topic proficiency</h2>
                    <p className="mb-6 mt-1 text-xs text-muted">80% or more mastered · 50–79% developing · under 50% just started</p>
                    <div className="space-y-6 h-64 overflow-y-auto pr-2 sm:pr-4 scrollbar-hide">
                        {Object.entries(topicBreakdown).length === 0 ? (
                            <p className="text-muted text-sm  text-center py-10">No quizzes completed yet. Finish a quiz and mastery will appear here.</p>
                        ) : (
                            Object.entries(topicBreakdown)
                                .sort(([, a], [, b]) => b - a)
                                .map(([topic, score], i) => (
                                    <AnimatedProgressBar key={topic} label={topic.charAt(0).toUpperCase() + topic.slice(1)} score={score} delay={i * 0.08} />
                                ))
                        )}
                    </div>
                </div>

                <div className="p-6 sm:p-8 rounded-lg bg-surface border border-line flex flex-col">
                    <h2 className="text-lg font-medium text-ink mb-6">Recent insights</h2>
                    <div className="flex-1 overflow-y-auto space-y-4 max-h-100 pr-2 scrollbar-hide">
                        {insights.length === 0 ? (
                            <p className="text-muted text-sm  text-center py-10">No insights yet. They appear as your quiz results come in.</p>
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
                                            className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-1.5 text-center text-xs font-medium text-accent transition-colors duration-150 hover:text-accent cursor-pointer"
                                        >
                                            Study {extractedTopic} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6 pt-6 border-t border-line flex flex-col sm:flex-row gap-3">
                        <button onClick={() => onNavigate("quiz")} className="flex-1 px-4 py-3 bg-accentfill text-onaccent text-sm font-medium rounded-lg hover:bg-accentfill transition-colors cursor-pointer">
                           New quiz
                        </button>
                        <button onClick={onResume} className="flex-1 px-4 py-3 bg-raised text-ink2 text-sm font-medium rounded-lg hover:bg-press transition-colors cursor-pointer">
                            Resume chat
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
