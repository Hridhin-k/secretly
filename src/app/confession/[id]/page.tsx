import type { Metadata } from "next";
import { ConfessionDetail } from "../../../views/ConfessionDetail";
import { createClient } from "@/utils/supabase/server";
import { buildConfessionDetail } from "@/src/server/data/feed-builder";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const supabase = await createClient();
    const detail = await buildConfessionDetail(supabase, undefined, id);
    if ("error" in detail) {
      return { title: "Whisper · Secretly", description: "Anonymous confessions" };
    }
    const excerpt = detail.confession.content.slice(0, 160).trim();
    const title = excerpt.length > 0 ? `${excerpt.slice(0, 72)}… · Secretly` : "Whisper · Secretly";
    return {
      title,
      description: excerpt,
      openGraph: {
        title: "Secretly",
        description: excerpt || "Read this whisper on Secretly.",
        type: "article",
      },
      twitter: {
        card: "summary_large_image",
        title: "Secretly",
        description: excerpt || "Anonymous whisper",
      },
    };
  } catch {
    return { title: "Whisper · Secretly" };
  }
}

export default function ConfessionDetailPage() {
  return <ConfessionDetail />;
}
