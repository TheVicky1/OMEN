import { ParanormalHandprints } from "./ParanormalHandprints";
import { ParanormalWarnings } from "./ParanormalWarnings";
import { DramaticSkullFreeze } from "./DramaticSkullFreeze";
import { Lurker } from "./Lurker";
import { RealisticHorrorEngine } from "./RealisticHorrorEngine";
import type { EntryMode } from "./Gate";

/**
 * Ambient Horror Orchestration System (Section 11):
 * Centralized manager coordinating paranormal phenomena across the site:
 * - Dynamic handprint system with localized dripping fluid.
 * - Unexpected subtle supernatural warnings.
 * - Dramatic 3D revolving anatomical skull freeze event.
 * - Shadow lurker manifestations in peripheral space.
 * - Sudden visceral glitch surges and atmospheric sheet lightning.
 * - Full lifecycle and tab-visibility coordination.
 */
export function AmbientHorrorManager({ mode }: { mode: EntryMode | null }) {
  if (mode !== "full") return null;

  return (
    <>
      <RealisticHorrorEngine mode={mode} />
      <ParanormalHandprints />
      <ParanormalWarnings />
      <DramaticSkullFreeze />
      <Lurker />
    </>
  );
}
