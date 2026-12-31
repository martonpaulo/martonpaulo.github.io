// Uses every small version a project page offers, as a visitor does, in Chrome over the built site,
// and fails when one does not answer (#124): a click, a key, a drag or a typed word must change what
// the page shows. It also uses the choices of the home page's opening and the sorting of the
// Projects table, and it fails on any script error or blocked file of the pages it opens.
//
//   node scripts/demos-check.mjs dist
//
// Every project with a page must have a check here, so a new one cannot arrive untested.
/* global document, getComputedStyle */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { launchChrome, openBuilt } from "./lib/browser.mjs";
import { exitOnFailures } from "./lib/failures.mjs";
import { serveDist } from "./lib/serve-dist.mjs";
import { pagePath } from "../src/lib/targets.ts";

const dist = process.argv[2];
if (!dist || !existsSync(join(dist, "index.html"))) {
  process.stderr.write("usage: node scripts/demos-check.mjs <built site, e.g. dist>\n");
  process.exit(2);
}

const VIEWPORT = { width: 1440, height: 900 };
/** The longest a small version may take to finish what a click starts: the agents run the longest. */
const TIMEOUT_MS = 15_000;

/** The projects that have a page, as db/projects.json lists them. */
const projects = JSON.parse(readFileSync("db/projects.json", "utf8")).filter(({ page }) => page);

/** The helpers one small version's check reads the page with. */
const kit = (page, name) => {
  const root = page.locator(`[data-demo="${name}"]`).first();
  const part = (key) => root.locator(`[data-part="${key}"]`);
  return {
    page,
    root,
    part,
    text: (key) => part(key).first().textContent(),
    /** Waits until `key` shows something other than `before`, and returns it. */
    changed: async (key, before) => {
      await page.waitForFunction(
        ([demo, partName, old]) =>
          document.querySelector(`[data-demo="${demo}"] [data-part="${partName}"]`).textContent !==
          old,
        [name, key, before],
        { timeout: TIMEOUT_MS },
      );
      return part(key).first().textContent();
    },
    /** Sets a slider as a visitor's drag does. */
    slide: (key, value) => part(key).fill(String(value)),
  };
};

