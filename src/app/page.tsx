import { Suspense } from "react";
import { Home } from "../views/Home";
import { FeedSkeleton } from "../components/FeedSkeleton";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 max-w-4xl mx-auto py-10 px-6">
          <FeedSkeleton rows={3} />
        </div>
      }
    >
      <Home />
    </Suspense>
  );
}
