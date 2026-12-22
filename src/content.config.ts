import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

import { TOP_LEVEL } from "./lib/contributions";
import { descriptionLength } from "./lib/descriptions";
import { projectKinds } from "./lib/kinds";

// The db/ folder is the only content source: one JSON file per collection.
// Each becomes a typed collection so a malformed entry fails the build.
const dbFile = (name: string) => `db/${name}.json`;

type Entry = Record<string, unknown>;

/** Array collections keep the author's order: the store sorts by id, so each entry records its position. */
const listFromDb = (name: string, idField = "id") =>
  file(dbFile(name), {
    parser: (text) =>
      JSON.parse(text).map((entry: Entry, order: number) => ({
        id: entry[idField],
        order,
        ...entry,
      })),
  });

/** A single object becomes a one-entry collection keyed by the file's name. */
const objectFromDb = (name: string) =>
  file(dbFile(name), { parser: (text) => ({ [name]: JSON.parse(text) }) });

const site = defineCollection({
  loader: objectFromDb("site"),
  schema: z.object({
    url: z.url(),
    name: z.string(),
    title: z.string(),
    description: z.string().min(descriptionLength.min).max(descriptionLength.max),
    locale: z.string(),
    repository: z.url(),
    /** The noindex archive of frozen builds (martonpaulo/archive); an Earlier work entry lives at <archive><slug>/. */
    archive: z.url().endsWith("/"),
    twitter: z.string().nullable(),
    /** The one file the site offers, in public/, and the words of its button (rule: CNT-7). */
    resume: z.object({ label: z.string(), path: z.string().startsWith("/").endsWith(".pdf") }),
  }),
});

/** An object whose every field is one text. */
const texts = <Key extends string>(...keys: Key[]) =>
  z.object(Object.fromEntries(keys.map((key) => [key, z.string()])) as Record<Key, z.ZodString>);

/** A month as YYYY-MM. */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

/** A short name and one sentence about it: an institution, a rule, an award. */
const named = texts("name", "detail");

const person = defineCollection({
  loader: objectFromDb("person"),
  schema: z.object({
    name: z.string(),
    givenName: z.string(),
    role: z.string(),
    city: z.string(),
    country: z.string(),
    /** The month the first job began, as YYYY-MM. `{years}` in the copy is counted from it at build time. */
    careerStart: yearMonth,
    bio: z.array(z.string()).min(1),
    /** What a recruiter looks for first: availability, hours, place, contract, languages (#124). */
    facts: z.array(texts("label", "value")).min(1),
    /**
     * The dated work history, newest first, each fact from the owner's record (#102). The months
     * match the résumé and LinkedIn. A role with no `to` is the current one.
     */
    work: z
      .array(
        z.object({
          title: z.string(),
          employer: z.string(),
          from: yearMonth,
          to: yearMonth.optional(),
          summary: z.string(),
        }),
      )
      .min(1),
    languages: z.array(
      z.object({
        name: z.string(),
        level: z.string(),
        // The Common European Framework band, and the exam that certifies it when one was sat.
        cefr: z.string().regex(/^[ABC][12]$/),
        certificate: z.string().optional(),
      }),
    ),
    stack: z.array(z.object({ group: z.string(), items: z.array(z.string()).min(1) })),
    /** The short list on the home page, the words a job post uses. */
    stackLine: z.array(z.string()).min(1),
    /** Newest first. The schools are the Person node's alumniOf. */
    education: z
      .array(
        z.object({ degree: z.string(), school: z.string(), place: z.string(), year: z.number() }),
      )
      .min(1),
    recognition: z.array(named),
    /** Institutions a reader already knows, each with what he did there (#124). */
    names: z.array(named),
    /** The back-end work, which has no picture to show. */
    backEnd: z.array(named),
    /** A public recommendation, quoted as written, with its source. */
    quote: texts("text", "by"),
  }),
});

/**
 * The whole GitHub account in four numbers and its contribution calendar, written by
 * scripts/metrics.mjs and never by hand (#124). The pages show `projects` rounded down to the ten
 * (src/lib/figures.ts).
 */
