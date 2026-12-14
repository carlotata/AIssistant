import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { QuizGeneratorButton } from "./assistant-chat-panel-quiz-button";
import { Toast } from "../shared/toast";
import { SendIcon, PlusIcon, FileIcon, GlobeIcon } from "../icons/dashboard-icons";
import { LoaderCircle } from "lucide-react";
import { LogoMark } from "../shared/logo";
import { prefersReducedMotion } from "@/lib/motion";
import gsap from "gsap";
import type { ChatMessage, QuickAction, Quiz } from "@/types/dashboard";
import { useFileUpload, type UploadedFile } from "@/lib/use-file-upload";
import { getGreeting } from "@/constants/greetings";

const getQuizTopicForMessage = (messages: ChatMessage[], messageIndex: number) => {
    const precedingMessages = messages.slice(0, messageIndex + 1).reverse();
    for (const msg of precedingMessages) {
        // First, check for explicit topic indicators
        const topicPattern = /(?:topic|about|on|for|with)\s+([a-zA-Z0-9\s]{1,40}?)(?=\.|\?|!|$|\s+and|\s+that|\s+quiz)/i;
        const topicMatch = msg.content.match(topicPattern);
        if (topicMatch) return topicMatch[1].trim();
        
        // Then check for "[Topic] quiz" structure, capturing only the last word
        const quizPattern = /\b([a-zA-Z0-9]+)\s+quiz/i;
        const quizMatch = msg.content.match(quizPattern);
        if (quizMatch) return quizMatch[1].trim();
    }
    return "General Study Topic";
};
const getQuizCountForMessage = (messages: ChatMessage[], messageIndex: number) => {
    const precedingMessages = messages.slice(0, messageIndex + 1).reverse();
    for (const msg of precedingMessages) {
        const countMatch = msg.content.match(/(\d+)\s*questions?/i);
        if (countMatch) return parseInt(countMatch[1]);
    }
    return 5;
};

type AttachmentLike = { url?: string; fileUrl?: string; originalName?: string; name?: string; mimeType?: string; type?: string; pages?: number };

function AttachmentPreview({ file, onRemove, progress, isDeletable = true }: { file: AttachmentLike, onRemove: () => void, progress?: number, isDeletable?: boolean }) {
    // Handle both local File, Frontend UploadedFile, and Backend Attachment structures
    const url = file.url || file.fileUrl;
    const name = file.originalName || file.name || 'Unknown File';
    const type = file.mimeType || file.type || '';
    
    const isUploaded = !!url;
    const isImage = type.startsWith('image/');
    
    const imageUrl = isUploaded 
        ? (url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000"}${url}`)
        : '';

    return (
        <div className="group relative flex items-center gap-3 p-2.5 pr-4 rounded-xl bg-raised border border-line2 transition-colors min-w-45 max-w-sm">
            <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${isUploaded ? 'bg-accentsoft text-accent' : 'bg-press text-muted animate-pulse'} overflow-hidden border border-line`}>
                {isImage && isUploaded ? <img src={imageUrl} alt={name} className="h-full w-full object-cover" /> : <FileIcon className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink2 truncate leading-none mb-1.5">{name}</p>
                {progress !== undefined && progress > 0 && progress < 100 ? (
                    <div role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-1 w-full bg-surface rounded-full overflow-hidden border border-line">
                        <div className="h-full bg-accentfill transition-colors duration-200 ease-out" style={{ width: `${progress}%` }} />
                    </div>
                ) : (
                    <div className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${isUploaded ? 'bg-pos' : 'bg-accent animate-pulse'}`} />
                        <p className="text-xs font-medium text-muted">{isUploaded ? `Ready${file.pages ? ` · ${file.pages} pages` : ""}` : 'Uploading'}</p>
                    </div>
                )}
            </div>
            {isDeletable && (
                <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className="grid min-h-11 min-w-11 place-items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 rounded-lg text-muted hover:text-neg hover:bg-neg/10 transition-colors cursor-pointer">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            )}
        </div>
    );
}

type AssistantChatPanelProps = {
   messages: ChatMessage[];
   inputValue: string;
   submitting?: boolean;
   className?: string;
   quickActions: QuickAction[];
   onInputChange: (value: string) => void;
   onSubmitMessage: (content: string, searchMode: boolean, attachments?: UploadedFile[]) => void;
   onQuickAction: (action: QuickAction) => void;
   onNavigate: (view: string) => void;
   onRetryLast?: () => void;
   recentQuizzes: Quiz[];
   user?: any;
};

