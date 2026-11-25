import { getSoundById, type HorrorSoundEntry } from './horrorSoundManifest';

export const MAX_CACHED_BUFFERS = 16;
export const MAX_DECODED_BYTES = 24 * 1024 * 1024; // 24 MB decoded PCM budget
export const MAX_CONCURRENT_SFX = 4;
export const MAX_SFX_DURATION_MS = 15000;
export const MAX_AMBIENCE_DURATION_MS = 45000;

export type PlaybackMode = 'preview' | 'broadcast' | 'remote';

export type PlayFailureReason =
  | 'unknown_sound'
  | 'asset_unavailable'
  | 'autoplay_blocked'
  | 'muted_remote'
  | 'unsupported';

export interface PlayResult {
  ok: boolean;
  reason?: PlayFailureReason;
}

export interface ActiveSoundSnapshot {
  instanceId: string;
  soundId: string;
  kind: 'sfx' | 'ambience';
  mode: PlaybackMode;
  startedAt: number;
}

export interface HorrorAudioState {
  activeSounds: ActiveSoundSnapshot[];
  autoplayBlocked: boolean;
  unavailableSoundIds: string[];
  cachedBufferCount: number;
  cachedBytes: number;
}

interface CachedBufferEntry {
  buffer: AudioBuffer;
  bytes: number;
}

interface ActiveInstance {
  instanceId: string;
  soundId: string;
  kind: 'sfx' | 'ambience';
  mode: PlaybackMode;
  startedAt: number;
  cleanup: () => void;
}

export function getAudioBufferByteLength(buffer: AudioBuffer): number {
  return buffer.length * buffer.numberOfChannels * 4;
}

/**
 * Zero-dependency Web Audio API engine for OMEN Horror Sound Bar.
 * Completely isolated from LiveKit microphone and meeting speaker tracks.
 */