/** One check for each small version: it returns what the visitor should have seen, as pairs. */
const CHECKS = {
  async workbench({ part, changed, text }) {
    const before = await text("now");
    await part("answer").first().click();
    await changed("now", before);
    await part("again").waitFor({ timeout: TIMEOUT_MS });
    const landed = await part("now").evaluateAll((all) =>
      all.every((status) => status.className === "terminal__landed"),
    );
    await part("again").click();
    return { "every lane lands": landed, "it runs again": await part("question").isVisible() };
  },
  async windowhop({ part, page }) {
    await part("open").first().click();
    const opened = await part("switcher").isVisible();
    const focused = () => page.evaluate(() => document.activeElement.textContent.trim());
    const first = await focused();
    await page.keyboard.press("ArrowRight");
    const second = await focused();
    await page.keyboard.press("Escape");
    const closed = !(await part("switcher").isVisible());
    await part("open").first().click();
    await Promise.all([
      page.waitForURL((url) => url.pathname !== "/"),
      page.keyboard.press("Enter"),
    ]);
    return { "it opens": opened, "an arrow moves": first !== second, "Escape closes it": closed };
  },
  async panoram({ part }) {
    await part("view").nth(1).click();
    const together = await part("one-list").locator("li").count();
    await part("view").nth(0).click();
    const apart = await part("one-list").locator("li").count();
    return { "one window holds every message": together > 0, "they go back": apart === 0 };
  },
  async "ink-tools"({ part, changed, text }) {
    const said = [];
    for (const index of [0, 1, 2]) {
      const before = await text("says");
      await part("shape").nth(index).click();
      said.push(await changed("says", before));
    }
    const before = await text("says");
    await part("clear").click();
    await changed("says", before);
    return { "each shape has its own name": new Set(said).size === said.length };
  },
  async tabelo({ part, text }) {
    const field = part("text");
    await part("grid").locator("input").nth(3).fill("Olinda");
    const toText = (await field.inputValue()).includes("Olinda");
    await part("format").nth(1).click();
    await field.fill('a,b\n1,"x,y"');
    const toGrid = await part("grid").locator("input").nth(3).inputValue();
    await part("format").nth(2).click();
    await field.fill("[{");
    return {
      "the grid writes the text": toText,
      "the text fills the grid": toGrid === "x,y",
      "a mistake is explained": (await text("problem")).length > 0,
    };
  },
  async atlastint({ part, changed, text, root }) {
    await root.scrollIntoViewIfNeeded();
    const start = await changed("count", "");
    await part("clear").click();
    const cleared = await changed("count", start);
    await part("pick").selectOption("JP");
    const byName = await changed("count", cleared);
    await part("map").locator('path[data-id="BR"]').click();
    const byMap = await text("count");
    return {
      "the map clears": cleared !== start,
      "a name colors a place": byName !== cleared,
      "a click colors a place": byMap !== byName,
    };
  },
  async meantime({ part, text, slide }) {
    const hours = await text("hours");
    await part("team").nth(1).click();
    const newHours = await text("hours");
    // Read after the city: three hours later in one city can be the very time of another.
    const time = await text("time");
    await slide("slider", 180);
    const moved = await text("time");
    await part("now").click();
    return {
      "a city changes my hours": newHours !== hours,
      "the slider moves the clocks": moved !== time,
      "the clocks come back": (await part("slider").inputValue()) === "0",
    };
  },
  async "moon-uniform"({ part, text }) {
    await part("field").fill("hello");
    const font = await part("words").evaluate((words) => getComputedStyle(words).fontFamily);
    return { "the word is drawn": (await text("words")) === "hello" && /moon/i.test(font) };
  },
  async croqui({ root, slide }) {
    await slide("slider", 20);
    const at = await root.evaluate((figure) => figure.style.getPropertyValue("--at"));
    return { "the line moves": at === "20%" };
  },
  async delediario({ part, text }) {
    const { questions } = JSON.parse(readFileSync("db/demos.json", "utf8")).delediario;
    const phone = part("phone");
    const answer = (option) => phone.getByRole("button", { name: option, exact: true }).click();
    await answer(questions[0].options[1]);
    const wrong = await text("says");
    for (const { options } of [...questions.slice(1), questions[0]]) await answer(options[0]);
    return {
      "a mistake is said": wrong.length > 0,
      "a mistake comes back, then the review ends": (await phone.locator("button").count()) === 1,
    };
  },
  async leve({ part, text, slide }) {
    const free = await text("next");
    await slide("minute", -12);
    const soon = await text("next");
    await slide("minute", 0);
    const rings = await part("ring").isVisible();
    await part("answer").first().click();
    return {
      "the menu bar counts": soon !== free,
      "the meeting rings": rings,
      "an answer ends it": !(await part("ring").isVisible()),
    };
  },
  async batuque({ part, root, text }) {
    const label = await text("play");
    await part("play").click();
    await root.locator(".is-hit").first().waitFor({ state: "attached", timeout: TIMEOUT_MS });
    await part("instrument").first().click();
    const out = await part("instrument").first().getAttribute("aria-pressed");
    await part("play").click();
    return {
      "an instrument leaves": out === "false",
      "it stops": (await text("play")) === label,
      "no sound failed": (await text("problem")) === "",
    };
  },
  async "country-badge"({ part, page }) {
    const badge = () => part("badge").innerHTML();
    const start = await badge();
    await part("flag").nth(4).click();
    const other = await badge();
    await part("backgrounds").locator("button").nth(1).click();
    const painted = await badge();
    const download = page.waitForEvent("download");
    await part("download").click();
    return {
      "a country changes the badge": other !== start,
      "a background changes it": painted !== other,
      "it downloads": (await download).suggestedFilename().endsWith("-badge.svg"),
    };
  },
  async macdatepicker({ part }) {
    const chosen = (name) => part(name).locator(".is-chosen").first().textContent();
    const month = await part("new").locator("b").textContent();
    await part("new").locator('[data-focus="next"]').click();
    const next = await part("new").locator("b").textContent();
    await part("new").locator("button", { hasText: /^5$/ }).click();
    return {
      "the month turns": next !== month,
      "both calendars show the day":
        (await chosen("new")) === "5" && (await chosen("system")) === "5",
    };
  },
  async "trickle-tabs"({ part, text }) {
    for (const tab of (await part("used-tab").all()).slice(1)) await tab.click();
    const awake = await text("used-count");
    await part("open").click();
    const all = await part("all-tab").count();
    await part("all-count").getByText(String(all)).waitFor({ timeout: TIMEOUT_MS });
    return {
      "the oldest tab sleeps": Number(awake) < all,
      "opening starts again": (await text("used-count")) === "1",
    };
  },
  async teseu({ part, text }) {
    const shown = () => part("answer").locator("visible=true").locator("h3").allTextContents();
    const first = await shown();
    await part("change").nth(1).click();
    const byButton = await shown();
    await part("ship").locator('[data-choose="screen"]').click();
    const byPart = await shown();
    return {
      "a change has its own answer": first.length === 1 && first[0] !== byButton[0],
      "a part of the ship chooses its change": byPart[0] !== byButton[0],
      "the ship shows the part": (await part("ship").getAttribute("data-replaced")) === "screen",
      "the answer is said": (await text("says")).startsWith(byPart[0]),
    };
  },
  async lights({ part, changed, text }) {
    const start = await text("voice");
    await part("listen").click();
    return { "a light speaks": (await changed("voice", start)).length > 0 };
  },
};

