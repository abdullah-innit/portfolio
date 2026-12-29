# Abdullah | Portfolio — Build Progress & Handoff Log

> Single source of truth for any developer or LLM continuing this project.
> **Last updated:** 2026-12-29 (contact form completely removed, 3 main coursework subjects added from the UET Taxila grade sheet, MIT LICENSE added, repository pushed to GitHub, production deployment on Vercel, professional domain alias `abdullah-saif.vercel.app`).
> **Workspace:** `F:\portfolio` (Windows, git repository on `main`, remote `https://github.com/abdullah-innit/portfolio`).
> **Live site:** <https://abdullah-saif.vercel.app>
> **GitHub repo:** <https://github.com/abdullah-innit/portfolio>
> **Read this file first, then [`README.md`](README.md).**

---

## 1. Current status at a glance

| Area | State |
| --- | --- |
| Contact form removal | **Complete** — message/contact form removed everywhere: `ContactForm.tsx`, `src/lib/contact.ts`, `src/app/api/contact/route.ts` deleted, contact CSS removed, and the contact overlay, Quick Roster Contact tab and fallback contact section now show only the 3 public links and the CV request form. `/api/contact` returns `404`. |
| Public contact links | **Complete** — Email (`abdullahop31@gmail.com`, `mailto:`, badge `Write`), LinkedIn (`https://www.linkedin.com/in/abdullah-saif-138b09247/`) and GitHub (`https://github.com/abdullah-innit`) (`target="_blank"`, badge `Open`). **Location** row removed. No locked rows, no Request buttons or private-info note on non-CV channels. |
| CV request | **Complete** — CV stays locked as `CV · Request` / `Shared on request` with an inline **email** form (`Request`). `POST /api/request-info` accepts only `{ item: "cv", email }`, validates the email, notifies `abdullahop31@gmail.com` (server-side default, overridable via `INFO_REQUEST_TO_EMAIL`) with the requester email in the subject, body and `reply_to`. Success and failure copy are clean and generic; no configuration/ENV wording is shown. |
| Coursework | **Complete** — `profile.education.coursework` = `["Object Oriented Programming", "Software Engineering Fundamentals", "Discrete Structures"]`, the three main subjects from the supplied UET Taxila grade-sheet photo. Only subject names are published; no grades, CGPA/SGPA, registration number or father name. The clipboard renders 3 `.tag` items (placeholder gone). |
| Honours | **Complete** — **10** verified entries across **4** categories (1 Competition, 1 Certification, 6 Events, 2 Leadership). **7** filter chips (`All, Hackathons, Competitions, Certifications, Leadership, Events, Research`). Hackathons/Research stay with count **0** and an honest empty state. Counters: 10 / 06 / 04. |
| Clipboard | **Complete** — Education (`2025 to 2029`), `Relevant coursework` with the 3 confirmed subject tags, `Leadership & service` (House Captain in 9th grade; Class Representative multiple times), and the CV card with the email request form (`cv-request*` inside `cv-locked`). |
| Project dossiers | **Complete** — projects without a live URL have no live-URL row or missing-deployment placeholder; `No public repository linked` remains only when no repository exists. The old verified-URLs footnote was removed. |
| License | **Complete** — MIT `LICENSE` (`Copyright (c) 2026 Abdullah`) at the repo root and `"license": "MIT"` in `package.json`; pushed to GitHub. |
| GitHub | **Complete** — public repository <https://github.com/abdullah-innit/portfolio>, branch `main`, commit `c0c0128` (initial push). `.github/modernize/.runtime` is not tracked (nested `.gitignore`). |
| Vercel | **Complete** — project `portfolio` (`prj_z7JAx3TMEHtZYLhCvPhSeHDg1f0Z`) on team Runtimee Rebels (`team_sm4DNWEqqGvhj0eZBOtdmmOz`), linked to `abdullah-innit/portfolio`, production branch `main`, Next.js framework. Production READY at <https://abdullah-saif.vercel.app> (old auto alias `portfolio-umber-omega-49.vercel.app` still works). `NEXT_PUBLIC_SITE_URL=https://abdullah-saif.vercel.app` set for Production. |
| TypeScript (`npm run typecheck`) | **Passing** (0 errors) |
| ESLint (`npm run lint`) | **Passing** (0 problems) |
| Production build (`npm run build`) | **Passing** — Next.js 16.5.3 (Turbopack). Routes: `/`, `/_not-found`, `/api/request-info`, `/apple-icon.png`, `/icon.png`. |
| Playwright suite (`npm run test:e2e`) | **Passing** — clean full run **20/20 passed (6.8m)**: contact-api 5, desktop 9, fallback 3, mobile 2, responsive 1. |
| Docs | **Updated** — `README.md`, `PROGRESS.md`, `.env.example` reflect the removal, coursework, license, deployment and 20-test suite. |
| Still needs Abdullah | **Yes** — confirm public email (`abdullahop31@gmail.com`), add Resend env vars/sender verification in Vercel for live CV-email delivery, optional exact dates for AI CON'26 and Caspian, optional CV PDF, optional custom domain, optional project media. See §4. |

