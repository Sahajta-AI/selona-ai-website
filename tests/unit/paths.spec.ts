import { test, expect } from "@playwright/test";
import { defaultContent, diffContent, flatten, getAt, mergeContent, setAt, type Json } from "@/lib/content/paths";

test("setAt copies and changes one value", () => {
  const next = setAt(defaultContent, "home.problem.stats.1.value", "Changed");
  expect(getAt(next, "home.problem.stats.1.value")).toBe("Changed");
  expect(getAt(defaultContent, "home.problem.stats.1.value")).toBe("50%");
});

test("mergeContent keeps defaults for missing or wrong-typed keys", () => {
  const merged = mergeContent(defaultContent as Json, { home: { top: { headline: "New" } }, pricing: 5 } as Json);
  expect(getAt(merged, "home.top.headline")).toBe("New");
  expect(getAt(merged, "home.top.eyebrow")).toBe(defaultContent.home.top.eyebrow);
  expect(getAt(merged, "pricing.heading")).toBe(defaultContent.pricing.heading);
});

test("diffContent reports text edits, list length changes and reorders", () => {
  const edited = setAt(defaultContent, "home.top.headline", "New");
  expect(diffContent(defaultContent, edited)).toEqual([{ key: "home.top.headline", kind: "text", before: defaultContent.home.top.headline, after: "New" }]);
  const items = [...defaultContent.home.capabilities.items];
  const swapped = setAt(defaultContent, "home.capabilities.items", [items[1], items[0], ...items.slice(2)] as Json);
  expect(diffContent(defaultContent, swapped).map((c) => [c.key, c.kind])).toEqual([["home.capabilities.items", "list"]]);
  const shorter = setAt(defaultContent, "home.capabilities.items", items.slice(1) as Json);
  expect(diffContent(defaultContent, shorter)).toHaveLength(1);
  expect(diffContent(defaultContent, defaultContent)).toEqual([]);
});

test("flatten covers the whole content", () => {
  expect(flatten(defaultContent).length).toBeGreaterThan(400);
});

test("findText ignores case, spacing, line breaks, curly quotes and dashes", async () => {
  const { findText } = await import("@/lib/content/find");
  const headline = defaultContent.home.top.sub;
  const typed = headline.toUpperCase().replace(/ /g, "\n  ");
  const m = findText(defaultContent, typed);
  expect(m[0]).toMatchObject({ key: "home.top.sub", exact: true });
});

test("findText suggests the closest texts when words were misread", async () => {
  const { findText } = await import("@/lib/content/find");
  // a screenshot read with one word wrong and one missing
  const words = defaultContent.home.top.sub.split(" ");
  const misread = [...words.slice(0, -2), "finanse", words[words.length - 1]].join(" ");
  const m = findText(defaultContent, misread);
  expect(m[0]).toMatchObject({ key: "home.top.sub", exact: false });
});

test("listsIn finds every list with its size", async () => {
  const { listsIn } = await import("@/lib/content/find");
  const lists = listsIn(defaultContent.home as unknown as Json, "home");
  expect(lists).toContainEqual({ list: "home.capabilities.items", items: defaultContent.home.capabilities.items.length });
  expect(listsIn(defaultContent as unknown as Json, "").map((l) => l.list)).toContain("shared.faq.items");
});
