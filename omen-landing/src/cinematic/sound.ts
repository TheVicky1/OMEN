/** Original restrained prototype sound; exclusively owned by one intro. */
export function createIntroSound() {
  let context: AudioContext | null = null;
  let output: GainNode | null = null;
  let enabled = false;
  const crossed = new Set<number>();
  function unlock() {
    try {
      context ??= new AudioContext();
      if (!output) { output = context.createGain(); output.gain.value = 0; output.connect(context.destination); }
      void context.resume().catch(() => {});
    } catch { /* Silent playback remains usable. */ }
  }
  function mute(on: boolean) {
    enabled = !on;
    if (output && context) { output.gain.cancelScheduledValues(context.currentTime); output.gain.setValueAtTime(on ? 0 : 0.14, context.currentTime); }
  }
  function tick(ms: number) {
    for (const [at, frequency, duration] of [[350, 90, 0.7], [1050, 65, 0.8], [2100, 48, 0.16], [2450, 110, 0.3], [2950, 42, 0.35]]) {
      if (ms < at || crossed.has(at)) continue;
      crossed.add(at);
      if (!enabled || !context || !output || ms - at > 150) continue;
      const oscillator = context.createOscillator(); const gain = context.createGain(); const now = context.currentTime;
      oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.exponentialRampToValueAtTime(frequency / 2, now + duration);
      gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(0.6, now + 0.025); gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(output); oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); }; oscillator.start(); oscillator.stop(now + duration);
    }
  }
  return { unlock, mute, tick, pause: () => { if (context) void context.suspend().catch(() => {}); }, resume: () => { if (context) void context.resume().catch(() => {}); }, stop: () => { if (context) void context.close().catch(() => {}); context = null; output = null; crossed.clear(); } };
}
