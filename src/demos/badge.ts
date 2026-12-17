// The badge as Country Badge draws it: the flag centered on a flat color, over a soft shadow.

const FLAG_BOX = 'viewBox="0 0 30 20"';
const SIZE = 1024;
const SVG = "http://www.w3.org/2000/svg";

/** A flag alone, for the button that chooses it. */
export const drawFlag = (flag: string) => `<svg ${FLAG_BOX} aria-hidden="true">${flag}</svg>`;

export function drawBadge(flag: string, background: string, label: string): string {
  return `<svg xmlns="${SVG}" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="${label}">
<defs><filter id="badge-shadow" x="-35%" y="-45%" width="170%" height="190%" color-interpolation-filters="sRGB">
<feDropShadow dx="0" dy="24" stdDeviation="22" flood-opacity=".28"/></filter></defs>
<rect width="${SIZE}" height="${SIZE}" fill="${background}"/>
<g filter="url(#badge-shadow)"><svg x="248.5" y="336.5" width="527" height="351" ${FLAG_BOX}>${flag}</svg></g></svg>`;
}
