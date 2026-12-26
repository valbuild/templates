"use client";

import { useEffect, useState } from "react";
import type { ThemeInput } from "./resolveTheme";

/*
 * The setup assistant's live preview (valbuild/home
 * `docs/plans/setup-assistant.md`, section 5).
 *
 * Before a site exists, admin.val.build/new shows this pre-made site in a
 * frame while a person picks colours, corners and features. This bridge
 * applies their choices in the page, with no build: the look is merged into
 * `theme.val.ts`'s value before `resolveTheme`, so the preview is drawn by the
 * same code the built site will be, and what the features they took out show
 * on the page is hidden.
 *
 * Inert everywhere else: it only listens inside a frame, and only to
 * admin.val.build (and localhost, for developing the setup screen). A
 * visitor's page, the Studio and Storybook never see a message.
 *
 * The message's `theme` is valbuild/home's `ThemePatch` (`types/src/themePatch.ts`):
 * a partial Source of `theme.val.ts`, field for field, where `null` means
 * "follow the preset". {@link THEME_FIELDS} accepts exactly what that schema
 * does, and drops anything else.
 */

export const PREVIEW_MESSAGE = "val-setup-preview";
export const PREVIEW_READY = "val-setup-preview-ready";

const ALLOWED_ORIGINS = [
  /^https:\/\/admin\.val\.build$/,
  /^http:\/\/localhost(:\d+)?$/,
];

/** A part of `theme.val.ts`, as valid as the module: see {@link THEME_FIELDS}. */
export type ThemePatch = { [group: string]: unknown };

/**
 * What the preview applies: a part of the look, features to hide, and the
 * site's name, when the person has given one (`siteName` in valbuild/home's
 * `POST /v1/projects`, which writes it into `src/content/site.val.ts`).
 */
export type SetupPreview = {
  theme: ThemePatch;
  hide: string[];
  name?: string;
};

/**
 * A site name as `POST /v1/projects` accepts one: trimmed, 1 to 60
 * characters, no control characters. Anything else is null: not shown.
 */
export function siteNameOf(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  if (name.length < 1 || name.length > 60) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f-\u009f]/.test(name)) return null;
  return name;
}

/**
 * The choices admin.val.build sends, once this page is in its frame; null
 * until then, and always null outside a frame.
 */
export function useSetupPreview(): SetupPreview | null {
  const [preview, setPreview] = useState<SetupPreview | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (!ALLOWED_ORIGINS.some((origin) => origin.test(event.origin))) return;
      const parsed = parsePreviewMessage(event.data);
      if (parsed) setPreview(parsed);
    };
    window.addEventListener("message", onMessage);
    // Says only that the bridge is here, so it can go to any parent.
    window.parent.postMessage({ type: PREVIEW_READY, version: 1 }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return preview;
}

type Accept = (value: unknown) => boolean;

const among =
  (...options: string[]): Accept =>
  (value) =>
    value === null || (typeof value === "string" && options.includes(value));
const hex: Accept = (value) =>
  value === null ||
  (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value));
const bool: Accept = (value) => value === null || typeof value === "boolean";
const font: Accept = (value) => {
  if (value === null) return true;
  const v = value as { type?: unknown; font?: unknown } | null;
  return (
    typeof v === "object" &&
    v !== null &&
    Object.keys(v).length === 2 &&
    v.type === "bundled" &&
    among(
      "inter",
      "plus-jakarta-sans",
      "archivo",
      "fraunces",
      "source-serif-4",
    )(v.font) &&
    v.font !== null
  );
};
const textCase = among("normal", "uppercase");

/**
 * Every field a patch may set, and what it accepts: `theme.val.ts`'s schema,
 * as valbuild/home's `ThemePatch` writes it. Nested by the module's groups.
 */
