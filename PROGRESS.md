# Abdullah | Portfolio — Build Progress & Handoff Log

> Single source of truth for any developer or LLM continuing this project.
> **Last updated:** 2026-12-28 (content/privacy cleanup, public contact links, CV email request, 10 verified honours, docs and verification pass).
> **Workspace:** `F:\portfolio` (Windows, no git repository initialized).
> **Read this file first, then [`README.md`](README.md).**

---

## 1. Current status at a glance

| Area | State |
| --- | --- |
| Content & copy cleanup | **Complete** — all student/aspiring-AI/internship wording removed from UI, fallback, metadata, TV/screen art, canvas textures, docs and tests. Role and headline are `AI Agents \| AI & ML \| Software Engineering`. Intro/display copy uses commas/periods; ranges read `2025 to 2029`, `16 to 18 Oct 2026`, `4 to 31 Aug 2026`. |
| Public contact links | **Complete** — Email (`abdullahop31@gmail.com`), LinkedIn (`https://www.linkedin.com/in/abdullah-saif-138b09247/`) and GitHub (`https://github.com/abdullah-innit`) render as direct links with `Write` / `Open` badges. **Location** row removed. No locked rows, no Request buttons or private-info note on non-CV channels. |
| CV request | **Complete** — CV stays locked as `CV · Request` / `Shared on request` with an inline **email** form (`Request`). `POST /api/request-info` accepts only `{ item: "cv", email }`, validates the email, notifies `abdullahop31@gmail.com` (server-side default, overridable via `INFO_REQUEST_TO_EMAIL`) with the requester email in the subject, body and `reply_to`. Success and failure copy are clean and generic; no configuration/ENV wording is shown. |
| Contact form | **Complete** — always enabled (only disabled while sending), no configuration notice; success "Message sent. Abdullah will reply to the email you provided."; any failure shows "Your message could not be sent right now. Please try again in a moment." with the draft kept. `Open in email app` (`contact-mailto` using the public email) and `Copy message` are always available. |
| Honours | **Complete** — **10** verified entries across **4** categories (1 Competition, 1 Certification, 6 Events, 2 Leadership). Two previous filter options removed; **7** chips total (`All, Hackathons, Competitions, Certifications, Leadership, Events, Research`). Hackathons/Research stay with count **0** and an honest empty state. Counters: 10 / 06 / 04. |
| Clipboard | **Complete** — new `Relevant coursework` section shows an honest placeholder (`coursework: []`; the picture never arrived, nothing invented). `Leadership & service` lists House Captain in 9th grade and Class Representative multiple times. CV card uses the email request form (`cv-request*` inside `cv-locked`). |
| Project dossiers | **Complete** — projects without a live URL have no live-URL row or missing-deployment placeholder; `No public repository linked` remains only when no repository exists. The old verified-URLs footnote was removed. |
| TypeScript (`npm run typecheck`) | **Passing** (0 errors) |
| ESLint (`npm run lint`) | **Passing** (0 problems) |
| Production build (`npm run build`) | **Passing** — Next.js 16.5.3 (Turbopack). |
| Playwright suite (`npm run test:e2e`) | **Passing** — clean full run **24/24 passed (5.3m)**: contact-api 9, desktop 9, fallback 3, mobile 2, responsive 1. |
| Visual QA | **Complete** — 10 viewports + 3 fallback viewports: `docOverflow: 0`, `scrollerOverflowX: 0`, `offenders: []` everywhere; key screenshots inspected (see §6). |
| Docs | **Updated** — `README.md`, `PROGRESS.md`, `.env.example` reflect public links, CV email request, honours, errors and Resend setup. |
| Still needs Abdullah | **Yes** — relevant coursework list (resend picture or paste names), confirm public email, Resend env vars/sender verification, optional exact dates for AI CON'26 and Caspian, optional CV PDF, optional `NEXT_PUBLIC_SITE_URL` in Vercel, optional project media. See §4. |

---

## 2. What was delivered in this pass

### 2.1 Content, privacy and copy cleanup

Removed everywhere (UI, fallback, metadata, 3D screen/TV art in `src/lib/screenArt.ts`, canvas textures in `src/lib/textures/roomTextures.ts`, docs, tests): all earlier student/aspiring-engineer role and headline variants (mixed-case and uppercase TV/canvas text), all open-to-internships lines and clipboard statements, and the former hackathons connector with its dash.

Replacements / wording changes:

