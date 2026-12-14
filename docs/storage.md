# Storage

Type: reference

Every place the Portfolio writes on a developer's machine or a CI runner, as the `bench-project-standards`
skill's `references/storage-standard.md` asks ([#122](https://github.com/martonpaulo/martonpaulo.github.io/issues/122)).
The site itself stores nothing on a reader's device: it sets no cookie and keeps no browser storage.
Every place below is rebuildable, so none holds the person's data.

| Place                                                                                         | Owner                                                                                         | Kind        | Bound                                                                             | How it is freed                                                               |
| :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- | :---------- | :-------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `node_modules/`                                                                               | pnpm, from `pnpm-lock.yaml`                                                                   | rebuildable | the locked dependencies                                                           | move the folder to the Trash; `pnpm install --frozen-lockfile` makes it again |
| `.astro/`                                                                                     | Astro's generated types, written by `pnpm check` and `dev`                                    | rebuildable | a few files                                                                       | move the folder to the Trash; the next `pnpm check` writes it again           |
| `dist/`                                                                                       | `pnpm build`                                                                                  | rebuildable | one build of the site, replaced by each build                                     | delete the folder; the next `pnpm build` writes it again                      |
| Playwright's browsers (`~/.cache/ms-playwright/`, `~/Library/Caches/ms-playwright/` on macOS) | `pnpm exec playwright-core install`, for `pnpm engines-check` and the state and layout checks | rebuildable | one build of Chromium, WebKit and Firefox at the pinned `playwright-core` version | `pnpm exec playwright-core uninstall --all`                                   |