const figures = defineCollection({
  loader: objectFromDb("figures"),
  schema: z.object({
    at: z.iso.date(),
    projects: z.number().int().positive(),
    closedIssues: z.number().int().positive(),
    skills: z.number().int().positive(),
    /** The calendar of the last `months` months: one count and one GitHub level (0 to TOP_LEVEL) per day from `from`. */
    contributions: z
      .object({
        months: z.number().int().positive(),
        from: z.iso.date(),
        total: z.number().int().nonnegative(),
        counts: z.array(z.number().int().nonnegative()).min(1),
        levels: z.array(z.number().int().min(0).max(TOP_LEVEL)).min(1),
        /** GitHub logins, most contributions first; each picture is src/assets/organizations/<login>.png. */
        organizations: z.array(z.string().regex(/^[\w-]+$/)),
      })
      .refine(({ counts, levels }) => counts.length === levels.length, {
        message: "counts and levels must have one entry per day",
      }),
  }),
});

const kindLabel = texts("one");

/** One claim of the home page: `menu` in the strip at the top, the rest in its own section. */
const claim = z.object({
  menu: z.string(),
  heading: z.string(),
  text: z.array(z.string()).min(1),
  source: z.string().optional(),
});

/** The paragraphs of one section of the site's own policy (#131). */
const sitePrivacyParagraphs = z.array(z.string()).min(1);

/** Every visible string that is not a project's or a person's own content. `{placeholders}` are filled by src/lib/copy.ts. */
const copy = defineCollection({
  loader: objectFromDb("copy"),
  schema: z.object({
    /**
     * - newTab: read after a link that opens in a new tab, beside its visible symbol.
     */
    nav: texts("label", "home", "projects", "ai", "about", "contact", "skip", "newTab"),
    home: z.object({
      heading: z.string(),
      intro: z.string(),
      email: z.string(),
      ask: z.string(),
      /** The answers to `ask`; `id` is a project's slug, or `api` for the back-end list. */
      needs: z.array(texts("id", "label", "text")).min(2),
      workLink: z.string(),
      namesHeading: z.string(),
      claims: z.object({
        // Its last sentence: `{downloads}` is the sum of every project's own (#125).
        projects: claim.extend({ downloads: z.string() }),
        agents: claim,
        teams: claim,
        access: claim,
        languages: claim,
      }),
      /** The one figure that comes from an employer and not from a count: Wiley's own number. */
      teamsFigure: z.string(),
      /** The slugs of the three app cards. */
      cards: z.array(z.string()).length(3),
      packages: z.string(),
      packagesLink: z.string(),
      /** The contribution calendar under the projects; `heading` fills {count} and {months}. */
      contributions: texts("heading", "source", "day", "less", "more", "organizations"),
      agentsLink: z.string(),
      stackLabel: z.string(),
      moreHeading: z.string(),
      /** The slugs of the tiles under `moreHeading`. */
      more: z.array(z.string()).min(1),
      moreLink: z.string(),
    }),
    ai: z.object({
      title: z.string(),
      documentTitle: z.string(),
      description: z.string(),
      lede: z.string(),
      system: z.string(),
      rulesHeading: z.string(),
      rules: z.array(texts("name", "text")).min(1),
      workHeading: z.string(),
      work: z.array(z.string()).min(1),
      workLink: z.string(),
    }),
    projects: z.object({
      title: z.string(),
      documentTitle: z.string(),
      lede: z.string(),
      description: z.string(),
      caption: z.string(),
      columns: texts("picture", "name", "what", "full", "issues"),
      /** How a visitor gets the full version of a project. */
      full: texts("open", "package", "ask"),
      noIssues: z.string(),
      source: z.string(),
      earlierNote: z.string(),
      earlierLink: z.string(),
    }),
    /**
     * - descriptionShort: the description without the stack, for a project whose full one is too long (#59).
     * - descriptionSource: appended to the description when the project links its source.
     */
    project: texts(
      "description",
      "descriptionShort",
      "descriptionSource",
      "what",
      "builtWith",
      "year",
      "downloads",
      "stars",
      "issues",
      "open",
      "source",
      "package",
      "ask",
      "about",
      "problem",
      "built",
      "decided",
      "siblingsLabel",
      "newer",
      "older",
    ),
    about: z.object({
      title: z.string(),
      documentTitle: z.string(),
      description: z.string(),
      biographyLabel: z.string(),
      workHeading: z.string(),
      workColumns: texts("when", "where", "what"),
      workPeriod: z.string(),
      workNow: z.string(),
      stackHeading: z.string(),
      languagesHeading: z.string(),
      educationHeading: z.string(),
      recognitionHeading: z.string(),
      certificate: z.string(),
    }),
    /**
     * - reportLink: the footer's link to the prefilled bug form (#80).
     * - reportTitle: the title the bug form opens with, the product's name first (workbench#2406).
     */
    contact: texts("title", "lede", "colophon", "sourceLink", "reportLink", "reportTitle"),
    /** The Earlier work page: retired, old and study projects, dated by when they were built (#42). */
    earlier: texts("title", "lede", "description", "listHeading", "back"),
    /** The privacy policy pages (#113); `{name}` is the project's name, `{date}` the last update. */
    privacy: z.object({
      title: z.string(),
      documentTitle: z.string(),
      description: z.string(),
      updated: z.string(),
      projectLink: z.string(),
      scopesLabel: z.string(),
      headings: texts(
        "whatItDoes",
        "data",
        "storage",
        "sharing",
        "removal",
        "limitedUse",
        "website",
        "contact",
        "changes",
      ),
      revokeLink: z.object({ label: z.string(), url: z.url() }),
      /** Google's suggested Limited Use sentence, cut around the policy's link. */
      limitedUse: z.object({
        before: z.string(),
        link: z.string(),
        url: z.url(),
        after: z.string(),
      }),
      website: z.array(z.string()).min(1),
      contact: z.string(),
      changes: z.string(),
      historyLink: z.string(),
    }),
    /**
     * - documentTitle: the tab and search title; the visible heading above keeps its own voice.
     */
    notFound: texts("title", "documentTitle", "lede", "description", "home", "work"),
    /** The site's own privacy policy at /privacy/ (#131): the template's sections, each a list of paragraphs. */
    sitePrivacy: texts(
      "title",
      "documentTitle",
      "description",
      "contact",
      "updated",
      "changed",
      "historyLink",
      "footerLink",
    ).extend({
      /** When the page last changed, as YYYY-MM-DD. */
      date: z.iso.date(),
      headings: texts(
        "summary",
        "collected",
        "kept",
        "shared",
        "signIn",
        "howLong",
        "rights",
        "contact",
        "changed",
      ),
      summary: sitePrivacyParagraphs,
      collected: sitePrivacyParagraphs,
      kept: sitePrivacyParagraphs,
      shared: sitePrivacyParagraphs,
      signIn: sitePrivacyParagraphs,
      howLong: sitePrivacyParagraphs,
      rights: sitePrivacyParagraphs,
    }),
    kinds: z.object({
      web: kindLabel,
      macos: kindLabel,
      ios: kindLabel,
      typeface: kindLabel,
      library: kindLabel,
      extension: kindLabel,
      supernote: kindLabel,
      cli: kindLabel,
    } satisfies Record<(typeof projectKinds)[number], typeof kindLabel>),
  }),
});