- `profile.role` and `profile.headline` → `"AI Agents | AI & ML | Software Engineering"`.
- Landing hero eyebrow → `Player profile · Season 2026`; hero role uses `profile.role`; bio rewritten and shortened (`I build AI agent systems, automation tools and web and mobile apps, turning everyday problems like negotiating bills, missing deadlines or broken promises into working software. Focused on agent orchestration and applied AI.`).
- `profile.bio` → `"I'm Abdullah. I study Software Engineering at UET Taxila and build AI agent systems, automation tools and web and mobile applications. I enjoy turning everyday problems, such as negotiating bills, missing deadlines or breaking promises to customers, into working software. I'm interested in agent orchestration and applied AI."`
- Portrait alt → `Portrait of Abdullah`; fallback hero shows headline and bio (no student/internship wording).
- Sentence punctuation em/en dashes replaced with commas, periods or colons; ranges use `to`: education `2025 to 2029`, NaSCon `16 to 18 Oct 2026`, Google All Things Agentic `4 to 31 Aug 2026`.
- `Code With Affaq Coding Challenge #1, 10th place` (comma instead of em dash).
- Medical Reception AI wording: `All other features were working, and only the live call was missing`.
- CampusPilot empty-media copy: `A demo video walkthrough is linked below.`

### 2.2 Public contact links and CV request

Profile (`src/data/portfolio.ts`):

- `email: "abdullahop31@gmail.com"`, `linkedinUrl: "https://www.linkedin.com/in/abdullah-saif-138b09247/"`, `githubUrl: "https://github.com/abdullah-innit"`, `location: null`, `otherLinks: []`.
- `resume: { url: null, label: "Shared on request", isPlaceholder: false, updated: null }`.

`ContactChannels.tsx`:

- Renders direct links (`data-state="available"`): Email `mailto:abdullahop31@gmail.com` (no `target`, badge `Write`), LinkedIn and GitHub (`target="_blank" rel="noopener noreferrer"`, badge `Open`). No Location row. No Request buttons or `request-note` for non-CV channels.
- CV card: eyebrow `CV · Request`, heading `Shared on request`, body `Enter your email and Abdullah will send you the verified CV.`, inline `RequestInfoButton item="cv" testId="contact-cv-request"`. No fake download link. If a verified CV is ever attached (`resume.url` set), the download button path still exists.

`RequestInfoButton.tsx` + `useRequestInfo.ts`:

- Email form with test IDs `${testId}-email`, `${testId}`, `${testId}-status`; button `data-state` = `idle | sending | success | error`.
- Client validation uses the shared Zod schema: empty → `Please enter your email address.`; invalid → `Please enter a valid email address.`
- Success: `Request sent. Abdullah has been notified and will email the CV to you.` → button `Requested`, disabled; input disabled.
- Error: clean generic message `Your CV request could not be sent right now. Please try again in a moment.` (server message or fallback); button stays enabled/retryable; editing the email clears the error.
- Used in the contact overlay and Quick Roster (`contact-cv-request*`) and the Coach's Clipboard (`cv-request*` inside `cv-locked`).

`src/lib/request-info.ts` + `src/app/api/request-info/route.ts`:

- `REQUEST_ITEMS = ["cv"]`; schema `{ item: z.enum(["cv"]), email: trimmed, required, max 200, valid email }`.
- `GET /api/request-info` → `{ ok: true, configured }` (never exposes secrets or the destination).
- Requirements: `RESEND_API_KEY` + `CONTACT_FROM_EMAIL`; destination `INFO_REQUEST_TO_EMAIL` or server-only default `abdullahop31@gmail.com`.
- Resend payload: `from`, `to: [destination]`, `reply_to: requester email`, subject `CV request from <email>`, body:
  `Someone requested my CV through the portfolio contact page.` / `Requested item: CV` / `Requester email: <email>` / `Requested at: <ISO UTC> (UTC)` / `Reply to this email to send the CV to the requester.` / signature.
- Error responses: `503 NOT_CONFIGURED` generic CV error; `429 RATE_LIMITED` `Too many CV requests in a short time. Please wait a few minutes and try again.`; `400 VALIDATION` invalid JSON `The request body must be valid JSON.` or `Enter a valid email address and try again.` with `issues`; `502 PROVIDER_ERROR` generic CV error (provider non-2xx, network, 10s timeout).
- Rate limit: 10 requests / 10 minutes per client key (first `x-forwarded-for` IP, else `x-real-ip`, else `local`), best-effort in-memory per server instance.
- Logs only status codes / failure kind, never secrets, destination or requester email.

