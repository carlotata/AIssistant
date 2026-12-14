import React from "react";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12 6C10.2 4.7 7.8 4 4 4.5v13c3.8-.5 6.2.2 8 1.5 1.8-1.3 4.2-2 8-1.5v-13c-3.8-.5-6.2.2-8 1.5Z" />
      <path d="M12 6v13" />
      <path d="M6.8 8.8h2.8" />
      <path d="M6.8 11.8h2.8" />
      <path d="M14.4 8.8h2.8" className="text-highlight" />
      <path d="M14.4 11.8h2.8" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className = "", size = "md" }: LogoProps) {
  const iconSizes = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const glyphSizes = {
    sm: "h-3.5 w-3.5",
    md: "h-5 w-5",
    lg: "h-6 w-6",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <div className={`flex items-center gap-2 font-medium tracking-tight ${className}`}>
      <div className={`flex items-center justify-center rounded-lg bg-ink ${iconSizes[size]}`}>
        <LogoMark className={`${glyphSizes[size]} text-surface`} />
      </div>
      <span className={`text-ink ${textSizes[size]}`}>
        AI<span className="text-accent">ssistant</span>
      </span>
    </div>
  );
}
