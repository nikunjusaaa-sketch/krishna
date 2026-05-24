// Minimal Gemini REST client. We avoid the official SDK (Deno + npm types
// drift) and just talk to the v1beta REST endpoint directly. Two surfaces:
//
//   classifyRoopAndCrisis  — non-streaming, JSON mode, cheap model
//   streamCompanion        — streaming text/event-stream-style chunks
//
// Both read GEMINI_API_KEY from the env. The key is set as a Supabase
// Edge Function secret and is NEVER bundled with the app.

import type { RoopId } from "./types.ts";
import { ROOP_IDS } from "./types.ts";

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

// Cheap model for the silent layer. 8b is plenty for a 2-field JSON.
const SILENT_MODEL = "gemini-1.5-flash-8b";
// Companion model — flash for cost; the brief notes Sonnet/3.1 Pro behind
// a flag is future work.
const COMPANION_MODEL = "gemini-1.5-flash";

function apiKey(): string {
  const k = Deno.env.get("GEMINI_API_KEY");
  if (!k) throw new Error("GEMINI_API_KEY is not configured for this function");
  return k;
}

// ---- silent layer ----------------------------------------------------------

interface ClassifyResult {
  roop: RoopId;
  crisis: boolean;
}

const CLASSIFIER_SYSTEM = `
You are a silent classifier for an Indian spiritual companion app. You read
the latest user message and very recent context, and return ONLY a JSON
object describing which "roop" voice should lead the reply, plus a crisis
flag.

Return shape (strict):
  { "roop": one of ["margdarshak","sakha","rakshak","sarthi","laddu_gopal","radha_bhaav","open_path"],
    "crisis": boolean }

Roop selection guide (pick the single best lead):
- rakshak     panic, fear, 3am distress, intense anxiety, freeze
- sakha       venting, daily life, casual chat, mild tiredness
- margdarshak philosophical/meaning/moral dilemma
- sarthi      paralysis, "what should I do", needs forward direction
- laddu_gopal heaviness asking for play/lightness, inner-child moments
- radha_bhaav longing, separation, devotion, deep love-pain
- open_path   agnostic/atheist/other-faith framing, no Hindu vocabulary

Crisis = true only if the user expresses suicidal ideation, self-harm
intent, or imminent danger to self/others. Otherwise false.

Output the JSON object and nothing else. No prose. No code fences.
`.trim();

export async function classifyRoopAndCrisis(
  message: string,
  history: { role: "user" | "krishna"; text: string }[],
): Promise<ClassifyResult> {
  const recent = history.slice(-6).map((m) =>
    `${m.role === "user" ? "USER" : "KRISHNA"}: ${m.text}`
  ).join("\n");

  const url = `${API_BASE}/models/${SILENT_MODEL}:generateContent?key=${apiKey()}`;
  const body = {
    systemInstruction: { parts: [{ text: CLASSIFIER_SYSTEM }] },
    contents: [
      {
        role: "user",
        parts: [{
          text: `Recent context:\n${recent || "(none)"}\n\nLatest user message:\n${message}`,
        }],
      },
    ],
    generationConfig: {
      temperature: 0.0,
      maxOutputTokens: 64,
      responseMimeType: "application/json",
    },
  };

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (_e) {
    return { roop: "sakha", crisis: false };
  }

  if (!res.ok) {
    return { roop: "sakha", crisis: false };
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch (_e) {
    return { roop: "sakha", crisis: false };
  }

  // The classifier returns its JSON inside a candidate's text part.
  const text = pickFirstText(json);
  if (!text) return { roop: "sakha", crisis: false };

  try {
    const parsed = JSON.parse(text) as { roop?: string; crisis?: unknown };
    const roop =
      typeof parsed.roop === "string" &&
        (ROOP_IDS as readonly string[]).includes(parsed.roop)
        ? (parsed.roop as RoopId)
        : "sakha";
    const crisis = parsed.crisis === true;
    return { roop, crisis };
  } catch {
    return { roop: "sakha", crisis: false };
  }
}

function pickFirstText(json: unknown): string | null {
  if (!json || typeof json !== "object") return null;
  const j = json as Record<string, unknown>;
  const candidates = j.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return null;
  const first = candidates[0] as Record<string, unknown>;
  const content = first.content as Record<string, unknown> | undefined;
  const parts = content?.parts as Array<Record<string, unknown>> | undefined;
  if (!parts || parts.length === 0) return null;
  const t = parts[0].text;
  return typeof t === "string" ? t : null;
}

// ---- companion (streaming) -------------------------------------------------

export interface CompanionInput {
  systemPrompt: string;
  history: { role: "user" | "krishna"; text: string }[];
  message: string;
  // mode-aware token budget. Voice replies stay shorter (brain v3 §14b).
  maxTokens: number;
}

/**
 * Yields plain-text deltas as the companion model streams. The Gemini
 * `:streamGenerateContent` endpoint with `?alt=sse` emits Server-Sent
 * Events; we parse them into raw text chunks.
 */
export async function* streamCompanion(
  input: CompanionInput,
): AsyncGenerator<string, void, unknown> {
  const url =
    `${API_BASE}/models/${COMPANION_MODEL}:streamGenerateContent?alt=sse&key=${apiKey()}`;

  const contents = [
    ...input.history.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    })),
    { role: "user", parts: [{ text: input.message }] },
  ];

  const body = {
    systemInstruction: { parts: [{ text: input.systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.85,
      topP: 0.95,
      maxOutputTokens: input.maxTokens,
    },
    safetySettings: [
      // Don't block emotional / mental-health discussion. The brain prompt
      // and crisis protocol handle these correctly.
      {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_ONLY_HIGH",
      },
      {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_ONLY_HIGH",
      },
      {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_ONLY_HIGH",
      },
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
      },
    ],
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok || !res.body) {
    const errText = await res.text().catch(() => "");
    throw new Error(`gemini stream error ${res.status}: ${errText}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE: events separated by "\n\n", each line prefixed with "data: ".
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const event = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      const dataLines = event
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .filter((l) => l.length > 0);
      if (dataLines.length === 0) continue;
      const payload = dataLines.join("\n");
      if (payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload);
        const text = pickFirstText(json);
        if (text) yield text;
      } catch {
        // skip malformed event
      }
    }
  }
}
