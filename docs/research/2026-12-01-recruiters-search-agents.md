# Recruiters, search and AI agents: how martonpaulo.com is found and judged

Research note, 2026-12-01. Question: what should the site change so that recruiters, search
engines and AI agents find Marton, read him correctly and contact him? This note changes no code
and opens no issue. It informs later issues.

## Contents

- [How this was researched, and its limits](#how-this-was-researched-and-its-limits)
- [1. How recruiters work](#1-how-recruiters-work)
- [2. Portfolios that rank, and why](#2-portfolios-that-rank-and-why)
- [3. AI agents and answer engines: fact and hype](#3-ai-agents-and-answer-engines-fact-and-hype)
- [4. martonpaulo.com today](#4-martonpaulocom-today)
- [5. Proposals, ranked](#5-proposals-ranked)
- [Not proposed, and why](#not-proposed-and-why)

## How this was researched, and its limits

- Run from a cloud session on 2026-12-01. Its network policy let the web search tool through, but
  refused direct reads of almost every host: `martonpaulo.com`, every `*.github.io` portfolio,
  `business.linkedin.com`, `developers.google.com`, `developers.openai.com`, `docs.perplexity.ai`,
  `vercel.com` and `llmstxt.org`. The one vendor page read in full is Anthropic's crawler page.
- So most claims below rest on **search-result excerpts of the cited primary URL**, not on a full
  page read. Each claim names its source and date. Re-read the page before quoting a number in
  public.
- The site was checked from a local build of `main` at `c058d94` (the deployed commit), served
  locally and captured with Playwright Chromium. Screenshots are in
  [`recruiters-search-agents-2026-12-01/`](recruiters-search-agents-2026-12-01/).
- Search results come from the session's web search tool, which is US-only and is **not Google**.
  Results differ by engine, place and person. Section 2 reports what that tool returned, nothing more.
- Excluded on purpose (covered elsewhere): mobbin.com, the speed baseline, the design survey, and
  the portfolios of Brittany Chiang, Lee Robinson, Paco Coursey, Rauno Freiberg, Emil Kowalski,
  Josh Comeau, Maggie Appleton and Sean Halpin.

## 1. How recruiters work

### Where they look

- **LinkedIn Recruiter is the main tool.** It has "40+ advanced search filters": job title,
  location, skills, industry, "Open to work", "Active talent" and "Spoken languages"; Recruiter
  Lite has 20. LinkedIn, _Recruiter features_ (product page, undated, read 2026-12-01),
  <https://business.linkedin.com/talent-solutions/recruiter/recruiter-features>; _Spoken
  languages_ filter, LinkedIn Talent Blog, 2016,
  <https://business.linkedin.com/talent-solutions/blog/product-updates/2016/find-talent-faster-in-linkedin-recruiter-with-3-new-search-filters>.
- **LinkedIn's Hiring Assistant** turns a recruiter's brief into several searches over LinkedIn
  member data and ranks profiles with Recruiter's own ranking. The excerpts mention no outside web
  data. LinkedIn, _AI Transparency in Hiring Solutions_ (undated),
  <https://business.linkedin.com/hire/ai-transparency/hire>.
- **Open to Work** can be shown to recruiters only. LinkedIn Help (undated),
  <https://www.linkedin.com/help/linkedin/answer/67405>. LinkedIn reported a 37% higher InMail
  response rate for members who signal it. LinkedIn Talent Blog, 2021,
  <https://business.linkedin.com/talent-solutions/blog/trends-and-research/2021/these-inmails-get-best-response-rates>.
- **Skills, not titles.** Searching by skills instead of job history gave a median 6.1 times larger
  pool, 8.2 times for AI jobs. LinkedIn Economic Graph, _Skills-based hiring_, March 2025,
  <https://economicgraph.linkedin.com/content/dam/me/economicgraph/en-us/PDF/skills-based-hiring-march-2025.pdf>.
  LinkedIn's _Future of Recruiting 2025_ names AI, quality of hire and skills-based hiring as its
  three themes,
  <https://business.linkedin.com/content/dam/me/business/en-us/talent-solutions/resources/pdfs/future-of-recruiting-2025.pdf>.
- **Google X-ray searches.** Sourcing guides teach strings such as `site:github.io` with a
  language and a place, `(inurl:portfolio OR intitle:portfolio) <skill> <city> -job -jobs`, and
  `(intitle:resume OR intitle:cv) (developer OR engineer)`. Workable, _How to find developers with
  Boolean search strings_ (undated),
  <https://resources.workable.com/find-developers-boolean-search-strings>; AmazingHiring, _X-ray
  search_ (undated),
  <https://amazinghiring.com/x-ray-search-how-to-source-using-google-and-other-platforms/>. These
  strings match words in the page **title and URL**, and a city or country in the text.
- **GitHub search.** Sourcers filter users by `location:`, `language:` and `followers:`. GitHub
  Docs, _Searching users_ (current),
  <https://docs.github.com/en/search-github/searching-on-github/searching-users>.
- **AI sourcing tools build profiles by joining accounts.**
  - SeekOut indexes GitHub repository descriptions and "merge[s] GitHub data with publicly
    available sources like LinkedIn to add location, education, and current company", because
    GitHub profiles are "incredibly sparse". SeekOut Support (2025–2026),
    <https://support.seekout.com/en/articles/11878232-how-is-seekout-s-github-search-different>.
  - Gem's browser extension captures GitHub and personal-website links and matches people by
    GitHub profile URL. Gem Help (undated),
    <https://help.gem.com/external/gem-extension-supported-websites>.
  - hireEZ claims 40+ open-web sources including GitHub and Stack Overflow,
    <https://hireez.com/solutions/ai-sourcing>; Findem claims "over 100,000 data sources",
    <https://www.findem.ai/platform/3d-data>; Juicebox does not list its sources,
    <https://docs.juicebox.ai/data-sources>. These are vendor claims. **No vendor page confirms
    that personal websites are crawled as a source**; they are reached through the link on a
    GitHub or LinkedIn profile.

### How long they look, and at what

- **Ladders, 2012:** six seconds before a decision; about 80% of that time on name, current title
  and company, previous title and company, start and end dates, and education. 30 recruiters, 10
  weeks. PR Newswire, March 2012,
  <https://prnewswire.com/news-releases/theladders-reveals-that-job-seekers-have-six-seconds-to-succeed-143629046.html>;
  field list from Dice,
  <https://www.dice.com/career-advice/what-recruiter-look-for-in-a-6-second-resume-scan>.
- **Ladders, 2018:** 7.4 seconds average first screen; simple single-column layouts with clear
  section and title headings did better than multiple columns and long sentences. Ladders, 2018
  PDF, <https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf>; HR Dive, 2018,
  <https://www.hrdive.com/news/recruiters-spend-74-seconds-looking-at-your-resume/541582/>.
- **Caveat:** Ladders sells resume services and the 2018 report gives no sample size. ERE,
  <https://www.ere.net/articles/is-the-6-second-resume-scan-a-myth>. These studies measure resumes,
  not portfolio sites. The transferable finding is the order: **who, what title, where, when**.
- **After the recruiter, the hiring manager.** A CodePath survey of 200+ engineering leaders,
  reported by Fortune on 2025-12-18, says leaders want to see projects on GitHub,
  <https://fortune.com/2025/12/18/tech-hiring-slow-but-not-fully-stalled-exclusive-codepath-data-new-secret-to-land-tech-role/>
  (press coverage, not the survey itself).

### What makes them move on

- **Fraud worries in remote hiring are real and recent.** Gartner predicts that by 2028 one in four
  candidate profiles worldwide will be fake; 6% of about 3,000 surveyed candidates admitted
  interview fraud. Gartner, 2025-07-31,
  <https://www.gartner.com/en/newsroom/press-releases/2025-07-31-gartner-survey-shows-just-26-percent-of-job-applicants-trust-ai-will-fairly-evaluate-them>.
  Greenhouse recommends identity checks,
  <https://www.greenhouse.com/guidance/mitigate-rising-candidate-fraud-through-identity-verification>;
  NBC News, 2025,
  <https://www.nbcnews.com/tech/security/fake-job-seekers-are-flooding-u.s.-companies-are-hiring-remote-positions-rcna200199>.
  A remote agency names a thin profile with only dates as a fraud signal (DistantJob, undated,
  <https://distantjob.com/?p=16547>). **Inference:** verifiable, consistent facts across site,
  GitHub and LinkedIn reduce this doubt.
- Lists of portfolio red flags (broken links, no dates, no location, no contact) come only from
  blogs and agencies. No study measures them. They are reasonable, not proven.

### Remote roles for US and European companies

- Remote roles are scarce and crowded: about 10% of US LinkedIn postings drew 46% of applications
  in December 2023. Fortune, 2024-01-29,
  <https://fortune.com/2024/01/29/remote-jobs-scarce-many-applications-labor-market-linkedin-report/>.
  8.5% of US postings were remote in July 2024. LinkedIn Economic Graph, September 2024,
  <https://economicgraph.linkedin.com/content/dam/me/economicgraph/en-us/PDF/global-state-of-remote-and-hybrid-work-sept-2024.pdf>.
- On Indeed, software ads mentioning remote work fell from 43.7% (May 2023) to 36% (November 2023).
  Indeed Hiring Lab, 2023-12-12,
  <https://hiringlab.org/2023/12/12/remote-work-remains-a-steady-presence-in-the-labor-market/>.
- Time-zone overlap is a stated filter: US companies cite 4 to 8 hours of daily overlap. Stacker
  (vendor-sourced, 2025–2026),
  <https://stacker.com/stories/technology/how-ai-and-time-zones-are-driving-us-companies-hire-developers-latin-america>.
- Contract form matters: classification follows the real working relationship, and Brazil has a
  high misclassification risk. Deel (undated),
  <https://www.deel.com/blog/brazil-employee-misclassification-risks-and-best-practices/>; Remote
  (undated),
  <https://remote.com/blog/contractor-management/employee-independent-contractor-misclassification>.
  No Spain-specific primary source was found.
- **What applies:** a remote recruiter must answer "where, which hours, which contract" before
  contacting. A page that leaves these open adds a question to an already crowded funnel.

## 2. Portfolios that rank, and why

Search tool: the session's web search (US, not Google), 2026-12-01. Queries and what came back:

| Query                                                                          | What ranked                                                                                                                                                                                                                                     |
| :----------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `senior full stack engineer portfolio`                                         | Toptal, Contra, Twine, Jobicy profiles; personal sites `413d.github.io/about` (title «Senior Fullstack Developer Portfolio \| TypeScript, React, Node.js»), `pauloteixeira01.github.io` («Full stack Engineer»), `murtaza-arif.github.io/about` |
| `AI engineer portfolio personal website`                                       | Contra, DEV posts, DataCamp, a few `*.github.io` and `pages.dev` sites titled «AI Engineer based in Dubai» and similar                                                                                                                          |
| `react typescript developer portfolio spain`                                   | Toptal profiles titled «<Name>, Developer in <City>, Spain», Malt, Upwork; one personal `github.io` CV                                                                                                                                          |
| `full stack developer latin america remote portfolio`                          | job boards only                                                                                                                                                                                                                                 |
| `full stack engineer AI agents portfolio Brazil Spain remote`                  | job ads; one freelancermap profile                                                                                                                                                                                                              |
| `Marton Paulo Senior Full Stack Engineer`, `"Marton Paulo"`, `martonpaulo.com` | **nothing from martonpaulo.com**, GitHub or LinkedIn for him; other people named Paulo                                                                                                                                                          |

What this shows:

- **Generic role queries are won by marketplaces**, not personal sites. Toptal and Contra pages
  carry the exact query words in the title: role, name, city and country
  ([example](https://www.toptal.com/developers/resume/daniel-grande-mendez), «Daniel Grande
  Mendez, Developer in Barcelona, Spain»). The few personal sites that appear put the role and the
  stack in the `<title>` («Senior Fullstack Developer Portfolio | TypeScript, React, Node.js»).
- **A personal site realistically wins its owner's name**, and is reached from GitHub and
  LinkedIn. That is also the success measure in `docs/product.md` ("Searching the owner's full
  name returns the site on the first page").
- **martonpaulo.com did not appear for its own name or domain** in this engine. Causes cannot be
  separated from here (the domain was unreachable, and Search Console data needs the owner's
  account): the engine's index, a recent relaunch, or few inbound links. Name collisions are real:
  results were Paulo Martorano and Paulo Martins.
- The ranking personal pages could not be opened (their hosts were blocked), so their structured
  data, speed and inbound links could not be measured. That part of the brief is **not answered**
  by this note.

## 3. AI agents and answer engines: fact and hype

### Crawlers

| Agent                        | Vendor       | Purpose                                                         | robots.txt           | Runs JavaScript | Source                                                                                                                                 |
| :--------------------------- | :----------- | :-------------------------------------------------------------- | :------------------- | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| GPTBot                       | OpenAI       | training                                                        | yes                  | no              | <https://developers.openai.com/api/docs/bots>                                                                                          |
| OAI-SearchBot                | OpenAI       | ChatGPT search index; blocked means not shown in ChatGPT search | yes                  | no              | same                                                                                                                                   |
| ChatGPT-User                 | OpenAI       | fetch when a user asks                                          | "may not apply"      | not documented  | same                                                                                                                                   |
| ClaudeBot                    | Anthropic    | training                                                        | yes, and Crawl-delay | no              | <https://support.claude.com/en/articles/8896518> (read in full)                                                                        |
| Claude-SearchBot             | Anthropic    | search index                                                    | yes                  | not documented  | same                                                                                                                                   |
| Claude-User                  | Anthropic    | fetch when a user asks                                          | yes                  | not documented  | same                                                                                                                                   |
| Googlebot                    | Google       | Search, including AI Overviews and AI Mode                      | yes                  | yes             | <https://developers.google.com/search/docs/appearance/ai-features>                                                                     |
| Google-Extended              | Google       | token for Gemini training and grounding; no effect on Search    | token                | —               | <https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers>                                                   |
| PerplexityBot                | Perplexity   | search index                                                    | yes, per docs        | no              | <https://docs.perplexity.ai/guides/bots>                                                                                               |
| Perplexity-User              | Perplexity   | fetch when a user asks                                          | "generally ignores"  | not documented  | same                                                                                                                                   |
| Bingbot                      | Microsoft    | Bing index, which feeds Copilot                                 | yes                  | not documented  | <https://blogs.bing.com/webmaster/september-2023/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat> |
| Applebot / Applebot-Extended | Apple        | Siri and Spotlight / training opt-out token                     | yes / token          | yes, per Vercel | <https://support.apple.com/en-us/119829>                                                                                               |
| CCBot                        | Common Crawl | open archive used for training                                  | yes                  | not documented  | <https://commoncrawl.org/faq>                                                                                                          |

JavaScript column: Vercel, _The rise of the AI crawler_, December 2024,
<https://vercel.com/blog/the-rise-of-the-ai-crawler>. On 2026-10-30 Google, Microsoft and OpenAI
announced a shared training opt-out token, `__usage_ai-training`, from an IETF AIPREF draft; it is
not a standard yet (<https://www.searchenginejournal.com/google-microsoft-openai-shared-ai-training-opt-out/>).
Anthropic's page says it honours that signal from 2026-10-30, and a rule naming ClaudeBot wins.

### Facts

- **Google needs nothing special for AI features.** AI Overviews and AI Mode use the same index and
  ranking as Search; a page must be indexed and eligible for a snippet. Google's guide _Optimizing
  your website for generative AI features_ (2026-05-15, updated about 2026-07-10) says llms.txt,
  AI text files, Markdown copies and content chunking are not needed, and that there is no
  AI-specific schema.
  <https://developers.google.com/search/docs/fundamentals/ai-optimization-guide>,
  <https://developers.google.com/search/blog/2026/05/a-new-resource-for-optimizing>,
  <https://developers.google.com/search/docs/appearance/ai-features>.
- **ProfilePage** structured data requires `mainEntity` (a Person) and recommends `sameAs`.
  <https://developers.google.com/search/docs/appearance/structured-data/profile-page>.
- **Bing** recommends sitemaps and IndexNow, publishes guidance on inclusion in AI answers
  (Microsoft Advertising blog, October 2025,
  <https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers>),
  and Bing Webmaster Tools has an AI Performance report (preview, February 2026) that shows real
  citations.
- **Static HTML is the safe format.** Most AI crawlers do not run JavaScript (Vercel, above). This
  site ships no script at all (rule COD-4), so every word is already readable by all of them.

### Hype or unconfirmed

- **llms.txt** (proposed 2024-09-03, <https://www.answer.ai/posts/2024-09-03-llmstxt>,
  <https://llmstxt.org/>). Google says it does not use it (John Mueller and Gary Illyes, 2025,
  <https://www.searchenginejournal.com/llms-txt-no-major-ai-systems-use-them/544804/>). Ahrefs
  (May 2026, 137,000 sites): 97% of llms.txt files get zero requests, and most fetchers are not AI
  tools (<https://ahrefs.com/blog/llmstxt-study/>). Evil Martians measured about 170 llms.txt
  fetches against tens of thousands of page fetches
  (<https://evilmartians.com/chronicles/which-ai-actually-reads-your-site-two-months-of-llm-traffic-measured>).
  Coding agents read it; answer engines show no sign of it.
- **"JSON-LD makes ChatGPT or Claude trust you."** No OpenAI or Anthropic page says they use
  JSON-LD for general pages. A test reported by SE Roundtable found ChatGPT and Perplexity read
  JSON-LD as plain text (<https://www.seroundtable.com/chatgpt-perplexity-structured-data-text-40862.html>).
  JSON-LD earns its place through Google's documented features, not through LLMs.
- **JSON Resume and h-resume.** JSON Resume is an open schema with renderers and themes
  (<https://jsonresume.org/schema>); microformats parsers exist (<https://microformats.io/>). No
  search or AI vendor says it reads either.
- **"GEO adds 40% visibility."** Aggarwal et al., _GEO_, KDD 2024
  (<https://arxiv.org/abs/2311.09735>), report "up to 40%" on their own benchmark. It is a lab
  maximum, not an engine promise.
- **ai.txt and other `/.well-known/` AI files:** no vendor documentation found.

### What makes a page quotable

Confirmed: indexed, snippet-eligible, readable without JavaScript, allowed for the search and
user-fetch agents. Inference (not documented by any vendor as a ranking factor): short factual
sentences with the name, role, place and dates in the same sentence are easier to quote correctly,
and visible text that agrees with the structured data avoids contradictory summaries.

## 4. martonpaulo.com today

### First 10 seconds

| Phone (iPhone 13 emulation)                                            | Desktop (1440 × 900)                                                       |
| :--------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| ![Home on a phone](recruiters-search-agents-2026-12-01/home-phone.jpg) | ![Home on a desktop](recruiters-search-agents-2026-12-01/home-desktop.jpg) |

- **Seen at once, both sizes:** name, role («Senior Full Stack Engineer and AI Developer»), the
  claim «I build full stack products with AI agents», 7 years of experience, React, TypeScript,
  Java and Swift, and the agent tooling. On a phone the summary is partly below the fold.
- **Not seen without scrolling or clicking:** location and working hours (only in the Contact
  section at the bottom), any employer, title history or dates (the site says «My work history is
  on LinkedIn»), and the enterprise Java and React work (only in About's first paragraph).
- **The first proof shown is personal tools:** the Selected work tiles read Supernote, macOS app,
  macOS app, Web app. A recruiter filling a senior full stack role sees Mac utilities before any
  full stack or enterprise evidence.
- About ([phone](recruiters-search-agents-2026-12-01/about-phone.jpg),
  [desktop](recruiters-search-agents-2026-12-01/about-desktop.jpg)) is the strongest page for a
  recruiter: role, years, Java 21, Spring WebFlux, .NET, Kafka, React, the Copilot CLI toolkit,
  degree and languages, in plain text.
- With JavaScript off, the Projects page renders fully
  ([capture](recruiters-search-agents-2026-12-01/projects-desktop-nojs.jpg)); the site ships no script.

### Metadata, from the build

- **Titles** follow «Page · Marton Paulo»; home is «Marton Paulo · Senior Full Stack Engineer and AI
  Developer». Name first and role words present: good for a name search.
- **Home description:** «Senior Full Stack Engineer and AI Developer based in Latin America and
  Spain, working with US and European teams on web products and agent tooling.» No stack words.
  About's description names Java, React and Swift.
- **Headings:** one `h1` per page. On home and Projects every project `h3` contains the hidden note
  «(opens the project's own site in a new tab)» (`db/copy.json` `newTabSite`), so the heading text
  a crawler or summariser reads is «Ink Tools ↗ (opens the project's own site in a new tab)».
- **JSON-LD:** `Person` (name, jobTitle, email, `sameAs` GitHub and LinkedIn, `addressCountry`
  «Spain», four languages) and `WebSite` on every page; `ProfilePage` on About;
  `SoftwareSourceCode` on on-site project pages. Gaps: no `knowsAbout`, no `alumniOf` (PUC Minas is
  in the visible bio), and `addressCountry: Spain` while the visible copy says «Latin America and
  Spain». Person `url` has no trailing slash while the canonical has one.
- **robots.txt:** `Allow: /`, `Disallow: /p/`, sitemap declared. No AI agent is blocked.
- **Sitemap:** 9 URLs, no `lastmod`. Earlier work is excluded on purpose (rule PRJ-16).
- **Policies:** CSP with `script-src 'none'`, Open Graph and Twitter cards with a 1200 × 630 image.
- **Indexing:** not found by name or domain in this session's search engine (section 2). Google
  and Bing indexing could not be checked from here.

### How an AI assistant would summarise it (inference from the plain text)

> Marton Paulo is a Brazilian senior full stack engineer and AI developer with about 7 years of
> experience, based in Latin America and Spain, working remotely with US and European teams. He
> builds web products in React, TypeScript and Java (Spring WebFlux, Kafka) and native Mac and
> iPhone apps in Swift, and builds agent tooling (Claude Code skills, a GitHub Copilot CLI
> toolkit). His public projects include WindowHop, Meantime and Ink Tools. He speaks Portuguese,
> English, Spanish and Esperanto. Contact: the email address on the site.

This summary is accurate. What it cannot say: where exactly he lives or which hours he works, who
employed him and when, and whether he takes contract or employee roles. An assistant asked "is he
a fit for a remote US role needing 4 hours of Eastern overlap?" has no answer to quote.

## 5. Proposals, ranked

Ranked by expected effect on being found or contacted, divided by cost. Every proposal keeps the
site static, script-free (COD-4) and true to the record: where a fact is needed, it comes from
Marton, never from this note. Browser support is the same for all on-site items unless noted:
plain HTML, CSS or a `<head>` tag, so Chromium, WebKit and Firefox at current and two previous
versions, with JavaScript on or off.

### P1. Get the site indexed and measured in Google and Bing

- **What:** verify `martonpaulo.com` in Google Search Console and Bing Webmaster Tools by a DNS TXT
  record at Hostinger, submit `sitemap-index.xml`, and read Bing's AI Performance report.
- **Evidence:** the site did not appear for its name or domain (section 2); the product's own
  success measure is a first-page name result; Google's AI features use the normal index; Bing's
  report shows real AI citations (section 3).
- **Effect:** turns "unknown" into a measured state, and is the prerequisite for every other
  search proposal.
- **Cost and speed:** 0 KB; DNS stays owner-managed (`docs/product.md`), so this is an owner step.
- **Design system:** none touched. A meta-tag verification would instead go through
  `Base.astro`, as rule HST-3 and COD-5 require.

### P2. Point every profile recruiters' tools read back to the site

- **What:** GitHub profile `website` field and `location` field; LinkedIn Contact info website and a
  Featured link; the same full name and role words on all three.
- **Evidence:** Gem captures personal-website links and matches by GitHub URL; SeekOut joins
  GitHub and LinkedIn for location and company; GitHub user search filters by `location:`
  (section 1). The current state of these fields could not be read from this session.
- **Effect:** the site enters sourcing tools through the profiles they already index; inbound
  links from GitHub and LinkedIn also help the name search.
- **Cost and speed:** 0 KB; off-site, owner step.
- **Design system:** none touched.

### P3. Use LinkedIn's own signals

- **What:** "Open to Work" visible to recruiters only; the headline and skills use the same words
  as the site (Senior Full Stack Engineer, React, TypeScript, Java, AI agents).
- **Evidence:** Recruiter filters on Open to Work and skills; 37% higher InMail response (2021);
  skills-based search pools 6.1 times larger (2025) (section 1).
- **Effect:** the largest sourcing channel finds and contacts him more. It does not touch the site,
  so the site's non-goal «no availability badge» stays intact.
- **Cost and speed:** 0 KB; owner step.
- **Design system:** none touched.

### P4. State the remote-work facts in the Contact text

- **What:** one or two sentences in `db/copy.json`: his time zone with its UTC offset, the hours
  he overlaps with US Eastern and Central European time, and the contract forms he accepts
  (for example employee through an employer of record, or contractor), only those that are true.
  Align «Latin America and Spain» with the `addressCountry` in the JSON-LD so both say the same
  place.
- **Evidence:** remote roles are crowded; overlap and contract form are stated filters; fraud
  worries reward clear, consistent facts (section 1).
- **Effect:** removes the three questions a remote recruiter must answer before writing.
- **Cost and speed:** about 0.2 KB of HTML text; no image, no layout shift; LCP unchanged.
- **Design system:** existing Contact section and body text; no new component; copy follows UI-23.

### P5. Lead the home page's proof with the full stack work

- **What:** make the enterprise full stack and agent-toolkit work reachable from the home page in
  the first screen of proof: for example one sentence in the hero summary that names the
  enterprise stack and links to About, so the Selected work tiles (all personal tools) are not the
  only evidence before the fold.
- **Evidence:** first scans weigh title, company and dates (Ladders 2012, 2018); hiring managers
  look for project proof (CodePath, 2025); today the first proof is four Mac and Supernote tools.
- **Effect:** a recruiter for a senior full stack role recognises the fit in the first screen.
- **Cost and speed:** about 0.1 KB of text; no LCP or CLS change if it stays in the existing
  summary paragraph.
- **Design system:** the hero summary and its existing highlight style; the order of tiles stays
  governed by PRJ-5 and PRJ-7. The wording needs Marton's approval (UI-23).

### P6. A short, dated work history on About

- **What:** a list of roles with title, employer (or a description, when the employer must not be
  named) and years, from Marton's own record, below the bio.
- **Evidence:** about 80% of a first scan goes to titles, companies and dates (Ladders 2012); a
  profile with no dated history reads as thin in remote hiring (section 1).
- **Effect:** the site answers the recruiter's first question without a trip to LinkedIn; AI
  summaries can state seniority and tenure.
- **Cost and speed:** about 0.5 to 1 KB of HTML text; no image.
- **Design system:** the existing `DefinitionList` component and `SectionHeading`; data in
  `db/person.json` under its schema (CNT-1, CNT-2).
- **Conflict:** `docs/product.md` today sends work history to LinkedIn. This is an owner decision
  and, if taken, a row in `docs/decisions.md`.

### P7. Put the main stack words in the home description

- **What:** add React, TypeScript and Java to the home `description` in `db/site.json` (it also
  feeds `og:description`, `twitter:description` and the WebSite node).
- **Evidence:** recruiters search by skills; the personal sites that ranked carry stack words in
  their title or description (sections 1 and 2).
- **Effect:** better match for role-plus-stack queries and a richer search snippet.
- **Cost and speed:** about 40 bytes.
- **Design system:** one value in `db/`, emitted by `Base.astro` (COD-5).

### P8. Keep the new-tab note out of heading text

- **What:** keep the accessible «opens in a new tab» note, but attach it with `aria-describedby` to
  one hidden element per page instead of placing it inside each project `h3` link.
- **Evidence:** the heading text crawlers and summarisers read is «Ink Tools ↗ (opens the
  project's own site in a new tab)» on every tile (section 4).
- **Effect:** clean heading outline for search snippets and AI summaries; screen readers still
  announce the note (UI-1).
- **Cost and speed:** saves about 45 bytes per tile; no visual change.
- **Browser support:** `aria-describedby` is supported by every current browser and screen reader;
  must be checked with VoiceOver, as UI-1 requires.
- **Design system:** the existing visually-hidden utility and `newTabSite` copy value, defined once.

### P9. Complete the Person node from data the site already holds

- **What:** in `src/lib/seo.ts`, add `knowsAbout` derived from the stack list already in `db/`,
  `alumniOf` PUC Minas (already in the visible bio), and write `url` with the trailing slash the
  canonical uses.
- **Evidence:** Google's ProfilePage and Person documentation; JSON-LD helps Google, while no LLM
  vendor confirms using it (section 3), so the gain is modest.
- **Effect:** a more complete knowledge panel candidate for the name search; consistent identity
  across pages.
- **Cost and speed:** about 0.3 KB per page, in `<head>`, not render-blocking.
- **Design system:** the one SEO owner, `seo.ts`, values derived from `db/` (COD-5, CNT-1).

### P10. Record the crawler policy

- **What:** keep `robots.txt` allowing every search and user-fetch agent; record that choice in
  `docs/rules/hosting.md`, and decide separately whether to opt out of training (named tokens or
  `__usage_ai-training`).
- **Evidence:** blocking OAI-SearchBot removes a site from ChatGPT search; training and search are
  separate controls (section 3).
- **Effect:** prevents a later blanket «block AI» edit from hiding the site from answer engines.
- **Cost and speed:** 0 KB, or a few bytes of `robots.txt`.
- **Design system:** none; a rule in the existing hosting rules file.

### P11. Ping IndexNow after each deploy

- **What:** a key file in `public/` and one request at the end of the `Deploy` workflow listing the
  sitemap URLs.
- **Evidence:** Bing recommends IndexNow, and Bing feeds Copilot (section 3).
- **Effect:** Bing and Copilot see a change within hours instead of at the next crawl. Small for a
  site that changes a few times a year.
- **Cost and speed:** a 32-byte text file; no page weight; one workflow step.
- **Design system:** none; follows HST-5 (Deploy after Validate).

## Not proposed, and why

- **llms.txt, a Markdown copy of each page, JSON Resume or h-resume:** no answer engine documents
  reading them; Google says llms.txt and Markdown copies are not needed (section 3). Each would be
  a second copy of `db/` to keep in step.
- **A CV download or an availability badge:** both are non-goals in `docs/product.md` (they go
  stale). Recruiters' first-scan fields can be met by P4 and P6 instead.
- **Testimonials or stat counters:** rule UI-24 forbids them, and the truth constraint rules out
  any not on record.
- **Changing the role title** to «AI Engineer»: decided on 2026-12-01 (`docs/decisions.md`).
- **Keyword-stuffed titles** in the style of marketplaces («Developer in Madrid, Spain»): the
  name search, which the site can win, already works with the current title.
