// Kept apart from images.ts, which reads files through Vite, so a test can load it in plain Node.

/** The art box's shape, mirrored from --card-art-ratio in tokens.scss. */
export const ART_BOX_RATIO = 16 / 10;

/**
 * How many times wider than its box a screenshot is drawn (#93). `object-fit: cover` fills the box's
 * height, so art wider than the box's 16:10 is drawn wider than the box by the ratio of the two
 * shapes; art narrower than the box is cropped, never enlarged, and stays at 1.
 */
export function coverEnlargement(width: number, height: number): number {
  return Math.max(1, width / height / ART_BOX_RATIO);
}