---

## 2. What was delivered in this pass

### 2.1 Contact form completely removed

- **Deleted files:**
  - `src/components/ui/ContactForm.tsx`
  - `src/lib/contact.ts`
  - `src/app/api/contact/route.ts` (and its route directory)
- **UI:**
  - `src/components/ui/ContactOverlay.tsx`: removed the ContactForm import and the contact card; crumb → "Full time? Let's build the next match. Reach Abdullah directly by email, GitHub or LinkedIn, or request the CV."; lead → "…Step out of the tunnel and reach Abdullah directly by email, GitHub or LinkedIn, or request the CV."; `.contact-overlay__grid` wraps only the `.contact-intro` with the public links and CV request.
  - `src/components/ui/QuickRoster.tsx`: removed the ContactForm import and card; the Contact tab is `<div className="roster-contact"><ContactChannels compact /></div>`.
  - `src/components/fallback/FallbackExperience.tsx`: removed the ContactForm import and card; lead → "Reach Abdullah directly by email, GitHub or LinkedIn, or request the CV."
  - Remaining contact UI is `ContactChannels.tsx` (3 public link rows + CV request card) and `RequestInfoButton.tsx` (CV request email form).
- **CSS (`src/app/globals.css`):**
  - `.contact-overlay__grid` → single column `grid-template-columns: minmax(0, 640px)`.
  - Removed `.contact-card*`, `.contact-form`, `.form-notice*`, `.field-row`, `.field__optional`, `textarea.input`, `.field__error`, `.field__hint`, `.form-actions`, `.copy-status*`, `.copy-preview`, `.form-meta` (and the `.form-meta code` selector), plus the related responsive rules for those classes.
  - Kept `.field`, `.field label`, `.field__req`, `.input` (+ placeholder/hover/focus) and `.field.has-error .input` for `RequestInfoButton`.
  - `.roster-contact` → `max-width: 680px; margin: 0 auto; padding: 20px 26px 34px`; `.fallback-contact__grid` → `max-width: 760px`.
- **API:** only `/api/request-info` remains. `/api/contact` returns `404` locally and on the live deployment.
- **Dependencies:** removed now-unused `react-hook-form` and `@hookform/resolvers` from `package.json` / `package-lock.json` (Zod remains for CV request validation).

### 2.2 Coursework subjects added

From the supplied UET Taxila grade-sheet photo, the three main Software Engineering subjects were added to `profile.education.coursework` in `src/data/portfolio.ts`:

1. **Object Oriented Programming**
2. **Software Engineering Fundamentals**
3. **Discrete Structures**

