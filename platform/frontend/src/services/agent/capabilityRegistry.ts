import { z } from 'zod';

export type CapabilityRiskLevel = 'low' | 'medium' | 'high';
export type CapabilityScope = 'local' | 'room' | 'targeted';

export interface CapabilityExecutionResult {
  ok: boolean;
  summary: string;
  data?: Record<string, unknown>;
  errorCode?: string;
}

export interface AgentRuntimeContext {
  meetingId: string;
  localParticipantIdentity: string;
  localParticipantName: string;
  participants: ReadonlyArray<{ identity: string; name: string }>;
  horrorEnabled: boolean;
  horrorIntensity: 'full' | 'reduced';
  prefersReducedMotion: boolean;
  abortSignal: AbortSignal;
}

export interface CapabilityDescriptor<TInput = Record<string, unknown>> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  /** JSON Schema exposed to the LLM planner */
  jsonSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  riskLevel: CapabilityRiskLevel;
  scope: CapabilityScope;
  requiresConfirmation?: boolean;
  permissions: readonly string[];
  execute: (
    input: TInput,
    context: AgentRuntimeContext
  ) => Promise<CapabilityExecutionResult>;
}

export interface CapabilitySummary {
  name: string;
  description: string;
  jsonSchema: CapabilityDescriptor['jsonSchema'];
  riskLevel: CapabilityRiskLevel;
  scope: CapabilityScope;
  requiresConfirmation: boolean;
  permissions: readonly string[];
}

export class CapabilityRegistry {
  private readonly capabilities = new Map<string, CapabilityDescriptor<unknown>>();

  register<TInput>(descriptor: CapabilityDescriptor<TInput>): () => void {
    this.capabilities.set(
      descriptor.name,
      descriptor as CapabilityDescriptor<unknown>
    );
    return () => {
      this.capabilities.delete(descriptor.name);
    };
  }

  unregister(name: string): boolean {
    return this.capabilities.delete(name);
  }

  has(name: string): boolean {
    return this.capabilities.has(name);
  }

  get(name: string): CapabilityDescriptor<unknown> | undefined {
    return this.capabilities.get(name);
  }

  listSummaries(): CapabilitySummary[] {
    return Array.from(this.capabilities.values()).map((cap) => ({
      name: cap.name,
      description: cap.description,
      jsonSchema: cap.jsonSchema,
      riskLevel: cap.riskLevel,
      scope: cap.scope,
      requiresConfirmation: Boolean(cap.requiresConfirmation || cap.riskLevel === 'high'),
      permissions: cap.permissions,
    }));
  }

  async execute(
    name: string,
    rawArgs: unknown,
    context: AgentRuntimeContext
  ): Promise<CapabilityExecutionResult> {
    if (context.abortSignal.aborted) {
      return {
        ok: false,
        summary: 'Action cancelled before execution.',
        errorCode: 'CANCELLED',
      };
    }

    const cap = this.capabilities.get(name);
    if (!cap) {
      return {
        ok: false,
        summary: `Capability "${name}" is not registered.`,
        errorCode: 'UNKNOWN_CAPABILITY',
      };
    }

    const parsed = cap.inputSchema.safeParse(rawArgs ?? {});
    if (!parsed.success) {
      return {
        ok: false,
        summary: `Invalid arguments for "${name}": ${parsed.error.issues
          .map((e) => e.message)
          .join('; ')}`,
        errorCode: 'INVALID_ARGUMENTS',
      };
    }

    try {
      return await cap.execute(parsed.data, context);
    } catch (err) {
      return {
        ok: false,
        summary: err instanceof Error ? err.message : `Capability "${name}" failed.`,
        errorCode: 'EXECUTION_ERROR',
      };
    }
  }
}
