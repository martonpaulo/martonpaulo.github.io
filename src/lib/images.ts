/** Responsive image settings shared by every place a project image renders. */
import type { ShareImage } from "./pages";

/** Drawings carry small text; anything below this quality shows as smearing. */
export const imageQuality = 90;

/** Every width a drawing is cut to: 1x to 3x screens, from a tile to half a wide page. */
export const artWidths = [320, 640, 960, 1300];

/** How wide a drawing is drawn, so the browser picks the right file. */
export const artSizes = {
  /** Beside a text: half the page, or all of it on a phone. */
  half: "(min-width: 62.5rem) 45vw, 90vw",
  /** One of three cards. */
  card: "(min-width: 37.5rem) 18vw, 7.25rem",
  /** A small tile beside a name. */
  tile: "8.25rem",
} as const;

// Every project's own drawing (src/assets/art/<slug>.webp), rendered from its social card by
// scripts/card-art/render.mjs.
const drawings = import.meta.glob<{ default: ImageMetadata }>("../assets/art/*.webp", {
  eager: true,
});

/** A project's drawing; a missing file fails the build. */
export function projectArt(slug: string): ImageMetadata {
  const art = drawings[`../assets/art/${slug}.webp`]?.default;
  if (!art) throw new Error(`src/assets/art/${slug}.webp is missing: run pnpm card-art`);
  return art;
}

// Every product's own icon, a 208 px rounded tile (src/assets/share/<slug>.png). The Earlier work
// list shows it beside each row; the share image draws the same files on its wall.
const icons = import.meta.glob<{ default: ImageMetadata }>("../assets/share/*.png", {
  eager: true,
});

/**
 * A project's or an Earlier work entry's icon. Every entry has one (#43), drawn by
 * scripts/icons.mjs when the product has none of its own, so a missing file fails the build.
 */
export function projectIcon(slug: string): ImageMetadata {
  const icon = icons[`../assets/share/${slug}.png`]?.default;
  if (!icon) throw new Error(`src/assets/share/${slug}.png is missing: run scripts/icons.mjs`);
  return icon;
}

/**
 * The icon beside an Earlier work row: 48 CSS px, drawn from the file at 1x and 2x. It follows
 * `--row-icon` in EarlierRow.scss, the size's one owner (tests/rows.test.mjs, #66).
 */
export const ROW_ICON_SIZE = 48;

// Every product's own social card, 1200x630 (src/assets/cards/<slug>.jpg), copied from the card the
// product itself serves.
const cards = import.meta.glob<{ default: ImageMetadata }>("../assets/cards/*.jpg", {
  eager: true,
});

/** A project page's share image: the product's own card when it has one (#63). */
export function projectShareImage(slug: string): ShareImage | undefined {
  const card = cards[`../assets/cards/${slug}.jpg`]?.default;
  return card && { path: card.src, type: "image/jpeg" };
}

// The picture of each organization he contributed to (src/assets/organizations/<login>.png), saved
// by scripts/metrics.mjs beside the contribution calendar it counts.
const organizations = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/organizations/*.png",
  { eager: true },
);

/** An organization's picture; a missing file fails the build. */
export function organizationPicture(login: string): ImageMetadata {
  const picture = organizations[`../assets/organizations/${login}.png`]?.default;
  if (!picture) throw new Error(`src/assets/organizations/${login}.png is missing: run metrics`);
  return picture;
}
