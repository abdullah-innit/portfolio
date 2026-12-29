# Abdullah | Portfolio

An interactive 3D football dressing-room portfolio for **Abdullah**, who studies Software Engineering at **University of Engineering and Technology (UET) Taxila** (BS Software Engineering, 2025 to 2029, currently in the 3rd semester) and focuses on **AI Agents | AI & ML | Software Engineering**.

- **Live site:** <https://abdullah-saif.vercel.app>
- **GitHub repository:** <https://github.com/abdullah-innit/portfolio>
- **License:** [MIT](LICENSE) (Copyright © 2026 Abdullah)

The visitor steps into a cinematic midnight-navy dressing room lit in metallic silver and electric blue: six project lockers with hanging jerseys, a matchday table of physical equipment that reveals skills and tools, a wall-mounted broadcast screen for verified honours, and an illuminated players' tunnel that leads to the contact experience. A keyboard-first **Quick Roster**, an accessible non-WebGL **fallback** (`?fallback=1`) and dedicated **mobile / tablet** layouts keep every piece of content reachable without the 3D room.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Three.js / React Three Fiber / Drei**, **GSAP**, **Motion**, **Zustand**, **Tailwind CSS v4** and **Zod**.

---

## Identity & content rules

- Public name is **Abdullah** — never "Abdullah 29".
- **29** is only Abdullah's football shirt number (`profile.shirtNumber`) in player-specific 3D kit/shorts/player-plaque contexts. The landing hero, broadcast `PLAYER PROFILE` slide, Quick Roster and page metadata show **ABDULLAH** with no shirt number. Project jerseys and locker plates show project names only (no `squadNumber` on projects).
- Role and headline are both `AI Agents | AI & ML | Software Engineering`. The earlier student/aspiring-engineer and internship-seeking wording has been removed from the UI, fallback, 3D/screen art, metadata, docs and tests.
- Every project is **individual** except three team projects: **No Cap**, **Promise Keeper** and **Medical Reception AI**. Counts shown and asserted in tests: **3 team / 10 individual**.
- Only verified work, links, features and outcomes are published. Unverified claims, placeholder awards and placeholder cards were removed — `profile.isDemo` is `false` and every entry has `isPlaceholder: false`.
- Contact channels **Email**, **LinkedIn** and **GitHub** are public direct links. **Location** is not shown. There is **no message/contact form** anywhere on the site. Only the **CV** stays private: it is labelled `Shared on request` with an inline email request form that notifies Abdullah (`abdullahop31@gmail.com` by default, server-side only) with the requester's email. No visitor identity is collected for anything else.
- **Relevant coursework** lists the three main subjects from the supplied UET Taxila grade sheet: **Object Oriented Programming**, **Software Engineering Fundamentals** and **Discrete Structures**. Only subject names are published — never grades, CGPA/SGPA, registration number, father name or other personal data from the sheet.
- Project links only render when a verified URL exists. Projects without a live URL have no live-URL row or placeholder at all; projects without a repository keep the honest `No public repository linked` note. No dead links or invented URLs exist.
- The CV request form is always enabled and never mentions configuration/ENV state. When email delivery is unavailable or fails, visitors see a clean, friendly retry message.

---

## Authentic content at a glance

All content lives in [`src/data/portfolio.ts`](src/data/portfolio.ts).

| Area | Count | Notes |
| --- | --- | --- |
| Projects | **13** | 6 main lockers + 7 on the substitutes' bench. **10 individual, 3 team** (No Cap, Promise Keeper, Medical Reception AI). 11 GitHub repositories + 2 non-GitHub prototypes. |
| Verified honours | **10** | 1 Competition, 1 Certification, 6 Events, 2 Leadership. No placeholder cards. |
| Coursework | **3** | Object Oriented Programming, Software Engineering Fundamentals, Discrete Structures (subject names only from the UET Taxila grade sheet). |
| Skills | **11** | Tactical board: 3 Attack, 3 Midfield, 4 Defence, 1 Goalkeeper. Conservative levels (`Familiar`, `Practiced`, `Confident`). |
| Languages | **6** | Python, C++, Java, JavaScript, TypeScript, SQL. |
| Tools | **7** | Git, GitHub, Docker, Vercel, Cloud Run, Firebase, Ollama. |
| Disciplines | **6** | Debugging, Testing, Evaluation, Benchmarking, Problem Solving, Prompt & Tool Design. |
| Atmospheres | **4** | Stadium Night (default), Golden Hour, Electric Midnight, Minimal Matchday. |

### Projects

**Main lockers (in order):**

