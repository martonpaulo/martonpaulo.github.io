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
- [Published tokens](#published-tokens)

## What the site should signify

A recruiter or a team lead arrives with a question, «can this person do what we need?», and little
time. The site answers with things to use, not with adjectives: ask what you need, and the proof is
under your hand. Two qualities have to come through at once:

| Quality | What it says about Marton                                    | Carried by                                                                                                                     |
| :------ | :----------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| Proof   | Every claim can be checked, here and now                     | Counted numbers with the day they were counted, names a reader already knows, exams with their certificate, a link to the code |
| Play    | Builds things people enjoy, and cares how they answer a hand | A small version of every product that works in the page, each in the product's own two colors                                  |

The look was chosen from three prototypes: the first gave the type, the light green and the things
to try; the second, the large figures beside their proof; the third, the terminal where four agents
work ([#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124)).

## The signs

Each sign is one rule of `docs/rules/`:

- One light page, mint at the openings and deep green at the end (rule: UI-13).
- Each project in two colors of its own (rule: UI-27).
- A small version of every project (rule: PRJ-18), beside one picture of it (rule: PRJ-3).
- Counted numbers, never typed ones (rule: PRJ-7).
- Large, tight names and figures against a plain text face (rule: UI-19).
- One left edge (rule: UI-26), and text that fills its column (rule: UI-25).
- A header in the page, with four places and no menu (rule: UI-20).
- Plain labels (rule: UI-15), and copy in the first person (rule: UI-23).
- Earlier work on its own quiet page (rule: PRJ-13, rule: UI-21).
- Motion that only answers the hand (rule: UI-6), and what is deliberately absent (rule: UI-24).

## Interaction states

The tokens each control family takes; the rules of the system are UI-7 to UI-12
(rule: UI-7).

| Family                                        | Hover                                                                                                                                                         | Pressed               | Current or chosen                                                                |
| :-------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------- | :------------------------------------------------------------------------------- |
| Primary button                                | `--state-primary-hover-fill`                                                                                                                                  | `--state-press-shade` | none                                                                             |
| Secondary button, title that sorts the table  | `--state-hover-fill`, `--state-hover-ink`                                                                                                                     | `--state-press-shade` | none                                                                             |
| Menu item, option of a group                  | `--state-hover-fill`, `--state-hover-ink`                                                                                                                     | `--state-press-shade` | `--state-current-fill`, `--state-current-ink` (`aria-current` or `aria-pressed`) |
| Text link                                     | `--state-hover-line`, a thicker underline that never reaches the external-link symbol ([#67](https://github.com/martonpaulo/martonpaulo.github.io/issues/67)) | none                  | none                                                                             |
| Link with a picture and a name                | an underline under the name                                                                                                                                   | none                  | none                                                                             |
| Retired row                                   | `--state-hover-text` and `--state-hover-opacity`: the muted name and icon come up                                                                             | none                  | none                                                                             |
| Sample (a color, a drum), field, drawn button | none of its own: the sample keeps the color it shows                                                                                                          | none                  | a ring, or a filled dot with a whole outline                                     |

A ground that is deep takes the same tokens with new values (`on-deep`), and a light panel inside it
takes them back (`on-light`), so a component never asks which ground it is on.

## Tokens

The values live in `src/styles/tokens.scss` as CSS custom properties, so they are read at runtime
and can be inspected in the browser. Their meaning:

| Token                                                         | Role                                                                                        |
| :------------------------------------------------------------ | :------------------------------------------------------------------------------------------ |
| `--ink`, `--paper`                                            | The one dark and the one white everything is made from                                      |
| `--mint`, `--mint-soft`, `--mint-light`                       | The opening of a page, a quiet section, and the hover of a white button                     |
| `--green`, `--green-deep`                                     | The accent of the site itself, and the ground of the contact block                          |
| `--bg`, `--text`, `--text-muted`, `--border`                  | The page, its text at two levels, and the one line color; they change on a deep ground      |
| `--accent`                                                    | A figure, a quote or a small heading: green, or the project's deep color inside its section |
| `--deep`, `--pale`                                            | The two colors of the project in view (rule: UI-27)                                         |
| `--highlight*`, `--focus`                                     | Selected text, and the keyboard ring                                                        |
| `--contribution-0` … `--contribution-4`                       | A day of the contribution calendar: none, then GitHub's four levels, light to the accent    |
| `--logo-*`                                                    | The mark's three layers and its spark (rule: UI-19)                                         |
| `--font-display`, `--font-body`, `--weight-*`                 | Funnel Display and Funnel Sans, loaded by `astro.config.ts`, and the four weights           |
| `--text-sm` … `--text-2xl`                                    | The sizes of running text and headings, fluid from `--text-md` up                           |
| `--text-title`, `--text-hero`, `--text-figure`, `--text-stat` | A page's name, the home opening, a figure of the home page, a figure in a list              |
| `--text-quote`, `--text-mail`                                 | The recommendation, and the address at the end of the page                                  |
| `--leading-*`, `--tracking-*`                                 | Line height and letter spacing, tighter as the type grows                                   |
| `--space-1` … `--space-5`                                     | The spacing scale, half a rem to the room between two sections                              |
| `--gutter`, `--column-gap`                                    | The page's margin, which is its one left edge, and the room between two columns             |
| `--radius-*`, `--hairline`, `--rule`                          | Corners and the two line weights                                                            |
| `--shadow-panel`, `--shadow-art`                              | The one shadow of a panel and of a picture                                                  |
| `--touch-target`, `--button-height`                           | The least height of anything to touch, and of a button                                      |
| `--retired-opacity`                                           | An Earlier work icon at rest                                                                |
| `--duration`, `--ease`, `--state-*`, `--focus-ring*`          | The timing and the look of every state                                                      |

## Published tokens

The product pages take the look of before [#124](https://github.com/martonpaulo/martonpaulo.github.io/issues/124) from the build, never from a copy edited by hand. It
is a contract with them and no longer this site's own look, so it has its own source,
`src/design/tokens.scss`. Every deploy publishes, built by `src/lib/design.ts`:

| Address                                                                | Content                                                                                       |
| :--------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| `https://martonpaulo.com/design/tokens.css`                            | The `:root` custom properties compiled from `src/design/tokens.scss`, ultrawide rule included |
| `https://martonpaulo.com/design/fonts.css`                             | `@font-face` for the two voices, `font-display: swap`                                         |
| `https://martonpaulo.com/design/fonts/figtree-latin-400-normal.woff2`  | Figtree 400, from `@fontsource/figtree`, beside `figtree-OFL.txt`                             |
| `https://martonpaulo.com/design/fonts/gabarito-latin-700-normal.woff2` | Gabarito 700, from `@fontsource/gabarito`, beside `gabarito-OFL.txt`                          |
| `https://martonpaulo.com/design/manifest.json`                         | Each file's path, byte size and SHA-256, and the commit the build ran on                      |

Only those two weights are published; a reader uses those two voices and synthesises
no other. A reader pins the manifest and checks drift on its side, and a token's name is a contract
(rule: COD-8).
