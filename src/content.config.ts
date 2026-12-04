import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";

import { descriptionLength } from "./lib/descriptions";
import { projectKinds } from "./lib/kinds";
import { projectSubjects } from "./lib/subjects";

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

export { projectKinds, projectSubjects };

export const tileColors = [
  "lilac",
  "mint",
  "salmon",
  "sky",
  "cream",
  "sage",
  "peach",
  "lavender",
] as const;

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
  }),
});

/** A month as YYYY-MM. */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

const person = defineCollection({
  loader: objectFromDb("person"),
  schema: z.object({
    name: z.string(),
    givenName: z.string(),
    role: z.string(),
    tagline: z.string().max(60),
    intro: z.string(),
    /** Phrases of the intro shown highlighted, as if selected (#56); each must occur in it. */
    introMarks: z.array(z.string()),
    location: z.string(),
    /** The month the first job began, as YYYY-MM. `{years}` in the bio is counted from it at build time. */
    careerStart: yearMonth,
    /** The school of the degree the bio names; the Person node's alumniOf, and the bio must name it. */
    alumniOf: z.string(),
    bio: z.array(z.string()).min(1),
    now: z.array(z.string()),
    /**
     * The dated work history on About, newest first, each fact from the owner's record (#102).
     * `employerNote` describes the employer; a role with no `to` is the current one.
     */
    work: z
      .array(
        z.object({
          title: z.string(),
          employer: z.string(),
          employerNote: z.string().optional(),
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
    interests: z.array(z.string()),
  }),
});

/** `sentence`: the plural inside a sentence, for a label that keeps its capital ("Supernote plugins"). */
const kindLabel = z.object({ one: z.string(), many: z.string(), sentence: z.string().optional() });
const subjectLabel = z.object({ tab: z.string(), sentence: z.string().optional() });

/** Every visible string that is not a project's or a person's own content. `{placeholders}` are filled by src/lib/copy.ts. */
const copy = defineCollection({
  loader: objectFromDb("copy"),
  schema: z.object({
    nav: z.object({
      label: z.string(),
      home: z.string(),
      work: z.string(),
      about: z.string(),
      contact: z.string(),
      skip: z.string(),
      /** Read after a link that opens in a new tab, beside its visible arrow. */
      newTab: z.string(),
      /** The same, for a link to a project's own site (#57). */
      newTabSite: z.string(),
    }),
    home: z.object({
      greeting: z.string(),
      featuredHeading: z.string(),
      allWork: z.string(),
      nowHeading: z.string(),
      moreAbout: z.string(),
    }),
    projects: z.object({
      title: z.string(),
      /** Under the one heading every Projects tab shares (#54). */
      lede: z.string(),
      /** Each tab's own sentence, under the tab row (#54). */
      note: z.string(),
      description: z.string(),
      listHeading: z.string(),
      filterLabel: z.string(),
      filterAll: z.string(),
      subjectNote: z.string(),
      subjectDescription: z.string(),
      subjectListHeading: z.string(),
      /** A row's GitHub figures (#71): the visible star count, its words, and the downloads. */
      stars: z.string(),
      starsLabel: z.string(),
      downloads: z.string(),
    }),
    project: z.object({
      description: z.string(),
      /** The description without the stack, for a project whose full one is too long (#59). */
      descriptionShort: z.string(),
      /** Appended to the description when the project links its source. */
      descriptionSource: z.string(),
      builtWith: z.string(),
      year: z.string(),
      status: z.string(),
      maintained: z.string(),
      archived: z.string(),
      /** The Status row's value on a discontinued project's page. */
      discontinued: z.string(),
      discontinuedOn: z.string(),
      alternative: z.string(),
      open: z.string(),
      source: z.string(),
      package: z.string(),
      siblingsLabel: z.string(),
      newer: z.string(),
      older: z.string(),
    }),
    about: z.object({
      title: z.string(),
      description: z.string(),
      biographyLabel: z.string(),
      nowHeading: z.string(),
      workHeading: z.string(),
      workRole: z.string(),
      workEmployerNote: z.string(),
      workPeriod: z.string(),
      workNow: z.string(),
      stackHeading: z.string(),
      languagesHeading: z.string(),
      interestsHeading: z.string(),
    }),
    contact: z.object({
      title: z.string(),
      lede: z.string(),
      colophon: z.string(),
      sourceLink: z.string(),
      /** The footer's link to the prefilled bug form (#80). */
      reportLink: z.string(),
      /** The title the bug form opens with, the product's name first (workbench#2406). */
      reportTitle: z.string(),
    }),
    /** The Earlier work tab: retired, old and study projects, dated by when they were built (#42). */
    earlier: z.object({
      tab: z.string(),
      title: z.string(),
      /** The tab's own sentence, under the tab row (#54). */
      note: z.string(),
      description: z.string(),
      listHeading: z.string(),
    }),
    /** The privacy policy pages (#113); `{name}` is the project's name, `{date}` the last update. */
    privacy: z.object({
      title: z.string(),
      documentTitle: z.string(),
      description: z.string(),
      updated: z.string(),
      projectLink: z.string(),
      scopesLabel: z.string(),
      headings: z.object({
        whatItDoes: z.string(),
        data: z.string(),
        storage: z.string(),
        sharing: z.string(),
        removal: z.string(),
        limitedUse: z.string(),
        website: z.string(),
        contact: z.string(),
        changes: z.string(),
      }),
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
    notFound: z.object({
      title: z.string(),
      /** The tab and search title; the visible heading above keeps its own voice. */
      documentTitle: z.string(),
      lede: z.string(),
      description: z.string(),
      home: z.string(),
      work: z.string(),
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
    /** Each subject's tab label, and its name inside a sentence when that is not the label lowercased. */
    subjects: z.object({
      productivity: subjectLabel,
      design: subjectLabel,
      learning: subjectLabel,
    } satisfies Record<(typeof projectSubjects)[number], typeof subjectLabel>),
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

const year = z.number().int().min(2015).max(2100);
/** One line under a name in a list or on a card. */
const tagline = z.string().max(90);

const projects = defineCollection({
  loader: listFromDb("projects", "slug"),
  schema: ({ image }) =>
    z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      order: z.number().int(),
      name: z.string(),
      tagline,
      description: z.string(),
      year,
      kinds: z.array(z.enum(projectKinds)).min(1),
      /** What a current project is about: its tab on the Projects page (#43). */
      subject: z.enum(projectSubjects).optional(),
      // The alt text of the product's own social card, copied from the og:image:alt
      // the product serves, so the two never say different things.
      cardAlt: z.string().optional(),
      // The background of the product's own social card, copied as CSS so the tile
      // and the card read as one product, and the ink its text takes on it.
      // Generated by scripts/card-art/gradients.mjs.
      gradient: z.string().optional(),
      ink: z.enum(["dark", "light"]).optional(),
      stack: z.array(z.string()).min(1),
      tags: z.array(z.string().regex(/^[a-z0-9-]+$/)),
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
      /**
       * GitHub figures on the day `at`, recorded by scripts/metrics.mjs: the inputs of the score
       * that orders the home page and the Projects list (`projectScores()`, #43).
       */
      metrics: z
        .object({
          stars: z.number().int().nonnegative(),
          forks: z.number().int().nonnegative(),
          downloads: z.number().int().nonnegative(),
          release: z.boolean(),
          public: z.boolean(),
          closedIssues: z.number().int().nonnegative(),
          commits: z.number().int().nonnegative(),
          recentCommits: z.number().int().nonnegative(),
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
      tile: z.enum(tileColors).optional(),
      image: z
        .object({
          src: image(),
          alt: z.string(),
          /** cover: a 16:10 screenshot filling the box; object: a whole panel on the tile; contain: an app icon;
           * full: an opaque field painted under the whole tile, text included, for a product whose card is one field. */
          fit: z.enum(["cover", "object", "contain", "full"]),
        })
        .optional(),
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

export const collections = { site, person, links, copy, projects, earlier, privacy };