| # | Project | Ownership | Repository / link |
| --- | --- | --- | --- |
| 01 | **SME Credit** | Individual | [abdullah-innit/SME-Credit](https://github.com/abdullah-innit/SME-Credit) · live: <https://sme-credit-2-0.vercel.app> |
| 02 | **Haggle** | Individual | [abdullah-innit/haggle](https://github.com/abdullah-innit/haggle) |
| 03 | **CampusPilot AI** | Individual | [abdullah-innit/campuspilot-ai](https://github.com/abdullah-innit/campuspilot-ai) · demo video: <https://www.youtube.com/watch?v=mDfT_xYmVCA> |
| 04 | **Channel Wingman** | Individual | [abdullah-innit/Channel-Wingman](https://github.com/abdullah-innit/Channel-Wingman) · live: <https://project-65721acf-83f0-40d2-833.web.app> |
| 05 | **No Cap** | **Team** (3 people, equal overall contribution; Abdullah — Backend Development) | [NoCapbyKY/NoCap](https://github.com/NoCapbyKY/NoCap) |
| 06 | **Madad** | Individual | [abdullah-innit/Madad-](https://github.com/abdullah-innit/Madad-) |

**Substitutes' bench (in order):**

| # | Project | Ownership | Repository / link |
| --- | --- | --- | --- |
| 07 | **Team Pulse** | Individual | [abdullah-innit/Team-Pulse](https://github.com/abdullah-innit/Team-Pulse) |
| 08 | **Raah-e-Iftar** | Individual | [abdullah-innit/Rah-e-Iftar](https://github.com/abdullah-innit/Rah-e-Iftar) |
| 09 | **vlm-microscopy-eval** | Individual | [abdullah-innit/vlm-microscopy-eval](https://github.com/abdullah-innit/vlm-microscopy-eval) |
| 10 | **FocusFlow** | Individual | [abdullah-innit/FocusFlow](https://github.com/abdullah-innit/FocusFlow) |
| 11 | **Personal AI Assistant & Activity Recommender** | Individual | [abdullah-innit/AI_Sentiment_Recommender](https://github.com/abdullah-innit/AI_Sentiment_Recommender) |
| 12 | **Promise Keeper** | **Team** with Ibrahim Haroon | No public repository / live link |
| 13 | **Medical Reception AI** | **Team** (3 people, equal overall contribution; built with BILT / BuildBILT) | Live prototype: <https://c52304e7-05fb-4a2e-8eae-e3479204b2c5.web.bilt.me/> |

**Collaborative credits:**

- **No Cap** — three-person hackathon team with **Somaan Malik** and **Iqrash Khan** for **NaSCon '26 App Dev** (FAST, 16 to 18 Oct 2026); equal overall contribution; Abdullah's specific contribution is **Backend Development**. A standalone Android APK is still being built; the current demo runs in Expo Go.
- **Promise Keeper** — team project with **Ibrahim Haroon** for **"Build with FASTn" by MLSA** at NUST (one-day hackathon, 19 Sept 2026, SEECS, NUST Islamabad). Built with Fastn, Gemini and Stripe in test mode. No public repository or live link is published. Team size beyond the named teammate and individual role split are **not** claimed; the `18/18 verifier` and `9 intake` test results are labelled as reported in the supplied project notes.
- **Medical Reception AI** — three-person **YMF × Bilt.me Mobile App Hackathon** team (Team Providers · Islamabad, 29 Aug 2026), equal overall contribution, prompt-driven **BILT / BuildBILT** prototype built with **Ibrahim Haroon**. The third teammate is intentionally **not disclosed** anywhere on the site. Every built feature worked **except the live call** (the one missing piece); no "explores…" wording is used. Hosted Bilt.me prototype — educational hackathon prototype, not a clinical tool.

**Excluded repositories / items** (not added to the portfolio): `SME-CREDIT-2.0` (fork of SME Credit), `forage-midas` (fork / task repo), `APIRateLimiter` (LICENSE only, no source), `SM-Credit` (README-labelled practice build / predecessor of SME Credit), an unverified Microsoft Learn certification, an inconsistent Commonwealth Bank job simulation, Kisan Bazar, and all GPA / registration / private credentials.

### Verified honours (10)

| Category | Title | Date | Notes |
| --- | --- | --- | --- |
| Competition | **Code With Affaq Coding Challenge #1, 10th place** | 16 Sept 2026 | Merit score 96.2; Top 15 Applicant certificate. First hackathon — built Madad with Google Sheets and Apps Script after databases were banned. Date supplied in notes. |
| Certification | **JPMorgan Chase Forage Software Engineering Job Simulation** | 28 July 2026 | Completed the software engineering job simulation. This is a virtual job simulation, not a full-time role. Date supplied in notes. |
| Event | **YMF × Bilt.me Mobile App Hackathon** | 29 Aug 2026 | Team Providers · Islamabad. Built Medical Reception AI. No official event page found; corroborated by participant repo created 29 Aug 2026. |
| Event | **"Build with FASTn" by MLSA** | 19 Sept 2026 | MLSA Islamabad Chapter · SEECS, NUST Islamabad. One-day hackathon with Fastn. Verified via participant READMEs. |
| Event | **AI CON'26** | 2026 | NUST — participant with SME Credit (Build With AI · Financial Operations track). Exact dates not verified; year only. |
| Event | **NaSCon '26 App Dev** | 16 to 18 Oct 2026 | FAST — App Dev category; team built No Cap. Supplied range corroborated by participant repo creation dates; official FAST/NaSCon pages unreachable at research time. |
| Event | **Google All Things Agentic Hackathon** | 4 to 31 Aug 2026 | Google, online. Submitted Haggle (Taskmaster track). Verified via Devpost hackathon id 30845. |
| Event | **Caspian 15-Day AI Agent Hackathon** | 2026 | Caspian. Submitted CampusPilot AI (built with `caspian-sdk`). Exact dates not verified; year only. |
| Leadership | **House Captain, Grade 9** | Grade 9 | School. Served as House Captain in ninth grade. |
| Leadership | **Class Representative (CR)** | Multiple times | School. Served as Class Representative (CR) of the class on multiple occasions. |

The honours filter chips are exactly **All, Hackathons, Competitions, Certifications, Leadership, Events, Research** (7 chips, in that order). `Hackathons` and `Research` remain available with a count of **0** and show an honest empty state; no entries are invented for them.

No GPA, invented awards, certifications, publications or placeholder achievement cards are published. **Relevant coursework** lists the three main subjects from the supplied grade-sheet photo (Object Oriented Programming, Software Engineering Fundamentals, Discrete Structures) — subject names only, with no grades, CGPA/SGPA, registration number or father name. An event-participation PDF is **not** published.

### Event date research (checked 28 Dec 2026)

| Event | Result | Evidence |
| --- | --- | --- |
| Google All Things Agentic Hackathon | **4 to 31 Aug 2026** (updated) | Devpost API `https://devpost.com/api/hackathons/30845`: Google, online, submissions 4 to 31 Aug 2026; <https://allthingsagentichackathon.devpost.com/> (Haggle — Taskmaster track). |
| "Build with FASTn" by MLSA | **19 Sept 2026** (updated; one day, not 19 to 20) | README of `raheemxghumman/mehfooz`: 19 Sept 2026, SEECS, NUST, Islamabad, MLSA Islamabad Chapter with Fastn; `xuhaahmad/rescue-flow` corroborates. |
| NaSCon '26 App Dev | **16 to 18 Oct 2026** (retained) | Supplied range corroborated by participant repositories created 15 to 18 Oct 2026; official FAST/NaSCon sites could not be reached. |
| YMF × Bilt.me Mobile App Hackathon | **29 Aug 2026** (retained) | Supplied date corroborated by `Daniiyal-creates/MobiDoc` created 29 Aug 2026; no official page found. |
| AI CON'26 (NUST) | **2026 only, exact dates unresolved** | SME Credit README: `AICON'26 (NUST) · Build With AI · Financial Operations`; NUST search returned nothing usable. |
| Caspian 15-Day AI Agent Hackathon | **2026 only, exact dates unresolved** | Participant repos span 29 Jul to 16 Aug 2026; `trycaspianai.com` lists no dates, `caspian.ai` is parked, SDK README lists no dates. |
| Code With Affaq Coding Challenge #1 | **16 Sept 2026** (supplied notes only) | No authoritative public page found during research. |
| JPMorgan Chase Forage Software Engineering Job Simulation | **28 July 2026** (supplied notes only) | Completion date from supplied notes; not independently verified. |

Unresolved items are intentionally left as `2026` rather than guessed.

---

## Experience

- **Boot & cinematic intro** — muted by default with a sound toggle, real logo card, `Skip intro` button and `Esc` to skip; replays from the top bar and Quick Roster.
- **Landing hero (desktop)** — editorial copy on the left with eyebrow `Player profile · Season 2026`, headline `AI Agents | AI & ML | Software Engineering`, a concise bio, the degree/UET line (`2025 to 2029`) and live stats derived from data (06 main lockers, 07 on the bench, 13 projects, 10 verified honours). A large premium portrait card on the right uses `public/media/abdullah-portrait.webp` with alt `Portrait of Abdullah` and the supplied monogram badge.
- **3D dressing room** — six interactive lockers with project jerseys, the matchday table, the broadcast wall and the players' tunnel; the wall TV loops through supplied player-profile, locker overview, career broadcast and honours slides (the player-profile slide shows Abdullah's real portrait with no shirt number).
- **Six main lockers** — `LockersRail` cards lift the jersey and open the project dossier. Arrow keys move between cards.
- **Project dossier** — problem, contribution, features, architecture, media (real media only; currently none supplied, so the section explains this), status, context and verified code/live/demo-video links. For team projects the credit block shows `N-person team · equal overall contribution` only where equal contribution is confirmed (`equalContribution: true` on No Cap and Medical Reception AI); Promise Keeper shows team size, role and equal-contribution wording only if/when confirmed. Projects without a live URL have no live-URL row or placeholder; projects without a repository show `No public repository linked`. Includes prev/next across all 13 projects.
- **Matchday table** — 6 interactive objects: Tactical Board (11 skill magnets in 4 zones), Fuel Crate (6 language bottles), Coach's Clipboard (education, the three relevant coursework subjects, the two confirmed leadership roles and the CV card reading `Shared on request` with its email request form), Match Boots (tools), Shin Guards & Tape (disciplines), Match Ball (4 lighting atmospheres that restyle the 3D room live).
- **Honours broadcast** — `THE RECORD BOOK.` panel with live counters derived from verified entries (10 / 06 / 04) and the 7 category filters.
- **Tunnel → contact** — skippable tunnel walk ends in an opaque, non-modal contact overlay. **Email**, **LinkedIn** and **GitHub** render as direct public links (with `Write` / `Open` badges); there is no Location row, no request UI on non-CV channels and no private-info note. There is **no message/contact form**. The CV card reads `CV · Request` / `Shared on request` and contains an email field plus `Request` button that POSTs to `/api/request-info`. Requests validate the email client-side and server-side; success shows "Request sent. Abdullah has been notified and will email the CV to you."; failures show a clean generic retry message and the form stays usable.
- **Quick Roster** — accessible, keyboard-first modal with Projects, Table, Honours and Contact tabs; focus trap, roving tabs, Escape to close and focus restoration. The Contact tab mirrors only the public links and CV request form (no message form).
- **Mobile & tablet (`< 1024px`)** — dedicated touch experience: one large locker at a time with swipe / previous-next controls and a bottom project sheet (`max-width: 1023px`), table dock + bottom/side sheets, full-screen honours broadcast, persistent bottom navigation, 44px touch targets, safe-area insets, and a side rail in short landscape.
- **Accessible fallback** — `?fallback=1` (or `?webgl=0`) renders the complete portfolio without WebGL: hero (headline and bio), real portrait, all 13 match files, table content, honours, public contact links and the CV request form (no message form). Also shown automatically when WebGL2 is unavailable, when the 3D scene throws, or after WebGL context loss (with a recovery option).
- **Adaptive quality & reduced motion** — `?quality=low|medium|high` overrides the auto-detected tier (`low` on phones, `medium` on touch/tablets/≤4-core machines, `high` on capable desktops). `prefers-reduced-motion` disables CSS animations, 3D idle motion, particle motion, tunnel transit, counter animations and Motion transitions, and removes hover lifts; the `data-reduced-motion` attribute exposes the state to CSS and tests.

---

## Contact links & CV requests

The message/contact form was **removed completely**: `src/components/ui/ContactForm.tsx`, `src/lib/contact.ts` and `src/app/api/contact/route.ts` were deleted, along with their CSS and tests. The contact overlay, Quick Roster Contact tab, fallback contact section and Coach's Clipboard show only the public contact links and the CV request form. `/api/contact` returns `404`.

### CV request form (`/api/request-info`)

| Piece | Behaviour |
| --- | --- |
| UI | `RequestInfoButton` (`src/components/ui/RequestInfoButton.tsx`) + `useRequestInfo` hook: email input (`{testId}-email`) + `Request` button (`{testId}`) + status (`{testId}-status`). Used in the contact overlay and Quick Roster (`contact-cv-request*`) and the Coach's Clipboard (`cv-request*` inside `cv-locked`). |
| Validation | Client- and server-side (`src/lib/request-info.ts`): `{ item: "cv", email }`, email trimmed, required, max 200, valid format. Empty email shows "Please enter your email address."; invalid shows "Please enter a valid email address." / API `400` "Enter a valid email address and try again." |
| Success | `200 { ok: true, configured: true, id }` → "Request sent. Abdullah has been notified and will email the CV to you."; the input and button disable and the button reads `Requested`. |
| Failure | Provider/network failures, timeouts and unconfigured deployments all return the clean generic message: "Your CV request could not be sent right now. Please try again in a moment." The form stays retryable and revisiting the email input clears the error. |
| Notification | Resend payload: `from` = `CONTACT_FROM_EMAIL`, `to` = `[INFO_REQUEST_TO_EMAIL || abdullahop31@gmail.com]`, `reply_to` = requester email, subject `CV request from <email>`. Body includes `Requested item: CV`, `Requester email: <email>`, `Requested at: <ISO UTC> (UTC)` and a line telling Abdullah to reply to send the CV. |
| Requirements | `RESEND_API_KEY` + `CONTACT_FROM_EMAIL`. Default destination `abdullahop31@gmail.com` lives only in the server route and is never returned by the API or bundled into client code. Optional `INFO_REQUEST_TO_EMAIL` overrides it server-side. |
| Rate limit | Best-effort in-memory limiter: **10 requests per 10 minutes** per client key. `429` → "Too many CV requests in a short time. Please wait a few minutes and try again." |
| Other errors | `400` invalid JSON → "The request body must be valid JSON."; `400` validation → "Enter a valid email address and try again." with `issues`; `503` when the email delivery environment variables are missing; `502` on provider failure. |

Test IDs: `contact-channel-{email,linkedin,github}` (no `-request` on public channels), `contact-cv-request` (+ `-email`, `-status`); clipboard `cv-request` (+ `-email`, `-status`) and `cv-locked`. Removed and asserted absent in tests: `contact-form`, `contact-submit`, `contact-copy`, `contact-copy-status`, `contact-status`, `contact-mailto`, `contact-config-notice`, `request-note`, `contact-channel-location*`, `contact-channel-*-request`.

---

## Branding & supplied assets

Design tokens in `src/app/globals.css` use midnight navy surfaces, metallic silver highlights (`--gold*` tokens repurposed) and electric-blue accents. Warm tones survive only in `--warn` and paper surfaces / the Golden Hour atmosphere.

| Asset | Dimensions | Size | Use |
| --- | --- | --- | --- |
| `public/media/abdullah-portrait.webp` | 960 × 1280 | 47.7 KB | Landing hero portrait card, 3D broadcast TV player-profile slide, fallback hero portrait, mobile fallback, Open Graph/Twitter social image. Served through Next.js image optimization with responsive `sizes` / `object-position`. |
| `public/media/abdullah-logo.png` | 480 × 480 | 8.8 KB | Full supplied logo with wordmark — intro card, loading/boot branding. Aspect ratio preserved. |
| `public/media/abdullah-mark.png` | 260 × 260 | 4.5 KB | Tight monogram mark — header brand crest, contact role crest, hero portrait badge, fallback crest. |
| `src/app/icon.png` | 256 × 256 | 12.8 KB | Favicon / metadata icon route `/icon.png`. |
| `src/app/apple-icon.png` | 180 × 180 | 7.5 KB | Apple touch icon `/apple-icon.png`. |

The supplied artwork is never redrawn or stretched. `public/documents/` is intentionally empty (`.gitkeep` only) — no CV PDF is published; the CV is shared on request and `/documents/abdullah-cv-placeholder.pdf` returns 404.

---

## Tech stack

- **Framework:** Next.js 16.5.3 (App Router, Turbopack), React 19.3, TypeScript 6
- **3D:** Three.js 0.187, `@react-three/fiber` 9, `@react-three/drei` 10, `@react-three/postprocessing` 3, `gsap`
- **UI / state / validation:** Motion, Zustand 5, Tailwind CSS v4 (PostCSS plugin), `lucide-react`, Zod 4
- **Email:** Resend HTTPS API (called server-side from `/api/request-info` only)
- **Fonts:** self-hosted via `@fontsource` — Barlow Condensed (display), Manrope Variable (body), JetBrains Mono Variable (mono)
- **Testing:** Playwright 1.66 (`channel: "chrome"` by default)

---

## Getting started

Requirements: Node.js 20.9+ (verified on Node v26.15.0), npm, and Google Chrome for the default Playwright channel.

```bash
npm install
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

Useful URL flags:

| Flag | Effect |
| --- | --- |
| `?fallback=1` | Force the accessible non-WebGL overview. |
| `?webgl=0` | Same as `?fallback=1` (also useful for testing the no-WebGL path). |
| `?quality=low` / `medium` / `high` | Override the adaptive quality tier. |

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server. |
| `npm run build` | Production build (Turbopack). |
| `npm run start` | Serve the production build. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm run lint` | `eslint .` |
| `npm run test:e2e` | Run the full 20-test Playwright suite (builds and starts the app on port 3000 unless a server is already running). |
| `npm test` | `typecheck` → `lint` → `build` → `test:e2e`. |

---

## Environment variables

Copy `.env.example` to `.env.local` for local development. Nothing is required to run the 3D room, the fallback or the tests (the tests use their own mock Resend server). For live CV-request email delivery you need a Resend account and a verified sender. The production deployment currently has `NEXT_PUBLIC_SITE_URL` set; Resend credentials are not configured yet, so live CV requests show the friendly retry message until they are added.

| Variable | Required for | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | CV requests | Resend API key used server-side. |
| `CONTACT_FROM_EMAIL` | CV requests | Verified Resend sender, e.g. `Portfolio <onboarding@resend.dev>` for initial testing or an address on a domain verified in Resend. |
| `INFO_REQUEST_TO_EMAIL` | Optional | Server-side override for CV request notifications. Defaults to `abdullahop31@gmail.com` when unset. Never exposed to the browser. |
| `RESEND_API_BASE_URL` | Optional (tests only) | Override the Resend API base URL (defaults to `https://api.resend.com`). Used by tests for a local mock; leave unset in production. |
| `NEXT_PUBLIC_SITE_URL` | Set in Vercel Production | Canonical origin used for `<link rel="canonical">`, Open Graph `og:url` / `og:image` and Twitter image URLs (origin-normalised; path/query discarded). Read at **build time**, so set it in Vercel before building. Falls back to `http://localhost:3000` when unset. Live value: `https://abdullah-saif.vercel.app`. |

- **CV requests:** need `RESEND_API_KEY` + `CONTACT_FROM_EMAIL`. Without those two, `/api/request-info` reports `configured: false` on `GET` and returns `503` with the friendly CV failure message on `POST`.
- **Never commit `.env.local`** or real secrets. In production set variables in the hosting dashboard (Vercel → Project → Settings → Environment Variables), not in the repository.
- `CONTACT_TO_EMAIL` is obsolete and no longer used (it belonged to the removed contact form).

### Why is an API key needed?

The website is static/Next.js on Vercel and cannot send email by itself. The CV request form POSTs to a server route that calls **Resend**, a transactional email API. Resend requires an API key to authenticate those requests and a verified sender address in the `From` field. Without the key (and sender), delivery cannot happen; the UI still works and shows a friendly failure message instead of claiming anything was sent.

### Step-by-step: Resend + Vercel

1. **Create a Resend account** at <https://resend.com> (the free tier is enough for a portfolio).
2. **Create an API key:** Resend → **API Keys** → **Create API Key** (Sending access is sufficient). Copy the `re_…` value; it is shown only once.
3. **Verify a sender:**
   - Quick test: use `onboarding@resend.dev` as the `From` address. Resend only lets that address send to the email you signed up with; for real visitor requests continue with the domain step.
   - Production: Resend → **Domains** → **Add Domain**, enter your domain (e.g. `yourdomain.com`), add the DNS records Resend shows (SPF/DKIM, and DMARC if you want), and wait until the domain is **Verified**. Then `CONTACT_FROM_EMAIL` can be e.g. `Portfolio <hello@yourdomain.com>`.
4. **Add environment variables in Vercel:** Project → **Settings → Environment Variables** (Production, and Preview if wanted):

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | `re_…` |
   | `CONTACT_FROM_EMAIL` | `Portfolio <hello@your-verified-domain.com>` (or `Portfolio <onboarding@resend.dev>` while testing) |
   | `INFO_REQUEST_TO_EMAIL` | Optional; leave unset to use `abdullahop31@gmail.com` |
   | `NEXT_PUBLIC_SITE_URL` | `https://abdullah-saif.vercel.app` (already set) |

5. **Redeploy:** Vercel → **Deployments → ⋯ → Redeploy** (environment variables only apply to new deployments).
6. **Verify:**
   - `GET https://abdullah-saif.vercel.app/api/request-info` should return `{"ok":true,"configured":true}`.
   - Request the CV with your own email; the notification should arrive at `abdullahop31@gmail.com` (or `INFO_REQUEST_TO_EMAIL`) with subject `CV request from <email>`, and replying to it addresses the requester.
   - `GET https://abdullah-saif.vercel.app/api/contact` should return `404`.

For local testing, put `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` in `.env.local` and run `npm run dev`. Do not commit that file.

---

## Production URL, metadata & Open Graph

`src/app/layout.tsx` builds metadata from `NEXT_PUBLIC_SITE_URL`:

- `metadataBase` = normalized origin of `NEXT_PUBLIC_SITE_URL` (fallback `http://localhost:3000`).
- `alternates.canonical` = `/` → absolute production URL.
- `openGraph`: `title`, `description`, `type: website`, `url: "/"`, `siteName`, `locale: en_US`, `images: [{ url: "/media/abdullah-portrait.webp", width: 960, height: 1280, alt: "Abdullah | AI Agents, AI & ML and Software Engineering" }]`.
- `twitter`: `card: summary_large_image`, title, description, image `/media/abdullah-portrait.webp`.

The production origin is **`https://abdullah-saif.vercel.app`**, set as `NEXT_PUBLIC_SITE_URL` in Vercel Production. Because `/` is a statically prerendered page, `NEXT_PUBLIC_SITE_URL` is read during `next build`; changing it requires a redeploy. Locally you can verify the same behaviour with `$env:NEXT_PUBLIC_SITE_URL='https://your-domain'; npm run build; npm run start`. Only the origin is kept (a path or query in the variable is discarded).

---

## Editing content

Edit only [`src/data/portfolio.ts`](src/data/portfolio.ts) for projects, achievements, skills, languages, tools, disciplines, atmospheres and profile/contact settings. Types are in `src/types/portfolio.ts`; selectors and counts are in `src/lib/portfolio.ts`.

- **Main lockers / bench:** projects are placed in the 3D lockers by array order — the first 6 entries are the main lockers, everything after (plus `reserveProjects`) sits on the substitutes' bench. Each project also needs a distinct `kit`, `motif` and `accent` for its jersey/locker styling.
- **Ownership & credits:** set `ownership: "individual"` or `"team"`. For teams, `collaboration` accepts `teamSize`, `role`, `event`, `tooling`, `teammates`, `credits`, `note` and `equalContribution`. Only set `equalContribution: true` when equal contribution is confirmed; only set `teamSize`/`role` when confirmed (Promise Keeper currently omits both).
- **CV:** `profile.resume.url` is `null` and `label` is `"Shared on request"`. To offer a direct download later, put the approved PDF in `public/documents/` and set `profile.resume.url` (e.g. `"/documents/abdullah-cv.pdf"`) and `updated`; download links then replace the request form automatically in the clipboard and contact cards.
- **Contact channels:** `profile.email`, `profile.githubUrl` and `profile.linkedinUrl` are set and rendered as public links. `profile.location` is `null` and is not rendered; `otherLinks` is empty. There is no message form — do not add one back.
- **Coursework & leadership:** `profile.education.coursework` holds the three confirmed subjects (`Object Oriented Programming`, `Software Engineering Fundamentals`, `Discrete Structures`) rendered as tags in the Clipboard. Publish subject names only; never add grades, CGPA/SGPA, registration number or father name from the grade sheet. `profile.education.leadership` holds the two confirmed roles (House Captain in 9th grade; Class Representative multiple times).
- **Achievements:** set `isPlaceholder: false` only for verified items with a real source. Counters and filters read directly from verified entries. Category list lives in `ACHIEVEMENT_CATEGORIES` (`src/types/portfolio.ts`).
- **Shirt number:** keep `squadNumber` off projects and never concatenate `profile.shirtNumber` with the public name.
- **Re-verify tests after data changes:** several assertions in `tests/e2e/*.spec.ts` assert exact counts and specific text (13 projects, 3 team / 10 individual, 10 honours, 7 filter chips, 10 / 06 / 04 counters, 3 coursework tags, 3/3/4/1 skills, 6 languages, 7 tools, 6 disciplines, 4 atmospheres, locker order, honours per category, public contact links, CV request wording, absence of the contact form, event dates).

---

## Project structure

```text
src/
  app/
    layout.tsx, page.tsx, globals.css
    icon.png, apple-icon.png
    api/request-info/route.ts     # CV request notifications + rate limiting (zod validated)
  components/
    PortfolioExperience.tsx       # Mode/layout/quality bootstrapping, fallback routing
    three/                        # Room, Lockers, Character, MatchdayTable, TacticalScreen, Tunnel, Lighting, ...
    ui/                           # LandingHero, TopBar, LockersRail, ProjectDialog, TablePanel, AchievementsPanel,
                                  # ContactOverlay, ContactChannels, RequestInfoButton, QuickRoster,
                                  # IntroOverlay, BootScreen, Mobile* views, ...
    fallback/FallbackExperience.tsx
  data/portfolio.ts               # Single source of truth for all content
  hooks/                          # useDeviceProfile, useDialogA11y, useMediaQuery, useSceneVisibility,
                                  # useSoundToggle, useRequestInfo
  lib/                            # store (Zustand), portfolio selectors, screenArt, textures, cameraPresets, audio,
                                  # request-info, kits
  types/portfolio.ts
public/
  media/abdullah-portrait.webp, abdullah-logo.png, abdullah-mark.png
  documents/.gitkeep              # Approved CV (when supplied) goes here; never a placeholder
tests/e2e/                        # contact-api, desktop, fallback, mobile, responsive + helpers
LICENSE                           # MIT License (Copyright © 2026 Abdullah)
```

The 3D pieces are procedural (room, lockers, jerseys, table, character, tunnel) plus the supplied portrait/logo textures. Canvas-drawn artwork lives in `src/lib/screenArt.ts`, `src/lib/textures/` and `src/lib/brandAssets.ts`.

---

## Testing

```bash
npm run test:e2e
```

Playwright (Chromium engine, Google Chrome channel) launches a production server on port 3000, reusing an existing server when one is already running (stop any manual dev/start server first to force a fresh build). The suite is serial (`workers: 1`) and covers **20 tests**:

| File | Tests | Coverage |
| --- | --- | --- |
| `tests/e2e/contact-api.spec.ts` | 5 | Unconfigured deployment: `/api/request-info` reports `configured:false` and returns a clean generic `503` without leaking secrets or the destination; `/api/contact` GET/POST return `404`. Configured mode (temp server + mocked Resend, fail modes none/provider/network): `GET` reports configured, `/api/contact` stays `404`, invalid JSON/item/email payloads never reach Resend; valid CV request notification (default inbox, requester email, subject, UTC timestamp, `reply_to`), provider/network generic `502`s; browser UI on the contact overlay (only public links + CV form, no contact-form/submit/copy/mailto/name/message, one form, CV empty validation, provider failure retry, success, Esc restores focus); rate limiter allows 10 CV attempts per client key, blocks the 11th with `429`, other IP unaffected. |
| `tests/e2e/desktop.spec.ts` | 9 | 1440×900: intro/logo/sound/skip/replay; landing hero (eyebrow, headline, bio, `Portrait of Abdullah` alt, `2025 to 2029`, stats 06/07/13/10) and real lockers/dossiers; No Cap `NaSCon '26 App Dev` + Backend Development credit and no live-URL placeholder rows; all six table objects with the three coursework `.tag` items (no placeholder, no CGPA/SGPA/registration data), two leadership roles and CV request form; 10 verified honours, 7 filter chips (exact IDs) and 10 / 06 / 04 counters; tunnel skip/complete + public Email/LinkedIn/GitHub links (no location, no non-CV request buttons), CV email validation + generic 503, and no contact form (0 contact-form/submit/copy/mailto/name/message, one form, one textbox, no send/copy text); Quick Roster (13 projects, 3 team / 10 individual, credits, 10 honours, public links, CV form, no contact form in the Contact tab); default quality boot; WebGL context-loss recovery. |
| `tests/e2e/fallback.spec.ts` | 3 | `?fallback=1` complete accessible portfolio (hero headline/bio, portrait, 13 projects, ownership 3 team / 10 individual, No Cap/Medical/Promise Keeper credits and caveats, missing live-URL rows absent, table three coursework tags + leadership + CV form, 10 honours + 7-chip list + Leadership cards, direct contact links, CV form, no contact form, 404 placeholder CV); missing WebGL2 auto-detection (no contact form, CV request visible); `?webgl=0` mobile portrait stacking, no contact form, no overflow and 44px targets. |
| `tests/e2e/mobile.spec.ts` | 2 | 390×844 full journey (swipe lockers, project sheet with no live-URL placeholder, table dock/sheets, achievements 10 honours / 7 chips incl. Leadership, tunnel/contact with 3 direct links, CV request form, no contact form, Quick Roster Contact tab with CV form only) plus a 5-viewport matrix: 360×800, 430×932, 768×1024, 844×390 and 667×375 — every view checks navigation, sheets, 44px touch targets, overflow, portraits/crests and console cleanliness. |
| `tests/e2e/responsive.spec.ts` | 1 | Five-viewport desktop framing loop: 1024×768, 1920×1080, 2560×1440, 2560×1080 ultrawide and 3840×2160 4K at `?quality=low`; includes 10 honours, 3 direct contact links, CV request form, no contact form (one form, one textbox). |

Helpers in `tests/e2e/helpers.ts` include `expectImageLoaded` (verifies real decoded images, matching optimized URLs such as `/abdullah-portrait.webp`), `openRoom`, `expectNoHorizontalOverflow`, `auditTouchTargets` and console/page-error tracking.

Set `PLAYWRIGHT_CHANNEL=""` to use Playwright's bundled Chromium instead of Chrome (after `npx playwright install chromium`).

Manual reduced-motion check: with `prefers-reduced-motion: reduce` the `data-reduced-motion="true"` attribute is set, intro cards stay hidden behind a dimmed overlay (Skip still works), CSS animations/transitions and hover lifts are disabled, and the hero copy and portrait render statically.

---

## Content status & remaining open items

The four content conflicts from the previous handoff remain **resolved** in `src/data/portfolio.ts`:

1. **No Cap event** → **NaSCon '26 App Dev** (3-person team with Somaan Malik and Iqrash Khan, equal overall contribution, Abdullah — Backend Development).
2. **Medical Reception AI** → 3-person team, equal overall contribution, **YMF × Bilt.me Mobile App Hackathon**, built with **BILT / BuildBILT**; named teammate **Ibrahim Haroon**; the third teammate is **not disclosed**; all features worked **except the live call**.
3. **SME Credit** → **Individual**, event **AI CON'26, NUST** (Build With AI · Financial Operations track) kept.
4. **Promise Keeper** → **Team** project with **Ibrahim Haroon** for **"Build with FASTn" by MLSA** at NUST; no individual/sole claim, no invented role or equal-contribution claim, `18/18 verifier` + `9 intake` test results kept and labelled as reported in the supplied project notes; no public repo or live link.

Items that still need **Abdullah's attention** (details in [`PROGRESS.md`](PROGRESS.md)):

- **Confirm the public email** — the site publicly shows `abdullahop31@gmail.com` (taken from the server-side default) and uses it for `mailto:` links. Confirm it is correct or provide the address to show.
- **Resend credentials & sender verification** — configure `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` (and optionally `INFO_REQUEST_TO_EMAIL`) in Vercel, then redeploy so CV requests can actually deliver email. Until then the CV request form shows the clean generic retry message. The public contact links and CV request form themselves are live.
- **Unverified exact event dates (optional)** — **AI CON'26 (NUST)** and **Caspian 15-Day AI Agent Hackathon** show `2026` only. If official dates exist, update the two `achievements` entries and matching test assertions. Code With Affaq (16 Sept 2026), JPMorgan Forage (28 July 2026), YMF (29 Aug 2026) and NaSCon (16 to 18 Oct 2026) rely on supplied notes / repo-timestamp corroboration rather than official pages.
- **CV PDF (optional)** — there is no public download. The CV is shared on request; if you later want a direct button, upload the approved PDF to `public/documents/` and set `profile.resume.url` + `profile.resume.updated`.
- **Project media (optional)** — no real screenshots were supplied, so `media` is empty for every project; add real files under `public/media/` when available.

Resolved in this pass: relevant coursework (three main subjects from the supplied grade-sheet photo, names only), contact form removal, GitHub repository with MIT `LICENSE`, Vercel production deployment and `NEXT_PUBLIC_SITE_URL`.

---

## Deployment on Vercel

The project is deployed on Vercel (team **Runtimee Rebels**, project `portfolio`, root directory `.`, framework **Next.js**, production branch `main`) and linked to <https://github.com/abdullah-innit/portfolio>. Pushing to `main` triggers a production deployment.

- **Production URL:** <https://abdullah-saif.vercel.app>
- **Canonical origin env:** `NEXT_PUBLIC_SITE_URL=https://abdullah-saif.vercel.app` (Production)
- **Other aliases:** the auto-assigned `portfolio-umber-omega-49.vercel.app`, `portfolio-runtimee-rebels.vercel.app` and `portfolio-git-main-runtimee-rebels.vercel.app` still resolve to the same deployment. `abdullahportfolio.vercel.app` and `abdullah-portfolio.vercel.app` were already taken by other Vercel teams, so `abdullah-saif.vercel.app` is the canonical professional alias.

### Verify the live deployment

```powershell
# Should return {"ok":true,"configured":true} once Resend env vars are set and redeployed;
# currently returns {"ok":true,"configured":false}
Invoke-RestMethod https://abdullah-saif.vercel.app/api/request-info

# The removed message endpoint must return 404
curl.exe -s -o NUL -w "%{http_code}" https://abdullah-saif.vercel.app/api/contact
```

- Open the site → Contact → the overlay shows only the direct Email/LinkedIn/GitHub links and the CV card. Enter your email in the CV card and click **Request**; once Resend is configured you receive `CV request from <email>` at `abdullahop31@gmail.com` (or `INFO_REQUEST_TO_EMAIL`) with the requester set as Reply-To, and the form shows the success message. Without Resend env vars it shows the clean generic retry message.
- Check the 3D room, `?fallback=1`, mobile and share previews (e.g. WhatsApp/LinkedIn/Discord debugger) for the Open Graph card.
- Note: Vercel runs multiple serverless instances, so the in-memory CV rate limiter (10 / 10 min per IP) is best-effort per instance, not a global quota.

### Deployment checklist

- [x] `npm run typecheck`, `npm run lint`, `npm run build` pass locally.
- [x] `npm run test:e2e` passes locally (20/20; port 3000 free).
- [x] Code pushed to GitHub (no `.env.local` committed) with MIT `LICENSE`.
- [x] Vercel project created and linked to the GitHub repository; production deployment READY.
- [x] `NEXT_PUBLIC_SITE_URL` set to the production origin (`https://abdullah-saif.vercel.app`) and the project deployed after setting it.
- [x] Professional Vercel alias `abdullah-saif.vercel.app` added and verified; `abdullahportfolio.vercel.app` was already taken by another Vercel team.
- [ ] `RESEND_API_KEY` + `CONTACT_FROM_EMAIL` set for Production; Resend sender/domain verified; optional `INFO_REQUEST_TO_EMAIL` decided.
- [ ] `/api/request-info` returns `configured: true` on the live URL after Resend env vars are added and the project redeployed.
- [ ] Live CV request delivers to `abdullahop31@gmail.com` with the requester email and Reply-To.
- [x] Open Graph/Twitter tags show the live URL (`https://abdullah-saif.vercel.app`) and portrait image (`https://abdullah-saif.vercel.app/media/abdullah-portrait.webp`), verified on the live site.
- [ ] Optional: connect a registered custom domain, run Lighthouse, add real project screenshots/media, send exact dates for AI CON'26 and Caspian if available.

---

## License

[MIT](LICENSE) © 2026 Abdullah
