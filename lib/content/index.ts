import "server-only";
import { createHash } from "crypto";
import { cache } from "react";
import { draftMode } from "next/headers";
import { unstable_cache } from "next/cache";
import { getDraft, getLive } from "./versions";
import { contentEnv } from "./store";
import { defaultContent, type Content } from "./paths";
import { markForEditing } from "./stega";
import { getEditor } from "@/lib/auth";

export type { Content } from "./paths";

// Live content, cached until Publish refreshes the "content" tag. If the store
// is empty or can't be reached, the site shows the repo default instead.
async function loadPublished(): Promise<{ id: string; content: Content }> {
  try {
    const live = await getLive();
    return { id: live.id, content: live.content };
  } catch (err) {
    console.error("Content store unavailable, showing the default content:", (err as Error).message);
    return { id: "default", content: defaultContent };
  }
}
// The cached copy is keyed by the repo default it was merged with, so a
// deployment that changes content/defaults.json (new sections, removed ones,
// new wording) never serves a copy cached by the one before it.
const defaultsKey = createHash("sha256").update(JSON.stringify(defaultContent)).digest("hex").slice(0, 12);
// Local development reads fresh on every request, so edits to
// content/defaults.json show on reload instead of after a cache clear.
const getPublished =
  process.env.NODE_ENV === "development"
    ? loadPublished
    : unstable_cache(
        loadPublished,
        // keyed by environment so preview and production never share a cached copy
        ["published-content", contentEnv, defaultsKey],
        // shortcut: an hourly refresh heals a cached fallback after a store outage; Publish refreshes at once
        { tags: ["content"], revalidate: 3600 },
      );

/** Inside the editor (Draft Mode + a valid editor session): the shared draft, marked for editing. */
const editing = cache(async () => (await draftMode()).isEnabled && Boolean(await getEditor()));

export const getContent = cache(async (): Promise<Content> => {
  if (await editing()) return markForEditing((await getDraft()).content);
  return (await getPublished()).content;
});

/** Which version a page shows, so the editor can confirm "Live now". */
export const getContentVersion = cache(async () => ((await editing()) ? "draft" : (await getPublished()).id));
export const isEditing = editing;
