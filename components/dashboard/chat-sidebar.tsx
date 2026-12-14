import { useState, useRef, useEffect } from "react";
import { ChatIcon, ClockIcon, ListChecksIcon, TrendUpIcon } from "../icons/dashboard-icons";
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

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={menuRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="text-muted hover:text-ink p-1 cursor-pointer">
                •••
            </button>
            {isOpen && (
                <div className="absolute right-0 top-6 w-32 bg-raised rounded-lg shadow-xl border border-line z-50 overflow-hidden">
                    {onTake && (
                        <button onClick={() => { onTake(); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-xs text-accent hover:bg-press font-medium cursor-pointer">Take Now</button>
                    )}
                    {onViewResults && (
                        <button onClick={() => { onViewResults(); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-xs text-pos hover:bg-press font-medium cursor-pointer">View Results</button>
                    )}
                    {onRetake && (
                        <button onClick={() => { onRetake(); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-xs text-accent hover:bg-press font-medium cursor-pointer">Retake</button>
                    )}
                    {onView && (
                        <button onClick={() => { onView(); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-xs text-ink hover:bg-press font-medium cursor-pointer">View Now</button>
                    )}
                    <button onClick={() => { 
                        onDelete(); 
                        setIsOpen(false); 
                    }} className="w-full text-left px-4 py-2 text-xs text-neg hover:bg-press font-medium cursor-pointer">Delete</button>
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
        `flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition-colors cursor-pointer ${currentView === view ? 'bg-raised text-ink shadow-[inset_3px_0_0_0_var(--highlight)]' : 'text-ink2 hover:bg-raised hover:text-ink'}`;

    const filteredConversations = conversations.filter(c => 
        (c.title || "Untitled Chat").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredQuizzes = quizzes.filter(q => 
        q.quizTopic.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Auto-expand on search
    useEffect(() => {
        if (searchQuery.trim()) {
            setQuizzesExpanded(true);
            setChatsExpanded(true);
        }
    }, [searchQuery]);

    return (
        <aside className={`fixed inset-y-0 left-0 z-30 w-full lg:w-72 border-r border-line bg-surface p-4 flex flex-col transition-transform duration-150 ease-in-out lg:relative lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="mb-8 px-2 flex items-center justify-between">
                <Logo size="md" />
                <button 
                    onClick={onClose}
                    className="p-2 rounded-xl text-ink2 hover:text-ink hover:bg-raised transition-colors cursor-pointer lg:hidden"
                    aria-label="Close sidebar"
                >
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <button onClick={onNewChat} className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accentfill px-4 py-3.5 text-sm font-medium text-onaccent hover:bg-accentfill cursor-pointer shadow-lg active:scale-[0.98] transition-colors">
                New Chat +
            </button>

            <nav className="mb-6 space-y-1">
                <button onClick={() => onNavigate("dashboard")} className={navLinkClass("dashboard")}>
                    <ChatIcon className="h-4 w-4" />
                    Dashboard
                </button>
                <button onClick={() => onNavigate("quiz")} className={navLinkClass("quiz")}>
                    <ListChecksIcon className="h-4 w-4" />
                    Quizzes
                </button>
                <button onClick={() => onNavigate("progress")} className={navLinkClass("progress")}>
                    <TrendUpIcon className="h-4 w-4" />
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
                        placeholder="Search..."
                        className="w-full rounded-lg bg-bg border border-line pl-9 pr-3 py-2 text-xs text-ink outline-none focus:border-accent transition-colors placeholder:text-muted shadow-inner"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1 scrollbar-hide">
                {/* Collapsible Quizzes Section */}
                <section>
                    <button 
                        onClick={() => setQuizzesExpanded(!quizzesExpanded)}
                        className="w-full px-2 flex items-center justify-between py-1 group cursor-pointer hover:bg-raised rounded transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <svg className={`h-2.5 w-2.5 text-muted transition-transform duration-200 ${quizzesExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                            <h3 className="text-xs lg:text-xs font-medium text-muted group-hover:text-ink2">Quizzes</h3>
                        </div>
                    </button>
                    
                    {quizzesExpanded && (
                        <div className="space-y-0.5 mt-0.5">
                            {filteredQuizzes.length === 0 ? (
                                <p className="px-7 text-xs lg:text-xs text-muted ">{searchQuery ? "No matches" : "Empty"}</p>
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
                        className="w-full px-2 flex items-center justify-between py-1 group cursor-pointer hover:bg-raised rounded transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <svg className={`h-2.5 w-2.5 text-muted transition-transform duration-200 ${chatsExpanded ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                            <h3 className="text-xs lg:text-xs font-medium text-muted group-hover:text-ink2">History</h3>
                        </div>
                    </button>

                    {chatsExpanded && (
                        <div className="space-y-0.5 mt-0.5">
                            {filteredConversations.length === 0 ? (
                                <p className="px-7 text-xs lg:text-xs text-muted ">{searchQuery ? "No matches" : "Empty"}</p>
                            ) : filteredConversations.map((conv) => (
                                <div key={conv.id} className="pl-4 pr-1">
                                    <div className="flex items-center justify-between px-2 py-1.5 text-xs lg:text-xs text-ink2 hover:bg-raised rounded-lg group transition-colors">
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
                    Help Center
                </a>
                <button onClick={onLogout} className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-neg hover:bg-neg/10 hover:text-neg transition-colors cursor-pointer">
                    <span>Log Out</span>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                </button>
            </div>
        </aside>
    );
}

function QuizSidebarItem({ quiz, onTakeQuiz, onRetakeQuiz, onDeleteClick }: { quiz: Quiz, onTakeQuiz: (id: number) => void, onRetakeQuiz: (quizId: number) => Promise<void>, onDeleteClick: () => void }) {
    const [isGenerating, setIsGenerating] = useState(false);
    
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
        <div className="flex items-center justify-between px-2 py-1.5 text-xs lg:text-xs text-ink2 hover:bg-raised rounded-lg group transition-colors">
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
                            onRetake={quiz.state === 'COMPLETED' ? handleRetake : undefined} 
                            onDelete={onDeleteClick}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
