// /converse — the brain in production.
//
// Pipeline:
//   1. Auth: pull the user from the bearer JWT.
//   2. Silent layer (Gemini Flash-Lite, JSON mode) → {roop, crisis}.
//      On failure: {roop:'sakha', crisis:false}. Belt-and-suspenders
//      keyword check on top.
//   3. If crisis: force roop='rakshak', SUPPRESS personalization injection,
//      write a safety_flags row.
//   4. Assemble system prompt: full brain v3 (verbatim, cacheable prefix) +
//      a short ### CONTEXT block with active_roop, mode, name, language,
//      detected_mood, local_time. Astrology / soul-portrait empty for now
//      — the brain handles graceful degradation.
//   5. Stream the companion model, persist user + assistant messages.
//
// SSE shape (one JSON object per event):
//   data: {"type":"meta","roop":"rakshak","crisis":true}
//   data: {"type":"token","text":"I am "}
//   data: {"type":"token","text":"here. "}
//   data: {"type":"done","roop":"rakshak","crisis":true}
//   data: {"type":"error","error":"..."}
//
// Auth & RLS: we use the user's JWT for every DB write so RLS applies the
// same way it does from the app. The function NEVER uses the service-role
// key for user data — service role is reserved for server-only writes
// (currently: safety_flags is the only such table; RLS forbids the user
// from inserting their own flag, so the function must use service role for
// that one write).
//
// Hard rule (brief): no API key in the app bundle. GEMINI_API_KEY,
// SUPABASE_SERVICE_ROLE_KEY etc. live only in Supabase secrets.

// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  classifyRoopAndCrisis,
  streamCompanion,
} from "../_shared/gemini.ts";
import { detectCrisis } from "../_shared/crisis.ts";
import { loadBrain } from "../_shared/brain.ts";
import type {
  ConverseChunk,
  ConverseRequest,
  RoopId,
} from "../_shared/types.ts";

const CORS_HEADERS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers":
    "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
};

function sseEvent(chunk: ConverseChunk): string {
  return `data: ${JSON.stringify(chunk)}\n\n`;
}

