import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Room, RoomEvent, RemoteParticipant } from 'livekit-client';
import {
  PROTOCOL_VERSION,
  TOPIC_AGENT,
  type AllowedEmoji,
} from '../services/collaborationProtocol.js';
import {
  encodePayload,
  decodePayloadSafely,
  parseAgentEffectWire,
} from '../services/collaborationTransport.js';
import { HORROR_SOUND_MANIFEST } from '../services/horrorSoundManifest.js';
import { ApiError, requestAgentPlan } from '../services/api.js';
import { matchLocalIntent } from '../services/agent/localIntentEngine.js';
import {
  matchLifecycleIntent,
  type AgentState,
} from '../services/agent/lifecycle.js';
import { CapabilityRegistry } from '../services/agent/capabilityRegistry.js';
import {
  AgentExecutionManager,
  type StepProgress,
} from '../services/agent/executionManager.js';
import { registerOmenCapabilities } from '../services/agent/controllers.js';
import type {
  ActiveVisualEffect,
  TriggerVisualEffectOptions,
  VisualEffectType,
} from './useVisualEffects.js';
import type { UseHorrorSoundsReturn } from './useHorrorSounds.js';
import type { HorrorIntensity } from './useHorrorPreferences.js';

export interface OmenTimelineItem {
  id: string;
  role: 'user' | 'omen';
  text: string;
  timestamp: number;
  status?: 'planning' | 'running' | 'completed' | 'partial_failure' | 'failed' | 'cancelled';
  steps?: StepProgress[];
}

export interface UseOmenAgentOptions {
  room: Room | null | undefined;
  meetingId: string;
  roomToken: string;
  localParticipantIdentity: string;
  localParticipantName: string;
  participants: ReadonlyArray<{ identity: string; name: string }>;
  horrorEnabled: boolean;
  horrorIntensity: HorrorIntensity;
  prefersReducedMotion: boolean;
  activeVisualEffects: ActiveVisualEffect[];
  triggerVisualEffect: (opts: TriggerVisualEffectOptions) => {
    ok: boolean;
    reason?: string;
    effectId?: string;
  };
  stopVisualEffectByType: (type: VisualEffectType) => void;
  clearAllVisualEffects: () => void;
  soundBar?: UseHorrorSoundsReturn;
  sendReaction?: (emoji: AllowedEmoji) => Promise<boolean | void>;
}

export interface UseOmenAgentReturn {
  agentState: AgentState;
  timeline: OmenTimelineItem[];
  isBusy: boolean;
  hasRunningSequence: boolean;
  handleChatSubmit: (text: string) => Promise<{ handledByAgent: boolean; ok: boolean }>;
  cancelActiveSequence: () => void;
  deactivateAgent: () => void;
  registry: CapabilityRegistry;
}

