import type { RoopId } from './roops.config';
import {
  functionsUrl,
  getAccessToken,
  isConfigured,
} from './supabase';

/**
 * /converse client.
 *
 * Talks to the Supabase Edge Function over a fetch-based SSE stream.
 *
 * React Native quirk: `Response.body.getReader()` is not implemented on
 * Hermes/RN's fetch. We use XMLHttpRequest with `responseType='text'` and
 * the `onprogress` event, which DOES expose incremental bytes on both iOS
 * and Android. The same code path works on web because XHR also supports
 * progressive responses there. This is the well-trodden RN pattern for SSE.
 *
 * If the env isn't configured (no Supabase URL/key), the client falls back
 * to a tiny canned reply so the UI is still demonstrable end-to-end during
 * design reviews. The fallback is loud in __DEV__ logs so we never ship it.
 */

export type Mode = 'voice' | 'text';

export interface ConverseMessage {
  readonly role: 'user' | 'krishna';
  readonly text: string;
}

export interface ConverseProfile {
  readonly name?: string;
  readonly language?: string;
  readonly childhood_name?: string;
  readonly current_city?: string;
  readonly last_session_summary?: string;
}

export interface ConverseRequest {
  readonly sessionId: string;
  readonly message: string;
  readonly history: readonly ConverseMessage[];
  readonly mode: Mode;
  readonly profile: ConverseProfile;
}

export type ConverseChunk =
  | { readonly type: 'meta'; readonly roop: RoopId; readonly crisis: boolean }
  | { readonly type: 'token'; readonly text: string }
  | { readonly type: 'done'; readonly roop: RoopId; readonly crisis: boolean }
  | { readonly type: 'error'; readonly error: string };

export async function* converseStream(
  req: ConverseRequest,
): AsyncGenerator<ConverseChunk, void, unknown> {
  if (!isConfigured()) {
    if (__DEV__) {
      console.warn(
        '[converse] Supabase not configured — using local fallback reply.',
      );
    }
    yield* localFallback(req);
    return;
  }

  const token = await getAccessToken();
  if (!token) {
    yield {
      type: 'error',
      error: 'not signed in (anon auth not available)',
    };
    yield { type: 'done', roop: 'sakha', crisis: false };
    return;
  }

  const url = functionsUrl('converse');
  const body = JSON.stringify({
    session_id: req.sessionId,
    message: req.message,
    history: req.history,
    mode: req.mode,
    profile: req.profile,
  });

  const queue = makeChunkQueue();

  const xhr = new XMLHttpRequest();
  xhr.open('POST', url, true);
  xhr.setRequestHeader('content-type', 'application/json');
  xhr.setRequestHeader('authorization', `Bearer ${token}`);
  xhr.responseType = 'text';

  let cursor = 0;
  const bufRef: { value: string } = { value: '' };

  xhr.onprogress = () => {
    const text = xhr.responseText ?? '';
    if (text.length <= cursor) return;
    bufRef.value += text.slice(cursor);
    cursor = text.length;
    drainSse(bufRef, (chunk) => queue.push(chunk));
  };

  xhr.onload = () => {
    const text = xhr.responseText ?? '';
    if (text.length > cursor) {
      bufRef.value += text.slice(cursor);
      cursor = text.length;
      drainSse(bufRef, (chunk) => queue.push(chunk));
    }
    queue.close();
  };

  xhr.onerror = () => {
    queue.push({ type: 'error', error: 'network error' });
    queue.push({ type: 'done', roop: 'sakha', crisis: false });
    queue.close();
  };

  xhr.ontimeout = () => {
    queue.push({ type: 'error', error: 'timeout' });
    queue.push({ type: 'done', roop: 'sakha', crisis: false });
    queue.close();
  };

  xhr.send(body);

  try {
    while (true) {
      const next = await queue.pull();
      if (next === END) return;
      yield next;
      if (next.type === 'done') return;
    }
  } finally {
    try {
      xhr.abort();
    } catch {
      /* noop */
    }
  }
}

// --- SSE parser -------------------------------------------------------------

/**
 * Drains complete `data: {...}\n\n` events out of `bufRef.value`, leaving
 * any incomplete tail in place. Each parsed `ConverseChunk` is handed to
 * `emit`. Malformed events are skipped silently.
 */
function drainSse(
  bufRef: { value: string },
  emit: (chunk: ConverseChunk) => void,
): void {
  while (true) {
    const sep = bufRef.value.indexOf('\n\n');
    if (sep === -1) return;
    const eventBlock = bufRef.value.slice(0, sep);
    bufRef.value = bufRef.value.slice(sep + 2);

    const dataLines: string[] = [];
    for (const line of eventBlock.split('\n')) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length === 0) continue;
    const payload = dataLines.join('\n');
    if (!payload) continue;
    try {
      const parsed = JSON.parse(payload) as ConverseChunk;
      emit(parsed);
    } catch {
      // skip malformed event
    }
  }
}

// --- chunk queue ------------------------------------------------------------

const END = Symbol('end');
type Item = ConverseChunk | typeof END;

interface Queue {
  push(item: ConverseChunk): void;
  close(): void;
  pull(): Promise<Item>;
}

function makeChunkQueue(): Queue {
  const items: Item[] = [];
  let resolve: ((item: Item) => void) | null = null;
  let closed = false;

  return {
    push(item) {
      items.push(item);
      if (resolve) {
        const r = resolve;
        resolve = null;
        r(items.shift()!);
      }
    },
    close() {
      closed = true;
      if (resolve && items.length === 0) {
        const r = resolve;
        resolve = null;
        r(END);
      }
    },
    pull() {
      if (items.length > 0) return Promise.resolve(items.shift()!);
      if (closed) return Promise.resolve(END);
      return new Promise<Item>((r) => {
        resolve = r;
      });
    },
  };
}

// --- local fallback ---------------------------------------------------------

async function* localFallback(
  req: ConverseRequest,
): AsyncGenerator<ConverseChunk, void, unknown> {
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
