import type { Metadata } from "next";
import { GameClient } from "@/components/GameClient";

export const metadata: Metadata = {
  title: "Play — Christmas Town: The Thirteenth Bell",
  description: "Play the interactive horror prologue of Christmas Town: The Thirteenth Bell.",
};

export default function PlayPage() {
  return <GameClient />;
}