/** The home page's opening: each need shows its own answer, and only that one. */
async function checkOpening(page) {
  const needs = page.locator("[data-need]");
  const seen = {};
  for (const need of await needs.all()) {
    const id = await need.getAttribute("data-need");
    await need.click();
    const shown = await page
      .locator("[data-answer]:visible")
      .evaluateAll((all) => all.map((answer) => answer.dataset.answer));
    seen[`"${id}" shows its answer`] = shown.length === 1 && shown[0] === id;
  }
  return seen;
}

/** The Projects table: each title sorts it by its own column. */
async function checkTable(page) {
  const names = () => page.locator("[data-project-table] tbody a").allTextContents();
  const start = (await names()).map((name) => name.trim());
  await page.locator('[data-sort="name"] button').click();
  const byName = (await names()).map((name) => name.trim());
  await page.locator('[data-sort="closed"] button').click();
  const back = (await names()).map((name) => name.trim());
  const sorted = [...byName].sort((a, b) => a.localeCompare(b));
  return {
    "names sort from A": byName.join() === sorted.join(),
    "issues sort from the most": back[0] === start[0],
  };
}

const failures = [];
const { origin, close } = await serveDist(dist);
const browser = await launchChrome({ args: ["--autoplay-policy=no-user-gesture-required"] });
try {
  const visit = async (name, path, check) => {
    const page = await browser.newPage({ viewport: VIEWPORT });
    page.on("pageerror", (error) => failures.push(`${name}: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") failures.push(`${name}: ${message.text()}`);
    });
    try {
      await openBuilt(page, origin, path);
      for (const [claim, held] of Object.entries(await check(page))) {
        if (!held) failures.push(`${name}: not true that ${claim}`);
      }
    } catch (error) {
      failures.push(`${name}: ${error.message}`);
    }
    await page.close();
  };

  await visit("opening", "/", checkOpening);
  await visit("projects table", "/projects/", checkTable);
  for (const project of projects) {
    const check = CHECKS[project.slug];
    if (!check) failures.push(`${project.slug}: its small version has no check`);
    else await visit(project.slug, pagePath(project), (page) => check(kit(page, project.slug)));
  }
} finally {
  await browser.close();
  close();
}

exitOnFailures(failures);
process.stdout.write(
  `demos: ${projects.length} small versions, the opening and the table answer\n`,
);
