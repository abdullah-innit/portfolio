import type { PortfolioData } from "@/types/portfolio";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ABDULLAH | PORTFOLIO — CENTRAL PORTFOLIO DATA
 * ─────────────────────────────────────────────────────────────────────────────
 *  Everything shown in the 3D room, the panels, Quick Roster, the broadcast
 *  wall and the non-WebGL fallback comes from this file.
 *
 *  Sourcing rules:
 *  • Only verified work, URLs, features and outcomes are listed here.
 *  • Every project is individual except three team projects: No Cap,
 *    Promise Keeper and Medical Reception AI. Collaborator names are included
 *    only where verified, and equal-contribution wording appears only where
 *    confirmed. The unnamed third teammate on Medical Reception AI is not
 *    disclosed on the website.
 *  • `squadNumber` is intentionally omitted on projects; project shirts and
 *    locker plates display project names. The only shirt number is Abdullah's
 *    player-kit number (`profile.shirtNumber`), never part of the public name.
 *  • First 6 projects hang in the six main 3D lockers in order; the remaining
 *    entries sit on the Substitutes' bench.
 *  • Email, GitHub and LinkedIn are published as direct contact links. The CV
 *    is shared on request: visitors submit their email and /api/request-info
 *    notifies Abdullah so he can send it. `resume.isPlaceholder: false` with a
 *    null URL hides the download rather than publishing demo data.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const portfolioData: PortfolioData = {
  profile: {
    name: "Abdullah",
    shirtNumber: "29",
    role: "AI Agents | AI & ML | Software Engineering",
    headline: "AI Agents | AI & ML | Software Engineering",
    bio: "I'm Abdullah. I study Software Engineering at UET Taxila and build AI agent systems, automation tools and web and mobile applications. I enjoy turning everyday problems, such as negotiating bills, missing deadlines or breaking promises to customers, into working software. I'm interested in agent orchestration and applied AI.",
    location: null,
    email: "abdullahop31@gmail.com",
    githubUrl: "https://github.com/abdullah-innit",
    linkedinUrl: "https://www.linkedin.com/in/abdullah-saif-138b09247/",
    otherLinks: [],
    resume: {
      url: null,
      label: "Shared on request",
      isPlaceholder: false,
      updated: null,
    },
    education: {
      isPlaceholder: false,
      entries: [
        {
          degree: "BS Software Engineering",
          institution: "University of Engineering and Technology (UET) Taxila",
          period: "2025 to 2029",
          details: "Currently in 3rd semester.",
          isPlaceholder: false,
        },
      ],
      coursework: [
        "Object Oriented Programming",
        "Software Engineering Fundamentals",
        "Discrete Structures",
      ],
      leadership: [
        "House Captain in 9th grade",
        "Class Representative (CR) of the class, multiple times",
      ],
      certificationsNote:
        "Only verified certifications are listed on the Honours broadcast.",
    },
    isDemo: false,
  },

  projects: [
    /* ── 1 · Locker 01 · left-back ───────────────────────────────────────── */
    {
      id: "sme-credit",
      title: "SME Credit",
      shirtName: "SME CREDIT",
      tagline: "Explainable credit assessment for small businesses without formal credit history.",
      description:
        "An AI-assisted credit-scrutiny platform that scores small and medium businesses on cash-flow behaviour, explains the factors behind each score and shows applicants a concrete Path to Approval.",
      problem:
        "Small and medium businesses in Pakistan often lack collateral and formal bureau history, while lenders still need credit decisions they can explain, audit and defend against fraud.",
      contribution:
        "Built the full-stack hackathon prototype: a FastAPI and SQLAlchemy backend, scikit-learn risk scoring with factor-level explanations, counterfactual Path to Approval checks, fraud and window-dressing scrutiny, plus a Next.js and TypeScript dashboard with optional LLM-assisted committee support and bilingual English/Urdu guidance.",
      features: [
        "Risk scorecard with factor-level reason codes",
        "Path to Approval: bounded changes that can move a declined application toward approval",
        "Integrity checks for fraud and window-dressing patterns",
        "Optional LLM-assisted credit memos and committee support: the model never makes the decision",
        "Bilingual English and Urdu explanations for applicants",
        "Synthetic-only datasets with an offline mode available",
      ],
      tech: [
        "Python",
        "FastAPI",
        "SQLAlchemy",
        "scikit-learn",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "SQLite",
        "LLM integration",
      ],
      architecture: [
        {
          label: "Ingest",
          description: "Synthetic business and cash-flow data enters the FastAPI backend through versioned endpoints.",
        },
        {
          label: "Score",
          description: "A scikit-learn risk model produces a calibrated scorecard and risk tier.",
        },
        {
          label: "Explain",
          description: "Factor-level explanations and counterfactual checks show what drives a decision and what could change it.",
        },
        {
          label: "Review",
          description: "Optional LLM assistance drafts memos and answers policy questions, grounded in persisted facts and never deciding credit outcomes.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/SME-Credit",
      liveUrl: "https://sme-credit-2-0.vercel.app",
      status: "Prototype",
      ownership: "individual",
      context:
        "Hackathon prototype for AI CON'26, NUST (Build With AI · Financial Operations track). All data is synthetic, with no real customers or bank partnerships.",
      year: "2026",
      kit: "home",
      motif: "orbit",
      accent: "#5a72ff",
      isPlaceholder: false,
    },

    /* ── 2 · Locker 02 · right-back ──────────────────────────────────────── */
    {
      id: "haggle",
      title: "Haggle",
      shirtName: "HAGGLE",
      tagline: "AI agents that negotiate subscription bills round by round.",
      description:
        "Give Haggle a list of subscriptions with current and target prices. A research agent gathers competitor pricing, a user agent negotiates with a retention agent over A2A, and the run ends with a concrete savings total.",
      problem:
        "People avoid negotiating bills because it takes time, feels awkward and usually starts without real competitor leverage.",
      contribution:
        "Built the negotiation system end to end: Google ADK user and research agents, a standalone A2A counterparty server with a hidden price floor, Cloud Run Job orchestration, Firestore history and 15 offline tests.",
      features: [
        "ResearchAgent uses Google Search grounding to find real competitor pricing before each round",
        "Two Gemini-powered agents negotiate over the A2A protocol instead of a single prompt",
        "Counterparty retention agent concedes gradually from a hidden floor price",
        "Batch mode negotiates several services in one run and returns a savings summary",
        "Firestore logs every outcome and reports lifetime savings",
        "15 automated tests covering parsing, instruction templating and batch arithmetic, with no API key required",
      ],
      tech: [
        "Python",
        "Gemini",
        "Google ADK",
        "A2A Protocol",
        "Google Search",
        "Cloud Run",
        "Firestore",
        "Docker",
        "pytest",
      ],
      architecture: [
        {
          label: "Research",
          description: "The UserAgent calls a Search-grounded ResearchAgent to gather competitor prices and negotiation leverage.",
        },
        {
          label: "Negotiate",
          description: "The UserAgent talks to a standalone CounterpartyAgent over real HTTP using A2A and negotiates round by round.",
        },
        {
          label: "Persist",
          description: "Each service result is written to Firestore as the Cloud Run Job processes the batch.",
        },
        {
          label: "Report",
          description: "The batch ends with a savings summary and history that powers the dashboard.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/haggle",
      liveUrl: null,
      status: "Prototype",
      ownership: "individual",
      context:
        "Verified demo run: 3 services, 3 deals, $16/month saved ($192/year) in simulation. Agents negotiate against AI counterparts, not real companies. Built for the All Things Agentic Hackathon, Taskmaster track.",
      year: "2026",
      kit: "away",
      motif: "pulse",
      accent: "#e3b567",
      isPlaceholder: false,
    },

    /* ── 3 · Locker 03 · left-middle ─────────────────────────────────────── */
    {
      id: "campuspilot-ai",
      title: "CampusPilot AI",
      shirtName: "CAMPUSPILOT",
      tagline: "An autonomous university assistant over email and Discord.",
      description:
        "CampusPilot reads course emails, logs deadlines by grade weight, tracks attendance against exam-eligibility limits, generates quizzes from notes and sends proactive Discord alerts using real tool calling.",
      problem:
        "University deadlines, grade weights, attendance rules and revision notes are scattered across email and chat, so students lose track until something becomes urgent.",
      contribution:
        "Built the autonomous agent with caspian-sdk and Featherless.ai: one on_message handler, real tool selection for deadlines, notes, quizzes and attendance, proactive Discord alerts and scheduled reminders.",
      features: [
        "Logs deadlines from natural language or course emails with grade weight and priority",
        "Generates 3 MCQs plus 2 short-answer questions with an answer key from pasted notes",
        "Tracks attendance across courses with custom exam-eligibility thresholds",
        "Sends reminders 3 days, 1 day and on the due day, plus urgent Discord alerts",
        "Real tool calling: the model chooses the action instead of matching fixed commands",
      ],
      tech: [
        "Python",
        "caspian-sdk",
        "Featherless.ai",
        "Tool Calling",
        "LLM Applications",
        "Email",
        "Discord",
      ],
      architecture: [
        {
          label: "Inbox",
          description: "Course emails and Discord messages arrive through connected caspian-sdk channels.",
        },
        {
          label: "Route",
          description: "A single on_message handler passes the message to the Featherless.ai model with tool definitions.",
        },
        {
          label: "Act",
          description: "The model calls tools for deadline logging, note saving, quiz generation or attendance tracking.",
        },
        {
          label: "Follow up",
          description: "Replies return on the source channel while urgent or upcoming deadlines trigger proactive Discord alerts.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/campuspilot-ai",
      liveUrl: null,
      demoVideoUrl: "https://www.youtube.com/watch?v=mDfT_xYmVCA",
      status: "Prototype",
      ownership: "individual",
      context:
        "Built for the Caspian 15-Day AI Agent Hackathon. Current limits: notes must be pasted as text (no attachments), reminders use day-level precision and proactive alerts require one prior message to the bot.",
      year: "2026",
      kit: "third",
      motif: "grid",
      accent: "#9483ff",
      isPlaceholder: false,
    },

    /* ── 4 · Locker 04 · right-middle ────────────────────────────────────── */
    {
      id: "channel-wingman",
      title: "Channel Wingman",
      shirtName: "WINGMAN",
      tagline: "YouTube channel analytics for planning the next month of content.",
      description:
        "Channel Wingman analyses recent uploads and comments, finds the posting slots that historically drove engagement fastest, checks cadence and trends, and builds a shareable HTML report.",
      problem:
        "Creators know they should post consistently but lack a clear view of which slots work, whether they are overdue for an upload and what viewers are actually asking for.",
      contribution:
        "Built the analysis toolkit and hosted dashboard: posting-time optimizer, cadence and trend planner, VADER comment-sentiment digest, .ics and HTML exports, Firebase-authenticated history and offline tests.",
      features: [
        "Posting-time optimizer with confidence labels and ready-to-import .ics calendar export",
        "Cadence and drought detection plus optional niche trend suggestions",
        "Comment sentiment digest with most-mentioned words and viewer questions or requests",
        "Standalone HTML report plus a hosted dashboard with accounts and Firestore history",
        "Engagement-velocity scoring: (views + likes×5 + comments×10) ÷ days since publish",
      ],
      tech: [
        "Python",
        "YouTube Data API",
        "Firebase",
        "Firestore",
        "VADER Sentiment",
        "pytrends",
        "JavaScript",
        "HTML",
        "CSS",
      ],
      architecture: [
        {
          label: "Fetch",
          description: "Recent uploads, channel statistics and comments are pulled from the YouTube Data API and cached locally.",
        },
        {
          label: "Analyze",
          description: "Scheduling, cadence/trend and sentiment modules score each signal with confidence labels.",
        },
        {
          label: "Report",
          description: "Results combine into a standalone HTML report, an .ics calendar and a shareable dashboard.",
        },
        {
          label: "Sync",
          description: "With Firebase configured, analyses are saved to the signed-in account's Firestore history.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/Channel-Wingman",
      liveUrl: "https://project-65721acf-83f0-40d2-833.web.app",
      status: "Prototype",
      ownership: "individual",
      context:
        "Runs locally with a Python CLI and has a hosted web dashboard with Firebase accounts. Uses free-tier APIs and local open-source libraries, with no paid AI API calls.",
      year: "2026",
      kit: "fourth",
      motif: "wave",
      accent: "#39c6b4",
      isPlaceholder: false,
    },

    /* ── 5 · Locker 05 · left-front ──────────────────────────────────────── */
    {
      id: "no-cap",
      title: "No Cap",
      shirtName: "NO CAP",
      tagline: "Sports league management: React Native app, Node.js API and PostgreSQL.",
      description:
        "No Cap is a league operations system covering fixtures, standings, club rosters, role-based access, store checkout and offline action sync, built by a three-person hackathon team.",
      problem:
        "Small sports leagues need reliable fixture generation, role-separated club operations and trustworthy records even when phones lose connectivity at the venue.",
      contribution:
        "Backend Development as part of a three-person team with equal overall contribution. Worked on a PostgreSQL-backed audit API with HMAC-signed append-only score events, offline sync replay, role-based access and checkout/receipt flows.",
      features: [
        "Round-robin, Swiss, single-elimination and double-elimination fixture generation",
        "Standings, club rosters and transfers across five role types",
        "Append-only score events signed with HMAC-SHA256 and corrected through compensation events",
        "Offline queue and replay using Expo SQLite, SecureStore and /audit/v1/offline-sync",
        "Checkout stock handling and PDF receipts, including a 20-buyer burst scenario",
        "Docker Compose stack with Node.js 20 API and PostgreSQL 16",
      ],
      tech: [
        "React Native",
        "Expo",
        "JavaScript",
        "Node.js",
        "PostgreSQL",
        "Docker Compose",
        "SQLite",
        "REST APIs",
      ],
      architecture: [
        {
          label: "Client",
          description: "The Expo app caches dashboard data, queues offline actions and replays them when connected.",
        },
        {
          label: "API",
          description: "Node.js routes enforce five-role access and run mutations inside PostgreSQL transactions.",
        },
        {
          label: "Ledger",
          description: "Accepted score events are appended with HMAC signatures and re-scored on read; corrections append compensation events.",
        },
        {
          label: "Sync",
          description: "Queued phone actions replay through the offline-sync endpoint with per-action results.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/NoCapbyKY/NoCap",
      liveUrl: null,
      status: "In progress",
      ownership: "team",
      collaboration: {
        teamSize: 3,
        equalContribution: true,
        role: "Backend Development",
        event: "NaSCon '26 App Dev",
        tooling: "React Native (Expo) · Node.js 20 · PostgreSQL 16 · Docker Compose",
        teammates: ["Somaan Malik", "Iqrash Khan"],
        credits:
          "Three-person hackathon team with equal overall contribution. Abdullah focused on Backend Development.",
        note: "A standalone Android APK is still being built; the current demo runs in Expo Go.",
      },
      context:
        "Hackathon team project with Somaan Malik and Iqrash Khan for NaSCon '26 App Dev. The repository is a competition build; no released APK is claimed.",
      year: "2026",
      kit: "home",
      motif: "crown",
      accent: "#8fa2ff",
      isPlaceholder: false,
    },

    /* ── 6 · Locker 06 · right-front ─────────────────────────────────────── */
    {
      id: "madad",
      title: "Madad",
      shirtName: "MADAD",
      tagline: "A community volunteer platform connecting people who need help with nearby volunteers.",
      description:
        "Madad is a responsive community platform where people post requests for help, volunteers join tasks and contributions sync in real time. Built for the Code With Affaq Coding Challenge #1.",
      problem:
        "Local community help is often coordinated through scattered messages, with no simple way to match requests to nearby volunteers or recognise contributions.",
      contribution:
        "Built the complete web app under the challenge rule that banned databases: vanilla HTML, CSS and JavaScript on the front end, Leaflet and OpenStreetMap for location, and Google Apps Script with Google Sheets as the backend.",
      features: [
        "Sign up and login with hashed credentials",
        "Post, browse, filter and join community help requests",
        "Social impact points and attendance confirmation",
        "Interactive Leaflet map backed by OpenStreetMap",
        "Google Sheets + Apps Script used as the backend because databases were banned",
        "Responsive layout across mobile, tablet and desktop",
      ],
      tech: [
        "HTML",
        "CSS",
        "JavaScript",
        "Leaflet.js",
        "OpenStreetMap",
        "Google Apps Script",
        "Google Sheets",
      ],
      architecture: [
        {
          label: "Client",
          description: "A responsive vanilla JavaScript interface handles accounts, request listings, filters and map interactions.",
        },
        {
          label: "Map",
          description: "Leaflet renders OpenStreetMap tiles so volunteers can see where help is needed.",
        },
        {
          label: "Backend",
          description: "Google Apps Script endpoints read and write requests, users and points in Google Sheets.",
        },
        {
          label: "Impact",
          description: "Joining a task confirms attendance and updates social impact points in real time.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/Madad-",
      liveUrl: null,
      status: "Completed",
      ownership: "individual",
      context:
        "Code With Affaq Coding Challenge #1, 10th place with a merit score of 96.2 and a Top 15 Applicant certificate.",
      year: "2026",
      kit: "away",
      motif: "pitch",
      accent: "#67e8d5",
      isPlaceholder: false,
    },

    /* ── Substitutes' bench ──────────────────────────────────────────────── */
    {
      id: "team-pulse",
      title: "Team Pulse",
      shirtName: "TEAM PULSE",
      tagline: "A multi-agent assistant that flags workload imbalance, scheduling clashes and silent disagreement.",
      description:
        "Team Pulse is an orchestrator agent built with the Strands Agents SDK. It delegates to Workload, Scheduling and Disagreement specialists and returns one weekly digest for engineering leads.",
      problem:
        "In small engineering teams, workload skew, scheduling dead ends and unspoken disagreement stay invisible until they become expensive.",
      contribution:
        "Built the orchestrator-and-specialists architecture with the Strands Agents SDK and Gemini: Pydantic-typed specialist outputs, a disagreement agent that drafts private check-in prompts, offline tests and an end-to-end mock-team demo.",
      features: [
        "Orchestrator delegates to three specialist agents using the agents-as-tools pattern",
        "Workload specialist flags structurally skewed contribution from GitHub/Jira-style activity",
        "Scheduling specialist proposes a slot and escalates only when no time works for everyone",
        "Disagreement specialist spots hedging, withdrawal and silent agreement, then drafts private 1:1 check-ins",
        "Structured Pydantic outputs make each specialist's analysis inspectable and testable",
        "Runs end to end against bundled mock team data with offline tests",
      ],
      tech: [
        "Python",
        "Strands Agents SDK",
        "Gemini",
        "Pydantic",
        "AI Agents",
        "Tool Calling",
        "pytest",
      ],
      architecture: [
        {
          label: "Collect",
          description: "Tool modules load team activity and conversation data from mock fixtures or real providers.",
        },
        {
          label: "Specialize",
          description: "Workload, Scheduling and Disagreement agents each analyse one signal and return a Pydantic-typed result.",
        },
        {
          label: "Orchestrate",
          description: "Team Pulse's orchestrator decides what is worth surfacing this week and assembles one digest.",
        },
        {
          label: "Digest",
          description: "The project manager receives prioritised findings and suggested private follow-ups.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/Team-Pulse",
      liveUrl: null,
      status: "Prototype",
      ownership: "individual",
      context:
        "Built for the Agents for Humans Hackathon, Professional Agents track. Currently runs on bundled mock team data; the README documents the Slack, GitHub and Calendar API swaps.",
      year: "2026",
      kit: "third",
      motif: "grid",
      accent: "#c79bff",
      isPlaceholder: false,
    },
    {
      id: "raah-e-iftar",
      title: "Raah-e-Iftar",
      shirtName: "RAAH-E-IFTAR",
      tagline: "Find, reserve and collect free Iftar meals through verified providers.",
      description:
        "Raah-e-Iftar connects people looking for free Iftar meals with approved distribution providers, with live capacity, reservations, pickup verification and a separate fictional demo.",
      problem:
        "Free Iftar distribution is hard to coordinate: seekers need accurate availability while providers need controlled reservations and reliable pickup confirmation.",
      contribution:
        "Built the full-stack platform with a React, Tailwind, Leaflet and OpenStreetMap frontend, an Express and Drizzle API on PostgreSQL, Clerk authentication and provider approval tooling.",
      features: [
        "Search listings and reserve meals with transactional stock handling",
        "Provider onboarding with manual approval and private applications",
        "Pickup verification and live impact counters kept separate from demo data",
        "Separate fictional demo mode at /demo/",
        "Leaflet + OpenStreetMap discovery and browser-cookie reservation history",
        "Smoke tests for API, concurrency and end-to-end browser flows",
      ],
      tech: [
        "TypeScript",
        "React",
        "Tailwind CSS",
        "Vite",
        "Leaflet.js",
        "OpenStreetMap",
        "Clerk",
        "Express",
        "Drizzle ORM",
        "PostgreSQL",
        "pnpm",
      ],
      architecture: [
        {
          label: "Discover",
          description: "Seekers browse live listings on a React and Leaflet map, while /demo/ keeps fictional providers separate.",
        },
        {
          label: "Reserve",
          description: "The API locks a listing row and creates a reservation against remaining stock.",
        },
        {
          label: "Approve",
          description: "Providers apply through Clerk-authenticated routes; an operator approves them and assigns live listings.",
        },
        {
          label: "Collect",
          description: "Pickup is verified and confirmed, updating impact counters without touching demo data.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/Rah-e-Iftar",
      liveUrl: null,
      status: "Prototype",
      ownership: "individual",
      context:
        "Built on Replit; no public live deployment is currently linked. The repository includes a fictional demo mode at /demo/.",
      year: "2026",
      kit: "fourth",
      motif: "pitch",
      accent: "#5ee6a8",
      isPlaceholder: false,
    },
    {
      id: "vlm-microscopy-eval",
      title: "vlm-microscopy-eval",
      shirtName: "VLM EVAL",
      tagline: "A reproducible baseline of a local 4B vision-language model on malaria blood-smear cells.",
      description:
        "A single-evening benchmark testing whether an off-the-shelf 4B-class vision-language model running locally via Ollama can describe, localise and diagnose malaria blood-smear cells from 8 balanced images.",
      problem:
        "Before building a VLM-assisted microscope, it is unclear whether a small local open-source model can reliably detect and diagnose malaria parasites in real time on modest hardware.",
      contribution:
        "Designed and ran the reproducible benchmark: 8 balanced single-cell images × 3 fixed prompts (24 local calls with qwen3.5:4b via Ollama), logged every raw response and latency, and analysed the failure modes.",
      features: [
        "8 balanced cells (4 parasitized, 4 uninfected) × 3 fixed prompts = 24 local calls",
        "Raw visual spot detection noted purple-stained inclusions on 4/4 parasitized cells",
        "Diagnosis missed all 4 infected cells (0/4 recall, 50% accuracy, 100% specificity)",
        "Mean call latency 16.57 s on 8 GB local hardware, not real-time",
        "Raw responses and timings preserved in results.csv",
        "Research experiment only, not a diagnostic tool",
      ],
      tech: [
        "Python",
        "Ollama",
        "qwen3.5:4b",
        "Vision-Language Model",
        "Artificial Intelligence",
        "Evaluation",
      ],
      architecture: [
        {
          label: "Dataset",
          description: "8 balanced single-cell cutouts are selected from dpdl-benchmark/malaria on Hugging Face.",
        },
        {
          label: "Prompt",
          description: "Each image receives three fixed prompts (description, annotation and diagnosis) with think=False.",
        },
        {
          label: "Log",
          description: "Every raw response and per-call latency from the local Ollama runtime is recorded in results.csv.",
        },
        {
          label: "Analyse",
          description: "Accuracy, sensitivity, specificity, latency and self-contradiction failure modes are summarised.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/vlm-microscopy-eval",
      liveUrl: null,
      status: "Completed",
      ownership: "individual",
      context:
        "Research experiment, not a diagnostic tool. Findings come from a small 8-image baseline with qwen3.5:4b (Q4_K_M) on local hardware.",
      year: "2026",
      kit: "home",
      motif: "orbit",
      accent: "#67c7ff",
      isPlaceholder: false,
    },
    {
      id: "focusflow",
      title: "FocusFlow",
      shirtName: "FOCUSFLOW",
      tagline: "A JavaFX Pomodoro timer with session history and a leaderboard.",
      description:
        "FocusFlow is a desktop Pomodoro timer built with Java and JavaFX for an object-oriented programming lab, with session logging and a local leaderboard.",
      problem:
        "Staying focused on timed study sessions is easier when progress is recorded and there is a simple feedback loop.",
      contribution:
        "Built the JavaFX interface and MVC controllers, file-backed session and leaderboard storage, and the Maven project configuration.",
      features: [
        "Pomodoro timer workflow",
        "Session logging to sessions.txt",
        "Leaderboard loaded from leaderboard.txt",
        "JavaFX FXML interface with dedicated controllers",
        "Maven build configuration",
      ],
      tech: ["Java", "JavaFX", "FXML", "Maven"],
      architecture: [
        {
          label: "Launch",
          description: "The JavaFX application starts and loads the FXML views through Maven.",
        },
        {
          label: "Focus",
          description: "PrimaryController runs the Pomodoro session flow.",
        },
        {
          label: "Record",
          description: "Completed sessions are persisted to sessions.txt through FileStorageService.",
        },
        {
          label: "Rank",
          description: "LeaderboardController reads leaderboard.txt to display rankings.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/FocusFlow",
      liveUrl: null,
      status: "Completed",
      ownership: "individual",
      context: "Object-oriented programming lab project. The repository README is intentionally minimal; technical details come from the source files.",
      year: "2026",
      kit: "away",
      motif: "grid",
      accent: "#ffb46b",
      isPlaceholder: false,
    },
    {
      id: "activity-recommender",
      title: "Personal AI Assistant & Activity Recommender",
      shirtName: "ACTIVITY AI",
      tagline: "A C++/Qt desktop assistant that suggests activities from interests and priorities.",
      description:
        "A bilingual C++17 and Qt 6 desktop app that scores activity suggestions from checked interests and priority levels, shows a confidence dial, logs history and switches the full interface between English and Arabic.",
      problem:
        "Choosing what to do next when energy, interests and priorities vary is hard; the project explores a transparent rule-based recommender.",
      contribution:
        "Built the Qt desktop application: weighted scoring logic, English/Arabic localisation, simulated AI-thinking progress, confidence dial, history.txt logging, report export and dark mode.",
      features: [
        "Weighted recommendation logic from interest checkboxes and numerical priority levels",
        "Full interface localisation between English and Arabic",
        "Simulated AI thinking progress and a colour-coded confidence dial",
        "History logging to history.txt with report export",
        "Dark mode toggle",
        "C++17 and Qt 6 desktop build",
      ],
      tech: ["C++", "C++17", "Qt 6", "Qt Creator", "Git"],
      architecture: [
        {
          label: "Input",
          description: "The Qt interface collects selected interests and priority levels from the user.",
        },
        {
          label: "Score",
          description: "Weighted rule-based logic ranks activity suggestions and drives the confidence dial.",
        },
        {
          label: "Present",
          description: "Results appear with a simulated thinking progress bar and an English or Arabic interface.",
        },
        {
          label: "Store",
          description: "Every recommendation is appended to history.txt and can be exported as a report.",
        },
      ],
      media: [],
      repositoryUrl: "https://github.com/abdullah-innit/AI_Sentiment_Recommender",
      liveUrl: null,
      status: "Completed",
      ownership: "individual",
      context:
        "Rule-based weighted logic, not a machine-learning model, despite the repository name. Built with C++17 and Qt 6.",
      year: "2026",
      kit: "home",
      motif: "wave",
      accent: "#e3b567",
      isPlaceholder: false,
    },
    {
      id: "promise-keeper",
      title: "Promise Keeper",
      shirtName: "PROMISE KEEPER",
      tagline: "Tracks customer promises from Gmail in Google Sheets and alerts on Slack.",
      description:
        'A team-built, prompt-driven automation prototype from "Build with FASTn" by MLSA at NUST: it extracts customer promises from Gmail, records them in Google Sheets and sends Slack alerts so commitments do not slip.',
      problem:
        "Customer promises made in email are easy to forget unless they are tracked in one place and surfaced before deadlines pass.",
      contribution:
        'Team project with Ibrahim Haroon for "Build with FASTn" by MLSA at NUST. The prototype uses Fastn, Gemini and Stripe in test mode for Gmail intake, Google Sheets promise tracking and Slack alerts; an individual role split is not claimed here.',
      features: [
        "Tracks customer promises from Gmail in Google Sheets",
        "Sends Slack alerts for upcoming commitments",
        "Built with Fastn, Gemini and Stripe in test mode",
        "Reported 18/18 verifier tests and 9 intake tests passing",
      ],
      tech: ["Fastn", "Gemini", "Stripe test mode", "Gmail", "Google Sheets", "Slack"],
      architecture: [
        {
          label: "Intake",
          description: "Incoming Gmail messages are scanned for customer commitments.",
        },
        {
          label: "Track",
          description: "Extracted promises are written to a Google Sheets tracker.",
        },
        {
          label: "Verify",
          description: "Reported 18/18 verifier tests and 9 intake tests check extraction and tracking behaviour.",
        },
        {
          label: "Alert",
          description: "Slack notifications surface upcoming promises before they are missed.",
        },
      ],
      media: [],
      repositoryUrl: null,
      liveUrl: null,
      status: "Prototype",
      ownership: "team",
      collaboration: {
        teammates: ["Ibrahim Haroon"],
        event: '"Build with FASTn" by MLSA · NUST',
        tooling: "Fastn · Gemini · Stripe (test mode)",
        credits:
          'Team project with Ibrahim Haroon for "Build with FASTn" by MLSA at NUST. Built with Fastn, Gemini and Stripe in test mode.',
        note: "Team size beyond the named teammate and individual role split are not claimed; test results are as reported in the supplied project notes.",
      },
      context:
        'Team project with Ibrahim Haroon for "Build with FASTn" by MLSA at NUST. No public repository or live link is published; test results are as reported in the supplied project notes and Stripe runs in test mode.',
      year: "2026",
      kit: "third",
      motif: "pulse",
      accent: "#f59e6b",
      isPlaceholder: false,
    },
    {
      id: "medical-reception-ai",
      title: "Medical Reception AI",
      shirtName: "MED RECEPTION",
      tagline: "An AI hospital receptionist prototype for patient calls and appointment booking.",
      description:
        "A prompt-driven hackathon prototype built with BILT / BuildBILT that handles AI receptionist flows for patient calls and appointment booking. All of its built features worked except the live call.",
      problem:
        "Hospital front desks handle repetitive calls and appointment requests; the team built an AI receptionist prototype to support that flow.",
      contribution:
        "Collaborative three-person team effort with equal overall contribution, developed through prompt-driven BILT / BuildBILT tooling and hosted as a Bilt.me prototype. All features worked except the live call.",
      features: [
        "AI receptionist flow for a hospital front desk",
        "Appointment booking through a conversational receptionist flow",
        "Prompt-driven prototype built with BILT / BuildBILT",
        "Three-person YMF × Bilt.me Mobile App Hackathon team with equal overall contribution",
        "All other features were working, and only the live call was missing",
      ],
      tech: ["BILT", "BuildBILT", "Prompt-driven development"],
      architecture: [
        {
          label: "Call",
          description: "The receptionist flow starts from an incoming patient call; the live call was the one part that was not working.",
        },
        {
          label: "Intent",
          description: "Prompt-driven flows identify whether the caller needs information or an appointment.",
        },
        {
          label: "Book",
          description: "The receptionist flow collects appointment details and confirms a booking.",
        },
        {
          label: "Review",
          description: "Built as a hackathon prototype with BILT / BuildBILT, not a clinical service.",
        },
      ],
      media: [],
      repositoryUrl: null,
      liveUrl: "https://c52304e7-05fb-4a2e-8eae-e3479204b2c5.web.bilt.me/",
      status: "Prototype",
      ownership: "team",
      collaboration: {
        teamSize: 3,
        equalContribution: true,
        role: "Collaborative prototype (prompt-driven build with BILT / BuildBILT)",
        event: "YMF × Bilt.me Mobile App Hackathon",
        tooling: "BILT · BuildBILT",
        teammates: ["Ibrahim Haroon"],
        credits:
          "Three-person team with equal overall contribution. Built with Ibrahim Haroon.",
      },
      context:
        "Hosted Bilt.me prototype. Every feature worked except the live call. Educational hackathon prototype, not a clinical tool.",
      year: "2026",
      kit: "fourth",
      motif: "grid",
      accent: "#7bdff2",
      isPlaceholder: false,
    },
  ],

  /**
   * Additional bench-only projects. Everything beyond the first six entries
   * in `projects` is automatically placed on the Substitutes' bench too.
   */
  reserveProjects: [],

  skills: [
    {
      id: "react-next",
      name: "React & Next.js",
      shortLabel: "NEXT",
      category: "attack",
      role: "LW",
      pitch: { x: 0.2, y: 0.22 },
      summary:
        "Familiar: used Next.js, TypeScript and Tailwind CSS for the SME Credit dashboard, and React with Vite on Raah-e-Iftar.",
      matches: ["Next.js", "React", "Tailwind CSS", "Vite"],
      isPlaceholder: false,
    },
    {
      id: "typescript",
      name: "TypeScript",
      shortLabel: "TS",
      category: "attack",
      role: "ST",
      pitch: { x: 0.5, y: 0.16 },
      summary:
        "Familiar: typed frontends and full-stack apps in SME Credit (Next.js) and Raah-e-Iftar (React, Express, Drizzle).",
      matches: ["TypeScript"],
      isPlaceholder: false,
    },
    {
      id: "mobile",
      name: "Mobile",
      shortLabel: "MOB",
      category: "attack",
      role: "RW",
      pitch: { x: 0.8, y: 0.24 },
      summary:
        "Familiar: React Native (Expo) client, offline queue and secure storage in the No Cap team project.",
      matches: ["React Native", "Expo", "Mobile", "SQLite"],
      isPlaceholder: false,
    },
    {
      id: "python",
      name: "Python",
      shortLabel: "PY",
      category: "midfield",
      role: "CM",
      pitch: { x: 0.27, y: 0.53 },
      summary:
        "Confident: backend services, AI agents and evaluation scripts across Haggle, CampusPilot AI, SME Credit, Team Pulse, Channel Wingman and vlm-microscopy-eval.",
      matches: ["Python"],
      isPlaceholder: false,
    },
    {
      id: "agents",
      name: "AI Agents & Tool Calling",
      shortLabel: "AGENT",
      category: "midfield",
      role: "CAM",
      pitch: { x: 0.5, y: 0.44 },
      summary:
        "Practiced: real tool calling in CampusPilot AI, agent-to-agent negotiation in Haggle, agents-as-tools orchestration in Team Pulse and LLM-assisted workflows in SME Credit.",
      matches: [
        "AI Agents",
        "Tool Calling",
        "LLM Applications",
        "LLM integration",
        "A2A Protocol",
        "Strands Agents SDK",
        "Google ADK",
        "caspian-sdk",
        "Agents",
      ],
      isPlaceholder: false,
    },
    {
      id: "ai-ml",
      name: "AI & ML",
      shortLabel: "AI/ML",
      category: "midfield",
      role: "CM",
      pitch: { x: 0.73, y: 0.53 },
      summary:
        "Practiced: scikit-learn risk modelling in SME Credit, Gemini-powered agents in Haggle and Team Pulse, and a local VLM evaluation in vlm-microscopy-eval.",
      matches: [
        "scikit-learn",
        "AI & ML",
        "Machine Learning",
        "Vision-Language Model",
        "Artificial Intelligence",
        "Gemini",
        "LLM",
      ],
      isPlaceholder: false,
    },
    {
      id: "cpp",
      name: "C++",
      shortLabel: "C++",
      category: "defence",
      role: "LB",
      pitch: { x: 0.16, y: 0.75 },
      summary:
        "Practiced: C++17 and Qt 6 desktop coursework app Personal AI Assistant & Activity Recommender, including localisation and file storage.",
      matches: ["C++", "C++17", "Qt 6"],
      isPlaceholder: false,
    },
    {
      id: "java",
      name: "Java & JavaFX",
      shortLabel: "JAVA",
      category: "defence",
      role: "CB",
      pitch: { x: 0.39, y: 0.8 },
      summary:
        "Practiced: JavaFX/FXML desktop app FocusFlow from an object-oriented programming lab, with controllers and file-backed storage.",
      matches: ["Java", "JavaFX", "FXML"],
      isPlaceholder: false,
    },
    {
      id: "web",
      name: "JavaScript, HTML & CSS",
      shortLabel: "WEB",
      category: "defence",
      role: "CB",
      pitch: { x: 0.61, y: 0.8 },
      summary:
        "Practiced: responsive vanilla HTML/CSS/JS app Madad with Leaflet maps, plus HTML dashboards in Channel Wingman.",
      matches: ["HTML", "CSS", "JavaScript", "Leaflet.js", "Tailwind CSS"],
      isPlaceholder: false,
    },
    {
      id: "databases",
      name: "Databases",
      shortLabel: "SQL",
      category: "defence",
      role: "RB",
      pitch: { x: 0.84, y: 0.75 },
      summary:
        "Familiar: PostgreSQL in No Cap and Raah-e-Iftar, Firestore in Haggle and Channel Wingman, SQLite via SQLAlchemy in SME Credit.",
      matches: ["PostgreSQL", "Firestore", "SQLite", "SQL", "Drizzle ORM", "Google Sheets"],
      isPlaceholder: false,
    },
    {
      id: "swe",
      name: "Software Engineering",
      shortLabel: "SWE",
      category: "goalkeeper",
      role: "GK",
      pitch: { x: 0.5, y: 0.93 },
      summary:
        "Confident: end-to-end project delivery, automated testing, Git/GitHub workflows and containerised local stacks across the portfolio.",
      matches: ["Software Engineering", "Testing", "pytest", "Docker", "Docker Compose", "Git", "Maven", "Evaluation", "REST APIs"],
      isPlaceholder: false,
    },
  ],

  languages: [
    {
      id: "python",
      name: "Python",
      shortLabel: "PY",
      color: "#3f66d8",
      summary:
        "Confident: used for AI agents, FastAPI services, data/evaluation scripts and automated tests across Haggle, CampusPilot AI, SME Credit, Team Pulse, Channel Wingman and vlm-microscopy-eval.",
      matches: ["Python"],
      isPlaceholder: false,
    },
    {
      id: "cpp",
      name: "C++",
      shortLabel: "C++",
      color: "#1b2c66",
      summary:
        "Practiced: C++17 and Qt 6 in Personal AI Assistant & Activity Recommender, including weighted scoring, localisation and local history storage.",
      matches: ["C++", "C++17", "Qt 6"],
      isPlaceholder: false,
    },
    {
      id: "java",
      name: "Java",
      shortLabel: "JAVA",
      color: "#b65d3c",
      summary:
        "Practiced: Java and JavaFX/FXML in FocusFlow, an OOP lab Pomodoro timer with controllers, session logs and a leaderboard.",
      matches: ["Java", "JavaFX", "FXML"],
      isPlaceholder: false,
    },
    {
      id: "javascript",
      name: "JavaScript",
      shortLabel: "JS",
      color: "#c9a227",
      summary:
        "Practiced: vanilla JavaScript in Madad, Node.js backend work in No Cap and browser dashboard code in Channel Wingman.",
      matches: ["JavaScript", "Node.js", "Express", "React Native (Expo)"],
      isPlaceholder: false,
    },
    {
      id: "typescript",
      name: "TypeScript",
      shortLabel: "TS",
      color: "#2f6fbf",
      summary:
        "Familiar: SME Credit's Next.js dashboard and the Raah-e-Iftar React/Express/Drizzle stack.",
      matches: ["TypeScript"],
      isPlaceholder: false,
    },
    {
      id: "sql",
      name: "SQL",
      shortLabel: "SQL",
      color: "#2f8f76",
      summary:
        "Familiar: PostgreSQL in No Cap and Raah-e-Iftar, SQLite with SQLAlchemy in SME Credit, and Firestore data rules in Channel Wingman.",
      matches: ["SQL", "PostgreSQL", "SQLite", "PostgreSQL 16"],
      isPlaceholder: false,
    },
  ],

  tools: [
    {
      id: "git",
      name: "Git",
      shortLabel: "GIT",
      category: "version-control",
      summary:
        "Practiced: version control across individual and team projects, with documented commit histories.",
      isPlaceholder: false,
    },
    {
      id: "github",
      name: "GitHub",
      shortLabel: "GITHUB",
      category: "version-control",
      summary:
        "Practiced: public repositories for 11 portfolio projects and collaborative work on the No Cap team repository.",
      isPlaceholder: false,
    },
    {
      id: "docker",
      name: "Docker",
      shortLabel: "DOCKER",
      category: "devops",
      summary:
        "Practiced: Dockerfile and Cloud Run packaging for Haggle, plus a Docker Compose Node.js/PostgreSQL stack for No Cap.",
      isPlaceholder: false,
    },
    {
      id: "vercel",
      name: "Vercel",
      shortLabel: "VERCEL",
      category: "deploy",
      summary: "Familiar: hosts the SME Credit dashboard deployment.",
      isPlaceholder: false,
    },
    {
      id: "cloudrun",
      name: "Cloud Run",
      shortLabel: "RUN",
      category: "deploy",
      summary:
        "Practiced: Haggle runs as a containerised Cloud Run Job backed by Vertex AI and Firestore.",
      isPlaceholder: false,
    },
    {
      id: "firebase",
      name: "Firebase",
      shortLabel: "FIREBASE",
      category: "deploy",
      summary:
        "Familiar: Firebase Hosting, Authentication and Firestore for Channel Wingman's hosted dashboard.",
      isPlaceholder: false,
    },
    {
      id: "ollama",
      name: "Ollama",
      shortLabel: "OLLAMA",
      category: "ai",
      summary:
        "Practiced: local inference for vlm-microscopy-eval with qwen3.5:4b (Q4_K_M) and logged per-call latency.",
      isPlaceholder: false,
    },
  ],

  disciplines: [
    {
      id: "debugging",
      name: "Debugging",
      shortLabel: "DBG",
      summary:
        "Familiar: traces failures across agent runs, file-backed desktop apps and full-stack prototypes, and documents concrete failure modes.",
      isPlaceholder: false,
    },
    {
      id: "testing",
      name: "Testing",
      shortLabel: "TEST",
      summary:
        "Practiced: automated pytest suites in Haggle, Channel Wingman and Team Pulse, plus API and browser smoke tests in Raah-e-Iftar.",
      isPlaceholder: false,
    },
    {
      id: "evaluation",
      name: "Evaluation",
      shortLabel: "EVAL",
      summary:
        "Practiced: designed a 24-call local VLM baseline in vlm-microscopy-eval and built verification flows into agent projects.",
      isPlaceholder: false,
    },
    {
      id: "benchmarking",
      name: "Benchmarking",
      shortLabel: "BENCH",
      summary:
        "Familiar: measured accuracy, sensitivity, specificity and per-call latency for a local 4B VLM across 8 cell images.",
      isPlaceholder: false,
    },
    {
      id: "problem-solving",
      name: "Problem Solving",
      shortLabel: "SOLVE",
      summary:
        "Practiced: turning constrained briefs into working prototypes, such as using Sheets and Apps Script for Madad when databases were banned.",
      isPlaceholder: false,
    },
    {
      id: "prompt-tool-design",
      name: "Prompt & Tool Design",
      shortLabel: "TOOLS",
      summary:
        "Practiced: real tool calling in CampusPilot AI, agent-to-agent negotiation in Haggle, agents-as-tools orchestration in Team Pulse and guardrailed LLM drafting in SME Credit.",
      isPlaceholder: false,
    },
  ],

  achievements: [
    {
      id: "code-with-affaq-2026",
      category: "Competitions",
      title: "Code With Affaq Coding Challenge #1, 10th place",
      organisation: "Code With Affaq",
      date: "16 Sept 2026",
      description:
        "Placed 10th with a merit score of 96.2 and received a Top 15 Applicant certificate. First hackathon; built Madad, a community volunteer platform using Google Sheets and Apps Script after databases were banned.",
      isPlaceholder: false,
    },
    {
      id: "jpmorgan-forage-se-2026",
      category: "Certifications",
      title: "JPMorgan Chase Forage Software Engineering Job Simulation",
      organisation: "Forage",
      date: "28 July 2026",
      description:
        "Completed the software engineering job simulation. This is a virtual job simulation, not a full-time role.",
      isPlaceholder: false,
    },
    {
      id: "ymf-bilt-2026",
      category: "Events",
      title: "YMF × Bilt.me Mobile App Hackathon",
      organisation: "Team Providers · Islamabad",
      date: "29 Aug 2026",
      description:
        "Participant with Team Providers. The team built Medical Reception AI, a prompt-driven BILT / BuildBILT receptionist prototype.",
      isPlaceholder: false,
    },
    {
      id: "build-with-fastn-2026",
      category: "Events",
      title: '"Build with FASTn" by MLSA',
      organisation: "MLSA Islamabad Chapter · SEECS, NUST Islamabad",
      date: "19 Sept 2026",
      description:
        "One-day hackathon organised by MLSA Islamabad Chapter with Fastn at SEECS, NUST. Built Promise Keeper with Ibrahim Haroon using Fastn, Gemini and Stripe in test mode.",
      isPlaceholder: false,
    },
    {
      id: "ai-con-26-nust",
      category: "Events",
      title: "AI CON'26",
      organisation: "NUST",
      date: "2026",
      description:
        "Participant with SME Credit in the Build With AI · Financial Operations track.",
      isPlaceholder: false,
    },
    {
      id: "nascon-26-fast",
      category: "Events",
      title: "NaSCon '26 App Dev",
      organisation: "FAST",
      date: "16 to 18 Oct 2026",
      description:
        "Participant in the App Dev category. The team built No Cap, with Abdullah on Backend Development.",
      isPlaceholder: false,
    },
    {
      id: "google-all-things-agentic-2026",
      category: "Events",
      title: "Google All Things Agentic Hackathon",
      organisation: "Google",
      date: "4 to 31 Aug 2026",
      description:
        "Online hackathon organised by Google; submitted Haggle to the Taskmaster track.",
      isPlaceholder: false,
    },
    {
      id: "caspian-15-day-2026",
      category: "Events",
      title: "Caspian 15-Day AI Agent Hackathon",
      organisation: "Caspian",
      date: "2026",
      description: "Submitted CampusPilot AI, an autonomous university assistant built with caspian-sdk.",
      isPlaceholder: false,
    },
    {
      id: "house-captain-grade-9",
      category: "Leadership",
      title: "House Captain, Grade 9",
      organisation: "School",
      date: "Grade 9",
      description: "Served as House Captain in ninth grade.",
      isPlaceholder: false,
    },
    {
      id: "class-representative",
      category: "Leadership",
      title: "Class Representative (CR)",
      organisation: "School",
      date: "Multiple times",
      description: "Served as Class Representative (CR) of the class on multiple occasions.",
      isPlaceholder: false,
    },
  ],

  atmospheres: [
    {
      id: "stadium-night",
      name: "Stadium Night",
      tagline: "Floodlights on. The room awaits.",
      description:
        "Crisp floodlight, deep navy shadows and electric royal-blue LEDs: the signature matchday atmosphere.",
      accent: "#8fa2ff",
      accent2: "#c0a6ff",
      swatch: ["#070d20", "#5161ff", "#f5f2ea"],
      scene: {
        sky: "#dfe7ff",
        ground: "#2b1d12",
        hemiIntensity: 0.52,
        keyColor: "#fff4e6",
        keyIntensity: 2.35,
        tableColor: "#ffe9cf",
        tableIntensity: 55,
        lockerWash: "#9fb4ff",
        lockerWashIntensity: 16,
        ledColor: "#5f6dff",
        ledIntensity: 3.0,
        ceilingColor: "#fffdf8",
        ceilingIntensity: 1.05,
        tunnelColor: "#eef3ff",
        tunnelIntensity: 2.3,
        fogColor: "#070b18",
        fogDensity: 0.011,
        envIntensity: 0.65,
        exposure: 1.05,
        dustColor: "#cbd6ff",
        dustOpacity: 0.55,
      },
    },
    {
      id: "golden-hour",
      name: "Golden Hour",
      tagline: "Late sun through the stadium arches.",
      description:
        "Warm amber key light, soft bronze shadows and champagne highlights for a calm, editorial glow.",
      accent: "#f1b56b",
      accent2: "#ffd89a",
      swatch: ["#2a170d", "#d98b45", "#fff1dc"],
      scene: {
        sky: "#ffe2b8",
        ground: "#3a2414",
        hemiIntensity: 0.6,
        keyColor: "#ffd29a",
        keyIntensity: 2.85,
        tableColor: "#ffd7a0",
        tableIntensity: 52,
        lockerWash: "#ffbe7a",
        lockerWashIntensity: 19,
        ledColor: "#ffae5c",
        ledIntensity: 2.5,
        ceilingColor: "#fff2dd",
        ceilingIntensity: 0.95,
        tunnelColor: "#fff1d6",
        tunnelIntensity: 2.15,
        fogColor: "#1b1008",
        fogDensity: 0.013,
        envIntensity: 0.55,
        exposure: 1.04,
        dustColor: "#ffe0ae",
        dustOpacity: 0.65,
      },
    },
    {
      id: "electric-midnight",
      name: "Electric Midnight",
      tagline: "Deep electric blue. Pure theatre.",
      description:
        "Saturated violet-blue LEDs, cooler floodlights and glossy reflections for the most cinematic mood.",
      accent: "#8a9bff",
      accent2: "#c79bff",
      swatch: ["#060a2c", "#3551ff", "#a88cff"],
      scene: {
        sky: "#9fb8ff",
        ground: "#0a1030",
        hemiIntensity: 0.46,
        keyColor: "#e7edff",
        keyIntensity: 2.05,
        tableColor: "#cfe0ff",
        tableIntensity: 46,
        lockerWash: "#6e7dff",
        lockerWashIntensity: 24,
        ledColor: "#7d6bff",
        ledIntensity: 3.8,
        ceilingColor: "#f2f4ff",
        ceilingIntensity: 0.88,
        tunnelColor: "#dfe7ff",
        tunnelIntensity: 2.5,
        fogColor: "#050a26",
        fogDensity: 0.016,
        envIntensity: 0.82,
        exposure: 1.06,
        dustColor: "#a7bdff",
        dustOpacity: 0.6,
      },
    },
    {
      id: "minimal-matchday",
      name: "Minimal Matchday",
      tagline: "Gallery-white light, nothing extra.",
      description:
        "Bright neutral light, softer LEDs and low haze for a clean, distraction-free view of the room.",
      accent: "#e9e2d5",
      accent2: "#b8c6e6",
      swatch: ["#1b1e24", "#ded8cb", "#ffffff"],
      scene: {
        sky: "#ffffff",
        ground: "#5b5146",
        hemiIntensity: 0.9,
        keyColor: "#ffffff",
        keyIntensity: 2.25,
        tableColor: "#ffffff",
        tableIntensity: 44,
        lockerWash: "#fff7ec",
        lockerWashIntensity: 22,
        ledColor: "#f2e7d5",
        ledIntensity: 1.4,
        ceilingColor: "#ffffff",
        ceilingIntensity: 1.1,
        tunnelColor: "#ffffff",
        tunnelIntensity: 2.1,
        fogColor: "#11141b",
        fogDensity: 0.005,
        envIntensity: 0.48,
        exposure: 1.0,
        dustColor: "#ffffff",
        dustOpacity: 0.25,
      },
    },
  ],
};

export default portfolioData;
