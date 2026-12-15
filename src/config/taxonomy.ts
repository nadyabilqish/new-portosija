import type { ProjectVisualKind } from "../types";

/**
 * Shared vocabulary for student areas of interest and project categories.
 *
 * Both are free-form: the arrays below are suggestions, not an enum. Anything a
 * student types is stored as-is and must survive filters, cards, and admin views.
 */

export const AREA_OF_INTEREST_SUGGESTIONS = [
  "Web Development",
  "Mobile Applications",
  "UI/UX Design",
  "Networking",
  "Database Systems",
  "Multimedia",
  "IoT",
] as const;

export const PROJECT_CATEGORY_SUGGESTIONS = [
  ...AREA_OF_INTEREST_SUGGESTIONS,
  "Other",
] as const;

export const MAX_AREAS_OF_INTEREST = 3;
export const MAX_PROJECT_IMAGES = 8;

export const VISUAL_STYLE_OPTIONS: Array<{ value: string; kind: ProjectVisualKind }> = [
  { value: "Product dashboard", kind: "dashboard" },
  { value: "Mobile app", kind: "mobile" },
  { value: "Brand / editorial", kind: "brand" },
  { value: "Network / infrastructure", kind: "network" },
  { value: "Data / database", kind: "database" },
  { value: "Film / motion", kind: "film" },
];

export const VISUAL_STYLE_SUGGESTIONS = VISUAL_STYLE_OPTIONS.map((option) => option.value);

const categoryAccents: Record<string, string> = {
  "Web Development": "#526BFF",
  "Mobile Applications": "#15803D",
  "UI/UX Design": "#E8442E",
  Networking: "#0891B2",
  "Database Systems": "#7C3AED",
  Multimedia: "#B45309",
  IoT: "#0F766E",
  Other: "#575751",
};

const categoryVisuals: Record<string, ProjectVisualKind> = {
  "Web Development": "dashboard",
  "Mobile Applications": "mobile",
  "UI/UX Design": "brand",
  Networking: "network",
  "Database Systems": "database",
  Multimedia: "film",
  IoT: "network",
  Other: "brand",
};

/** Neutral accent used for custom categories so nothing renders colourless. */
export const NEUTRAL_ACCENT = "#575751";

export function accentForCategory(category?: string): string {
  if (!category) return NEUTRAL_ACCENT;
  return categoryAccents[category] ?? NEUTRAL_ACCENT;
}

export function visualForCategory(category?: string): ProjectVisualKind {
  if (!category) return "brand";
  return categoryVisuals[category] ?? "brand";
}

export function isKnownVisual(value?: string): value is ProjectVisualKind {
  return Boolean(value) && VISUAL_STYLE_OPTIONS.some((option) => option.kind === value);
}

/** Human label for a stored visual style, including legacy visual-kind values. */
export function visualStyleLabel(value?: string): string {
  if (!value) return "";
  const match = VISUAL_STYLE_OPTIONS.find(
    (option) => option.value === value || option.kind === value,
  );
  return match?.value ?? value;
}

/** Resolves a stored visual style (label or legacy kind) to an illustration. */
export function visualKindFor(value: string | undefined, category?: string): ProjectVisualKind {
  if (value) {
    const match = VISUAL_STYLE_OPTIONS.find(
      (option) => option.value === value || option.kind === value,
    );
    if (match) return match.kind;
    if (isKnownVisual(value)) return value;
  }
  return visualForCategory(category);
}
