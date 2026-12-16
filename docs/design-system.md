# Design

Type: reference

What the site is meant to make a visitor feel, and what each design token means. The rules that
follow from it are in [`docs/rules/interface.md`](rules/interface.md) and
[`docs/rules/code.md`](rules/code.md); this page holds intent and the meaning of each token, which
are reference, not rules, so a visual change is judged by it (rule: UI-3) and the rules carry the
checks ([#77](https://github.com/martonpaulo/martonpaulo.github.io/issues/77)).

## Contents

- [What the site should signify](#what-the-site-should-signify)
- [The signs](#the-signs)
- [Interaction states](#interaction-states)
- [Tokens](#tokens)

## What the site should signify

The visitor met one of the tools, or Marton himself, and wants to see what else he has made. The site should feel like a well-lit workshop at night: a dark blue-green room with a light on,
where each thing Marton made sits on its own bright shelf. Two qualities have to come through at once:

| Quality | What it says about Marton                                                           | Carried by                                                                                                          |
| :------ | :---------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| Craft   | Builds carefully: local-first, no telemetry, keyboard-navigable, exact spacing      | Real product screenshots on the tiles, generous whitespace, a strict rhythm of spacing, hover that answers the hand |
| Play    | Curious and warm: hitchhiking, five languages, free software made for the joy of it | Pastel tiles, a rounded bold display face, sparkles around the greeting, first-person copy                          |

The starting reference was [seanhalpin.xyz](https://www.seanhalpin.xyz): a dark green field, a
floating pill navigation and pastel product tiles. What is borrowed is the structure; the palette,
the faces, the ornament and every word are this site's own (rule: UI-3).

## The signs

Each sign is one rule of `docs/rules/interface.md`:

- A deep blue-green room, the only scheme (rule: UI-13).
- White headings, one aqua accent (rule: UI-14).
- No bracket left: labels are plain words (rule: UI-15).
- A still light of two discs (rule: UI-16).
- Tiles shaped like App Store stories (rule: UI-17).
- Real screenshots, anchored to the edge (rule: UI-18).
- A rounded bold display face against a plain body, and the stack mark (rule: UI-19).
- A floating pill for navigation (rule: UI-20).
- Earlier work on its own tab, its rows quieter (rule: PRJ-13, rule: UI-21).
- The tab row of three groups (rule: UI-22).
- Copy in the first person, plain and short (rule: UI-23).
- Motion with two jobs (rule: UI-6), and what is deliberately absent (rule: UI-24).

## Interaction states

The tokens each control family takes; the rules of the system are UI-7 to UI-12
(rule: UI-7).

| Family                           | Hover                                                                                                                                                  | Pressed               | Current                                                        |
| :------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------- | :------------------------------------------------------------- |
| Primary button                   | `--state-primary-hover-fill`, `--state-button-shadow`                                                                                                  | `--state-press-shade` | none                                                           |
| Secondary button                 | `--state-hover-fill`, `--state-hover-ink`, `--state-button-shadow`                                                                                     | `--state-press-shade` | none                                                           |
| Pill, tab, nav item, icon button | `--state-hover-fill`, `--state-hover-ink`                                                                                                              | `--state-press-shade` | `--state-current-fill`, `--state-current-ink` (`aria-current`) |
| Text link                        | `--state-hover-ink` and a full underline, never under the external-link symbol ([#67](https://github.com/martonpaulo/martonpaulo.github.io/issues/67)) | none                  | none                                                           |
| Retired row                      | `--state-hover-text` (muted text comes up)                                                                                                             | none                  | none                                                           |
| Card                             | `--state-lift-shadow`                                                                                                                                  | `--state-press`       | none                                                           |
| Image link                       | `--state-lift` on the image                                                                                                                            | none                  | none                                                           |

## Tokens

The values live in `src/styles/tokens.scss` as CSS custom properties, so they are read at runtime
and can be inspected in the browser. Their meaning:

| Token                                                                                                | Role                                                                                                                                                      |
| :--------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--bg`, `--bg-glow`                                                                                  | The room and the light at the top of it                                                                                                                   |
| `--surface`, `--surface-strong`, `--border`                                                          | Translucent layers for the pill, chips and buttons                                                                                                        |
| `--text`, `--text-muted`                                                                             | Body text at two levels of emphasis; both pass AA on `--bg`                                                                                               |
| `--heading`, `--primary`, `--primary-strong`                                                         | Warm white headings; aqua links and controls, and their hover                                                                                             |
| `--focus`                                                                                            | White keyboard-focus indicator, distinct from the aqua interactive accent                                                                                 |
| `--logo-*`                                                                                           | The mark's three layers and its spark, on the pill (rule: UI-19)                                                                                          |
| `--tile-*`, `--tile-ink`, `--tile-ink-muted`, `--tile-ink-light*`                                    | The eight fallback pastel tiles, the dark ink for them and light cards, the light ink for dark cards                                                      |
| `--font-display`, `--font-body`                                                                      | The two voices                                                                                                                                            |
| `--text-*`                                                                                           | The type scale; the three largest steps are fluid                                                                                                         |
| `--space-1` … `--space-6`                                                                            | The only spacing scale: 0.25 rem doubling to 8 rem. Components do not invent values between steps                                                         |
| `--radius-*`, `--hairline`                                                                           | Corners and the one line weight                                                                                                                           |
| `--shadow-card`, `--shadow-card-raised`                                                              | A card at rest and the deeper lift it reaches under the pointer                                                                                           |
| `--shadow-panel`, `--shadow-relief`                                                                  | The panel edge and the icon drop                                                                                                                          |
| `--container`, `--container-wide`, `--width-prose`, `--width-subtitle`                               | The column layout blocks fill, the 38 rem reading measure of running text, and the subtitle under a page title; the container widens on ultrawide screens |
| `--card-*`, `--touch-target`                                                                         | Tile geometry and the minimum size of anything tappable                                                                                                   |
| `--duration`, `--ease`, `--ease-out`, `--grow`, `--press`, `--enter-*`, `--state-*`, `--focus-ring*` | Response timing, easing, transforms and entrance motion                                                                                                   |

### Published tokens

The owner's other sites take this look from the build, never from a copy edited by hand. Every
deploy publishes, built by `src/lib/design.ts`:

| Address                                                                | Content                                                                            |
| :--------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `https://martonpaulo.com/design/tokens.css`                            | The `:root` custom properties compiled from `tokens.scss`, ultrawide rule included |
| `https://martonpaulo.com/design/fonts.css`                             | `@font-face` for the two voices, `font-display: swap`                              |
| `https://martonpaulo.com/design/fonts/figtree-latin-400-normal.woff2`  | Figtree 400, from `@fontsource/figtree`, beside `figtree-OFL.txt`                  |
| `https://martonpaulo.com/design/fonts/gabarito-latin-700-normal.woff2` | Gabarito 700, from `@fontsource/gabarito`, beside `gabarito-OFL.txt`               |
| `https://martonpaulo.com/design/manifest.json`                         | Each file's path, byte size and SHA-256, and the commit the build ran on           |

Only the two weights the site loads are published; a reader uses those two voices and synthesises
no other. A reader pins the manifest and checks drift on its side, and a token's name is a contract
(rule: COD-8).
