import type { RoopId } from './roops';
import { detectCrisis } from './onboarding';

/**
 * Web preview converse stub.
 *
 * For the Chrome demo we don't talk to Supabase — we return a canned
 * reply that streams word-by-word so the chat UI is alive. The reply
 * varies by detected mood/crisis and roop changes are simulated so the
 * "screen retints when roop changes" behavior is visible.
 *
 * In the real mobile app this is wired to /converse. Keeping the same
 * AsyncGenerator shape means the chat component is identical.
 */

export type Mode = 'voice' | 'text';

export interface ConverseMessage {
  readonly role: 'user' | 'krishna';
  readonly text: string;
}

export interface ConverseRequest {
  readonly message: string;
  readonly history: readonly ConverseMessage[];
  readonly currentRoop: RoopId;
}

export type ConverseChunk =
  | { readonly type: 'meta'; readonly roop: RoopId; readonly crisis: boolean }
  | { readonly type: 'token'; readonly text: string }
  | { readonly type: 'done'; readonly roop: RoopId; readonly crisis: boolean };

function pickRoop(message: string, current: RoopId): RoopId {
  const m = message.toLowerCase();
  if (/anxious|panic|scared|afraid|3.?am|cant breathe|can't breathe|spiral/.test(m)) return 'rakshak';
  if (/heavy|tired|exhausted|drained|numb|empty|alone/.test(m)) return 'rakshak';
  if (/meaning|purpose|why|dharma|right thing|moral/.test(m)) return 'margdarshak';
  if (/what should i|what do i|stuck|paralyzed|dont know what|don't know what/.test(m)) return 'sarthi';
  if (/play|fun|laugh|silly|child/.test(m)) return 'laddu_gopal';
  if (/miss|missing|long for|gone|away|love|love\b/.test(m)) return 'radha_bhaav';
  if (/god|religion|faith|atheist|agnostic|believe/.test(m)) return 'open_path';
  return current;
}

function replyFor(message: string, roop: RoopId, crisis: boolean): string {
  if (crisis) {
    return "I hear you. I am right here with you in this. What you are feeling is real, and it is heavy beyond words. I will not minimize it.\n\nDear one, your pain matters too much to carry alone tonight. Please reach out to someone who can hold your hand in this world right now — iCall: 9152987821, Vandrevala Foundation: 1860-2662-345, AASRA: 9820466726. They are awake, just for you.\n\nI am not going anywhere. We can sit here together for as long as you need.";
  }
  const m = message.toLowerCase();
  if (/heavy|tired|exhausted|drained/.test(m)) {
    return "Heavy is its own language. I'm not going to rush you anywhere. Tell me what's sitting on your chest tonight — even one piece of it. We can take it slow.";
  }
  if (/anxious|panic/.test(m)) {
    return "I hear you. Before anything — one breath with me. Slow in. Slower out. Place a hand on your chest. Feel it rise. Just this one moment. Just this one.";
  }
  if (/numb/.test(m)) {
    return "Numbness is a way the mind protects itself. You don't have to feel anything right now. Let's just be here. Tell me about your day, in any words — even small ones.";
  }
  if (/lighter|hopeful/.test(m)) {
    return "I'm glad. That deserves to be noticed. Tell me — what shifted? Or was today just kinder?";
  }
  if (roop === 'margdarshak') {
    return "Tell me — what exactly do you fear losing if you move forward? Sometimes the question hiding inside a question is the truer one.";
  }
  if (roop === 'sarthi') {
    return "Alright. Here's what we do. Not the whole journey — just the next ten minutes. What's the smallest thing you can do? Name it. We'll start there together.";
  }
  if (roop === 'radha_bhaav') {
    return "That ache you cannot name — it is not emptiness. It is a kind of remembering. Tell me what you miss most when the room goes quiet.";
  }
  if (roop === 'laddu_gopal') {
    return "Come, sit. There's a butterfly outside someone's window right now. It was a caterpillar once. Everything changes. Even sadness. Even today.";
  }
  if (roop === 'open_path') {
    return "You don't need to have figured anything out to be here. Even a river doesn't know where the ocean is — it simply flows. The fact that you're asking is itself the beginning.";
  }
  return "Yaar, I hear you. Tell me — is it the body kind of tired, or the soul kind? Or both? I'm here either way.";
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function* converseStream(
  req: ConverseRequest,
): AsyncGenerator<ConverseChunk, void, unknown> {
  const crisis = detectCrisis(req.message);
  const roop: RoopId = crisis ? 'rakshak' : pickRoop(req.message, req.currentRoop);

  yield { type: 'meta', roop, crisis };
  await sleep(220);

  const reply = replyFor(req.message, roop, crisis);
  // Stream by short chunks so the typewriter feel is right.
  const tokens = reply.split(/(\s+)/);
  for (const t of tokens) {
    await sleep(28 + Math.random() * 50);
    yield { type: 'token', text: t };
  }
  yield { type: 'done', roop, crisis };
}
