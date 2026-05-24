// Loads krishna_brain_v3.md verbatim from disk at cold-start and caches it
// in module scope. The file is bundled with the function via the
// supabase/functions/converse/brain.md symlink-or-copy step (see deploy.sh).
//
// Why on-disk and not inlined? Two reasons:
//   1. The brain prompt is the source of truth. Reading it from the same
//      committed file the app docs read keeps drift impossible.
//   2. Prompt caching on the model side keys on a *prefix*. By keeping the
//      brain prompt as the literal first chunk of every request, the cache
//      hits.

let cached: string | null = null;

export async function loadBrain(): Promise<string> {
  if (cached) return cached;
  // The deploy script copies docs/krishna_brain_v3.md → ./brain.md beside
  // the function entry point so it's on the function's filesystem.
  const url = new URL("../converse/brain.md", import.meta.url);
  const text = await Deno.readTextFile(url);
  cached = text;
  return text;
}
