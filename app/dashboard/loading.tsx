import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center bg-bg">
      <LoaderCircle className="h-10 w-10 animate-spin text-accent" strokeWidth={1.5} />
    </div>
  );
}