const links = defineCollection({
  loader: listFromDb("links"),
  schema: z.object({
    id: z.string(),
    order: z.number().int(),
    label: z.string(),
    url: z.url().or(z.string().startsWith("mailto:")),
    handle: z.string(),
    primary: z.boolean(),
  }),
});

/** A color of a project, as the product writes it. */
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/);

const year = z.number().int().min(2015).max(2100);
/** One line under a name in a list or on a card. */
const tagline = z.string().max(90);

const projects = defineCollection({
  loader: listFromDb("projects", "slug"),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    order: z.number().int(),
    name: z.string(),
    tagline,
    description: z.string(),
    year,
    kinds: z.array(z.enum(projectKinds)).min(1),
    /** What only a current project has: the words, colors and drawing of its page (#124). */
    page: z
      .object({
        /** What it is in three or four words, after the name in the page's title. */
        noun: z.string(),
        /** What it is when its kinds do not say it: "AI agent system". */
        what: z.string().optional(),
        /** The project's own two colors, taken from the product: a deep ground and a pale one. */
        colors: z.object({ deep: hexColor, pale: hexColor }),
        /** The alt text of its drawing, src/assets/art/<slug>.webp. */
        alt: z.string(),
        story: texts("problem", "built", "decided"),
        /** The heading over its demonstration, and the text beside it on the home page. */
        demo: z.object({ title: z.string(), text: z.array(z.string()).optional() }),
      })
      .optional(),
    stack: z.array(z.string()).min(1),
    links: z.object({
      live: z.url().optional(),
      source: z.url().optional(),
      package: z.url().optional(),
    }),
    /** Shown when a project has no public link, so the absence reads as a decision. */
    note: z.string().optional(),
    /** The repository as owner/name; scripts/metrics.mjs reads its figures from GitHub. Never rendered. */
    repo: z
      .string()
      .regex(/^[\w.-]+\/[\w.-]+$/)
      .optional(),
    /** A file of the repository listing its tools; scripts/kinds.mjs writes `kinds` from it. */
    kindsFrom: z.string().optional(),
    /** GitHub figures on the day `at`, recorded by scripts/metrics.mjs. */
    metrics: z
      .object({
        stars: z.number().int().nonnegative(),
        downloads: z.number().int().nonnegative(),
        closedIssues: z.number().int().nonnegative(),
        at: z.iso.date(),
      })
      .optional(),
    // archived: it still runs, unmaintained. discontinued: the product stopped, and
    // the three fields below say when, why and where to go instead. They are set
    // exactly when a project is discontinued, which tests/db.test.mjs checks.
    status: z.enum(["active", "archived", "discontinued"]),
    /** The month it stopped, as YYYY-MM. */
    discontinuedOn: yearMonth.optional(),
    /** One short sentence, shown after "Discontinued in <Month YYYY>." */
    discontinuedReason: z.string().optional(),
    /** Where to go instead, when a public alternative exists. */
    alternative: z.url().optional(),
  }),
});