### 2.3 Contact form

- `ContactForm.tsx` is always enabled except while submitting (`Send message` → `Sending…`). No `contact-config-notice` and no configuration/ENV wording anywhere.
- Success: `Message sent. Abdullah will reply to the email you provided.` → form resets.
- Failure (unconfigured `503`, provider/network `502`, `429`, client network error): clean message `Your message could not be sent right now. Please try again in a moment.` and the draft is kept. Server validation issues still map onto fields.
- `Open in email app` button (`contact-mailto`) is always visible while `profile.email` is set: builds a `mailto:` link with the formatted subject and body and navigates to it. `Copy message` (`contact-copy`, status `contact-copy-status`) is unchanged. Meta note: `Your name and email are only used to reply to this message.`
- `/api/contact`: requires `RESEND_API_KEY` + `CONTACT_TO_EMAIL` + `CONTACT_FROM_EMAIL`; `503` unconfigured now returns the generic contact error; `429` `Too many messages in a short time. Please wait a few minutes and try again.`; `400` invalid JSON / validation; `502` generic on provider/network failure. Resend payload includes `reply_to` = visitor email.

### 2.4 Honours

- `ACHIEVEMENT_CATEGORIES` (`src/types/portfolio.ts`): `Hackathons`, `Competitions`, `Certifications`, `Leadership`, `Events`, `Research` (two previous filter categories removed, `Leadership` added).
- Added leadership achievements: `house-captain-grade-9` (`House Captain, Grade 9`, `School`, `Grade 9`) and `class-representative` (`Class Representative (CR)`, `School`, `Multiple times`).
- Verified counts: **10** honours, **06** events, **04** categories; filters show 7 chips (`All` + 6 categories). `Hackathons` and `Research` remain with 0 entries and show the empty state (`No verified entry in this category yet.`).
- JPMorgan description: `Completed the software engineering job simulation. This is a virtual job simulation, not a full-time role.`
- Dates display `16 to 18 Oct 2026`, `4 to 31 Aug 2026`; AI CON'26 and Caspian remain `2026`.

### 2.5 Clipboard and project dossiers

- Clipboard (`TableContent.tsx`): education shows `2025 to 2029`; `Relevant coursework` shows `Coursework details are not listed here yet. Only confirmed academic information is published.` while `coursework` is `[]`; `Leadership & service` lists the two confirmed roles (`House Captain in 9th grade`, `Class Representative (CR) of the class, multiple times`); CV card eyebrow `CV · Request`, heading `Shared on request`, body `Shared on request. Enter your email and Abdullah will send the verified CV to you.`, request form inside `cv-locked`.
- Project dossiers (`ProjectDetailContent.tsx`): the live-URL row and its missing-deployment placeholder are gone; `No public repository linked` remains only when a project has no repository. The old footnote about verified URLs was removed.
- Fallback, Quick Roster and Contact Overlay copy updated to the same public links/CV request/always-enabled form wording.

### 2.6 Tests

- `tests/e2e/contact-api.spec.ts` (**9 tests**): unconfigured `503` generic for contact and CV; configured GET/validation; valid contact payload; CV validation + default inbox notification (`to: abdullahop31@gmail.com`, `reply_to`, subject `CV request from <email>`, body item/requester/UTC) + provider/network `502`; contact provider/network `502`; browser UI on a configured temp server (no config notices, public email + `contact-mailto`, contact success, provider/network generic errors with draft kept, CV empty validation, provider failure retry then success, Esc restores focus, 502 console filter); CV rate limit 10/10 min; contact rate limit 5/10 min.
- `tests/e2e/desktop.spec.ts` (**9 tests**): hero eyebrow/role/bio/alt/education/stats 10; dossiers use `.project-links .link-missing` counts and no live-link/placeholder assertions; table clipboard leadership + coursework placeholder + CV form empty validation; honours 10/06/04, 10 cards, exact 7 filter IDs, Leadership cards, empty Hackathons/Research; contact overlay 3 direct links + hrefs, no location/request-note, CV form validation + generic 503, always-enabled form + `contact-mailto` + copy flow; Quick Roster contact links/CV/enabled form, honours 10/06/04.
- `tests/e2e/fallback.spec.ts` (**3 tests**): hero headline/bio, stats 10, project link absence assertions, Medical/CampusPilot copy, clipboard leadership/CV form, honours exact chip list + cards/empty state, contact 3 links, CV form, enabled form + mailto, auto-fallback and `?webgl=0` mobile checks.
- `tests/e2e/mobile.spec.ts` (**2 tests**): Haggle no live-link placeholders; achievements 10/06/04 + exact chips + Leadership filter; contact 3 direct links, CV form, enabled submit + mailto; Quick Roster honours/contact/CV form.
- `tests/e2e/responsive.spec.ts` (**1 test**): honours 10/06/04/10 cards; contact 3 direct links with hrefs, no location/request-note, CV form, no config notice, enabled submit, `contact-mailto`.

