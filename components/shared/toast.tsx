"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ToastProps {
    message: string;
    onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 6000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed right-4 top-4 z-[9999] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-line2 bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lg sm:px-6"
        >
            <div className="h-2 w-2 shrink-0 rounded-full bg-highlight" />
            <span>{message}</span>
            <button
                type="button"
                onClick={onClose}
                aria-label="Dismiss notification"
                className="-mr-1 grid h-11 w-11 min-h-11 min-w-11 place-items-center rounded-lg text-muted transition-colors duration-150 hover:bg-raised hover:text-ink"
            >
                <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
        </div>
    );
}
