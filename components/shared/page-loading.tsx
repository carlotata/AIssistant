import { LoaderCircle } from "lucide-react";
import { Logo } from "./logo";

export function PageLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-bg" aria-busy="true">
      <Logo size="md" />
      <span className="flex items-center gap-2 text-sm text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin text-accent" strokeWidth={1.5} />
        Loading
      </span>
    </div>
  );
}
