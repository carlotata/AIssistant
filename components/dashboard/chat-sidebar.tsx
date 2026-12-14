import { useState, useRef, useEffect } from "react";
import { Home, ListChecks, MessageSquare, MoreHorizontal, Plus, TrendingUp } from "lucide-react";
import { TrashIcon } from "../icons/trash-icon";
import type { Quiz, Conversation } from "@/types/dashboard";
import { Logo } from "@/components/shared/logo";

type ChatSidebarProps = {
    conversations: Conversation[];
    quizzes: Quiz[];
    currentView: string;
    isOpen?: boolean;
    onClose?: () => void;
    onSelectConversation: (conversation: Conversation) => void;
    onNewChat: () => void;
    onNavigate: (view: string) => void;
    onLogout: () => void;
    onRetakeQuiz: (quizId: number) => Promise<void>;
    onTakeQuiz: (quizId: number) => void;
    onDeleteConversation: (id: number) => void;
    onDeleteQuiz: (id: number) => void;
};

function OptionsMenu({
    onTake,
    onRetake,
    onViewResults,
    onView,
    onDelete
}: {
    onTake?: () => void,
    onRetake?: () => void,
    onViewResults?: () => void,
    onView?: () => void,
    onDelete: () => void
}) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && isOpen) {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const itemClass = "flex min-h-11 w-full items-center px-4 py-2 text-left text-sm font-medium transition-colors cursor-pointer hover:bg-press";

    return (
        <div className="relative" ref={menuRef}>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="More actions"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                className="grid min-h-11 min-w-11 place-items-center rounded-lg text-muted transition-colors duration-150 hover:bg-raised hover:text-ink cursor-pointer"
            >
                <MoreHorizontal className="h-5 w-5" strokeWidth={1.5} />
            </button>
            {isOpen && (
                <div role="menu" className="absolute right-0 top-11 z-50 w-40 overflow-hidden rounded-lg border border-line bg-raised shadow-lg">
                    {onTake && (
                        <button role="menuitem" onClick={() => { onTake(); setIsOpen(false); }} className={`${itemClass} text-accent`}>Take now</button>
                    )}
                    {onViewResults && (
                        <button role="menuitem" onClick={() => { onViewResults(); setIsOpen(false); }} className={`${itemClass} text-pos`}>View results</button>
                    )}
                    {onRetake && (
                        <button role="menuitem" onClick={() => { onRetake(); setIsOpen(false); }} className={`${itemClass} text-accent`}>Retake</button>
                    )}
                    {onView && (
                        <button role="menuitem" onClick={() => { onView(); setIsOpen(false); }} className={`${itemClass} text-ink`}>View</button>
                    )}
                    <button role="menuitem" onClick={() => {
                        onDelete();
                        setIsOpen(false);
                    }} className={`${itemClass} text-neg`}>Delete</button>
                </div>
            )}
        </div>
    );
}

type DeleteTarget = { id: number; type: 'conversation' | 'quiz' } | null;

