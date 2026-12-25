import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import {
  VoiceLabClient,
  type CastingAuditionEntry,
} from "@/components/VoiceLabClient";

export const metadata = {
  title: "Voice Director's Lab — Christmas Town",
};

export default function VoiceLabPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  let initialApprovedIds: string[] = [];
  const approvalsPath = path.join(process.cwd(), "scripts", "voice-approvals.json");
  if (existsSync(approvalsPath)) {
    try {
      const parsed = JSON.parse(readFileSync(approvalsPath, "utf8")) as Record<string, unknown>;
      initialApprovedIds = Object.keys(parsed);
    } catch {
      initialApprovedIds = [];
    }
  }

  let castingAuditions: CastingAuditionEntry[] = [];
  const auditionsPath = path.join(process.cwd(), "src", "data", "castingAuditions.json");
  if (existsSync(auditionsPath)) {
    try {
      const parsed = JSON.parse(readFileSync(auditionsPath, "utf8")) as {
        entries?: CastingAuditionEntry[];
      };
      if (Array.isArray(parsed.entries)) {
        castingAuditions = parsed.entries;
      }
    } catch {
      castingAuditions = [];
    }
  }

  return (
    <VoiceLabClient
      initialApprovedIds={initialApprovedIds}
      castingAuditions={castingAuditions}
    />
  );
}
