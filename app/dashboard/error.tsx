"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-screen flex-col items-center justify-center p-8 text-center bg-[#f8fafc] dark:bg-bg">
      <h2 className="text-2xl font-medium text-ink dark:text-ink">Something went wrong</h2>
      <p className="mt-2 text-muted dark:text-ink2">{error.message || "An unexpected error occurred."}</p>
      <button
        onClick={() => reset()}
        className="mt-6 rounded-2xl bg-accentfill px-6 py-3 font-medium text-onaccent transition hover:bg-accentfill"
      >
        Try again
      </button>
    </div>
  );
}