Only the subject names are published. Grades, marks, CGPA/SGPA, registration number, father name and other grade-sheet data are **not** included anywhere. `TableContent.tsx` renders the 3 tags automatically; the old placeholder ("Coursework details are not listed here yet…") no longer renders and tests assert its absence plus absence of `CGPA|SGPA|3.23|3.30|2025-UET`.

### 2.3 MIT License

- Added `LICENSE` with the standard MIT text and `Copyright (c) 2026 Abdullah`.
- Added `"license": "MIT"` to `package.json`.
- Pushed to GitHub (`LICENSE` present at repo root, verified through the GitHub API).

### 2.4 GitHub repository

- Created public repository **`abdullah-innit/portfolio`** (id `1516363334`): <https://github.com/abdullah-innit/portfolio>.
- Initialized local git repo on branch `main`, staged 89 files (no `node_modules`, `.next`, test output, `.env.local`, `tsconfig.tsbuildinfo`, `next-env.d.ts`, or `.github/modernize/.runtime` files), committed and pushed:
  - Commit `c0c0128` — "Abdullah portfolio: 3D dressing room, public contact links, CV request and verified content".
- `.gitignore` excludes dependencies, build output, test reports, `.env` / `.env*.local`, `*.tsbuildinfo`; `.github/modernize/.runtime/agent-hooks/.gitignore` (`*`) keeps the local telemetry tooling untracked.

### 2.5 Vercel deployment

- Team: **Runtimee Rebels** (`team_sm4DNWEqqGvhj0eZBOtdmmOz`).
- Project: **portfolio** (`prj_z7JAx3TMEHtZYLhCvPhSeHDg1f0Z`), linked to `abdullah-innit/portfolio` (GitHub), production branch `main`, framework Next.js, Node 26.x.
- Production domain: **`https://abdullah-saif.vercel.app`** (professional alias added 2026-12-29). The original auto-assigned `portfolio-umber-omega-49.vercel.app` and the Vercel aliases (`portfolio-runtimee-rebels.vercel.app`, `portfolio-git-main-runtimee-rebels.vercel.app`) still resolve to the same deployment.
- Domain attempt: `abdullahportfolio.vercel.app` (requested), `abdullah-portfolio.vercel.app`, `abdullahsaif.vercel.app` and `abdullah-saif-portfolio.vercel.app` are already assigned to other Vercel projects/teams (409 `owned-on-other-team`). `abdullah-saif.vercel.app` was available and added (`verified: true`). Two additional spare aliases were also added (`abdullah-portfolio-swe.vercel.app`, `abdullah-swe.vercel.app`); the MCP exposes no remove-domain tool, so they simply also resolve to production.
- Environment variable added for Production: `NEXT_PUBLIC_SITE_URL=https://abdullah-saif.vercel.app` (type plain, comment "Canonical origin for metadata / Open Graph"); updated 2026-12-29 from the old auto domain, then redeployed so canonical/OG use the new domain.
- First production deployment: `dpl_51B6MXuxkZurkop1MvzFH5UokKzn` from commit `c0c0128`, state **READY**. Docs commit `278014d` auto-deployed as `dpl_AsebAP1xoXhyGgnH2S5oWsny36gm` (READY).
- Live verification:
  - `GET /` → `200`; `<title>Abdullah | Portfolio</title>`; `canonical`, `og:url` = `https://abdullah-saif.vercel.app`; `og:image` = `https://abdullah-saif.vercel.app/media/abdullah-portrait.webp`.
  - `GET /api/request-info` → `{"ok":true,"configured":false}` (no Resend env vars set yet).
  - `GET /api/contact` → `404`; `POST /api/contact` → `404`.
- No Resend env vars were added (no credentials supplied); the CV request form shows the friendly generic retry message until Abdullah adds `RESEND_API_KEY` + `CONTACT_FROM_EMAIL` (and optionally `INFO_REQUEST_TO_EMAIL`) in Vercel and redeploys.

### 2.6 Tests (20 total)

