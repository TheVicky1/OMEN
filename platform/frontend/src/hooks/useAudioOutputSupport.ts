import { useState, useEffect } from 'react';

/**
 * Feature-detects whether the host browser supports HTMLMediaElement.prototype.setSinkId
 * for programmatic audio output (speaker) switching.
 * Supported in Chromium (Chrome, Edge, Brave); not supported in standard Firefox or Safari.
 */
export function useAudioOutputSupport(): boolean {
  const [isSupported, setIsSupported] = useState<boolean>(() => {
    return (
      typeof HTMLMediaElement !== 'undefined' &&
      'setSinkId' in HTMLMediaElement.prototype
    );
  });

  useEffect(() => {
    setIsSupported(
      typeof HTMLMediaElement !== 'undefined' &&
      'setSinkId' in HTMLMediaElement.prototype
    );
  }, []);

  return isSupported;
}