export function ChatSidebar({ conversations, quizzes, currentView, isOpen, onClose, onSelectConversation, onNewChat, onNavigate, onLogout, onRetakeQuiz, onTakeQuiz, onDeleteConversation, onDeleteQuiz }: ChatSidebarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [quizzesExpanded, setQuizzesExpanded] = useState(true);
    const [chatsExpanded, setChatsExpanded] = useState(true);
    
    const navLinkClass = (view: string) => 
        `flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors cursor-pointer ${currentView === view ? 'bg-accentsoft text-accent ring-1 ring-inset ring-accent/30' : 'text-ink2 hover:bg-raised hover:text-ink'}`;

    const filteredConversations = conversations.filter(c => 
        (c.title || "Untitled Chat").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredQuizzes = quizzes.filter(q => 
        q.quizTopic.toLowerCase().includes(searchQuery.toLowerCase())
    );

    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose?.(); };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [isOpen, onClose]);

    // Auto-expand on search
    useEffect(() => {
        if (searchQuery.trim()) {
            setQuizzesExpanded(true);
            setChatsExpanded(true);
        }
    }, [searchQuery]);

    return (
        <>
            {isOpen && <button type="button" aria-label="Close sidebar" onClick={onClose} className="fixed inset-0 z-20 bg-bg/70 lg:hidden" />}
        <aside className={`fixed inset-y-0 left-0 z-30 w-full lg:w-72 border-r border-line bg-surface p-4 flex flex-col transition-transform duration-150 ease-in-out lg:relative lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="mb-8 px-2 flex items-center justify-between">
                <Logo size="md" />
                <button 
                    onClick={onClose}
                    className="grid min-h-11 min-w-11 place-items-center rounded-lg text-ink2 transition-colors duration-150 hover:bg-raised hover:text-ink cursor-pointer lg:hidden"
                    aria-label="Close sidebar"
                >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <button onClick={onNewChat} className="mb-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accentfill px-4 py-3 text-sm font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98] cursor-pointer">
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                New chat
            </button>

            <nav className="mb-6 space-y-1" aria-label="Sections">
                <button onClick={() => onNavigate("dashboard")} className={navLinkClass("dashboard")}>
                    <Home className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    Home
                </button>
                <button onClick={() => onNavigate("chat")} className={navLinkClass("chat")}>
                    <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    Chat
                </button>
                <button onClick={() => onNavigate("quiz")} className={navLinkClass("quiz")}>
                    <ListChecks className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    Quizzes
                </button>
                <button onClick={() => onNavigate("progress")} className={navLinkClass("progress")}>
                    <TrendingUp className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    Progress
                </button>
            </nav>

            {/* Sidebar Search */}
            <div className="mb-4 px-2">
                <div className="relative group">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted group-focus-within:text-accent transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search chats and quizzes" placeholder="Search"
                        className="w-full rounded-lg bg-bg border border-line pl-9 pr-3 py-2 text-xs text-ink outline-none focus:border-accent transition-colors placeholder:text-muted "
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
                {/* Collapsible Quizzes Section */}
                <section>
                    <button 
                        onClick={() => setQuizzesExpanded(!quizzesExpanded)}
                        className="flex min-h-11 w-full items-center justify-between rounded px-2 py-2 group cursor-pointer transition-colors hover:bg-raised"
                    >
                        <div className="flex items-center gap-2">
                            <svg className={`h-2.5 w-2.5 text-muted transition-transform duration-200 ${quizzesExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                            <h3 className="text-xs lg:text-xs font-medium text-muted group-hover:text-ink2">Quizzes</h3>
                        </div>
                    </button>
                    
                    {quizzesExpanded && (
                        <div className="space-y-0.5 mt-0.5">
                            {filteredQuizzes.length === 0 ? (
                                <p className="px-7 text-xs lg:text-xs text-muted ">{searchQuery ? "No matches" : "Nothing here yet"}</p>
                            ) : filteredQuizzes.map((quiz) => (
                                <div key={quiz.id} className="pl-4 pr-1">
                                    <QuizSidebarItem 
                                        quiz={quiz} 
                                        onTakeQuiz={onTakeQuiz} 
                                        onRetakeQuiz={onRetakeQuiz} 
                                        onDeleteClick={() => onDeleteQuiz(quiz.id)}
                                    />                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Collapsible Chat History Section */}
                <section>
                    <button 
                        onClick={() => setChatsExpanded(!chatsExpanded)}
                        className="flex min-h-11 w-full items-center justify-between rounded px-2 py-2 group cursor-pointer transition-colors hover:bg-raised"
                    >
                        <div className="flex items-center gap-2">
                            <svg className={`h-2.5 w-2.5 text-muted transition-transform duration-200 ${chatsExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                            <h3 className="text-xs lg:text-xs font-medium text-muted group-hover:text-ink2">History</h3>
                        </div>
                    </button>

                    {chatsExpanded && (
                        <div className="space-y-0.5 mt-0.5">
                            {filteredConversations.length === 0 ? (
                                <p className="px-7 text-xs lg:text-xs text-muted ">{searchQuery ? "No matches" : "Nothing here yet"}</p>
                            ) : filteredConversations.map((conv) => (
                                <div key={conv.id} className="pl-4 pr-1">
                                    <div className="flex items-center justify-between px-2 py-2.5 text-xs lg:text-xs text-ink2 hover:bg-raised rounded-lg group transition-colors">
                                        <button onClick={() => onSelectConversation(conv)} className="flex-1 min-w-0 text-left truncate hover:text-ink transition-colors cursor-pointer">
                                            {conv.title || "Untitled"}
                                        </button>
                                        <div className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                            <OptionsMenu onView={() => onSelectConversation(conv)} onDelete={() => onDeleteConversation(conv.id)} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            
            <div className="mt-4 pt-4 border-t border-line space-y-1">
                <a href="mailto:support@aissistant.ai" className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-ink2 hover:bg-raised hover:text-ink transition-colors cursor-pointer">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Email support
                </a>
                <button onClick={onLogout} className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-neg hover:bg-neg/10 hover:text-neg transition-colors cursor-pointer">
                    <span>Log out</span>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
            </div>
        </aside>
        </>
    );
}

function QuizSidebarItem({ quiz, onTakeQuiz, onRetakeQuiz, onDeleteClick }: { quiz: Quiz, onTakeQuiz: (id: number) => void, onRetakeQuiz: (quizId: number) => Promise<void>, onDeleteClick: () => void }) {
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [confirmRetake, setConfirmRetake] = useState(false);

    const handleRetake = async () => {
        if (isGenerating) return;
        setIsGenerating(true);
        try {
            await onRetakeQuiz(quiz.id);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <>
        <div className="flex items-center justify-between px-2 py-2.5 text-xs lg:text-xs text-ink2 hover:bg-raised rounded-lg group transition-colors">
            <button 
                onClick={() => !isGenerating && onTakeQuiz(quiz.id)} 
                className={`truncate flex-1 min-w-0 text-left transition-colors cursor-pointer ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:text-ink'}`}
                disabled={isGenerating}
            >
                {quiz.quizTopic}
            </button>
            <div className="flex items-center">
                {isGenerating ? (
                    <div className="h-4 w-4 border-2 border-accent border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                    <div className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                        <OptionsMenu 
                            onTake={quiz.state !== 'COMPLETED' ? () => onTakeQuiz(quiz.id) : undefined}
                            onViewResults={quiz.state === 'COMPLETED' ? () => onTakeQuiz(quiz.id) : undefined}
                            onRetake={quiz.state === 'COMPLETED' ? () => setConfirmRetake(true) : undefined} 
                            onDelete={onDeleteClick}
                        />
                    </div>
                )}
            </div>
        </div>
        {confirmRetake && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 p-4">
                <div role="dialog" aria-modal="true" aria-labelledby="sidebar-retake-title" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
                    <h2 id="sidebar-retake-title" className="text-lg font-medium text-ink">Retake this quiz?</h2>
                    <p className="mt-2 text-sm text-ink2">Your previous result on {quiz.quizTopic} will be replaced. This cannot be undone.</p>
                    <div className="mt-6 flex gap-3">
                        <button type="button" onClick={() => setConfirmRetake(false)} className="min-h-11 flex-1 rounded-lg border border-line2 bg-surface font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">Cancel</button>
                        <button type="button" onClick={() => { setConfirmRetake(false); void handleRetake(); }} className="min-h-11 flex-1 rounded-lg bg-accentfill font-medium text-onaccent transition-colors duration-150 hover:bg-accentfill/90 active:scale-[0.98]">Retake</button>
                    </div>
                </div>
            </div>
        )}
        </>
    );
}