const THEME_FIELDS = {
  appearance: { mode: among("system", "light", "dark"), toggle: bool },
  colors: {
    brand: hex,
    accent: hex,
    neutral: among("cool", "neutral", "warm"),
  },
  typography: {
    heading: font,
    body: font,
    scale: among("compact", "default", "dramatic"),
    headingCase: textCase,
    headingWeight: among("regular", "semibold", "black"),
    eyebrowCase: textCase,
  },
  atoms: {
    button: {
      shape: among("square", "rounded", "pill"),
      style: among("solid", "outline", "soft"),
      case: textCase,
    },
    link: { underline: among("always", "hover", "never") },
  },
  base: {
    radius: among("square", "tight", "default", "soft"),
    density: among("compact", "default", "airy"),
    card: { style: among("flat", "outlined", "raised") },
  },
};

type Fields = { [key: string]: Accept | Fields };

const record = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** Only the fields `fields` knows, with values it accepts. */
function pick(value: unknown, fields: Fields): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const given = record(value);
  if (!given) return out;
  for (const [key, accept] of Object.entries(fields)) {
    if (!(key in given)) continue;
    if (typeof accept === "function") {
      if (accept(given[key])) out[key] = given[key];
    } else {
      const inner = pick(given[key], accept);
      if (Object.keys(inner).length > 0) out[key] = inner;
    }
  }
  return out;
}

/** A message from the setup screen, keeping only what is valid. */
export function parsePreviewMessage(data: unknown): SetupPreview | null {
  const message = record(data);
  if (!message || message["type"] !== PREVIEW_MESSAGE) return null;
  if (message["version"] !== 1) return null;
  const given = record(message["theme"]) ?? {};
  const theme: ThemePatch = pick(given, THEME_FIELDS);
  const preset = given["preset"];
  if (
    typeof preset === "string" &&
    ["clean", "editorial", "bold", "soft"].includes(preset)
  ) {
    theme["preset"] = preset;
  }
  const hide = Array.isArray(message["hide"])
    ? message["hide"].filter(
        (id): id is string =>
          typeof id === "string" && /^[A-Za-z][A-Za-z0-9-]*$/.test(id),
      )
    : [];
  const name = siteNameOf(message["name"]);
  return { theme, hide, ...(name !== null ? { name } : {}) };
}

/** Deep-merges the patch: a value given, `null` included, replaces the module's. */
function merge(
  base: Record<string, unknown>,
  patch: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    const inner = record(value);
    const current = record(base[key]);
    // A font is a value, not a group to merge into.
    out[key] =
      inner && current && !("type" in inner) ? merge(current, inner) : value;
  }
  return out;
}

/**
 * `theme.val.ts`'s value with the preview's choices over it.
 *
 * The choices are a preset's: a custom theme (`preset: "custom"`) has none
 * of those fields, so it is shown as it is. Setup previews a new site, and a
 * new site starts on a preset.
 */
export function withSetupPreview(
  theme: ThemeInput,
  preview: SetupPreview | null,
): ThemeInput {
  if (!preview || theme.preset === "custom") return theme;
  return merge(
    theme as unknown as Record<string, unknown>,
    preview.theme,
  ) as unknown as ThemeInput;
}

/**
 * Where a feature shows on the pages a person sees first: its links, and any
 * element marked `data-val-feature="<id>"` (a front-page section, inside the
 * feature's `val:<id>` region, so the removal takes the mark with it).
 */
const FEATURE_LINKS: Record<string, string[]> = {
  blog: ['a[href="/blog"]', 'a[href^="/blog/"]', 'a[href="/rss.xml"]'],
  docs: ['a[href="/docs"]', 'a[href^="/docs/"]'],
  products: ['a[href^="/products/"]'],
  styleguide: ['a[href="/styleguide"]'],
};

/** The CSS that hides what the preview's removed features would take out. */
export function hiddenFeaturesCss(hide: string[]): string {
  const selectors = hide.flatMap((id) => [
    ...(FEATURE_LINKS[id] ?? []),
    `[data-val-feature~="${id}"]`,
  ]);
  return selectors.length > 0
    ? `${selectors.join(",\n")} { display: none !important; }`
    : "";
}

/** Renders the hiding, when the preview has any. */
export function SetupPreviewHiding({
  preview,
}: {
  preview: SetupPreview | null;
}) {
  const css = preview ? hiddenFeaturesCss(preview.hide) : "";
  return css ? <style data-val-setup-preview>{css}</style> : null;
}
