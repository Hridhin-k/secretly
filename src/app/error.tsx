"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h2 className="text-xl font-display font-black text-white">Something went wrong</h2>
      <p className="text-sm text-white/50 max-w-md">
        {error.message || "An unexpected error occurred."}
        {error.digest ? ` (ref: ${error.digest})` : ""}
      </p>
      <button type="button" onClick={() => reset()} className="btn-primary px-6 py-2 text-sm">
        Try again
      </button>
    </div>
  );
}
