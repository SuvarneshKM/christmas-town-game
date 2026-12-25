import { existsSync } from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { STORY_MANIFEST } from "@/data/story";
import { DevToolsClient } from "@/components/DevToolsClient";

export const metadata = {
  title: "Dev Tools — Christmas Town: The Thirteenth Bell",
};

export default function DevPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const missingAudioFiles: { nodeId: string; lineId: string; src: string }[] = [];
  const localAudioFiles: { nodeId: string; lineId: string; src: string }[] = [];

  for (const node of Object.values(STORY_MANIFEST.nodes)) {
    for (const line of node.lines) {
      const src = line.audio?.src;
      if (!src || !src.startsWith("/")) continue;
      const diskPath = path.join(process.cwd(), "public", src.slice(1));
      if (existsSync(diskPath)) {
        localAudioFiles.push({ nodeId: node.id, lineId: line.id, src });
      } else {
        missingAudioFiles.push({ nodeId: node.id, lineId: line.id, src });
      }
    }
  }

  return (
    <DevToolsClient
      missingAudioFiles={missingAudioFiles}
      localAudioFiles={localAudioFiles}
    />
  );
}
