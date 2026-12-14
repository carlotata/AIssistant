"use client";

import { useEffect } from "react";

interface ToastProps {
    message: string;
    onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-4 right-4 z-9999 bg-surface border border-line2 text-ink px-4 py-3 sm:px-8 sm:py-4 rounded-xl shadow-2xl transition-colors duration-150 ease-out translate-x-0 opacity-100 text-sm sm:text-base font-medium flex items-center gap-3 pointer-events-none max-w-[calc(100vw-2rem)]">
            <div className="h-2 w-2 rounded-full bg-highlight shrink-0" />
            {message}
        </div>
    );
}