function makeId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useOmenAgent({
  room,
  meetingId,
  roomToken,
  localParticipantIdentity,
  localParticipantName,
  participants,
  horrorEnabled,
  horrorIntensity,
  prefersReducedMotion,
  activeVisualEffects,
  triggerVisualEffect,
  stopVisualEffectByType,
  clearAllVisualEffects,
  soundBar,
  sendReaction,
}: UseOmenAgentOptions): UseOmenAgentReturn {
  const [agentState, setAgentState] = useState<AgentState>('dormant');
  const [timeline, setTimeline] = useState<OmenTimelineItem[]>([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [hasRunningSequence, setHasRunningSequence] = useState(false);

  const executionManagerRef = useRef(new AgentExecutionManager());
  const planAbortRef = useRef<AbortController | null>(null);
  const lastSoundIdRef = useRef<string | null>(null);
  const lastReactionRef = useRef<AllowedEmoji | null>(null);
  const seenRemoteEffectIdsRef = useRef<Set<string>>(new Set());

  const broadcastVisualEffect = useCallback(
    async (
      opts: TriggerVisualEffectOptions & {
        action: 'trigger' | 'stop';
        targetParticipantIdentity?: string;
      }
    ): Promise<boolean> => {
      if (!room || !room.localParticipant) return false;
      try {
        const wire = {
          version: PROTOCOL_VERSION,
          type: 'agent_visual_effect' as const,
          id: makeId(),
          action: opts.action,
          effect: opts.type,
          ...(opts.count !== undefined ? { count: opts.count } : {}),
          ...(opts.durationMs !== undefined ? { durationMs: opts.durationMs } : {}),
          ...(opts.intensity !== undefined ? { intensity: opts.intensity } : {}),
          ...(opts.targetParticipantIdentity
            ? { targetParticipantIdentity: opts.targetParticipantIdentity }
            : {}),
          timestamp: Date.now(),
        };
        const bytes = encodePayload(wire);
        await room.localParticipant.publishData(bytes, {
          reliable: true,
          topic: TOPIC_AGENT,
        });
        return true;
      } catch (err) {
        console.warn('[OMEN:Agent] Failed to broadcast visual effect:', err);
        return false;
      }
    },
    [room]
  );

  // Build extensible CapabilityRegistry bound to live platform controllers
  const registry = useMemo(() => {
    const reg = new CapabilityRegistry();
    registerOmenCapabilities(reg, {
      triggerVisualEffect,
      stopVisualEffectByType,
      clearAllVisualEffects,
      broadcastVisualEffect,
      soundBar,
      sendReaction,
      getLastSoundId: () => lastSoundIdRef.current,
      onSoundPlayed: (id) => {
        lastSoundIdRef.current = id;
      },
      onReactionSent: (emoji) => {
        lastReactionRef.current = emoji;
      },
    });
    return reg;
  }, [
    triggerVisualEffect,
    stopVisualEffectByType,
    clearAllVisualEffects,
    broadcastVisualEffect,
    soundBar,
    sendReaction,
  ]);

  // Listen for reliable room-wide visual effects on TOPIC_AGENT
  useEffect(() => {
    if (!room) return;

    const handleData = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: unknown,
      topic?: string
    ) => {
      if (topic !== TOPIC_AGENT) return;
      if (!participant || participant.identity === localParticipantIdentity) return;

      const raw = decodePayloadSafely(payload);
      if (!raw) return;

      const wire = parseAgentEffectWire(raw);
      if (!wire) return;

      if (seenRemoteEffectIdsRef.current.has(wire.id)) return;
      seenRemoteEffectIdsRef.current.add(wire.id);
      if (seenRemoteEffectIdsRef.current.size > 500) {
        const first = seenRemoteEffectIdsRef.current.values().next().value;
        if (first) seenRemoteEffectIdsRef.current.delete(first);
      }

      if (
        wire.targetParticipantIdentity &&
        wire.targetParticipantIdentity !== localParticipantIdentity
      ) {
        return;
      }

      if (wire.action === 'stop') {
        clearAllVisualEffects();
      } else {
        triggerVisualEffect({
          type: wire.effect,
          count: wire.count,
          durationMs: wire.durationMs,
          intensity: wire.intensity,
        });
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, localParticipantIdentity, triggerVisualEffect, clearAllVisualEffects]);

  const cancelActiveSequence = useCallback(() => {
    planAbortRef.current?.abort();
    planAbortRef.current = null;
    executionManagerRef.current.cancelAll();
    clearAllVisualEffects();
    soundBar?.stopAll();
    setIsPlanning(false);
    setHasRunningSequence(false);
    setTimeline((prev) =>
      prev.map((item) =>
        item.status === 'planning' || item.status === 'running'
          ? {
              ...item,
              status: 'cancelled',
              text: item.status === 'planning' ? 'Cancelled.' : item.text,
              steps: item.steps?.map((s) =>
                s.status === 'pending' || s.status === 'waiting' || s.status === 'running'
                  ? { ...s, status: 'cancelled', summary: 'Cancelled.' }
                  : s
              ),
            }
          : item
      )
    );
  }, [clearAllVisualEffects, soundBar]);

  const deactivateAgent = useCallback(() => {
    setAgentState('deactivating');
    planAbortRef.current?.abort();
    planAbortRef.current = null;
    executionManagerRef.current.reset();
    clearAllVisualEffects();
    soundBar?.stopAll();
    lastSoundIdRef.current = null;
    lastReactionRef.current = null;
    setIsPlanning(false);
    setHasRunningSequence(false);
    setAgentState('dormant');
  }, [clearAllVisualEffects, soundBar]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      planAbortRef.current?.abort();
      executionManagerRef.current.reset();
    };
  }, []);

  const handleChatSubmit = useCallback(
    async (rawText: string): Promise<{ handledByAgent: boolean; ok: boolean }> => {
      const text = rawText.trim();
      if (!text) return { handledByAgent: false, ok: false };

      const lifecycle = matchLifecycleIntent(text);

      if (lifecycle === 'activate') {
        setAgentState('active');
        setTimeline((prev) => [
          ...prev,
          { id: makeId(), role: 'user', text, timestamp: Date.now() },
          {
            id: makeId(),
            role: 'omen',
            text: 'I am here. What shall we do?',
            timestamp: Date.now(),
            status: 'completed',
          },
        ]);
        return { handledByAgent: true, ok: true };
      }

      if (lifecycle === 'deactivate') {
        deactivateAgent();
        setTimeline((prev) => [
          ...prev,
          { id: makeId(), role: 'user', text, timestamp: Date.now() },
          {
            id: makeId(),
            role: 'omen',
            text: 'Until you summon me again.',
            timestamp: Date.now(),
            status: 'completed',
          },
        ]);
        return { handledByAgent: true, ok: true };
      }

      // When dormant, ordinary chat is never intercepted by OMEN
      if (agentState !== 'active') {
        return { handledByAgent: false, ok: true };
      }

      const userMsgId = makeId();
      const omenMsgId = makeId();
      const commandId = makeId();

      setTimeline((prev) => [
        ...prev,
        { id: userMsgId, role: 'user', text, timestamp: Date.now() },
        {
          id: omenMsgId,
          role: 'omen',
          text: 'OMEN is planning...',
          timestamp: Date.now(),
          status: 'planning',
        },
      ]);

      setIsPlanning(true);
      const abortCtrl = new AbortController();
      planAbortRef.current = abortCtrl;

      try {
        const recentHistory = timeline
          .filter((item) => item.status !== 'failed' && item.status !== 'planning')
          .slice(-8)
          .map((item) => ({
            role: item.role === 'user' ? ('user' as const) : ('assistant' as const),
            text: item.text,
          }));

        const availableSounds = HORROR_SOUND_MANIFEST.filter(
          (s) => s.assetStatus === 'ready'
        ).map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          description: s.description,
        }));

        const localPlan = matchLocalIntent(text, {
          commandId,
          participants,
          horrorEnabled,
          lastSoundId: lastSoundIdRef.current,
        });

        const { plan } = localPlan
          ? { plan: localPlan }
          : await requestAgentPlan(
              {
                commandId,
                instruction: text,
                context: {
                  meetingId,
                  participants: [...participants],
                  activeVisualEffects: activeVisualEffects.map((e) => e.type),
                  activeSounds: soundBar?.activeSounds.map((s) => s.soundId) ?? [],
                  lastSoundId: lastSoundIdRef.current,
                  lastReaction: lastReactionRef.current,
                  horrorEnabled,
                  availableSounds,
                  history: recentHistory,
                },
              },
              roomToken,
              abortCtrl.signal
            );

        setIsPlanning(false);
        planAbortRef.current = null;

        if (plan.steps.length === 0) {
          setTimeline((prev) =>
            prev.map((m) =>
              m.id === omenMsgId
                ? { ...m, text: plan.reply, status: 'completed', steps: [] }
                : m
            )
          );
          return { handledByAgent: true, ok: true };
        }

        setHasRunningSequence(true);
        setTimeline((prev) =>
          prev.map((m) =>
            m.id === omenMsgId
              ? {
                  ...m,
                  text: plan.reply,
                  status: 'running',
                  steps: plan.steps.map((s) => ({
                    stepId: s.stepId,
                    toolName: s.toolName,
                    status: 'pending',
                  })),
                }
              : m
          )
        );

        const execResult = await executionManagerRef.current.executePlan(
          plan,
          registry,
          {
            meetingId,
            localParticipantIdentity,
            localParticipantName,
            participants,
            horrorEnabled,
            horrorIntensity,
            prefersReducedMotion,
          },
          (steps) => {
            setTimeline((prev) =>
              prev.map((m) => (m.id === omenMsgId ? { ...m, steps } : m))
            );
          }
        );

        setHasRunningSequence(false);

        const failedStep = execResult.steps.find((s) => s.status === 'failed');
        const finalText =
          execResult.status === 'failed' && failedStep?.summary
            ? failedStep.summary
            : execResult.status === 'partial_failure' && failedStep?.summary
              ? `${plan.reply} (Partial failure: ${failedStep.summary})`
              : plan.reply;

        setTimeline((prev) =>
          prev.map((m) =>
            m.id === omenMsgId
              ? {
                  ...m,
                  text: finalText,
                  status: execResult.status,
                  steps: execResult.steps,
                }
              : m
          )
        );

        return {
          handledByAgent: true,
          ok: execResult.status === 'completed',
        };
      } catch (err) {
        setIsPlanning(false);
        setHasRunningSequence(false);
        planAbortRef.current = null;

        if (abortCtrl.signal.aborted) {
          return { handledByAgent: true, ok: false };
        }

        const isBusyOrUnavailable =
          err instanceof ApiError &&
          (err.status === 429 ||
            err.status >= 500 ||
            err.code.startsWith('AGENT_'));

        const errMsg = isBusyOrUnavailable
          ? 'OMEN is busy scaring others right now. Wait until your turn.'
          : err instanceof Error
            ? err.message
            : 'OMEN is busy scaring others right now. Wait until your turn.';

        setTimeline((prev) =>
          prev.map((m) =>
            m.id === omenMsgId
              ? { ...m, text: errMsg, status: 'failed' }
              : m
          )
        );
        return { handledByAgent: true, ok: false };
      }
    },
    [
      agentState,
      deactivateAgent,
      timeline,
      meetingId,
      participants,
      activeVisualEffects,
      soundBar,
      horrorEnabled,
      roomToken,
      registry,
      localParticipantIdentity,
      localParticipantName,
      horrorIntensity,
      prefersReducedMotion,
    ]
  );

  return {
    agentState,
    timeline,
    isBusy: isPlanning || hasRunningSequence,
    hasRunningSequence,
    handleChatSubmit,
    cancelActiveSequence,
    deactivateAgent,
    registry,
  };
}
