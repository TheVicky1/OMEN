import { ParanormalHandprints } from "./ParanormalHandprints";
import { ParanormalWarnings } from "./ParanormalWarnings";
import { RealisticHorrorEngine } from "./RealisticHorrorEngine";
import type { EntryMode } from "./Gate";

/**
 * Ambient Horror Orchestration System:
 * Centralized manager coordinating paranormal atmospheric phenomena:
 * - Visceral realistic sheet & forked lightning with thunder resonance.
 * - Dynamic peripheral handprints.
 * - Subtle supernatural warning signs.
 */
export function AmbientHorrorManager({ mode }: { mode: EntryMode | null }) {
  if (mode !== "full") return null;

  return (
    <>
      <RealisticHorrorEngine mode={mode} />
      <ParanormalHandprints />
      <ParanormalWarnings />
    </>
  );
}