/**
 * The one list of Earlier work, newest first (#42). An entry is either a Project of
 * db/projects.json, by `project`, which then gives the name, tagline, kinds and source, or a
 * frozen build of its own, which carries them. `slug` is its folder at archive.martonpaulo.com;
 * `planned` marks one whose folder does not exist yet. `period` is the years of real work, by the
 * rule: PRJ-17 of docs/rules/projects.md; scripts/earlier-periods.mjs recomputes it.
 */
const earlier = defineCollection({
  loader: listFromDb("earlier", "slug"),
  schema: z
    .object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      order: z.number().int(),
      project: z.string().optional(),
      planned: z.literal(true).optional(),
      name: z.string().optional(),
      tagline: tagline.optional(),
      kinds: z.array(z.enum(projectKinds)).min(1).optional(),
      source: z.url().optional(),
      /** The project's folder inside a repository of several exercises. */
      folder: z.string().optional(),
      period: z.object({ from: year, to: year }).refine((p) => p.from <= p.to, "from after to"),
    })
    .refine(
      (entry) =>
        entry.project
          ? [entry.name, entry.tagline, entry.kinds, entry.source].every((v) => v === undefined)
          : [entry.name, entry.tagline, entry.kinds, entry.source].every((v) => v !== undefined),
      "an entry names a project, or carries its own name, tagline, kinds and source, never both",
    ),
});

/**
 * The privacy policy of a project's Google OAuth app, at /<project>/privacy/ (#113): what it reads,
 * with the exact scopes, where it is kept, who receives it and how to remove it. The headings, the
 * Limited Use sentence, the website, contact and changes text are shared, in `copy.privacy`.
 */
const privacy = defineCollection({
  loader: listFromDb("privacy", "project"),
  schema: z.object({
    /** The slug of a project with a page of its own (tests/db.test.mjs). */
    project: z.string(),
    order: z.number().int(),
    updated: z.iso.date(),
    /** One sentence on the project page: why the app asks for Google data. */
    why: z.string(),
    whatItDoes: z.array(z.string()).min(1),
    services: z
      .array(z.object({ name: z.string(), scopes: z.array(z.string()).min(1), use: z.string() }))
      .min(1),
    storage: z.array(z.string()).min(1),
    sharing: z.array(z.string()).min(1),
    removal: z.array(z.string()).min(1),
    /** Paragraphs added to the shared website text, such as API keys on public data. */
    website: z.array(z.string()),
  }),
});

export const collections = { site, person, figures, links, copy, projects, earlier, privacy };
