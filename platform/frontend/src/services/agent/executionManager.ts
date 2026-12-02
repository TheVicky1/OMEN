import type {
  AgentRuntimeContext,
  CapabilityExecutionResult,
  CapabilityRegistry,
} from './capabilityRegistry.js';

export interface PlannedToolStep {
  stepId: string;
  toolName: string;
  args: Record<string, unknown>;
  delayMs?: number;
  parallelGroup?: string;
}

export interface AgentPlan {
  commandId: string;
  reply: string;
  needsClarification?: boolean;
  requiresConfirmation?: boolean;
  steps: PlannedToolStep[];
}

export type StepStatus = 'pending' | 'waiting' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface StepProgress {
  stepId: string;
  toolName: string;
  status: StepStatus;
  summary?: string;
}

export interface SequenceExecutionResult {
  commandId: string;
  status: 'completed' | 'partial_failure' | 'failed' | 'cancelled';
  steps: StepProgress[];
}

function waitWithAbort(ms: number, signal: AbortSignal): Promise<boolean> {
  if (ms <= 0) return Promise.resolve(!signal.aborted);
  if (signal.aborted) return Promise.resolve(false);

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      resolve(false);
    };

    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export class AgentExecutionManager {
  private readonly executedCommandIds = new Set<string>();
  private readonly activeControllers = new Map<string, AbortController>();

  isRunning(): boolean {
    return this.activeControllers.size > 0;
  }

  hasExecuted(commandId: string): boolean {
    return this.executedCommandIds.has(commandId);
  }

  cancelAll(): void {
    for (const controller of this.activeControllers.values()) {
      controller.abort();
    }
    this.activeControllers.clear();
  }

  cancelCommand(commandId: string): boolean {
    const controller = this.activeControllers.get(commandId);
    if (!controller) return false;
    controller.abort();
    this.activeControllers.delete(commandId);
    return true;
  }

  reset(): void {
    this.cancelAll();
    this.executedCommandIds.clear();
  }

  async executePlan(
    plan: AgentPlan,
    registry: CapabilityRegistry,
    baseContext: Omit<AgentRuntimeContext, 'abortSignal'>,
    onProgress?: (steps: StepProgress[]) => void
  ): Promise<SequenceExecutionResult> {
    if (this.executedCommandIds.has(plan.commandId)) {
      return {
        commandId: plan.commandId,
        status: 'cancelled',
        steps: plan.steps.map((s) => ({
          stepId: s.stepId,
          toolName: s.toolName,
          status: 'cancelled',
          summary: 'Duplicate command ignored.',
        })),
      };
    }

    this.executedCommandIds.add(plan.commandId);
    const controller = new AbortController();
    this.activeControllers.set(plan.commandId, controller);

    const progress: StepProgress[] = plan.steps.map((s) => ({
      stepId: s.stepId,
      toolName: s.toolName,
      status: 'pending',
    }));

    const emit = () => onProgress?.(progress.map((p) => ({ ...p })));
    emit();

    const runStep = async (step: PlannedToolStep, idx: number): Promise<CapabilityExecutionResult> => {
      if (controller.signal.aborted) {
        progress[idx] = { ...progress[idx], status: 'cancelled', summary: 'Cancelled.' };
        emit();
        return { ok: false, summary: 'Cancelled.', errorCode: 'CANCELLED' };
      }

      if (step.delayMs && step.delayMs > 0) {
        progress[idx] = {
          ...progress[idx],
          status: 'waiting',
          summary: `Waiting ${Math.round(step.delayMs / 1000)}s...`,
        };
        emit();
        const proceeded = await waitWithAbort(step.delayMs, controller.signal);
        if (!proceeded) {
          progress[idx] = { ...progress[idx], status: 'cancelled', summary: 'Cancelled during delay.' };
          emit();
          return { ok: false, summary: 'Cancelled during delay.', errorCode: 'CANCELLED' };
        }
      }

      progress[idx] = { ...progress[idx], status: 'running' };
      emit();

      const res = await registry.execute(step.toolName, step.args, {
        ...baseContext,
        abortSignal: controller.signal,
      });

      if (controller.signal.aborted && res.errorCode === 'CANCELLED') {
        progress[idx] = { ...progress[idx], status: 'cancelled', summary: res.summary };
      } else {
        progress[idx] = {
          ...progress[idx],
          status: res.ok ? 'completed' : 'failed',
          summary: res.summary,
        };
      }
      emit();
      return res;
    };

    try {
      let i = 0;
      while (i < plan.steps.length) {
        if (controller.signal.aborted) {
          for (let j = i; j < plan.steps.length; j++) {
            progress[j] = { ...progress[j], status: 'cancelled', summary: 'Cancelled.' };
          }
          emit();
          break;
        }

        const current = plan.steps[i];
        if (current.parallelGroup) {
          const group = current.parallelGroup;
          const batchIndices: number[] = [];
          while (i < plan.steps.length && plan.steps[i].parallelGroup === group) {
            batchIndices.push(i);
            i++;
          }
          await Promise.all(batchIndices.map((idx) => runStep(plan.steps[idx], idx)));
        } else {
          await runStep(current, i);
          i++;
        }
      }

      const anyCancelled = progress.some((p) => p.status === 'cancelled');
      const anyFailed = progress.some((p) => p.status === 'failed');
      const anyCompleted = progress.some((p) => p.status === 'completed');

      let status: SequenceExecutionResult['status'] = 'completed';
      if (anyCancelled && !anyCompleted) {
        status = 'cancelled';
      } else if (anyFailed && anyCompleted) {
        status = 'partial_failure';
      } else if (anyFailed) {
        status = 'failed';
      } else if (anyCancelled) {
        status = 'cancelled';
      }

      return { commandId: plan.commandId, status, steps: progress };
    } finally {
      this.activeControllers.delete(plan.commandId);
    }
  }
}

