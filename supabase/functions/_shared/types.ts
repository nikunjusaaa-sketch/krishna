// Wire types shared between client (lib/api.ts) and server (functions/converse).
// Keep these in sync: the app's typed contract is the README of the function.

export const ROOP_IDS = [
  "sakha",
  "rakshak",
  "margdarshak",
  "sarthi",
  "laddu_gopal",
  "radha_bhaav",
  "open_path",
] as const;
export type RoopId = typeof ROOP_IDS[number];

export type Mode = "voice" | "text";
export type MessageRole = "user" | "krishna";

export interface ConverseMessage {
  role: MessageRole;
  text: string;
}

export interface ConverseProfile {
  name?: string;
  language?: string;
  childhood_name?: string;
  current_city?: string;
  birth_season?: string;
  birth_time_archetype?: string;
  last_session_summary?: string;
}

export interface ConverseRequest {
  session_id: string;
  message: string;
  history: ConverseMessage[];
  mode: Mode;
  profile: ConverseProfile;
}

// Streaming chunks the function emits. Mirrored verbatim by the client's
// `ConverseChunk` so the SSE frames decode straight into the typed channel.
export type ConverseChunk =
  | { type: "meta"; roop: RoopId; crisis: boolean }
  | { type: "token"; text: string }
  | { type: "done"; roop: RoopId; crisis: boolean }
  | { type: "error"; error: string };

export function isRoopId(value: string): value is RoopId {
  return (ROOP_IDS as readonly string[]).includes(value);
}
