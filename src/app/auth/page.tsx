import { Suspense } from "react";
import { Auth } from "../../views/Auth";

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-background flex items-center justify-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-bold">Loading…</p>
        </div>
      }
    >
      <Auth />
    </Suspense>
  );
}
