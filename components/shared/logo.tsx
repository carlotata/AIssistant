import React from "react";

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
    sm: "h-3 w-3",
    md: "h-4.5 w-4.5",
    lg: "h-5 w-5",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  return (
    <div className={`flex items-center gap-2 font-medium tracking-tight ${className}`}>
      <div className={`flex items-center justify-center rounded-lg bg-accentfill ${iconSizes[size]}`}>
        <svg
          className={`${glyphSizes[size]} text-onaccent`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      </div>
      <span className={`text-ink ${textSizes[size]}`}>
        AI<span className="text-accent">ssistant</span>
      </span>
    </div>
  );
}
