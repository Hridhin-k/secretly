"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#101018] text-white flex flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-xl font-bold">Secretly hit a critical error</h1>
        <p className="text-sm text-white/60 max-w-md text-center">{error.message}</p>
        <button type="button" onClick={() => reset()} className="rounded-xl bg-primary px-6 py-2 text-sm font-bold text-background">
          Reload
        </button>
      </body>
    </html>
  );
}