export class HorrorAudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterVolume = 0.8;
  private muted = false;
  private autoplayBlocked = false;
  private disposed = false;

  private bufferCache = new Map<string, CachedBufferEntry>();
  private totalCachedBytes = 0;
  private unavailableIds = new Set<string>();

  private activeSfx: ActiveInstance[] = [];
  private activeAmbience: ActiveInstance | null = null;
  private listeners = new Set<(state: HorrorAudioState) => void>();

  constructor(initialVolume = 0.8, initialMuted = false) {
    this.masterVolume = initialVolume;
    this.muted = initialMuted;
  }

  subscribe(listener: (state: HorrorAudioState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): HorrorAudioState {
    const activeSounds: ActiveSoundSnapshot[] = [
      ...this.activeSfx.map(({ instanceId, soundId, kind, mode, startedAt }) => ({
        instanceId,
        soundId,
        kind,
        mode,
        startedAt,
      })),
      ...(this.activeAmbience
        ? [
            {
              instanceId: this.activeAmbience.instanceId,
              soundId: this.activeAmbience.soundId,
              kind: this.activeAmbience.kind,
              mode: this.activeAmbience.mode,
              startedAt: this.activeAmbience.startedAt,
            },
          ]
        : []),
    ];

    return {
      activeSounds,
      autoplayBlocked: this.autoplayBlocked,
      unavailableSoundIds: Array.from(this.unavailableIds),
      cachedBufferCount: this.bufferCache.size,
      cachedBytes: this.totalCachedBytes,
    };
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureContext(): AudioContext | null {
    if (this.disposed) return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      typeof window !== 'undefined'
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;

    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    this.masterGain.connect(this.ctx.destination);
    this.autoplayBlocked = this.ctx.state === 'suspended';
    return this.ctx;
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    }
    if (muted) {
      // Stop active remote sounds immediately when muted locally
      this.activeSfx
        .filter((inst) => inst.mode === 'remote')
        .forEach((inst) => inst.cleanup());
      if (this.activeAmbience?.mode === 'remote') {
        this.activeAmbience.cleanup();
      }
    }
  }

  async unlockAudio(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        this.autoplayBlocked = true;
        this.emit();
        return false;
      }
    }

    this.autoplayBlocked = ctx.state !== 'running';
    this.emit();
    return !this.autoplayBlocked;
  }

  private storeInCache(soundId: string, buffer: AudioBuffer): void {
    const bytes = getAudioBufferByteLength(buffer);
    if (bytes > MAX_DECODED_BYTES) {
      // Single buffer exceeds entire decoded memory budget; play without retaining in cache
      return;
    }

    const existing = this.bufferCache.get(soundId);
    if (existing) {
      this.totalCachedBytes -= existing.bytes;
      this.bufferCache.delete(soundId);
    }

    while (
      this.bufferCache.size >= MAX_CACHED_BUFFERS ||
      this.totalCachedBytes + bytes > MAX_DECODED_BYTES
    ) {
      const oldestKey = this.bufferCache.keys().next().value as string | undefined;
      if (!oldestKey) break;
      const oldest = this.bufferCache.get(oldestKey);
      if (oldest) {
        this.totalCachedBytes -= oldest.bytes;
      }
      this.bufferCache.delete(oldestKey);
    }

    this.bufferCache.set(soundId, { buffer, bytes });
    this.totalCachedBytes += bytes;
  }

  private async loadBuffer(entry: HorrorSoundEntry, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(entry.id);
    if (cached) {
      // Refresh LRU order
      this.bufferCache.delete(entry.id);
      this.bufferCache.set(entry.id, cached);
      return cached.buffer;
    }

    try {
      const response = await fetch(entry.filePath);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} loading ${entry.filePath}`);
      }
      // Guard against Vite SPA HTML fallback returning 200 text/html for missing public files
      const contentType = response.headers?.get?.('content-type') || '';
      if (contentType.includes('text/html')) {
        throw new Error(`Invalid audio content-type (${contentType}) for ${entry.filePath}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuffer);
      this.unavailableIds.delete(entry.id);
      this.storeInCache(entry.id, decoded);
      return decoded;
    } catch (err) {
      console.warn(`[OMEN:Audio] Asset unavailable for "${entry.id}":`, err);
      this.unavailableIds.add(entry.id);
      this.emit();
      return null;
    }
  }

  async play(soundId: string, mode: PlaybackMode): Promise<PlayResult> {
    if (this.disposed) return { ok: false, reason: 'unsupported' };

    const entry = getSoundById(soundId);
    if (!entry) {
      return { ok: false, reason: 'unknown_sound' };
    }

    if (mode === 'remote' && this.muted) {
      return { ok: false, reason: 'muted_remote' };
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return { ok: false, reason: 'unsupported' };
    }

    // Attempt resume on user-initiated preview/broadcast
    if (ctx.state === 'suspended') {
      if (mode === 'preview' || mode === 'broadcast') {
        await this.unlockAudio();
      } else {
        this.autoplayBlocked = true;
        this.emit();
        return { ok: false, reason: 'autoplay_blocked' };
      }
    }

    if (ctx.state !== 'running') {
      this.autoplayBlocked = true;
      this.emit();
      return { ok: false, reason: 'autoplay_blocked' };
    }

    const buffer = await this.loadBuffer(entry, ctx);
    if (!buffer) {
      return { ok: false, reason: 'asset_unavailable' };
    }

    if (this.disposed) return { ok: false, reason: 'unsupported' };

    // Concurrency & replacement rules
    if (entry.kind === 'ambience') {
      if (this.activeAmbience) {
        this.activeAmbience.cleanup();
      }
    } else {
      while (this.activeSfx.length >= MAX_CONCURRENT_SFX) {
        const oldest = this.activeSfx.shift();
        oldest?.cleanup();
      }
    }

    let source: AudioBufferSourceNode | null = null;
    let instanceGain: GainNode | null = null;
    let durationTimer: ReturnType<typeof setTimeout> | null = null;
    let cleaned = false;

    const instanceId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${soundId}-${Date.now()}-${Math.random()}`;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;

      if (durationTimer !== null) {
        clearTimeout(durationTimer);
        durationTimer = null;
      }
      if (source) {
        source.onended = null;
        try {
          source.stop();
        } catch {
          // Already stopped
        }
        try {
          source.disconnect();
        } catch {
          // Already disconnected
        }
      }
      if (instanceGain) {
        try {
          instanceGain.disconnect();
        } catch {
          // Already disconnected
        }
      }

      this.activeSfx = this.activeSfx.filter((s) => s.instanceId !== instanceId);
      if (this.activeAmbience?.instanceId === instanceId) {
        this.activeAmbience = null;
      }
      this.emit();
    };

    try {
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = entry.kind === 'ambience' && entry.loopable;

      instanceGain = ctx.createGain();
      instanceGain.gain.value = entry.defaultVolume;

      source.connect(instanceGain);
      instanceGain.connect(this.masterGain);

      const instance: ActiveInstance = {
        instanceId,
        soundId: entry.id,
        kind: entry.kind,
        mode,
        startedAt: Date.now(),
        cleanup,
      };

      if (entry.kind === 'ambience') {
        this.activeAmbience = instance;
      } else {
        this.activeSfx.push(instance);
      }

      source.onended = () => {
        cleanup();
      };

      const maxDuration =
        entry.kind === 'ambience'
          ? Math.min(entry.durationMs, MAX_AMBIENCE_DURATION_MS)
          : Math.min(entry.durationMs, MAX_SFX_DURATION_MS);

      durationTimer = setTimeout(() => {
        cleanup();
      }, maxDuration);

      source.start(0);
      this.emit();
      return { ok: true };
    } catch (err) {
      console.warn(`[OMEN:Audio] Playback failed for "${entry.id}":`, err);
      cleanup();
      return { ok: false, reason: 'unsupported' };
    }
  }

  stopAmbience(): void {
    if (this.activeAmbience) {
      this.activeAmbience.cleanup();
    }
  }

  stopAll(): void {
    [...this.activeSfx].forEach((inst) => inst.cleanup());
    if (this.activeAmbience) {
      this.activeAmbience.cleanup();
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopAll();
    this.bufferCache.clear();
    this.totalCachedBytes = 0;
    this.unavailableIds.clear();
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // Ignore
      }
      this.ctx = null;
    }
    this.listeners.clear();
  }
}