function timeOfDay(d: Date): string {
  const h = d.getHours();
  if (h >= 5 && h < 10) return "morning";
  if (h >= 10 && h < 17) return "midday";
  if (h >= 17 && h < 22) return "evening";
  return "late_night";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return new Response("method not allowed", {
      status: 405,
      headers: CORS_HEADERS,
    });
  }

  // --- env -----------------------------------------------------------------
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
  const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
    return errorResponse("server not configured");
  }

  // --- auth ---------------------------------------------------------------
  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return errorResponse("missing bearer token", 401);
  }
  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { authorization: authHeader } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) {
    return errorResponse("unauthorized", 401);
  }
  const userId = userData.user.id;

  // --- body ---------------------------------------------------------------
  let body: ConverseRequest;
  try {
    body = await req.json();
  } catch {
    return errorResponse("invalid json body");
  }
  if (!body || typeof body.message !== "string" || !body.message.trim()) {
    return errorResponse("message required");
  }
  const mode = body.mode === "voice" ? "voice" : "text";
  const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
  const profile = body.profile ?? {};
  const sessionId = typeof body.session_id === "string"
    ? body.session_id
    : null;

  // Persist the user's message immediately (and ensure a session row exists)
  // so even if generation fails the message is saved.
  const sessionRowId = await ensureSession(
    userClient,
    userId,
    sessionId,
    mode,
  );
  await userClient.from("messages").insert({
    session_id: sessionRowId,
    user_id: userId,
    role: "user",
    text: body.message,
  });

  // --- silent layer -------------------------------------------------------
  let roop: RoopId = "sakha";
  let crisis = false;
  try {
    const cls = await classifyRoopAndCrisis(body.message, history);
    roop = cls.roop;
    crisis = cls.crisis;
  } catch (_e) {
    // swallow — defaults already safe
  }
  // Server-side keyword belt
  if (detectCrisis(body.message)) crisis = true;
  if (crisis) {
    roop = "rakshak";
    // safety_flags must be written via service role (RLS forbids user insert).
    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    await adminClient.from("safety_flags").insert({
      user_id: userId,
      session_id: sessionRowId,
      message_excerpt: body.message.slice(0, 400),
    });
  }

  // --- assemble prompt ----------------------------------------------------
  const brain = await loadBrain();
  const localTime = new Date();
  const ctx: string[] = [
    `### CONTEXT (the app injects this; surface it as care, never recite)`,
    `{{active_roop}} = ${roop}`,
    `{{mode}} = ${mode}`,
    `{{local_time}} = ${localTime.toISOString()} (${timeOfDay(localTime)})`,
  ];
  if (!crisis) {
    if (profile.name) ctx.push(`{{user_name}} = ${profile.name}`);
    if (profile.language) ctx.push(`{{language_preference}} = ${profile.language}`);
    if (profile.childhood_name) {
      ctx.push(`{{childhood_name}} = ${profile.childhood_name}`);
    }
    if (profile.current_city) {
      ctx.push(`{{current_city}} = ${profile.current_city}`);
    }
    if (profile.last_session_summary) {
      ctx.push(`{{last_session_summary}} = ${profile.last_session_summary}`);
    }
  } else {
    ctx.push(`(crisis active — personalization & astrology suppressed)`);
  }
  ctx.push(
    mode === "voice"
      ? `(voice mode — write speakable prose only; 30–70 words; no markdown.)`
      : `(text mode — 50–120 words by default; line breaks generously.)`,
  );

  const systemPrompt = `${brain}\n\n${ctx.join("\n")}`;

  // --- stream -------------------------------------------------------------

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (chunk: ConverseChunk) => {
        controller.enqueue(enc.encode(sseEvent(chunk)));
      };

      // Send meta first so the client can re-tint immediately.
      send({ type: "meta", roop, crisis });

      let assembled = "";
      try {
        for await (
          const delta of streamCompanion({
            systemPrompt,
            history,
            message: body.message,
            maxTokens: mode === "voice" ? 220 : 380,
          })
        ) {
          assembled += delta;
          send({ type: "token", text: delta });
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "stream failed";
        send({ type: "error", error: msg });
      }

      // Persist the assistant turn even on partial streams.
      try {
        await userClient.from("messages").insert({
          session_id: sessionRowId,
          user_id: userId,
          role: "krishna",
          text: assembled,
          roop,
          crisis,
        });
        // Stamp the session's active roop / mode for next-turn continuity.
        await userClient
          .from("sessions")
          .update({ active_roop: roop, mode })
          .eq("id", sessionRowId);
      } catch {
        // best effort
      }

      send({ type: "done", roop, crisis });
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
});

// ---- helpers ---------------------------------------------------------------

function errorResponse(msg: string, status = 400): Response {
  return new Response(
    sseEvent({ type: "error", error: msg }) +
      sseEvent({ type: "done", roop: "sakha", crisis: false }),
    {
      status,
      headers: {
        ...CORS_HEADERS,
        "content-type": "text/event-stream; charset=utf-8",
      },
    },
  );
}

/**
 * Ensure a session row exists for the requested id. If `requestedId` is
 * null/unknown, create a fresh row and return its id. The user's session_id
 * passed from the app is stable per chat thread.
 */
async function ensureSession(
  client: ReturnType<typeof createClient>,
  userId: string,
  requestedId: string | null,
  mode: "voice" | "text",
): Promise<string> {
  if (requestedId) {
    const { data } = await client
      .from("sessions")
      .select("id")
      .eq("id", requestedId)
      .eq("user_id", userId)
      .maybeSingle();
    if (data?.id) return data.id as string;
  }
  const { data, error } = await client
    .from("sessions")
    .insert({ user_id: userId, mode })
    .select("id")
    .single();
  if (error || !data) {
    throw new Error(`failed to create session: ${error?.message ?? "unknown"}`);
  }
  return data.id as string;
}