---

## 3. Project inventory (source of truth)

### Main lockers (first 6 entries in `portfolioData.projects`)

| # / Locker | id | Title | Ownership | Links | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | `sme-credit` | SME Credit | Individual (AI CON'26, NUST) | Repo `abdullah-innit/SME-Credit`; live `https://sme-credit-2-0.vercel.app` | Prototype |
| 02 | `haggle` | Haggle | Individual | Repo `abdullah-innit/haggle` (no live URL; verified demo run 3 services / $16 per month / $192 per year in simulation; Google All Things Agentic, Taskmaster) | Prototype |
| 03 | `campuspilot-ai` | CampusPilot AI | Individual | Repo `abdullah-innit/campuspilot-ai`; demo video `https://www.youtube.com/watch?v=mDfT_xYmVCA` (Caspian 15-Day AI Agent Hackathon) | Prototype |
| 04 | `channel-wingman` | Channel Wingman | Individual | Repo `abdullah-innit/Channel-Wingman`; live `https://project-65721acf-83f0-40d2-833.web.app` | Prototype |
| 05 | `no-cap` | No Cap | **Team** (3, equal; Abdullah — Backend Development; NaSCon '26 App Dev; teammates Somaan Malik, Iqrash Khan) | Repo `NoCapbyKY/NoCap` | In progress |
| 06 | `madad` | Madad | Individual | Repo `abdullah-innit/Madad-` (Code With Affaq Coding Challenge #1) | Completed |

### Substitutes' bench (entries 7 to 13; `reserveProjects` is empty)

| Bench order | id | Title | Ownership | Links | Status |
| --- | --- | --- | --- | --- | --- |
| 07 | `team-pulse` | Team Pulse | Individual | Repo `abdullah-innit/Team-Pulse` | Prototype |
| 08 | `raah-e-iftar` | Raah-e-Iftar | Individual | Repo `abdullah-innit/Rah-e-Iftar` | Prototype |
| 09 | `vlm-microscopy-eval` | vlm-microscopy-eval | Individual | Repo `abdullah-innit/vlm-microscopy-eval` | Completed |
| 10 | `focusflow` | FocusFlow | Individual | Repo `abdullah-innit/FocusFlow` | Completed |
| 11 | `activity-recommender` | Personal AI Assistant & Activity Recommender | Individual | Repo `abdullah-innit/AI_Sentiment_Recommender` | Completed |
| 12 | `promise-keeper` | Promise Keeper | **Team** with Ibrahim Haroon (`"Build with FASTn" by MLSA · NUST`; no teamSize/role/equal claim) | No repo / live link | Prototype |
| 13 | `medical-reception-ai` | Medical Reception AI | **Team** (3, equal; BILT / BuildBILT; YMF × Bilt.me; teammate Ibrahim Haroon, third teammate undisclosed) | No repo; live Bilt prototype `https://c52304e7-05fb-4a2e-8eae-e3479204b2c5.web.bilt.me/` | Prototype |

### Discovered but excluded

| Repository / item | Why excluded |
| --- | --- |
| `SME-CREDIT-2.0` | Fork of SME Credit (the live URL belongs to SME Credit, not a separate project). |
| `forage-midas` | Fork / task repo (not an original project). |
| `APIRateLimiter` | LICENSE file only, no source to verify. |
| `SM-Credit` | README-labelled practice build / predecessor of SME Credit. |
| Microsoft Learn certification | Unverified; omitted. |
| Commonwealth Bank job simulation | Inconsistent evidence; omitted. |
| Kisan Bazar | Unverified; omitted. |
| GPA, course registration, private credentials | Never publish private/unsupplied data. |
| Placeholder achievement cards | Removed; only verified honours appear. |
| Event-participation PDF | Not published. |
| Medical Reception AI third teammate | Intentionally not disclosed on the website. |

---

## 4. Resolved conflicts & remaining open items

### Resolved earlier (no action needed)

1. **No Cap event name** → **NaSCon '26 App Dev** (previously shown as `NUST AI Con`).
2. **Medical Reception AI third teammate & functionality** → named teammate **Ibrahim Haroon** only; the third teammate is not disclosed; all features worked **except the live call**; no "explores…" phrasing.
3. **SME Credit ownership** → **Individual**; event **AI CON'26, NUST** kept.
4. **Promise Keeper ownership/claims** → **Team** with **Ibrahim Haroon** for **"Build with FASTn" by MLSA** at NUST; no individual/sole, no invented role or equal-contribution claim; `18/18 verifier` + `9 intake` tests kept as reported in the supplied notes; no repo/live link.

### Remaining open items (do not guess)

1. **Relevant coursework list (content missing).** The coursework picture never arrived, so `profile.education.coursework` is `[]` and the clipboard shows the honest placeholder. Resend the picture or paste the exact course names, then add them to `coursework` in `src/data/portfolio.ts` (the clipboard renders tags automatically).
2. **Confirm the public email.** The site publicly shows `abdullahop31@gmail.com` (taken from the previous server-side default) and uses it for `mailto:` links, the contact form's `Open in email app` and the default CV request destination. Confirm it is correct or supply the address to show/use.
3. **Resend credentials & sender verification (needed for live email).** No real Resend env vars are configured locally or in a deployment yet. Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` and optionally `INFO_REQUEST_TO_EMAIL` in Vercel; verify the sender domain/address in Resend. Until then `/api/contact` and `/api/request-info` return `503` with friendly generic errors and the UI shows the same clean message it shows for any delivery failure. The CV request destination defaults server-side to `abdullahop31@gmail.com`.
4. **Exact event dates still unverified (optional).** **AI CON'26 (NUST)** and **Caspian 15-Day AI Agent Hackathon** display `2026` only. If official dates exist, update the two `achievements` entries in `src/data/portfolio.ts` and the matching assertions in `tests/e2e/desktop.spec.ts` / `fallback.spec.ts`. Code With Affaq (16 Sept 2026) and JPMorgan Forage (28 July 2026) come from supplied notes only; YMF (29 Aug 2026) and NaSCon (16 to 18 Oct 2026) are corroborated by participant repo timestamps.
5. **CV PDF (optional).** Everything CV-related works as "shared on request" with the email notification form. If Abdullah later wants a public download, put the approved PDF in `public/documents/`, set `profile.resume.url` + `updated`; the download buttons replace the request form automatically. Update CV-request tests if published.
6. **`NEXT_PUBLIC_SITE_URL` on the host.** Must be set in Vercel (Production) to the final origin and redeployed; otherwise canonical/OG URLs stay at `http://localhost:3000`.
7. **Project media (optional).** No real project screenshots/GIFs were supplied. Every project has `media: []`; the dossier explains real media will appear when supplied. Verified links currently shown: CampusPilot AI demo video; live URLs for SME Credit, Channel Wingman and Medical Reception AI.
8. **Rate limiting is best-effort.** Both API limiters are in-memory per server instance (contact 5 / 10 min; CV requests 10 / 10 min per IP). Vercel serverless instances do not share memory; a distributed store (e.g. Upstash Redis) would be needed for a strict global limit.

---

## 5. Primary files changed in this pass

### New / rewritten files

| File | Purpose |
| --- | --- |
| `src/lib/request-info.ts` | CV-only item list/labels, Zod schema `{ item: "cv", email }`, API types, subject `CV request from <email>` and body formatter (item, requester email, UTC timestamp). |
| `src/app/api/request-info/route.ts` | CV request notification endpoint (Resend, `reply_to` = requester, server-side default inbox, generic errors, 10/10 min limiter). |
| `src/hooks/useRequestInfo.ts` | Client CV request state machine (`idle \| sending \| success \| error`), client validation, generic fallback error. |
| `src/components/ui/RequestInfoButton.tsx` | CV email request form: input, Request button, status message. |
| `tests/e2e/contact-api.spec.ts` | Fully rewritten for generic contact/CV errors, CV requester notification, browser UI flows and rate limits (9 tests). |

### Modified files

| File | Change |
| --- | --- |
| `src/types/portfolio.ts` | `ACHIEVEMENT_CATEGORIES`: removed two previous filter categories, added `Leadership` (`Hackathons`, `Competitions`, `Certifications`, `Leadership`, `Events`, `Research`). |
| `src/data/portfolio.ts` | Role/headline/bio; public email/LinkedIn/GitHub, `location: null`; education `2025 to 2029`, `coursework: []`, two leadership strings; JPMorgan description; Code With Affaq title; NaSCon/Google dates with `to`; medical copy; two leadership achievements; sourcing comments. |
| `src/app/layout.tsx` | Metadata/OG text aligned with new role/headline/alt (no student/aspiring/internship wording). |
| `src/lib/screenArt.ts`, `src/lib/textures/roomTextures.ts` | Removed all student/aspiring/internship wording from TV/broadcast/canvas artwork; refreshed profile slide copy. |
| `src/components/three/MatchdayTable.tsx`, `TacticalScreen.tsx`, `Lockers.tsx` | 3D hover hints/art text aligned with removed wording. |
| `src/components/ui/LandingHero.tsx` | Eyebrow `Player profile · Season 2026`, role/headline, concise bio, portrait alt `Portrait of Abdullah`. |
| `src/components/ui/ContactChannels.tsx` | Rewritten: 3 public direct links (Email/LinkedIn/GitHub) + CV `Shared on request` card with email request form; removed Location/locked rows/private note. |
| `src/components/ui/ContactForm.tsx` | Always-enabled form, generic error, always-visible `Open in email app` (`contact-mailto`), meta note; removed config notice and disabled state. |
| `src/components/ui/ContactOverlay.tsx`, `QuickRoster.tsx`, `fallback/FallbackExperience.tsx` | Copy aligned with public links, CV request form and always-enabled form; honours counts derive from data. |
| `src/components/ui/TableContent.tsx` | Clipboard: leadership list, honest coursework placeholder, CV card `Shared on request` + email request form; project labels/copy cleanup. |
| `src/components/ui/ProjectDetailContent.tsx` | Removed live-URL placeholder and footnote; `No public repository linked` only when no repo. |
| `src/components/ui/AchievementsContent.tsx` | Leadership filter support, derived counters/copy (10 / 06 / 04). |
| `src/components/ui/TopBar.tsx`, `Hud.tsx` | Copy cleanup (no removed wording). |
| `src/app/globals.css` | Contact/CV request form styles; removed obsolete locked/private-row rules as applicable; responsive tweaks. |
| `src/lib/contact.ts`, `src/app/api/contact/route.ts` | Generic failure messages (no config wording in API errors); unchanged payload/validation rules. |
| `tests/e2e/desktop.spec.ts`, `fallback.spec.ts`, `mobile.spec.ts`, `responsive.spec.ts` | Updated copy, links, CV form, error and count assertions; exact filter chip lists; placeholder/word absence checks. |
| `README.md`, `PROGRESS.md`, `.env.example` | Final documentation of content rules, public links, CV request, errors, honours, Resend setup and remaining items. |

---

## 6. Visual QA notes (this pass)

Run against the production build (`npm run build` then `npm run start` on port 3000) with the temporary script `C:\Users\User\AppData\Local\Temp\opencode\portfolio-shots\contact-qa.js all` (outside the repo). It drives Chrome via Playwright, captures screenshots and measures `documentElement.scrollWidth` vs `viewport`, the contact scroller's `scrollWidth` vs `clientWidth`, and lists any element whose right edge exceeds the viewport. The server was stopped after QA (port 3000 is free).

### Viewports measured

All returned `docOverflow: 0`, `scrollerOverflowX: 0`, `offenders: []`:

| Viewport | Contact top | Contact CV card | CV error state |
| --- | --- | --- | --- |
| 1440×900 | ✓ | ✓ | ✓ (expected 503 console line only) |
| 1366×768 | ✓ | ✓ | not triggered |
| 1280×720 | ✓ | ✓ | not triggered |
| 1024×768 | ✓ | ✓ | not triggered |
| 768×1024 | ✓ | ✓ | not triggered |
| 390×844 | ✓ | ✓ | ✓ (expected 503 console line only) |
| 360×800 | ✓ | ✓ | not triggered |
| 374×667 | ✓ | ✓ | not triggered |
| 844×390 (landscape) | ✓ | ✓ | not triggered |
| 667×375 (landscape) | ✓ | ✓ | not triggered |
| Fallback 1440×900, 768×1024, 390×844 | ✓ | ✓ | not triggered |

The only console errors were the deliberate `503 Service Unavailable` from `POST /api/request-info` when clicking **Request** with no Resend env configured (1440 and 390 runs) — the intended unconfigured path, which renders the generic friendly CV error.

### Screenshots inspected

Desktop 1440×900: `qa-1440x900-contact-top.png`, `qa-1440x900-contact-cv.png`, `qa-1440x900-contact-cv-error.png`, `qa-1440-table-cv.png`, `qa-1440-honours-all.png`, `qa-1440-honours-leadership.png`, `qa-1440-roster-contact.png`, `qa-fallback-1440-contact-cv.png`. Mobile 390×844: `qa-390x844-contact-top.png`, `qa-390x844-contact-cv.png`, `qa-390x844-contact-cv-error.png`. All captured in the same folder.

### Observations

- **Contact overlay, desktop:** three direct link rows — Email (`Write` badge, `mailto:`) and LinkedIn / GitHub (`Open` badges, new tab). No Location row, no locked rows, no request buttons or private-info note on non-CV channels. CV card reads `CV · Request` / `Shared on request` with the email input + `Request` button. Contact form shows `Send message`, `Copy message`, `Open in email app`, and the privacy note "Your name and email are only used to reply to this message." No configuration/ENV wording anywhere.
- **CV error state, desktop and mobile:** the generic error text ("Your CV request could not be sent right now. Please try again in a moment.") sits under the Request button inside the CV card; the draft email and button stay usable for retry.
- **Mobile 390×844, CV error state:** the status line renders below the button close to the fixed bottom navigation, so on a short mobile viewport the user may need to scroll slightly to see it in full. Layout metrics confirm no overflow and no offending elements; behaviour was left as-is.
- **TV / broadcast slides:** the player-profile slide shows `BS SOFTWARE ENGINEERING · UET TAXILA` with the new bio and derived counters (06 / 11 / 10); no student/aspiring/internship wording.
- **Honours panel:** counters `10` / `06` / `04`, 7 filter chips (`All, Hackathons, Competitions, Certifications, Leadership, Events, Research`), and the two Leadership cards (`House Captain, Grade 9`; `Class Representative (CR)`); `Hackathons` and `Research` show the honest empty state. No Academic or Internships chips.
- **Clipboard (Coach's Clipboard via the matchday table):** Education with `2025 to 2029`, `Relevant coursework` placeholder ("Coursework details are not listed here yet. Only confirmed academic information is published."), `Leadership & service` with the two roles, and the CV card (`Shared on request. Enter your email and Abdullah will send the verified CV to you.`) with the email request form.
- **Quick Roster → Contact tab** and **fallback contact section:** mirror the public links, CV request form and always-enabled contact form cleanly.

---

## 7. Verification results

Environment: Windows, Node v26.15.0, Next.js 16.5.3 (Turbopack), Playwright 1.66 with Google Chrome channel, workspace `F:\portfolio` (not a git repository).

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **Pass** — `tsc --noEmit`, 0 errors. |
| ESLint | `npm run lint` | **Pass** — `eslint .`, 0 problems. |
| Production build | `npm run build` | **Pass** — compiled successfully; routes `/` (static), `/_not-found`, `/api/contact` (dynamic), `/api/request-info` (dynamic), `/apple-icon.png`, `/icon.png`. |
| Playwright E2E | `npm run test:e2e` | **Pass — 24/24** in a clean full run (5.3m). |

### Playwright breakdown (clean run)

| Spec | Tests | Result |
| --- | --- | --- |
| `tests/e2e/contact-api.spec.ts` | 9 | 9 passed |
| `tests/e2e/desktop.spec.ts` | 9 | 9 passed |
| `tests/e2e/fallback.spec.ts` | 3 | 3 passed |
| `tests/e2e/mobile.spec.ts` | 2 | 2 passed |
| `tests/e2e/responsive.spec.ts` | 1 | 1 passed |

The first full run after the edits went **23/24**: the desktop "matchday table" test still expected an older clipboard sentence ("Enter your email and Abdullah will send you the verified CV."). The actual clipboard copy is "Shared on request. Enter your email and Abdullah will send the verified CV to you." The assertion in `tests/e2e/desktop.spec.ts` was corrected, the single test re-ran green, and the clean full suite then passed **24/24** (5.3m).

### Post-verification notes

- The production build used for E2E and visual QA was built after all application-source edits. Only test files (the desktop assertion fix) and documentation (`README.md`, `PROGRESS.md`, `.env.example`) changed after that build; no application code changed, so `.next` is current.
- `tsconfig.tsbuildinfo` is regenerated by `typecheck`; no manual edits.
- No live Resend credentials were used. Real delivery is covered by the mocked Resend tests; live delivery requires Abdullah's `RESEND_API_KEY` and verified sender (see §4 and §8).
- Server started for visual QA was stopped; port 3000 is free.

---

## 8. How to continue

1. **Send the relevant coursework list** (or the picture) and add the confirmed names to `profile.education.coursework` in `src/data/portfolio.ts`. The clipboard updates automatically; no other code change is required.
2. **Confirm the public email** (`abdullahop31@gmail.com`) and update `profile.email` (plus `CONTACT_TO_EMAIL` in Vercel) if different.
3. **Configure live email:** create a Resend API key and verified sender, add `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (and optionally `INFO_REQUEST_TO_EMAIL`, `NEXT_PUBLIC_SITE_URL`) in Vercel, redeploy, then verify `/api/contact` and `/api/request-info` return `configured: true`, send a contact message and a CV request.
4. **Optional:** send exact dates for AI CON'26 and Caspian; upload an approved CV PDF and set `profile.resume.url`/`updated` if direct download is ever wanted; add real project media.
5. **Re-run `npm test`** after any change. For visual checks re-run the temporary QA script or inspect key viewports (desktop contact/CV error, honours, clipboard; mobile 360/390; fallback).
6. **Workspace is not a git repo** (no commits yet); keep `.github/modernize/` untouched.

---

## 9. Quick reference

- **Routes/flags:** `/` (3D room), `/?fallback=1`, `/?webgl=0`, `/?quality=low|medium|high`, `/api/contact`, `/api/request-info`, `/icon.png`, `/apple-icon.png`.
- **Data file:** `src/data/portfolio.ts` (single source of truth). Counts asserted in tests: 13 projects, 6 main lockers, 7 bench, **10 individual / 3 team**, 10 verified honours (1 competition, 1 certification, 6 events, 2 leadership, 4 categories used, 7 filter chips), 11 skills (3/3/4/1), 6 languages, 7 tools, 6 disciplines, 4 atmospheres.
- **Public contact links:** `mailto:abdullahop31@gmail.com`, `https://www.linkedin.com/in/abdullah-saif-138b09247/`, `https://github.com/abdullah-innit`.
- **CV request:** `POST /api/request-info` body `{ item: "cv", email }`; success text `Request sent. Abdullah has been notified and will email the CV to you.`; generic error `Your CV request could not be sent right now. Please try again in a moment.`; empty email `Please enter your email address.`; destination `abdullahop31@gmail.com` (server-side default, optional `INFO_REQUEST_TO_EMAIL`); requires `RESEND_API_KEY` + `CONTACT_FROM_EMAIL`; rate limit 10 / 10 min per IP.
- **Contact form:** always enabled; success `Message sent. Abdullah will reply to the email you provided.`; generic error `Your message could not be sent right now. Please try again in a moment.`; requires `RESEND_API_KEY` + `CONTACT_TO_EMAIL` + `CONTACT_FROM_EMAIL`; rate limit 5 / 10 min per IP.
- **Key testids:** `experience` (`data-layout`, `data-quality`, `data-phase`, `data-reduced-motion`), `landing-hero`, `hero-portrait`, `hero-portrait-img`, `lockers-rail`, `locker-card-<n>`, `project-dialog`, `project-close`, `project-prev`, `project-next`, `project-ownership`, `project-team-credit`, `project-context`, `table-panel`, `achievements-panel`, `honours-stat-verified|events|categories`, `honours-filter-<Category>|All`, `honour-card-<id>`, `contact-overlay`, `contact-channel-email|linkedin|github`, `contact-channels`, `contact-cv` (+ `contact-cv-request`, `-email`, `-status`), `contact-form`, `contact-submit`, `contact-copy`, `contact-copy-status`, `contact-mailto`, `contact-status`, `quick-roster`, `roster-close`, `roster-tab-*`, `roster-project-<id>`, `mobile-nav-*`, `mobile-lockers-view`, `mobile-open-project`, `table-sheet`, `fallback-root`, `fallback-project-<id>`, table `cv-locked`, `cv-request` (+ `-email`, `-status`).
- **Removed testids (asserted absent):** `contact-config-notice`, `request-note`, `contact-channel-location`, `contact-channel-*-request`.
- **Temporary screenshot tooling (outside repo):** `C:\Users\User\AppData\Local\Temp\opencode\portfolio-shots\capture.js`, `contact-qa.js` (updated for CV request error layout and honours leadership screenshots), `reduced.js`; all require a server on port 3000 and Playwright's Chrome channel. Safe to delete.
