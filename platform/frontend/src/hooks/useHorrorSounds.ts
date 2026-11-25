import { useState, useEffect, useCallback, useRef } from 'react';
import { Room, RoomEvent, ConnectionState, RemoteParticipant } from 'livekit-client';
import { PROTOCOL_VERSION, TOPIC_SOUND } from '../services/collaborationProtocol';
import {
  encodePayload,
  decodePayloadSafely,
  parseSoundEventWire,
  resolveSenderIdentity,
} from '../services/collaborationTransport';
import { getSoundById } from '../services/horrorSoundManifest';
import {
  HorrorAudioManager,
  type ActiveSoundSnapshot,
  type HorrorAudioState,
  type PlayFailureReason,
} from '../services/horrorAudioManager';
import { useSoundPreferences } from './useSoundPreferences';

export interface UseHorrorSoundsOptions {
  room: Room | null | undefined;
}

export interface UseHorrorSoundsReturn {
  activeSounds: ActiveSoundSnapshot[];
  autoplayBlocked: boolean;
  unavailableSoundIds: string[];
  masterVolume: number;
  muted: boolean;
  canBroadcast: boolean;
  isCooldownActive: boolean;
  lastError: string | null;
  lastAnnouncement: string;
  setMasterVolume: (volume: number) => void;
  toggleMute: () => void;
  unlockAudio: () => Promise<boolean>;
  previewSound: (soundId: string) => Promise<boolean>;
  broadcastSound: (soundId: string) => Promise<boolean>;
  stopAll: () => void;
  clearError: () => void;
}

const REMOTE_RATE_LIMIT_WINDOW_MS = 2000;
const REMOTE_RATE_LIMIT_MAX = 2;
const MAX_SEEN_IDS = 1000;

function formatFailureMessage(reason: PlayFailureReason | undefined, soundName: string): string {
  switch (reason) {
    case 'asset_unavailable':
      return `"${soundName}" audio asset is pending or unavailable.`;
    case 'autoplay_blocked':
      return 'Browser blocked audio playback. Click "Enable OMEN Audio" to unlock.';
    case 'unknown_sound':
      return 'Unknown sound effect requested.';
    default:
      return `Unable to play "${soundName}".`;
  }
}

