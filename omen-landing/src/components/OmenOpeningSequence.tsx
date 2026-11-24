import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { transition, frameAt, DURATION_MS, remember, type IntroState, type IntroEvent } from '../cinematic/playback';
import { createIntroSound } from '../cinematic/sound';

interface Props { onComplete: (calm: boolean, sound: boolean) => void; onReveal: () => void; replay?: boolean; autoStart?: boolean; initialSound?: boolean }
interface VideoSource { mp4: string; webm?: string }
interface MediaConfig { productionVideo?: VideoSource | null; referenceVideo?: VideoSource | null }

export function OmenOpeningSequence({ onComplete, onReveal, replay = false, autoStart = false, initialSound = false }: Props) {
  const [state, setState] = useState<IntroState>(autoStart ? 'loading' : 'awaiting-entry');
  const [sound, setSound] = useState(initialSound);
  const [calm, setCalm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stateRef = useRef<IntroState>(state);
  const overlay = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const soundRef = useRef(initialSound);
  const audio = useRef<ReturnType<typeof createIntroSound> | null>(null);
  const finished = useRef(false);
  const complete = useRef(onComplete); complete.current = onComplete;
  const reveal = useRef(onReveal); reveal.current = onReveal;
  const send = useCallback((event: IntroEvent) => { const next = transition(stateRef.current, event); stateRef.current = next; setState(next); }, []);
  const finish = useCallback((quiet: boolean, failed = false) => {
    if (finished.current) return;
    finished.current = true;
    audio.current?.stop(); video.current?.pause(); remember();
    send(failed ? 'error' : 'skip');
    complete.current(quiet, soundRef.current);
  }, [send]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') finish(true); };
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => { setCalm(preference.matches); if (preference.matches) finish(true); };
    document.addEventListener('keydown', key); preference.addEventListener('change', change);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', key); preference.removeEventListener('change', change); audio.current?.stop(); };
  }, [finish]);

  const hasStarted = state === 'loading' || state === 'playing' || state === 'revealing';
  useEffect(() => {
    if (!hasStarted) return;
    if (!autoStart && calm) { finish(true); return; }
    if (autoStart) {
      audio.current = createIntroSound();
      if (soundRef.current) { audio.current.unlock(); audio.current.mute(false); }
    }
    let disposed = false; let frame = 0; let elapsed = 0; let previous = performance.now(); let lastFrame = -1; let noProgress = 0;
    let image: HTMLImageElement | null = null; let usingVideo = false; let referenceVideo = false; let started = false; let revealAt: number | null = null;
    const controller = new AbortController(); const element = video.current;
    const fail = () => { if (!disposed) finish(true, true); };
    const ended = () => { if (revealAt !== null) return; audio.current?.stop(); send('ended'); reveal.current(); revealAt = performance.now(); };
    const visibility = () => {
      previous = performance.now();
      if (document.hidden) { element?.pause(); audio.current?.pause(); }
      else { audio.current?.resume(); if (usingVideo && started && revealAt === null) void element?.play().catch(fail); }
    };
    document.addEventListener('visibilitychange', visibility);
    function tick(now: number) {
      if (disposed || finished.current) return;
      const delta = now - previous; previous = now;
      if (!document.hidden) {
        if (revealAt !== null) {
          // Reveal progress uses this same clock and is frozen in hidden tabs.
          elapsed += delta;
          if (overlay.current) overlay.current.style.opacity = String(Math.max(0, 1 - elapsed / 600));
          if (elapsed >= 600) { finished.current = true; remember(); send('revealed'); complete.current(false, soundRef.current); return; }
        } else if (started) {
          if (usingVideo && element) {
            const current = element.currentTime * 1000;
            noProgress = current > elapsed ? 0 : noProgress + delta; elapsed = current;
            if (referenceVideo) audio.current?.tick(elapsed);
            if (noProgress > 8000) { fail(); return; }
          } else if (image && canvas.current) {
            elapsed += delta; const index = frameAt(elapsed);
            if (index !== lastFrame) {
              const context = canvas.current.getContext('2d');
              if (!context) { fail(); return; }
              context.drawImage(image, (index % 4) * 358, Math.floor(index / 4) * 358, 358, 358, 0, 0, 358, 358); lastFrame = index;
            }
            audio.current?.tick(elapsed);
            if (elapsed >= DURATION_MS) { elapsed = 0; ended(); }
          }
        } else { noProgress += delta; if (noProgress > 8000) { fail(); return; } }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    async function load() {
      try {
        const response = await fetch('/cinematic/approved/media.json', { signal: controller.signal });
        if (!response.ok) throw new Error('Missing cinematic manifest');
        const config: MediaConfig = await response.json();
        if (disposed) return;
        const source = config.productionVideo ?? config.referenceVideo;
        if (source && element) {
          usingVideo = true;
          referenceVideo = !config.productionVideo;
          element.src = source.webm && element.canPlayType('video/webm') ? source.webm : source.mp4;
          element.onended = () => { elapsed = 0; ended(); };
          element.onerror = () => {
            usingVideo = false;
            image = new Image();
            image.src = '/cinematic/approved/frames.webp';
            image.decode().then(() => {
              if (disposed) return;
              started = true;
              noProgress = 0;
              previous = performance.now();
              send('ready');
            }).catch(fail);
          };
          element.muted = !soundRef.current;
          try {
            await element.play();
          } catch {
            element.muted = true;
            try {
              await element.play();
            } catch {
              usingVideo = false;
              image = new Image();
              image.src = '/cinematic/approved/frames.webp';
              await image.decode();
            }
          }
          if (disposed) { element.pause(); return; }
          // A real master owns its soundtrack; the silent interpolated reference uses scoped cues.
          if (!referenceVideo) audio.current?.stop();
        } else {
          image = new Image(); image.src = '/cinematic/approved/frames.webp'; await image.decode();
          if (disposed) return;
        }
        if (document.hidden) { element?.pause(); audio.current?.pause(); }
        started = true; noProgress = 0; previous = performance.now(); send('ready');
      } catch { if (!disposed) fail(); }
    }
    void load();
    return () => { disposed = true; audio.current?.stop(); controller.abort(); cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', visibility); if (element) { element.pause(); element.onended = null; element.onerror = null; element.removeAttribute('src'); element.load(); } image = null; };
    // Playback owns subsequent states; changing UI phase must not restart its clock.
  }, [hasStarted, finish, send, autoStart, calm]);

  const start = () => {
    if (calm) { finish(true); return; }
    if (stateRef.current !== 'awaiting-entry') return;
    audio.current = createIntroSound(); if (soundRef.current) { audio.current.unlock(); audio.current.mute(false); }
    send('enter');
  };
  const toggleSound = () => {
    const next = !soundRef.current; soundRef.current = next; setSound(next);
    if (next) audio.current?.unlock(); audio.current?.mute(!next);
    if (video.current) video.current.muted = !next;
  };
  const active = state !== 'awaiting-entry';
  return <div ref={overlay} className={`omen-intro ${state === 'revealing' ? 'omen-intro-revealing' : ''}`} role="dialog" aria-modal="true" aria-label={autoStart ? "OMEN possession encounter" : "OMEN cinematic opening"} data-intro-state={state}>
    <canvas ref={canvas} width={358} height={358} className="omen-intro-media" aria-hidden style={{ visibility: active ? 'visible' : 'hidden' }} />
    <video ref={video} playsInline preload="none" className="omen-intro-media omen-intro-video" aria-hidden />
    {state === 'awaiting-entry' && <div className="omen-intro-entry">
      <span className="font-serif text-4xl tracking-[0.3em] text-bone">OMEN</span>
      <p className="mt-6 text-sm leading-relaxed text-bone-dim">Contains sudden horror imagery.<br />Sound is optional. Enter when you’re ready.</p>
      <button autoFocus onClick={start} className="btn-primary mt-8">{calm ? 'Enter calmly' : replay ? 'Replay opening' : 'Enter OMEN'}</button>
      <button onClick={() => finish(true)} className="mt-5 text-sm text-bone-dim underline underline-offset-4">Skip intro</button>
    </div>}
    <div className="omen-intro-controls">
      <button onClick={toggleSound} aria-pressed={sound} aria-label={sound ? (autoStart ? 'Mute possession sound' : 'Mute intro sound') : (autoStart ? 'Enable possession sound' : 'Enable intro sound')}>{sound ? <Volume2 size={17} /> : <VolumeX size={17} />}<span>Sound {sound ? 'on' : 'off'}</span></button>
      {active && <button onClick={() => finish(true)}>{autoStart ? 'Skip animation' : 'Skip intro'} <span aria-hidden>· Esc</span></button>}
    </div>
    {state === 'loading' && <p className="absolute bottom-20 text-xs text-bone-dim" role="status">{autoStart ? 'Preparing possession…' : 'Preparing the opening…'}</p>}
  </div>;
}