export function AssistantChatPanel({ messages, inputValue, submitting = false, className = "", quickActions, onInputChange, onSubmitMessage, onQuickAction, onNavigate, recentQuizzes, user, onRetryLast }: AssistantChatPanelProps) {
   const messagesEndRef = useRef<HTMLDivElement | null>(null);
   const fileInputRef = useRef<HTMLInputElement>(null);
   const textareaRef = useRef<HTMLTextAreaElement>(null);
   const prevMsgCountRef = useRef(0);

   const handleComposerResize = (el: HTMLTextAreaElement) => {
       el.style.height = "auto";
       el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
   };
   const [searchMode, setSearchMode] = useState(false);
   const [greeting, setGreeting] = useState("");
   const [attachments, setAttachments] = useState<UploadedFile[]>([]);
   const [isDragging, setIsDragging] = useState(false);
   const { uploadFile, uploading, progress } = useFileUpload();
   const [uploadError, setUploadError] = useState<string | null>(null);
   
   const toggleSearchMode = () => setSearchMode(prev => !prev);
   
   useEffect(() => {
       setGreeting(getGreeting(user?.name, 'chat'));
   }, [user]);

   useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

   useEffect(() => {
       const prev = prevMsgCountRef.current;
       if (messages.length > prev && !prefersReducedMotion()) {
           const el = document.querySelector(`[data-msg-index="${prev}"]`);
           if (el) gsap.fromTo(el, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out", overwrite: true });
       }
       prevMsgCountRef.current = messages.length;
   }, [messages]);

   useEffect(() => {
       if (!inputValue && textareaRef.current) textareaRef.current.style.height = "auto";
   }, [inputValue]);
   const handleFileTrigger = () => fileInputRef.current?.click();
   
   const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      for (const file of files) {
          const uploaded = await uploadFile(file);
          if (uploaded) {
              setAttachments(prev => [...prev, uploaded]);
          } else {
              setUploadError("Failed to upload file. Please ensure it is a supported type and under 10MB.");
          }
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
   };

   const handleDrop = async (e: React.DragEvent) => {
       e.preventDefault(); setIsDragging(false);
       const files = Array.from(e.dataTransfer.files || []);
       for (const file of files) {
           const uploaded = await uploadFile(file);
           if (uploaded) {
               setAttachments(prev => [...prev, uploaded]);
           } else {
               setUploadError("Failed to upload file. Please ensure it is a supported type and under 10MB.");
           }
       }
   };

   const removeAttachment = (index: number) => setAttachments(prev => prev.filter((_, i) => i !== index));
   const handleSubmit = async () => {
       if (submitting || uploading) return;
       if (!inputValue.trim() && attachments.length === 0) return;
       
       onInputChange(""); setAttachments([]);
       onSubmitMessage(inputValue, searchMode, attachments);
   };

   return (
      <section className={`flex flex-col overflow-hidden bg-surface relative ${className} ${isDragging ? 'ring-2 ring-accent ring-inset' : ''}`} onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}>
         {isDragging && (
             <div className="absolute inset-0 z-50 bg-accentsoft flex items-center justify-center pointer-events-none">
                 <div className="bg-surface p-8 rounded-2xl border-2 border-dashed border-accent flex flex-col items-center gap-4">
                     <PlusIcon className="h-12 w-12 text-accent" />
                     <p className="text-xl font-medium text-ink">Drop to study with these files</p>
                 </div>
             </div>
         )}
         <div className="flex-1 space-y-6 overflow-y-auto px-4 sm:px-6 py-6 sm:py-8 scrollbar-hide">
            {messages.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center min-h-100 text-center animate-in fade-in zoom-in duration-200">
                    <div className="mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-ink text-surface">
                        <LogoMark className="h-10 w-10" />
                    </div>
                    <h2 className="text-3xl font-medium text-ink mb-3">{greeting}</h2>
                    <p className="text-ink2 max-w-sm">Ask me anything or upload a file to start learning.</p>
                </div>
            )}
            {messages.map((message, index) => {
                    const isAssistant = message.role === "assistant";
                    const isTriggered = /\[\[GENERATE_QUIZ\]\]/.test(message.content);
                    const cleanContent = message.content.replace(/\[\[GENERATE_QUIZ\]\]/g, "").trim();
                    return (
                        <div key={message.id} data-msg-index={index} className={isAssistant ? "flex items-start gap-3" : "flex justify-end"}>
                            {isAssistant && <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink text-surface"><LogoMark className="h-4 w-4" /></div>}
                            <div className={["relative group max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed", isAssistant ? "bg-raised text-ink rounded-tl-none border border-line2" : "bg-accentfill text-onaccent rounded-br-none"].join(" ")}>
                                {cleanContent && (
                                    <div className="prose dark:prose-invert prose-sm max-w-none whitespace-pre-wrap 
                                        prose-p:my-0.5 prose-ul:my-0.5 prose-li:my-0
                                        prose-headings:mt-1 prose-headings:mb-0.5 prose-headings:font-medium">
                                        <ReactMarkdown 
                                            components={{
                                                a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent underline cursor-pointer" />,
                                                pre: ({node, ...props}) => <pre {...props} className="overflow-x-auto p-3 rounded-lg bg-bg text-xs" />
                                            }}
                                        >{cleanContent}</ReactMarkdown>
                                    </div>
                                )}
                                {message.error && onRetryLast && (
                                    <button type="button" onClick={onRetryLast} className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-line2 bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]">
                                        Try again
                                    </button>
                                )}
                                {message.attachments && message.attachments.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-line2">
                                        {message.attachments.map((file, i) => <AttachmentPreview key={i} file={file as any} onRemove={() => {}} isDeletable={false} />)}
                                    </div>
                                )}
                                {isAssistant && isTriggered && (
                                    <div className="mt-3 pt-3 border-t border-line2">
                                        <QuizGeneratorButton topic={getQuizTopicForMessage(messages, index)} count={getQuizCountForMessage(messages, index)} conversationId={(message as any).conversationId} onNavigate={onNavigate} recentQuizzes={recentQuizzes} />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
                {submitting && (
                    <div className="flex items-start gap-3">
                        <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink text-surface"><LogoMark className="h-4 w-4" /></div>
                        <div role="status" aria-label="Assistant is responding" className="rounded-xl rounded-tl-none border border-line2 bg-raised px-4 py-3"><div className="flex gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-muted animate-typing" /><span className="h-1.5 w-1.5 rounded-full bg-muted animate-typing" style={{ animationDelay: "0.15s" }} /><span className="h-1.5 w-1.5 rounded-full bg-muted animate-typing" style={{ animationDelay: "0.3s" }} /></div></div>
                    </div>
                )}
                <div ref={messagesEndRef} />
             </div>
         <footer className="border-t border-line p-4 bg-surface relative">
            {uploadError && <Toast message={uploadError} onClose={() => setUploadError(null)} />}
            
            {attachments.length > 0 && <div className="mb-4 flex flex-wrap gap-2">{attachments.map((file, i) => <AttachmentPreview key={i} file={file} onRemove={() => removeAttachment(i)} isDeletable={!submitting && !uploading} />)}</div>}
            
            <div className={`relative flex items-center rounded-xl border transition-colors duration-150 ${submitting || uploading ? 'border-accent bg-surface/50 opacity-60' : 'border-line2 bg-raised focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20'} p-2`}>
               <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="hidden" multiple disabled={submitting || uploading} />
               <div className="flex items-center gap-1">
                  <button 
                    type="button" 
                    onClick={handleFileTrigger} 
                    disabled={submitting || uploading} 
                    className="grid min-h-11 min-w-11 place-items-center rounded-lg px-2 text-ink2 transition-colors duration-150 hover:bg-raised hover:text-ink disabled:cursor-not-allowed disabled:hover:text-muted" 
                    aria-label="Attach a file"
                  >
                    {uploading ? <div className="h-5 w-5 border-2 border-accent border-t-transparent rounded-full animate-spin" /> : <PlusIcon className="h-5 w-5" />}
                  </button>
                  <button 
                    type="button" 
                    onClick={toggleSearchMode} 
                    disabled={submitting || uploading}
                    className={`flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors duration-150 ${searchMode ? 'bg-pos/10 text-pos' : 'text-ink2 hover:bg-raised hover:text-ink'} disabled:opacity-30 disabled:cursor-not-allowed`} 
                    aria-label="Web search" aria-pressed={searchMode}
                  >
                    <GlobeIcon className="h-5 w-5" />
                    <span className="hidden sm:inline">{searchMode ? "Web search on" : "Web search"}</span>
                  </button>
               </div>
               <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => { onInputChange(e.target.value); handleComposerResize(e.currentTarget); }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                  disabled={submitting || uploading}
                  rows={1}
                  aria-label="Message"
                  aria-describedby="composer-hint"
                  placeholder={uploading ? "Uploading files" : submitting ? "Waiting for a reply" : attachments.length > 0 ? "Ask about your file…" : searchMode ? "Ask the web and your files…" : "Ask about your topic…"}
                  className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-ink outline-none placeholder:text-muted disabled:cursor-not-allowed"
                />
               <button 
                 type="button" 
                 onClick={handleSubmit}
                 aria-label="Send message" 
                 disabled={submitting || uploading || (!inputValue.trim() && attachments.length === 0)} 
                 className="grid min-h-11 min-w-11 place-items-center rounded-lg p-2 text-accent transition-colors duration-150 hover:text-ink disabled:text-muted disabled:cursor-not-allowed"
               >
                 {submitting ? <LoaderCircle className="h-5 w-5 animate-spin" strokeWidth={1.5} /> : <SendIcon className="h-5 w-5" />}
               </button>
            </div>
            
            <p id="composer-hint" className="mt-2 text-xs text-muted">PDF or PPTX, up to 10MB · Enter to send, Shift+Enter for a new line</p>
            <div className="mt-3 flex flex-row gap-2 justify-between sm:justify-start sm:w-fit">
               {quickActions.map((action) => (
                  <button 
                    key={action.id} 
                    type="button" 
                    onClick={() => { if (submitting || uploading) return; if (attachments.length > 0) { const files = [...attachments]; setAttachments([]); onSubmitMessage(action.prompt, searchMode, files); } else { onQuickAction(action); } }} 
                    disabled={submitting || uploading} 
                    className="flex-1 sm:flex-none truncate rounded-lg border border-line bg-raised px-3 py-2.5 text-xs font-medium text-ink2 hover:bg-accentfill hover:text-onaccent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    {action.label}
                  </button>
               ))}
            </div>
         </footer>
      </section>
   );
}