export function useHorrorSounds({ room }: UseHorrorSoundsOptions): UseHorrorSoundsReturn {
  const { masterVolume, muted, setMasterVolume, toggleMute } = useSoundPreferences();

  const managerRef = useRef<HorrorAudioManager | null>(null);
  if (!managerRef.current) {
    managerRef.current = new HorrorAudioManager(masterVolume, muted);
  }

  const [audioState, setAudioState] = useState<HorrorAudioState>(() =>
    managerRef.current!.getState()
  );
  const [isConnected, setIsConnected] = useState<boolean>(() =>
    Boolean(room && room.state === ConnectionState.Connected)
  );
  const [isCooldownActive, setIsCooldownActive] = useState<boolean>(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastAnnouncement, setLastAnnouncement] = useState<string>('');

  const seenIdsRef = useRef<Set<string>>(new Set());
  const remoteRatesRef = useRef<Map<string, number[]>>(new Map());
  const cooldownUntilRef = useRef<number>(0);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync volume & mute preferences into Web Audio GainNode immediately
  useEffect(() => {
    managerRef.current?.setMasterVolume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    managerRef.current?.setMuted(muted);
  }, [muted]);

  // Subscribe to HorrorAudioManager state updates & clean up on unmount
  useEffect(() => {
    const manager = managerRef.current;
    if (!manager) return;

    const unsubscribe = manager.subscribe((snapshot) => {
      setAudioState(snapshot);
    });

    return () => {
      unsubscribe();
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
      seenIdsRef.current.clear();
      remoteRatesRef.current.clear();
      manager.dispose();
      managerRef.current = null;
    };
  }, []);

  // Track room connection state
  useEffect(() => {
    if (!room) {
      setIsConnected(false);
      return;
    }

    const updateState = (state: ConnectionState) => {
      setIsConnected(state === ConnectionState.Connected);
    };

    updateState(room.state);
    room.on(RoomEvent.ConnectionStateChanged, updateState);
    return () => {
      room.off(RoomEvent.ConnectionStateChanged, updateState);
    };
  }, [room]);

  // Listen for incoming remote sound events over LiveKit data channel
  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: unknown,
      topic?: string
    ) => {
      if (topic !== TOPIC_SOUND) return;

      const data = decodePayloadSafely(payload);
      if (!data) return;

      const wireEvent = parseSoundEventWire(data);
      if (!wireEvent) return;

      const entry = getSoundById(wireEvent.soundId);
      if (!entry) return; // Reject unregistered soundIds

      if (seenIdsRef.current.has(wireEvent.id)) return;

      const { identity, name } = resolveSenderIdentity(participant);

      // Discard echo from local participant
      if (room.localParticipant?.identity && identity === room.localParticipant.identity) {
        return;
      }

      // Per-remote-sender rate limit (max 2 / 2000ms)
      const now = Date.now();
      const history = remoteRatesRef.current.get(identity) || [];
      const recent = history.filter((t) => now - t < REMOTE_RATE_LIMIT_WINDOW_MS);
      if (recent.length >= REMOTE_RATE_LIMIT_MAX) {
        return;
      }
      recent.push(now);
      remoteRatesRef.current.set(identity, recent);

      seenIdsRef.current.add(wireEvent.id);
      if (seenIdsRef.current.size > MAX_SEEN_IDS) {
        const iter = seenIdsRef.current.values();
        for (let i = 0; i < 200; i++) {
          const item = iter.next();
          if (item.done) break;
          seenIdsRef.current.delete(item.value);
        }
      }

      const manager = managerRef.current;
      if (!manager) return;

      if (wireEvent.action === 'stop_ambience') {
        manager.stopAmbience();
        return;
      }

      void manager.play(entry.id, 'remote').then((res) => {
        if (res.ok) {
          setLastAnnouncement(`${name} played ${entry.name}`);
        } else if (res.reason === 'autoplay_blocked') {
          setLastError('Incoming OMEN sound blocked by browser autoplay. Click "Enable OMEN Audio".');
        }
      });
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);
    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room]);

  const unlockAudio = useCallback(async (): Promise<boolean> => {
    const ok = (await managerRef.current?.unlockAudio()) ?? false;
    if (ok) {
      setLastError(null);
    }
    return ok;
  }, []);

  const previewSound = useCallback(async (soundId: string): Promise<boolean> => {
    const entry = getSoundById(soundId);
    const manager = managerRef.current;
    if (!entry || !manager) return false;

    setLastError(null);
    const res = await manager.play(soundId, 'preview');
    if (!res.ok) {
      setLastError(formatFailureMessage(res.reason, entry.name));
      return false;
    }
    return true;
  }, []);

  const broadcastSound = useCallback(
    async (soundId: string): Promise<boolean> => {
      if (!room || !isConnected) return false;

      const entry = getSoundById(soundId);
      const manager = managerRef.current;
      if (!entry || !manager) return false;

      const now = Date.now();
      if (now < cooldownUntilRef.current) {
        return false;
      }

      setLastError(null);

      // Requirement 3: Verify asset loads & plays locally BEFORE broadcasting.
      // Never broadcast a sound event if the sender's audio asset is unavailable.
      const res = await manager.play(soundId, 'broadcast');
      if (!res.ok) {
        setLastError(formatFailureMessage(res.reason, entry.name));
        return false;
      }

      // Engage category-specific cooldown (1.5s SFX, 2s ambience, 4s jump scares)
      cooldownUntilRef.current = now + entry.cooldownMs;
      setIsCooldownActive(true);
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
      cooldownTimerRef.current = setTimeout(() => {
        setIsCooldownActive(false);
        cooldownTimerRef.current = null;
      }, entry.cooldownMs);

      const id = crypto.randomUUID();
      seenIdsRef.current.add(id);

      const wirePayload = {
        version: PROTOCOL_VERSION,
        type: 'sound_effect',
        id,
        soundId: entry.id,
        action: 'play',
        timestamp: now,
      };

      try {
        const bytes = encodePayload(wirePayload);
        await room.localParticipant.publishData(bytes, {
          reliable: false,
          topic: TOPIC_SOUND,
        });
        setLastAnnouncement(`You played ${entry.name} for the room`);
        return true;
      } catch (err) {
        console.warn('[OMEN:Sound] Failed to broadcast sound event:', err);
        setLastError('Failed to broadcast sound to room.');
        return false;
      }
    },
    [room, isConnected]
  );

  const stopAll = useCallback(() => {
    managerRef.current?.stopAll();
  }, []);

  const clearError = useCallback(() => {
    setLastError(null);
  }, []);

  return {
    activeSounds: audioState.activeSounds,
    autoplayBlocked: audioState.autoplayBlocked,
    unavailableSoundIds: audioState.unavailableSoundIds,
    masterVolume,
    muted,
    canBroadcast: isConnected,
    isCooldownActive,
    lastError,
    lastAnnouncement,
    setMasterVolume,
    toggleMute,
    unlockAudio,
    previewSound,
    broadcastSound,
    stopAll,
    clearError,
  };
}

