/** Responsive image settings shared by every place a project image renders. */
import type { ShareImage } from "./pages";
import type { Project } from "./projects";

export { coverEnlargement } from "./cover";

/**
 * The first card's image is the largest paint on a desktop home page, so it alone
 * is fetched at high priority, ahead of the other images; every other card waits
 * for layout. Measured on a throttled phone, that brought the image from 1996 ms
 * to 1780 ms. More than one high-priority image would only compete with it.
 */
export const isPriorityCard = (index: number) => index === 0;

/** Widths cover 1x to 3x screens for a card that is about 30rem wide at most. */
export const cardImageWidths = [640, 960, 1280, 1600, 2000];

export type CardImageFit = NonNullable<Project["image"]>["fit"];

// What a card image actually measures, mirrored from the CSS that sizes it.
// The container caps at --container below ultrawide and --container-wide from
// it; the grid runs one, two and three columns with a --space-4 gap; the card
// pads --space-4 on each side. The decisions live in tokens.scss,
// _breakpoints.scss, ProjectGrid.scss and ProjectCard.scss — these strings only
// describe what those produce, so the browser stops guessing from the viewport.
const CARD_PADDING = "2rem";
const CARD_PADDING_BOTH = "4rem";
const ICON_RATIO = 0.45;
const ICON_MIN = "8rem";
const ICON_MAX = "14rem";

/** The card's own width at each column count. */
const cardWidths = {
  ultrawide: "((96rem - 4rem) / 3)",
  tablet: "min(50vw - 2rem, 31rem)",
  phone: "92vw",
} as const;

/** How much of that width each kind of artwork occupies. */
const artWidth: Record<CardImageFit, (card: string) => string> = {
  // A screenshot's negative right margin gives one padding inset back.
  cover: (card) => `calc(${card} - ${CARD_PADDING})`,
  object: (card) => `calc(${card} - ${CARD_PADDING_BOTH})`,
  // An icon is --card-icon-size: a share of the box, floored and capped.
  contain: (card) =>
    `clamp(${ICON_MIN}, calc((${card} - ${CARD_PADDING_BOTH}) * ${ICON_RATIO}), ${ICON_MAX})`,
  // A full field runs under the whole tile, edge to edge.
  full: (card) => card,
};

/**
 * The `sizes` hint for one card image, which differs by how the art is fitted, multiplied by how
 * much wider than its box the art is drawn, so a high-density screen gets a file with enough pixels.
 */
export function cardImageSizes(fit: CardImageFit, enlargement = 1): string {
  const width = (card: string) => {
    const box = artWidth[fit](card);
    return enlargement === 1 ? box : `calc(${box} * ${enlargement.toFixed(3)})`;
  };
  return [
    `(min-width: 112rem) ${width(cardWidths.ultrawide)}`,
    `(min-width: 48rem) ${width(cardWidths.tablet)}`,
    width(cardWidths.phone),
  ].join(", ");
}

/** Screenshots carry text; anything below this quality shows as smearing. */
export const imageQuality = 92;

export const heroImageWidths = [640, 960, 1280, 1600];
export const heroImageSizes = "(min-width: 64rem) 60rem, 92vw";

// Every product's own icon, a 208 px rounded tile (src/assets/share/<slug>.png). The project
// list shows it beside each row; the home share image draws the same files on its wall.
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
 * The icon beside a list row: 48 CSS px, drawn from the file at 1x and 2x. It follows
 * `--project-row-icon` in ProjectRow.scss, the size's one owner (tests/rows.test.mjs, #66).
 */
export const ROW_ICON_SIZE = 48;

// Every product's own social card, 1200x630 (src/assets/cards/<slug>.jpg), copied
// from the card the product itself serves. A project page shows it whole, text
// included: it is the picture of the product the rest of the web already sees.
const cards = import.meta.glob<{ default: ImageMetadata }>("../assets/cards/*.jpg", {
  eager: true,
});

/** A project's social card, or undefined when the product draws none. */
export const projectCard = (slug: string): ImageMetadata | undefined =>
  cards[`../assets/cards/${slug}.jpg`]?.default;

/** A project page's share image: the product's own card when it has one (#63). */
export function projectShareImage(slug: string): ShareImage | undefined {
  const card = projectCard(slug);
  return card && { path: card.src, type: "image/jpeg" };
}
