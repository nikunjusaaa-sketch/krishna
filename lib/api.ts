import type { RoopId } from './roops.config';

/**
 * /converse client. Real wiring lands in Checkpoint B (Supabase Edge Function).
 * For now this exposes the typed surface so screens can be built against it.
 */

export type Mode = 'voice' | 'text';

export interface ConverseMessage {
  readonly role: 'user' | 'krishna';
  readonly text: string;
}

export interface ConverseRequest {
  readonly sessionId: string;
  readonly message: string;
  readonly history: readonly ConverseMessage[];
  readonly mode: Mode;
  readonly profile: {
    readonly name?: string;
    readonly language?: string;
  };
}

export interface ConverseChunk {
  readonly type: 'token' | 'meta' | 'done' | 'error';
  readonly text?: string; // for 'token'
  readonly roop?: RoopId; // for 'meta'/'done'
  readonly crisis?: boolean; // for 'meta'/'done'
  readonly error?: string;
}

/**
 * Stub stream — yields a canned reply. Replaced in Checkpoint B by an SSE
 * fetch against the Supabase Edge Function. Marked clearly so it's easy to
 * find later.
 */
// TODO: wire streaming /converse Edge Function (Checkpoint B).
export async function* converseStream(
  req: ConverseRequest,
): AsyncGenerator<ConverseChunk, void, unknown> {
  // Crude local echo so the chat screen has something to show during dev.
  const reply =
    req.mode === 'voice'
      ? "I'm here. Tell me."
      : "I'm here. Take your time — tell me what's sitting closest to you right now.";
  const tokens = reply.split(' ');
  yield { type: 'meta', roop: 'sakha', crisis: false };
  for (const t of tokens) {
    await new Promise((r) => setTimeout(r, 60));
    yield { type: 'token', text: t + ' ' };
  }
  yield { type: 'done', roop: 'sakha', crisis: false };
}