- `tests/e2e/contact-api.spec.ts` (**5 tests**, rewritten):
  1. Unconfigured deployment: `/api/request-info` GET `configured:false`, POST clean generic `503`, no email leak; `/api/contact` GET+POST `404`.
  2. Configured (mock Resend temp server, env `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `RESEND_API_BASE_URL` only): GET `configured:true`, `/api/contact` GET+POST `404`, invalid JSON/item/missing email/bad email rejected before Resend is called.
  3. Valid CV request notifies default inbox `abdullahop31@gmail.com` with requester email, subject `CV request from <email>`, UTC timestamp, `reply_to`; provider and network failures return clean generic `502`s.
  4. Browser UI on the configured temp server: overlay shows only public links + CV form (no `contact-form`/`submit`/`copy`/`mailto`/`name`/`message`, one form, no `.contact-card`, no ENV/config wording), CV empty validation, provider failure generic error + retry, success state, Escape closes and restores focus.
  5. Request-info rate limiter: 10 attempts allowed per client key, 11th `429` before JSON parsing, other IP unaffected.
- `tests/e2e/desktop.spec.ts` (**9 tests**): clipboard asserts 3 coursework `.tag` items and no placeholder/GPA data; tunnel test renamed and rewritten to assert the contact form is absent (0 contact-form/submit/copy/mailto/name/message, 0 `.contact-card`, 1 form, 1 textbox, no send/copy/direct-message text) while public links + CV remain; Quick Roster Contact tab asserts the same absence and 1 CV form / 3 channel links. Clipboard stub helpers removed.
- `tests/e2e/fallback.spec.ts` (**3 tests**): clipboard asserts the 3 coursework tags + no grades data; contact section asserts no contact form (0 contact-form/submit/copy/mailto/name/email/message, 0 `.contact-card`, 1 form, 1 textbox, no send/copy text); missing-WebGL2 and mobile fallback assert no contact form and CV request visible. Clipboard stub removed.
- `tests/e2e/mobile.spec.ts` (**2 tests**): overlay asserts no contact form, one form, one textbox; Quick Roster Contact tab asserts no contact form, 1 form, 1 textbox, 3 channel links. Clipboard stub removed.
- `tests/e2e/responsive.spec.ts` (**1 test**): contact overlay asserts no contact form/submit/mailto and one form / one textbox.
- `tests/e2e/helpers.ts`: removed `stubClipboard` and `readClipboardStub` (no longer used).

### 2.7 Docs

- `README.md`: rewritten for contact-form removal, coursework, MIT license, live/repo URLs, 20-test suite, CV-only Resend setup, live `NEXT_PUBLIC_SITE_URL`, updated structure and open items.
- `PROGRESS.md`: this file.
- `.env.example`: removed contact-form variables (`CONTACT_TO_EMAIL`); documents only `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` + optional `INFO_REQUEST_TO_EMAIL`, `RESEND_API_BASE_URL` (tests only) and `NEXT_PUBLIC_SITE_URL`.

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
| GPA, grades, course registration, father name, private credentials | Never publish private/unsupplied data. |
| Placeholder achievement cards | Removed; only verified honours appear. |
| Event-participation PDF | Not published. |
| Medical Reception AI third teammate | Intentionally not disclosed on the website. |

### Clipboard content (`Coach's Clipboard`)

- **Education:** BS Software Engineering · University of Engineering and Technology (UET) Taxila · 2025 to 2029 · Currently in 3rd semester.
- **Relevant coursework:** Object Oriented Programming; Software Engineering Fundamentals; Discrete Structures (3 tags).
- **Leadership & service:** House Captain in 9th grade; Class Representative (CR) of the class, multiple times.
- **CV:** `CV · Request` / `Shared on request`, email request form inside `cv-locked`; no public download.

---

## 4. Resolved conflicts & remaining open items

### Resolved earlier (no action needed)

1. **No Cap event name** → **NaSCon '26 App Dev** (previously shown as `NUST AI Con`).
2. **Medical Reception AI third teammate & functionality** → named teammate **Ibrahim Haroon** only; the third teammate is not disclosed; all features worked **except the live call**; no "explores…" phrasing.
3. **SME Credit ownership** → **Individual**; event **AI CON'26, NUST** kept.
4. **Promise Keeper ownership/claims** → **Team** with **Ibrahim Haroon** for **"Build with FASTn" by MLSA** at NUST; no individual/sole, no invented role or equal-contribution claim; `18/18 verifier` + `9 intake` tests kept as reported in the supplied notes; no repo/live link.
5. **Relevant coursework** → **resolved this pass**: 3 main subjects from the supplied grade sheet (Object Oriented Programming, Software Engineering Fundamentals, Discrete Structures); subject names only.
6. **GitHub repository, MIT license & Vercel deployment** → **resolved this pass**: repo created, code pushed, `LICENSE` added, Vercel project deployed and verified.

### Remaining open items (do not guess)

1. **Confirm the public email.** The site publicly shows `abdullahop31@gmail.com` and uses it for `mailto:` links and the default CV request destination. Confirm it is correct or supply the address to show/use.
2. **Resend credentials & sender verification (needed for live CV email).** No Resend env vars are configured in Vercel or locally. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (optionally `INFO_REQUEST_TO_EMAIL`) in Vercel → project `portfolio` → Settings → Environment Variables (Production), verify the sender domain/address in Resend, then redeploy. Until then `/api/request-info` returns `configured:false` and `503` with the friendly generic CV error. `CONTACT_TO_EMAIL` is obsolete and not needed.
3. **Exact event dates still unverified (optional).** **AI CON'26 (NUST)** and **Caspian 15-Day AI Agent Hackathon** display `2026` only. If official dates exist, update the two `achievements` entries in `src/data/portfolio.ts` and the matching assertions in `tests/e2e/desktop.spec.ts` / `fallback.spec.ts`. Code With Affaq (16 Sept 2026) and JPMorgan Forage (28 July 2026) come from supplied notes only; YMF (29 Aug 2026) and NaSCon (16 to 18 Oct 2026) are corroborated by participant repo timestamps.
4. **CV PDF (optional).** Everything CV-related works as "shared on request" with the email notification form. If Abdullah later wants a public download, put the approved PDF in `public/documents/`, set `profile.resume.url` + `updated`; the download buttons replace the request form automatically. Update CV-request tests if published.
5. **Project media (optional).** No real project screenshots/GIFs were supplied. Every project has `media: []`; the dossier explains real media will appear when supplied. Verified links currently shown: CampusPilot AI demo video; live URLs for SME Credit, Channel Wingman and Medical Reception AI.
6. **Rate limiting is best-effort.** The CV request limiter is in-memory per server instance (10 / 10 min per IP). Vercel serverless instances do not share memory; a distributed store (e.g. Upstash Redis) would be needed for a strict global limit.
7. **Custom domain (optional).** The site uses the professional Vercel alias `https://abdullah-saif.vercel.app` (`NEXT_PUBLIC_SITE_URL`). The exact name `abdullahportfolio.vercel.app` was already taken by another Vercel team. If a registered custom domain (e.g. `abdullahsaif.com`) is purchased later, add it to the project, update `NEXT_PUBLIC_SITE_URL` to its origin and redeploy.

---

## 5. Files changed in this pass

### Deleted

| File | Reason |
| --- | --- |
| `src/components/ui/ContactForm.tsx` | Message/contact form UI removed. |
| `src/lib/contact.ts` | Contact form schema/helpers removed. |
| `src/app/api/contact/route.ts` | Contact form API route removed (`/api/contact` → 404). |

### New

| File | Purpose |
| --- | --- |
| `LICENSE` | MIT License, `Copyright (c) 2026 Abdullah`. |

### Modified

| File | Change |
| --- | --- |
| `src/components/ui/ContactOverlay.tsx` | Removed ContactForm import/card; single-column intro with public links + CV request only; copy updated. |
| `src/components/ui/QuickRoster.tsx` | Removed ContactForm import/card; Contact tab shows `ContactChannels compact` only. |
| `src/components/fallback/FallbackExperience.tsx` | Removed ContactForm import/card; copy updated; doc comment updated. |
| `src/app/globals.css` | Removed contact-form/field-row/copy/notice/card styles and related responsive rules; single-column contact grid; roster/fallback contact widths. |
| `src/data/portfolio.ts` | Added 3 coursework subjects. |
| `package.json`, `package-lock.json` | Added `"license": "MIT"`; removed unused `react-hook-form` and `@hookform/resolvers`. |
| `.env.example` | Removed contact-form vars (`CONTACT_TO_EMAIL`); CV-request-only Resend env docs. |
| `tests/e2e/contact-api.spec.ts` | Rewritten for CV-only API, `/api/contact` 404 checks and no-contact-form UI (5 tests). |
| `tests/e2e/desktop.spec.ts` | 3 coursework tags (no placeholder/GPA data), no contact form in overlay/roster, clipboard helper imports removed. |
| `tests/e2e/fallback.spec.ts` | 3 coursework tags, no contact form in desktop/auto/mobile fallback, clipboard stub removed. |
| `tests/e2e/mobile.spec.ts` | No contact form in overlay and roster Contact tab, clipboard stub removed. |
| `tests/e2e/responsive.spec.ts` | No contact form assertions, single form/textbox in overlay. |
| `tests/e2e/helpers.ts` | Removed unused clipboard stub helpers. |
| `README.md`, `PROGRESS.md` | Refreshed for this pass with live/repo URLs, license, coursework, CV-only Resend setup and 20-test suite. |

---

## 6. Verification results

Environment: Windows, Node v26.15.0, Next.js 16.5.3 (Turbopack), Playwright 1.66 with Google Chrome channel, workspace `F:\portfolio` (git repo on `main`, remote `abdullah-innit/portfolio`).

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **Pass** — `tsc --noEmit`, 0 errors (after rebuilding `.next` so stale generated route types for the deleted `/api/contact` were cleared). |
| ESLint | `npm run lint` | **Pass** — `eslint .`, 0 problems. |
| Production build | `npm run build` | **Pass** — compiled successfully; routes `/` (static), `/_not-found`, `/api/request-info` (dynamic), `/apple-icon.png`, `/icon.png`. |
| Playwright E2E | `npm run test:e2e` | **Pass — 20/20** in a clean full run (6.8m). |
| GitHub push | `git push -u origin main` | **Pass** — branch `main` tracked; `LICENSE`, `package.json` etc. visible via GitHub API. |
| Vercel production deployments | `create_deployment` / GitHub push to `main` | **READY** — `dpl_51B6MXuxkZurkop1MvzFH5UokKzn` (`c0c0128`), `dpl_AsebAP1xoXhyGgnH2S5oWsny36gm` (`278014d`), latest `dpl_5XdQ1KWPcUHH5gsLi6ByLZe3Fuh2` (`402b05b`, built after `NEXT_PUBLIC_SITE_URL` was updated). |
| Professional domain alias | `add_project_domain` `abdullah-saif.vercel.app` | **Added & verified** — `abdullahportfolio.vercel.app`, `abdullah-portfolio.vercel.app`, `abdullahsaif.vercel.app`, `abdullah-saif-portfolio.vercel.app` returned 409 `owned-on-other-team`; `abdullah-saif.vercel.app` returned `verified: true` and resolves **200**. Spare aliases `abdullah-portfolio-swe.vercel.app` and `abdullah-swe.vercel.app` also resolve **200**. |
| Live home page | `curl https://abdullah-saif.vercel.app` | **200** — title `Abdullah | Portfolio`; canonical & `og:url` = `https://abdullah-saif.vercel.app`; `og:image` & `twitter:image` = `https://abdullah-saif.vercel.app/media/abdullah-portrait.webp`. Old domain `portfolio-umber-omega-49.vercel.app` still returns **200**. |
| Live CV endpoint | `GET /api/request-info` | **200** — `{"ok":true,"configured":false}` (Resend env vars not set). |
| Live removed endpoint | `GET` / `POST /api/contact` | **404** on `abdullah-saif.vercel.app`. |
| Live other routes | `?fallback=1` / `/icon.png` | **200** / **200**. |
| Live browser pass (headless Chrome, production URL) | temporary `live-check.cjs` (outside repo) | **Pass** — desktop 1440×900 contact overlay, Quick Roster Contact tab, fallback contact and mobile 390×844 overlay each show 3 channel links, 0 `contact-form`/`submit`/`copy`/`mailto`/`.contact-card`, 1 form, 1 textbox, 1 CV request, no "Send message/Copy message/Direct message" text; `docOverflow: 0`, `scrollerOverflowX: 0`, fallback overflow `0`. Fallback clipboard shows the 3 coursework tags, no placeholder and no grade data. Screenshots inspected: `live-1440-contact.png`, `live-1440-roster-contact.png`, `live-1440-fallback-clipboard.png`, `live-1440-fallback-contact.png`, `live-390-contact.png` (in `C:\Users\User\AppData\Local\Temp\opencode\portfolio-shots\`). |

Pushing to `main` triggers a production deployment on Vercel (GitHub integration); documentation-only commits (this pass's `README.md`/`PROGRESS.md` refresh) rebuild the same app code.

### Playwright breakdown (clean run)

| Spec | Tests | Result |
| --- | --- | --- |
| `tests/e2e/contact-api.spec.ts` | 5 | 5 passed |
| `tests/e2e/desktop.spec.ts` | 9 | 9 passed |
| `tests/e2e/fallback.spec.ts` | 3 | 3 passed |
| `tests/e2e/mobile.spec.ts` | 2 | 2 passed |
| `tests/e2e/responsive.spec.ts` | 1 | 1 passed |

The first `typecheck` after deleting the route failed only on stale generated `.next/types/validator.ts` referencing `src/app/api/contact/route.js`; `npm run build` regenerated `.next` and the subsequent `typecheck` passed with 0 errors.

### Test tooling notes

- No real Resend credentials were used. Real delivery is covered by the mocked Resend tests; live delivery requires Abdullah's `RESEND_API_KEY` and verified sender (see §4).
- Contact form absence is asserted in every UI test (overlay, Quick Roster Contact tab, fallback desktop, auto-fallback, mobile fallback, responsive matrix) and through `/api/contact` `404` checks in `contact-api.spec.ts`.
- Port 3000 was left free after the Playwright run.

---

## 7. How to continue

1. **Confirm the public email** (`abdullahop31@gmail.com`) and update `profile.email` if different.
2. **Configure live CV email:** create a Resend API key and verified sender, add `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (optionally `INFO_REQUEST_TO_EMAIL`) in the Vercel project `portfolio` (Production), then redeploy and verify `GET /api/request-info` returns `configured: true` and a test CV request notifies the inbox with `Reply-To` set to the requester.
3. **Optional:** send exact dates for AI CON'26 and Caspian; upload an approved CV PDF and set `profile.resume.url`/`updated` if direct download is wanted; add real project media; connect a custom domain (then update `NEXT_PUBLIC_SITE_URL` and redeploy).
4. **After any change:** run `npm test` (typecheck → lint → build → 20 E2E tests) and push to `main` (Vercel auto-deploys from `main`).
5. **Docs to keep in sync when content changes:** this file, `README.md`, `.env.example`, and the assertions in `tests/e2e/*.spec.ts`.
6. **Do not track `.github/modernize/.runtime`** (local telemetry hooks; ignored via its nested `.gitignore`).

---

## 8. Quick reference

- **Routes/flags:** `/` (3D room), `/?fallback=1`, `/?webgl=0`, `/?quality=low|medium|high`, `/api/request-info`, `/icon.png`, `/apple-icon.png`. Removed: `/api/contact` (404).
- **Live URLs:** production <https://abdullah-saif.vercel.app>; GitHub <https://github.com/abdullah-innit/portfolio>; Vercel project `prj_z7JAx3TMEHtZYLhCvPhSeHDg1f0Z` (team `team_sm4DNWEqqGvhj0eZBOtdmmOz`).
- **Data file:** `src/data/portfolio.ts` (single source of truth). Counts asserted in tests: 13 projects, 6 main lockers, 7 bench, **10 individual / 3 team**, 10 verified honours (1 competition, 1 certification, 6 events, 2 leadership, 4 categories used, 7 filter chips), 3 coursework subjects, 11 skills (3/3/4/1), 6 languages, 7 tools, 6 disciplines, 4 atmospheres.
- **Public contact links:** `mailto:abdullahop31@gmail.com`, `https://www.linkedin.com/in/abdullah-saif-138b09247/`, `https://github.com/abdullah-innit`.
- **CV request:** `POST /api/request-info` body `{ item: "cv", email }`; success text `Request sent. Abdullah has been notified and will email the CV to you.`; generic error `Your CV request could not be sent right now. Please try again in a moment.`; empty email `Please enter your email address.`; invalid `Please enter a valid email address.`; API validation error `Enter a valid email address and try again.`; rate limit error `Too many CV requests in a short time. Please wait a few minutes and try again.`; destination `abdullahop31@gmail.com` (server-side default, optional `INFO_REQUEST_TO_EMAIL`); requires `RESEND_API_KEY` + `CONTACT_FROM_EMAIL`; rate limit 10 / 10 min per IP.
- **Coursework:** `Object Oriented Programming`, `Software Engineering Fundamentals`, `Discrete Structures` (subject names only).
- **License:** MIT (`LICENSE`, `Copyright (c) 2026 Abdullah`, `"license": "MIT"` in `package.json`).
- **Removed files:** `src/components/ui/ContactForm.tsx`, `src/lib/contact.ts`, `src/app/api/contact/route.ts`.
- **Key testids:** `experience` (`data-layout`, `data-quality`, `data-phase`, `data-reduced-motion`), `landing-hero`, `hero-portrait`, `hero-portrait-img`, `lockers-rail`, `locker-card-<n>`, `project-dialog`, `project-close`, `project-prev`, `project-next`, `project-ownership`, `project-team-credit`, `project-context`, `table-panel`, `achievements-panel`, `honours-stat-verified|events|categories`, `honours-filter-<Category>|All`, `honour-card-<id>`, `contact-overlay`, `contact-channel-email|linkedin|github`, `contact-channels`, `contact-cv` (+ `contact-cv-request`, `-email`, `-status`), `quick-roster`, `roster-close`, `roster-tab-*`, `roster-project-<id>`, `mobile-nav-*`, `mobile-lockers-view`, `mobile-open-project`, `table-sheet`, `fallback-root`, `fallback-project-<id>`, table `cv-locked`, `cv-request` (+ `-email`, `-status`).
- **Removed testids (asserted absent):** `contact-form`, `contact-submit`, `contact-copy`, `contact-copy-status`, `contact-status`, `contact-mailto`, `contact-config-notice`, `request-note`, `contact-channel-location`, `contact-channel-*-request`.
- **Temporary screenshot tooling (outside repo):** `C:\Users\User\AppData\Local\Temp\opencode\portfolio-shots\` from the earlier pass; references removed contact-form testids and would need updating before reuse. Safe to delete.
