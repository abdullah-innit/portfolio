import { test, expect } from "@playwright/test";
import {
  attachScreenshot,
  expectImageLoaded,
  expectNoProblems,
  expectZone,
  openRoom,
  phaseOf,
  trackProblems,
} from "./helpers";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MAIN_PROJECTS = [
  "SME Credit",
  "Haggle",
  "CampusPilot AI",
  "Channel Wingman",
  "No Cap",
  "Madad",
] as const;

const DOSSIER_HEADINGS = [
  "The problem",
  "Key features",
  "Tech & tools",
  "Architecture",
  "Screenshots & video",
  "Code, live & status",
] as const;

test.describe("desktop experience (1440x900, low quality tier)", () => {
  test("intro starts muted, shows the real logo, skips, toggles sound, replays and closes with Escape", async ({
    page,
  }) => {
    const problems = trackProblems(page);

    await page.goto("/?quality=low", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () => {
        const phase = document
          .querySelector("[data-testid='experience']")
          ?.getAttribute("data-phase");
        return phase === "intro" || phase === "explore";
      },
      undefined,
      { timeout: 60_000 },
    );

    // The intro should be playing (it lasts ~8s, so it cannot have finished
    // before the first poll after boot).
    expect(await phaseOf(page)).toBe("intro");
    const intro = page.getByTestId("intro-overlay");
    await expect(intro).toBeVisible();
    await expect(intro).toContainText("Abdullah");
    await expect(intro).toContainText("Portfolio");
    await expect(intro).not.toContainText("29");
    const introLogo = intro.locator(".intro-card__logo");
    await expect(introLogo).toHaveAttribute("src", /\/media\/abdullah-logo\.png/);
    await expectImageLoaded(introLogo);
    await expect(page.getByTestId("intro-sound-hint")).toContainText("Sound starts muted");
    await expect(page.getByTestId("intro-sound-toggle")).toHaveAttribute("aria-pressed", "false");

    // Skip the intro with the explicit button: the landing hero with the real
    // portrait and monogram appears in the home zone.
    await page.getByTestId("intro-skip").click();
    await expect.poll(() => phaseOf(page)).toBe("explore");
    await expect(page.getByTestId("intro-overlay")).toBeHidden();
    const hero = page.getByTestId("landing-hero");
    await expect(hero).toBeVisible();
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Abdullah");
    await expectImageLoaded(hero.getByTestId("hero-portrait-img"));
    await expectImageLoaded(hero.locator(".hero-portrait__badge img"));

    // Sound is still off after the intro; the top-bar toggle controls it.
    const sound = page.getByTestId("sound-toggle");
    await expect(sound).toHaveAttribute("aria-pressed", "false");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-pressed", "true");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-pressed", "false");

    // Replay the cinematic intro, then close it again with Escape.
    await page.getByTestId("replay-intro").click();
    await expect.poll(() => phaseOf(page)).toBe("intro");
    await expect(page.getByTestId("intro-overlay")).toBeVisible();
    await expect(page.getByTestId("intro-overlay").locator(".intro-card__logo")).toBeVisible();
    await expect(page.getByTestId("intro-sound-toggle")).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Escape");
    await expect.poll(() => phaseOf(page)).toBe("explore");
    await expect(page.getByTestId("intro-overlay")).toBeHidden();
    await expect(page.getByTestId("sound-toggle")).toHaveAttribute("aria-pressed", "false");
    await expect(hero).toBeVisible();

    expectNoProblems(problems);
  });

  test("landing hero: real portrait on the right, authentic stats, and project lockers open dossiers", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);

    // Branding: the public identity is Abdullah | Portfolio, never a name + number.
    await expect(page).toHaveTitle("Abdullah | Portfolio");
    const brand = page.getByTestId("brand-home");
    await expect(brand).toContainText("Abdullah");
    await expect(brand).toContainText("Portfolio");
    await expect(brand).not.toContainText("29");
    const brandCrest = brand.locator(".brand__crest");
    await expect(brandCrest).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
    await expect(brandCrest).toHaveAttribute("aria-label", "Abdullah | Portfolio crest");
    await expectImageLoaded(brandCrest);

    // Landing hero: editorial copy left, real supplied portrait large on the right.
    const hero = page.getByTestId("landing-hero");
    await expect(hero).toBeVisible();
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Abdullah");
    await expect(hero).toContainText("Player profile · Season 2026");
    await expect(hero).toContainText("AI Agents | AI & ML | Software Engineering");
    await expect(hero).toContainText(
      "I build AI agent systems, automation tools and web and mobile apps",
    );
    await expect(hero).not.toContainText(/Abdullah\s*29|A29/);
    await expect(hero).not.toContainText("Demo placeholder");
    const education = hero.getByTestId("landing-hero-education");
    await expect(education).toContainText("BS Software Engineering");
    await expect(education).toContainText("University of Engineering and Technology (UET) Taxila");
    await expect(education).toContainText("2025 to 2029");

    const stats = hero.locator(".landing-hero__stats > div");
    await expect(stats).toHaveCount(4);
    await expect(stats.nth(0)).toContainText("Main lockers");
    await expect(stats.nth(0).locator("dd")).toHaveText("06");
    await expect(stats.nth(1)).toContainText("On the bench");
    await expect(stats.nth(1).locator("dd")).toHaveText("07");
    await expect(stats.nth(2)).toContainText("Projects");
    await expect(stats.nth(2).locator("dd")).toHaveText("13");
    await expect(stats.nth(3)).toContainText("Verified honours");
    await expect(stats.nth(3).locator("dd")).toHaveText("10");

    for (const id of [
      "hero-explore-lockers",
      "hero-open-honours",
      "hero-open-table",
      "hero-open-contact",
      "hero-open-roster",
    ]) {
      await expect(hero.getByTestId(id)).toBeVisible();
    }

    const portrait = hero.getByTestId("hero-portrait");
    await expect(portrait).toBeVisible();
    const copyBox = await hero.locator(".landing-hero__copy").boundingBox();
    const portraitBox = await portrait.boundingBox();
    expect(copyBox, "hero copy should have a bounding box").not.toBeNull();
    expect(portraitBox, "hero portrait should have a bounding box").not.toBeNull();
    expect(portraitBox!.x).toBeGreaterThan(copyBox!.x + copyBox!.width * 0.75);
    expect(portraitBox!.width).toBeGreaterThan(240);
    const portraitImg = portrait.getByTestId("hero-portrait-img");
    await expect(portraitImg).toHaveAttribute("src", /abdullah-portrait\.webp/);
    await expect(portraitImg).toHaveAttribute("alt", "Portrait of Abdullah");
    await expectImageLoaded(portraitImg);
    const portraitMark = portrait.locator(".hero-portrait__badge img");
    await expect(portraitMark).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
    await expectImageLoaded(portraitMark);
    await expect(portrait).toContainText("Abdullah");
    await expect(portrait).toContainText("BS Software Engineering · UET Taxila");
    await expect(portrait).not.toContainText("29");

    // Explore the lockers from the hero CTA.
    await hero.getByTestId("hero-explore-lockers").click();
    await expectZone(page, "lockers");
    await expect(hero).toHaveCount(0);
    const rail = page.getByTestId("lockers-rail");
    await expect(rail).toBeVisible();
    await expect(rail.locator(".locker-card")).toHaveCount(6);
    for (let i = 0; i < MAIN_PROJECTS.length; i += 1) {
      await expect(page.getByTestId(`locker-card-${i}`).locator(".locker-card__title")).toHaveText(
        MAIN_PROJECTS[i],
      );
    }
    await expect(page.getByTestId("locker-card-0")).toContainText("Individual project");
    await expect(page.getByTestId("locker-card-4")).toContainText("Team project");
    await expect(rail.locator(".locker-card__num").filter({ hasText: "#" })).toHaveCount(0);
    await expect(page.getByTestId("bench-link-desktop")).toContainText("Substitutes' bench · 07");

    // Selecting a non-default locker lifts the jersey first, then reveals the dossier.
    await page.getByTestId("locker-card-1").click();
    const dialog = page.getByTestId("project-dialog");
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog).toHaveAttribute("role", "dialog");
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
    await expect(dialog.locator(".panel-head .eyebrow")).toContainText("Match file · Locker 02");
    await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");
    await expect(dialog.getByTestId("project-close")).toBeFocused();

    // Real individual dossier: no demo banners, only verified links, no placeholder rows.
    await expect(dialog.locator(".project-hero .eyebrow")).not.toContainText("#");
    await expect(dialog.getByTestId("project-ownership")).toHaveText("Individual project");
    await expect(dialog.getByTestId("project-team-credit")).toHaveCount(0);
    await expect(dialog.getByTestId("project-context")).toContainText("All Things Agentic Hackathon");
    for (const heading of ["The problem", "My contribution", ...DOSSIER_HEADINGS]) {
      await expect(
        dialog.getByRole("heading", {
          name: new RegExp(`${escapeRegex(heading)}$`),
        }),
      ).toBeVisible();
    }
    expect(await dialog.locator(".arch-step").count()).toBeGreaterThan(0);
    await expect(dialog).not.toContainText("Demo placeholder");
    const repoLink = dialog.getByRole("link", { name: /GitHub repository/ });
    await expect(repoLink).toHaveAttribute("href", "https://github.com/abdullah-innit/haggle");
    await expect(repoLink).toHaveAttribute("target", "_blank");
    await expect(dialog.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(dialog.locator(".project-links .link-missing")).toHaveCount(0);
    await expect(dialog.getByText("No public repository linked")).toHaveCount(0);
    await expect(dialog.locator(".empty-media")).toContainText(
      "No screenshots or demo video available for this project yet.",
    );

    // Modal focus trap: Tab cycles inside the dialog.
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press("Tab");
      const focusInside = await dialog.evaluate((node) => node.contains(document.activeElement));
      expect(focusInside, `focus escaped the project dialog after ${i + 1} Tab presses`).toBe(
        true,
      );
    }

    // Next / previous steps through real projects and wraps onto the bench.
    await dialog.getByTestId("project-next").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("CampusPilot AI");
    await expect(dialog.locator(".panel-head__count")).toHaveText("3/13");
    await expect(dialog.getByRole("link", { name: /Demo video/ })).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=mDfT_xYmVCA",
    );
    await dialog.getByTestId("project-prev").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
    await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");
    await dialog.getByTestId("project-prev").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("SME Credit");
    await expect(dialog.locator(".panel-head__count")).toHaveText("1/13");
    await expect(dialog.getByRole("link", { name: /Live project/ })).toHaveAttribute(
      "href",
      "https://sme-credit-2-0.vercel.app",
    );
    await dialog.getByTestId("project-prev").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("Medical Reception AI");
    await expect(dialog.locator(".panel-head__count")).toHaveText("13/13");
    await expect(dialog.locator(".panel-head .eyebrow")).toContainText("Substitutes' bench");
    await expect(dialog.getByTestId("project-ownership")).toHaveText("Team project");
    await expect(dialog.getByTestId("project-team-credit")).toContainText("Ibrahim Haroon");
    await dialog.getByTestId("project-next").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("SME Credit");
    await expect(dialog.locator(".panel-head__count")).toHaveText("1/13");
    await dialog.getByTestId("project-next").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
    await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");

    // Escape closes the dossier and returns focus to the active locker card.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(rail).toBeVisible();
    await expect(page.getByTestId("locker-card-1")).toHaveClass(/is-active/);
    await expect(page.getByTestId("locker-card-1")).toBeFocused();

    expectNoProblems(problems);
  });

  test("collaborative credits: No Cap Backend Development credit and equal three-person contribution", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);

    await page.getByTestId("hero-explore-lockers").click();
    await expectZone(page, "lockers");
    await page.getByTestId("locker-card-4").click();
    const dialog = page.getByTestId("project-dialog");
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.locator("#project-dialog-title")).toHaveText("No Cap");
    await expect(dialog.getByTestId("project-ownership")).toHaveText("Team project");
    await expect(
      dialog.getByRole("heading", { name: /Abdullah's contribution$/ }),
    ).toBeVisible();
    await expect(dialog.getByRole("heading", { name: /^My contribution$/ })).toHaveCount(0);

    const credit = dialog.getByTestId("project-team-credit");
    await expect(credit).toBeVisible();
    await expect(credit).toContainText("Team & credit");
    await expect(credit).toContainText("3-person team · equal overall contribution");
    await expect(credit).toContainText("Backend Development");
    await expect(credit).toContainText("NaSCon '26 App Dev");
    await expect(credit).not.toContainText("NUST AI Con");
    await expect(credit).toContainText("Somaan Malik, Iqrash Khan");
    await expect(credit).toContainText("Abdullah focused on Backend Development");
    await expect(credit).toContainText("React Native (Expo)");
    await expect(dialog.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/NoCapbyKY/NoCap",
    );
    await expect(dialog.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(dialog.locator(".project-links .link-missing")).toHaveCount(0);

    // Madad is individual: no shared credit block leaks onto it.
    await dialog.getByTestId("project-next").click();
    await expect(dialog.locator("#project-dialog-title")).toHaveText("Madad");
    await expect(dialog.locator(".panel-head__count")).toHaveText("6/13");
    await expect(dialog.getByTestId("project-ownership")).toHaveText("Individual project");
    await expect(dialog.getByTestId("project-team-credit")).toHaveCount(0);
    await expect(dialog.getByRole("heading", { name: /^My contribution$/ })).toBeVisible();
    await expect(dialog.getByTestId("project-context")).toContainText(
      "Code With Affaq Coding Challenge #1",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("locker-card-5")).toBeFocused();

    expectNoProblems(problems);
  });

  test("matchday table: all six interactive equipment panels work, with the CV request form", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);
    const hero = page.getByTestId("landing-hero");
    await expect(hero).toBeVisible();

    await page.getByTestId("top-nav-table").click();
    await expectZone(page, "table");
    await expect(hero).toHaveCount(0);
    const panel = page.getByTestId("table-panel");
    await expect(panel).toBeVisible();
    await expect(panel.locator("#table-panel-title")).toHaveText("Tactical Board");
    await expect(panel.getByTestId("table-close")).toBeFocused();

    // Tactical board: 11 magnets, filters and related projects.
    await expect(panel.locator(".magnet")).toHaveCount(11);
    await panel.getByRole("button", { name: /Python.*Midfield skill/ }).click();
    const pythonCard = panel.locator('.detail-card[aria-label="Selected skill: Python"]');
    await expect(pythonCard).toBeVisible();
    await expect(pythonCard).toContainText("Haggle");
    await expect(pythonCard.locator(".related-btn").filter({ hasText: "Haggle" })).toBeVisible();
    await panel.getByRole("button", { name: /^DEFENCE/ }).click();
    await expect(panel.locator(".skill-row")).toHaveCount(4);
    await panel.getByRole("button", { name: /^ATTACK/ }).click();
    await expect(panel.locator(".skill-row")).toHaveCount(3);
    await panel.getByRole("button", { name: /^GK 1$/ }).click();
    await expect(panel.locator(".skill-row")).toHaveCount(1);

    // Fuel crate: six language bottles with linked projects.
    await panel.getByRole("button", { name: /^Fuel Crate/ }).click();
    await expect(panel.locator("#table-panel-title")).toHaveText("Fuel Crate");
    await expect(panel.locator(".bottle-btn")).toHaveCount(6);
    await panel.getByRole("button", { name: /^Java fuel bottle/ }).click();
    const javaCard = panel.locator('.detail-card[aria-label="Selected language: Java"]');
    await expect(javaCard).toBeVisible();
    await expect(javaCard).toContainText("FocusFlow");
    await panel.getByRole("button", { name: /^Python fuel bottle/ }).click();
    await expect(
      panel.locator('.detail-card[aria-label="Selected language: Python"]'),
    ).toContainText("Haggle");

    // Coach's clipboard: verified education, the confirmed coursework subjects,
    // the two confirmed leadership roles, and the CV request form.
    await panel.getByRole("button", { name: /^Coach's Clipboard/ }).click();
    await expect(panel.locator("#table-panel-title")).toHaveText("Coach's Clipboard");
    await expect(panel.getByRole("heading", { name: /Education$/ })).toBeVisible();
    await expect(panel.locator(".edu-card")).toHaveCount(1);
    await expect(panel.locator(".edu-card")).toContainText("BS Software Engineering");
    await expect(panel.locator(".edu-card")).toContainText(
      "University of Engineering and Technology (UET) Taxila",
    );
    await expect(panel.locator(".edu-card")).toContainText("2025 to 2029");
    await expect(panel.locator(".edu-card")).toContainText("Currently in 3rd semester.");
    const coursework = panel.locator('section[aria-labelledby="clipboard-coursework-heading"]');
    await expect(coursework.locator(".tag")).toHaveCount(3);
    await expect(coursework.locator(".tag")).toHaveText([
      "Object Oriented Programming",
      "Software Engineering Fundamentals",
      "Discrete Structures",
    ]);
    await expect(coursework).not.toContainText("Coursework details are not listed here yet");
    // Only subject names are published from the grade sheet, never grades, GPA or registration data.
    await expect(coursework).not.toContainText(/CGPA|SGPA|3\.23|3\.30|2025-UET/i);
    const leadership = panel.locator(
      'section[aria-labelledby="clipboard-leadership-heading"]',
    );
    await expect(leadership.locator("li")).toHaveCount(2);
    await expect(leadership).toContainText("House Captain in 9th grade");
    await expect(leadership).toContainText(
      "Class Representative (CR) of the class, multiple times",
    );
    await expect(panel).not.toContainText("No leadership or service roles are published here yet.");
    const cvCard = panel.locator(".cv-card");
    await expect(cvCard.locator(".eyebrow")).toContainText("CV · Request");
    await expect(cvCard.locator("h4")).toHaveText("Shared on request");
    await expect(cvCard).toContainText(
      "Shared on request. Enter your email and Abdullah will send the verified CV to you.",
    );
    await expect(cvCard.getByTestId("cv-locked")).toBeVisible();
    await expect(cvCard.getByTestId("cv-locked")).toContainText("Request");
    await expect(cvCard.getByTestId("cv-request-email")).toBeVisible();
    await expect(cvCard.getByTestId("cv-request")).toBeVisible();
    await expect(cvCard.getByTestId("cv-request")).toContainText("Request");
    await expect(cvCard).not.toContainText("Not published");
    // Empty submission is caught client-side; the form stays retryable and sends nothing.
    await cvCard.getByTestId("cv-request").click();
    const cvStatus = cvCard.getByTestId("cv-request-status");
    await expect(cvStatus).toHaveAttribute("data-kind", "error");
    await expect(cvStatus).toContainText("Please enter your email address.");
    await expect(cvCard.getByTestId("cv-request")).toBeEnabled();
    await expect(cvCard.getByTestId("cv-request")).toContainText("Request");
    await expect(panel.getByTestId("cv-download")).toHaveCount(0);
    await expect(panel.locator('a[href*="documents"]')).toHaveCount(0);
    const missingPdf = await page.request.get("/documents/abdullah-cv-placeholder.pdf");
    expect(missingPdf.status()).toBe(404);

    // Boots / tools.
    await panel.getByRole("button", { name: /^Match Boots/ }).click();
    await expect(panel.locator("#table-panel-title")).toHaveText("Match Boots");
    await expect(panel.locator(".tool-chip")).toHaveCount(7);
    await panel.getByRole("button", { name: /Ollama/ }).click();
    const ollamaCard = panel.locator('.detail-card[aria-label="Selected tool: Ollama"]');
    await expect(ollamaCard).toBeVisible();
    await expect(ollamaCard).toContainText("qwen3.5:4b");

    // Shin guards & tape / engineering disciplines.
    await panel.getByRole("button", { name: /^Shin Guards & Tape/ }).click();
    await expect(panel.locator("#table-panel-title")).toHaveText("Shin Guards & Tape");
    await expect(panel.locator(".discipline-btn")).toHaveCount(6);
    await panel.getByRole("button", { name: /Benchmarking/ }).click();
    await expect(
      panel.locator('.detail-card[aria-label="Selected discipline: Benchmarking"]'),
    ).toBeVisible();

    // Match ball / four room atmospheres.
    await panel.getByRole("button", { name: /^Match Ball/ }).click();
    await expect(panel.locator("#table-panel-title")).toHaveText("Match Ball");
    await expect(panel.locator(".atmo-card")).toHaveCount(4);
    await panel.getByRole("button", { name: /Golden Hour/ }).click();
    await expect(panel.getByRole("button", { name: /Golden Hour/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      panel.locator("p.fine-print").filter({ hasText: "Active atmosphere:" }),
    ).toContainText("Golden Hour");
    await panel.getByRole("button", { name: /Electric Midnight/ }).click();
    await expect(panel.getByRole("button", { name: /Electric Midnight/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      panel.locator("p.fine-print").filter({ hasText: "Active atmosphere:" }),
    ).toContainText("Electric Midnight");

    // Escape closes the table panel, restores focus to the nav trigger and
    // brings the landing hero back in the home zone.
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expectZone(page, "home");
    await expect(page.getByTestId("top-nav-table")).toBeFocused();
    await expect(hero).toBeVisible();

    expectNoProblems(problems);
  });

  test("honours broadcast: ten verified milestones, truthful counters and category filters", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);

    await page.getByTestId("top-nav-honours").click();
    await expectZone(page, "achievements");
    const panel = page.getByTestId("achievements-panel");
    await expect(panel).toBeVisible();
    await expect(panel.locator("#achievements-panel-title")).toHaveText("Honours and journey");
    await expect(panel.getByTestId("achievements-close")).toBeFocused();
    await expect(panel.getByText("10 verified")).toBeVisible();

    // Counters are derived strictly from verified entries: 10 honours, 6 events, 4 categories.
    await expect(panel.getByTestId("honours-stat-verified")).toHaveText("10");
    await expect(panel.getByTestId("honours-stat-events")).toHaveText("06");
    await expect(panel.getByTestId("honours-stat-categories")).toHaveText("04");
    await expect(panel.locator(".honour-card")).toHaveCount(10);
    await expect(panel.locator(".honour-card.is-placeholder")).toHaveCount(0);
    await expect(panel.locator(".honour-card .verified-pill")).toHaveCount(10);
    await expect(panel).not.toContainText("awaiting verified entry");
    await expect(panel.getByTestId("honours-filter-All")).toHaveAttribute("aria-pressed", "true");

    // Filter chips: exactly seven options in order, including Leadership.
    const filterIds = [
      "All",
      "Hackathons",
      "Competitions",
      "Certifications",
      "Leadership",
      "Events",
      "Research",
    ];
    await expect(panel.locator(".filter-chip")).toHaveCount(filterIds.length);
    expect(
      await panel
        .locator(".filter-chip")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-testid"))),
    ).toEqual(filterIds.map((id) => `honours-filter-${id}`));
    for (const id of filterIds) {
      await expect(panel.getByTestId(`honours-filter-${id}`)).toHaveText(
        new RegExp(`^${id}\\s+\\d+$`),
      );
    }
    await expect(panel.getByTestId("honours-filter-Hackathons")).toContainText("0");
    await expect(panel.getByTestId("honours-filter-Research")).toContainText("0");
    await expect(panel.getByTestId("honours-filter-Leadership")).toContainText("2");

    // Competitions: the Code With Affaq result.
    await panel.getByTestId("honours-filter-Competitions").click();
    await expect(panel.locator(".honour-card")).toHaveCount(1);
    const competitionCard = panel.getByTestId("honour-card-code-with-affaq-2026");
    await expect(competitionCard).toBeVisible();
    await expect(competitionCard).toContainText("Competitions");
    await expect(competitionCard).toContainText(
      "Code With Affaq Coding Challenge #1, 10th place",
    );
    await expect(competitionCard).toContainText("16 Sept 2026");

    // Certifications: the JPMorgan Chase Forage job simulation (not a full-time role).
    await panel.getByTestId("honours-filter-Certifications").click();
    await expect(panel.locator(".honour-card")).toHaveCount(1);
    const certCard = panel.getByTestId("honour-card-jpmorgan-forage-se-2026");
    await expect(certCard).toBeVisible();
    await expect(certCard).toContainText("Certifications");
    await expect(certCard).toContainText(
      "JPMorgan Chase Forage Software Engineering Job Simulation",
    );
    await expect(certCard).toContainText("Forage");
    await expect(certCard).toContainText("28 July 2026");
    await expect(certCard).toContainText(
      "Completed the software engineering job simulation. This is a virtual job simulation, not a full-time role.",
    );

    // Events & hackathons: six entries.
    await panel.getByTestId("honours-filter-Events").click();
    await expect(panel.locator(".honour-card")).toHaveCount(6);
    for (const id of [
      "ymf-bilt-2026",
      "build-with-fastn-2026",
      "ai-con-26-nust",
      "nascon-26-fast",
      "google-all-things-agentic-2026",
      "caspian-15-day-2026",
    ]) {
      await expect(panel.getByTestId(`honour-card-${id}`)).toBeVisible();
    }
    const buildFastnCard = panel.getByTestId("honour-card-build-with-fastn-2026");
    await expect(buildFastnCard).toContainText('"Build with FASTn" by MLSA');
    await expect(buildFastnCard).toContainText("19 Sept 2026");
    await expect(buildFastnCard).toContainText("SEECS, NUST Islamabad");
    await expect(panel.getByTestId("honour-card-nascon-26-fast")).toContainText(
      "NaSCon '26 App Dev",
    );
    await expect(panel.getByTestId("honour-card-nascon-26-fast")).toContainText(
      "16 to 18 Oct 2026",
    );
    await expect(panel.getByTestId("honour-card-google-all-things-agentic-2026")).toContainText(
      "4 to 31 Aug 2026",
    );
    await expect(panel.getByTestId("honour-card-ai-con-26-nust")).toContainText("2026");
    await expect(panel.getByTestId("honour-card-caspian-15-day-2026")).toContainText("2026");

    // Leadership: two verified roles with School as the organisation.
    await panel.getByTestId("honours-filter-Leadership").click();
    await expect(panel.locator(".honour-card")).toHaveCount(2);
    const captainCard = panel.getByTestId("honour-card-house-captain-grade-9");
    await expect(captainCard).toBeVisible();
    await expect(captainCard).toContainText("Leadership");
    await expect(captainCard).toContainText("House Captain, Grade 9");
    await expect(captainCard).toContainText("Grade 9");
    await expect(captainCard).toContainText("School");
    await expect(captainCard).toContainText("Served as House Captain in ninth grade.");
    const crCard = panel.getByTestId("honour-card-class-representative");
    await expect(crCard).toBeVisible();
    await expect(crCard).toContainText("Leadership");
    await expect(crCard).toContainText("Class Representative (CR)");
    await expect(crCard).toContainText("Multiple times");
    await expect(crCard).toContainText("Served as Class Representative (CR)");

    // Hackathons and Research filters remain with zero verified entries.
    await panel.getByTestId("honours-filter-Hackathons").click();
    await expect(panel.locator(".honour-card")).toHaveCount(0);
    await expect(panel.locator(".honours-empty")).toContainText(
      "No verified entry in this category yet.",
    );
    await panel.getByTestId("honours-filter-Research").click();
    await expect(panel.locator(".honour-card")).toHaveCount(0);
    await expect(panel.locator(".honours-empty")).toBeVisible();

    await panel.getByTestId("honours-filter-All").click();
    await expect(panel.locator(".honour-card")).toHaveCount(10);

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expectZone(page, "home");
    await expect(page.getByTestId("top-nav-honours")).toBeFocused();

    expectNoProblems(problems);
  });

  test("tunnel walk can be skipped or completed, then the public links and CV request work", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);

    // Start the tunnel walk and cancel it with Escape.
    await page.getByTestId("top-nav-contact").click();
    await expect(page.getByTestId("tunnel-transit")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("tunnel-transit")).toBeHidden();
    await expect(page.getByTestId("contact-overlay")).toHaveCount(0);
    await expectZone(page, "home");

    // Walk the tunnel for real: the contact overlay appears when the player exits.
    await page.getByTestId("top-nav-contact").click();
    const overlay = page.getByTestId("contact-overlay");
    await expect(overlay).toBeVisible({ timeout: 20_000 });
    await expect(overlay).toHaveAttribute("role", "dialog");
    await expect(overlay).toHaveAttribute("aria-modal", "false");
    await expect(overlay.getByTestId("contact-close")).toBeFocused();
    await expect(overlay).toContainText("Player tunnel exit");
    await expect(overlay).toContainText("Abdullah | Portfolio");

    const roleCrest = overlay.locator(".contact-role__crest");
    await expect(roleCrest).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
    await expectImageLoaded(roleCrest);

    // Public contact links: Email, LinkedIn and GitHub are direct links. There is no
    // location row, no request UI on non-CV channels and no private-info note.
    await expect(overlay.locator(".channel")).toHaveCount(3);
    const emailRow = overlay.getByTestId("contact-channel-email");
    await expect(emailRow).toHaveAttribute("data-state", "available");
    await expect(emailRow).toHaveAttribute("href", "mailto:abdullahop31@gmail.com");
    await expect(emailRow).not.toHaveAttribute("target", "_blank");
    await expect(emailRow).toContainText("Email");
    await expect(emailRow).toContainText("abdullahop31@gmail.com");
    await expect(emailRow).toContainText("Write");
    const linkedinRow = overlay.getByTestId("contact-channel-linkedin");
    await expect(linkedinRow).toHaveAttribute("data-state", "available");
    await expect(linkedinRow).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/abdullah-saif-138b09247/",
    );
    await expect(linkedinRow).toHaveAttribute("target", "_blank");
    await expect(linkedinRow).toHaveAttribute("rel", "noopener noreferrer");
    await expect(linkedinRow).toContainText("LinkedIn");
    await expect(linkedinRow).toContainText("Open");
    const githubRow = overlay.getByTestId("contact-channel-github");
    await expect(githubRow).toHaveAttribute("data-state", "available");
    await expect(githubRow).toHaveAttribute("href", "https://github.com/abdullah-innit");
    await expect(githubRow).toHaveAttribute("target", "_blank");
    await expect(githubRow).toHaveAttribute("rel", "noopener noreferrer");
    await expect(githubRow).toContainText("GitHub");
    await expect(githubRow).toContainText("Open");
    await expect(overlay.getByTestId("contact-channel-location")).toHaveCount(0);
    for (const channel of ["email", "linkedin", "github", "location"]) {
      await expect(overlay.getByTestId(`contact-channel-${channel}-request`)).toHaveCount(0);
    }
    await expect(overlay.getByTestId("request-note")).toHaveCount(0);
    await expect(overlay).not.toContainText("Private");

    // The CV stays locked behind "Shared on request" with an email form; no fake download.
    const cv = overlay.getByTestId("contact-cv");
    await expect(cv).toBeVisible();
    expect(await cv.evaluate((node) => node.tagName)).toBe("DIV");
    expect(await cv.getAttribute("href")).toBeNull();
    await expect(cv.locator(".eyebrow")).toContainText("CV · Request");
    await expect(cv.locator("h4")).toHaveText("Shared on request");
    await expect(cv).toContainText("Enter your email and Abdullah will send you the verified CV.");
    await expect(cv).not.toContainText("Not published");
    const cvEmail = cv.getByTestId("contact-cv-request-email");
    const cvRequest = cv.getByTestId("contact-cv-request");
    const cvStatus = cv.getByTestId("contact-cv-request-status");
    await expect(cvEmail).toBeVisible();
    await expect(cvRequest).toBeVisible();
    await expect(cvRequest).toContainText("Request");
    await expect(overlay.getByRole("link", { name: /Download CV/ })).toHaveCount(0);

    // CV request: client-side validation first, then a clean generic failure because this
    // local deployment has no delivery key configured (the deliberate 503 is filtered below).
    await cvRequest.click();
    await expect(cvStatus).toHaveAttribute("data-kind", "error");
    await expect(cvStatus).toContainText("Please enter your email address.");
    await expect(cvRequest).toBeEnabled();
    await cvEmail.fill("cv.visitor@example.test");
    await cvRequest.click();
    await expect(cvStatus).toHaveAttribute("data-kind", "error");
    await expect(cvStatus).toHaveText(
      "Your CV request could not be sent right now. Please try again in a moment.",
    );
    await expect(cvStatus).not.toContainText(/configured|environment|RESEND/i);
    await expect(cvRequest).toBeEnabled();
    await expect(cvRequest).toHaveAttribute("data-state", "error");
    await expect(cvRequest).toContainText("Request");

    // The message form is completely removed. The contact overlay only contains the
    // public links and the CV request form (the single form with a single text field).
    await expect(overlay.getByTestId("contact-form")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-submit")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-copy")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-name")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-message")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(overlay.locator(".contact-card")).toHaveCount(0);
    await expect(overlay.locator("form")).toHaveCount(1);
    await expect(overlay.getByRole("textbox")).toHaveCount(1);
    await expect(
      overlay.getByRole("button", { name: /Send message|Copy message|Open in email app/i }),
    ).toHaveCount(0);
    await expect(overlay).not.toContainText(/Send message|Copy message|Direct message/i);
    await expect(
      overlay.getByText(/Email delivery is not configured|Sending unavailable/i),
    ).toHaveCount(0);

    // Escape closes the overlay, returns focus to the nav trigger and restores the hero.
    await page.keyboard.press("Escape");
    await expect(overlay).toBeHidden();
    await expectZone(page, "home");
    await expect(page.getByTestId("top-nav-contact")).toBeFocused();
    await expect(page.getByTestId("landing-hero")).toBeVisible();

    // The only console error allowed in this test is the deliberate 503 from the
    // unconfigured CV request above.
    const unexpected = problems.filter(
      (problem) =>
        !/Failed to load resource: the server responded with a status of 503/.test(problem),
    );
    expectNoProblems(unexpected);
  });

  test("Quick Roster: all 13 projects, team credits, roving tabs, project picker and focus trap", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await openRoom(page);

    const trigger = page.getByTestId("open-roster");
    await trigger.click();
    const roster = page.getByTestId("quick-roster");
    await expect(roster).toBeVisible();
    await expect(roster).toHaveAttribute("role", "dialog");
    await expect(roster).toHaveAttribute("aria-modal", "true");
    await expect(roster.getByTestId("roster-close")).toBeFocused();
    await expect(roster.getByRole("tablist", { name: "Quick Roster sections" })).toBeVisible();

    // All 13 projects (6 lockers + 7 on the bench), with accurate ownership tags.
    await expect(roster.locator(".roster-project-btn")).toHaveCount(13);
    await expect(roster.locator(".roster-project-btn__tag--team")).toHaveCount(3);
    await expect(roster.locator(".roster-project-btn__tag--individual")).toHaveCount(10);
    await expect(roster.getByTestId("roster-project-no-cap")).toContainText("Team");
    await expect(roster.getByTestId("roster-project-promise-keeper")).toContainText("Team");
    await expect(roster.getByTestId("roster-project-medical-reception-ai")).toContainText("Team");
    await expect(roster.getByTestId("roster-project-sme-credit")).toContainText("Solo");
    await expect(roster.locator(".roster-projects__detail .project-hero .eyebrow")).not.toContainText(
      "#",
    );
    await expect(roster.locator(".roster-project-btn.is-active")).toContainText("SME Credit");
    await expect(roster.locator(".roster-projects__detail .project-hero__title")).toHaveText(
      "SME Credit",
    );
    await expect(roster.locator(".roster-projects__detail")).toContainText(
      "AI CON'26, NUST (Build With AI · Financial Operations track)",
    );
    await expect(roster.locator(".roster-projects__detail")).not.toContainText("Demo placeholder");

    // Project picker and next / previous step through the full roster.
    await roster.getByTestId("roster-project-next").click();
    await expect(roster.locator(".roster-projects__detail .project-hero__title")).toHaveText(
      "Haggle",
    );
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("Locker 02");
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("2/13");

    // No Cap: collaborative, three-person team, Backend Development credit.
    await roster.getByTestId("roster-project-no-cap").click();
    await expect(roster.locator(".roster-projects__detail .project-hero__title")).toHaveText(
      "No Cap",
    );
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("Locker 05");
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("5/13");
    const noCapCredit = roster.locator(".roster-projects__detail").getByTestId(
      "project-team-credit",
    );
    await expect(noCapCredit).toBeVisible();
    await expect(noCapCredit).toContainText("3-person team · equal overall contribution");
    await expect(noCapCredit).toContainText("Backend Development");
    await expect(noCapCredit).toContainText("NaSCon '26 App Dev");
    await expect(noCapCredit).not.toContainText("NUST AI Con");
    await expect(noCapCredit).toContainText("Somaan Malik, Iqrash Khan");

    // Medical Reception AI: bench team project; third teammate is not disclosed and
    // every feature worked except the live call.
    await roster.getByTestId("roster-project-medical-reception-ai").click();
    const medTitle = roster.locator(".roster-projects__detail .project-hero__title");
    await expect(medTitle).toHaveText("Medical Reception AI");
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("Substitutes' bench");
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("13/13");
    const medDetail = roster.locator(".roster-projects__detail");
    await expect(medDetail.getByTestId("project-ownership")).toHaveText("Team project");
    const medCredit = medDetail.getByTestId("project-team-credit");
    await expect(medCredit).toContainText("3-person team · equal overall contribution");
    await expect(medCredit).toContainText("YMF × Bilt.me Mobile App Hackathon");
    await expect(medCredit).toContainText("BILT · BuildBILT");
    await expect(medCredit).toContainText("Ibrahim Haroon");
    await expect(medCredit).not.toContainText("third teammate");
    await expect(medCredit).not.toContainText("still to be confirmed");
    await expect(medDetail).toContainText(
      "All other features were working, and only the live call was missing",
    );
    await expect(medDetail).not.toContainText(/explores/i);
    await expect(medDetail.getByRole("link", { name: /Live project/ })).toHaveAttribute(
      "href",
      "https://c52304e7-05fb-4a2e-8eae-e3479204b2c5.web.bilt.me/",
    );
    await expect(medDetail.getByText("No public repository linked")).toBeVisible();

    // Promise Keeper: team project with Ibrahim Haroon at "Build with FASTn" by MLSA;
    // no public link, no invented role split and no equal-contribution claim.
    await roster.getByTestId("roster-project-promise-keeper").click();
    await expect(medTitle).toHaveText("Promise Keeper");
    const pkDetail = roster.locator(".roster-projects__detail");
    await expect(pkDetail.getByTestId("project-ownership")).toHaveText("Team project");
    const pkCredit = pkDetail.getByTestId("project-team-credit");
    await expect(pkCredit).toBeVisible();
    await expect(pkCredit).toContainText("Ibrahim Haroon");
    await expect(pkCredit).toContainText('"Build with FASTn" by MLSA');
    await expect(pkCredit).not.toContainText("equal overall contribution");
    await expect(pkCredit).not.toContainText("person team");
    await expect(pkCredit).toContainText("test results are as reported in the supplied project notes");
    await expect(pkDetail.getByText("No public repository linked")).toBeVisible();
    await expect(pkDetail.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(pkDetail.locator(".project-links .link-missing")).toHaveCount(1);
    await expect(pkDetail.getByTestId("project-context")).toContainText("test results are as reported");
    await expect(pkDetail.getByTestId("project-context")).toContainText("Stripe runs in test mode");

    await roster.getByTestId("roster-project-sme-credit").click();
    await expect(medTitle).toHaveText("SME Credit");
    await expect(roster.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/abdullah-innit/SME-Credit",
    );

    // Focus trap: Shift+Tab from the first control wraps to the last, Tab wraps back.
    await roster.getByTestId("roster-sound").focus();
    await page.keyboard.press("Shift+Tab");
    const wrappedToLast = await roster.evaluate(
      (node) =>
        node.contains(document.activeElement) &&
        document.activeElement !== node.querySelector("[data-testid='roster-sound']"),
    );
    expect(wrappedToLast, "Shift+Tab should wrap focus to the last control inside Quick Roster").toBe(
      true,
    );
    await page.keyboard.press("Tab");
    await expect(roster.getByTestId("roster-sound")).toBeFocused();

    // Roving tabindex: arrow / Home / End keys move focus and selection together.
    await roster.getByTestId("roster-tab-projects").focus();
    await page.keyboard.press("ArrowRight");
    await expect(roster.getByTestId("roster-tab-table")).toBeFocused();
    await expect(roster.getByTestId("roster-tab-table")).toHaveAttribute("aria-selected", "true");
    await expect(roster.getByTestId("roster-tab-projects")).toHaveAttribute("tabindex", "-1");
    await expect(roster.locator("#roster-panel-table")).toBeVisible();
    await expect(roster.locator("#roster-panel-table")).toContainText("Tactical Board");

    await page.keyboard.press("End");
    await expect(roster.getByTestId("roster-tab-contact")).toBeFocused();
    await expect(roster.getByTestId("roster-tab-contact")).toHaveAttribute("aria-selected", "true");
    const rosterContact = roster.locator("#roster-panel-contact");
    await expect(rosterContact).toBeVisible();
    await expect(roster.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(roster.getByTestId("contact-form")).toHaveCount(0);
    await expect(roster.getByTestId("contact-submit")).toHaveCount(0);
    await expect(roster.getByTestId("contact-copy")).toHaveCount(0);
    await expect(roster.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(roster.getByTestId("contact-name")).toHaveCount(0);
    await expect(rosterContact.locator(".contact-card")).toHaveCount(0);
    // Only the CV request form (one form, one text field) is present in the Contact tab.
    await expect(rosterContact.locator("form")).toHaveCount(1);
    await expect(rosterContact.getByRole("textbox")).toHaveCount(1);
    await expect(rosterContact.locator(".channel[href]")).toHaveCount(3);
    await expect(rosterContact.getByTestId("contact-channel-email")).toHaveAttribute(
      "href",
      "mailto:abdullahop31@gmail.com",
    );
    await expect(rosterContact.getByTestId("contact-channel-linkedin")).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/abdullah-saif-138b09247/",
    );
    await expect(rosterContact.getByTestId("contact-channel-github")).toHaveAttribute(
      "href",
      "https://github.com/abdullah-innit",
    );
    await expect(rosterContact.getByTestId("contact-channel-location")).toHaveCount(0);
    const rosterCv = rosterContact.getByTestId("contact-cv");
    await expect(rosterCv.locator(".eyebrow")).toContainText("CV · Request");
    await expect(rosterCv.locator("h4")).toHaveText("Shared on request");
    await expect(rosterCv).toContainText(
      "Enter your email and Abdullah will send you the verified CV.",
    );
    await expect(rosterCv).not.toContainText("Not published");
    await expect(roster.getByTestId("contact-cv-request-email")).toBeVisible();
    await expect(roster.getByTestId("contact-cv-request")).toBeVisible();
    await expect(roster.getByTestId("contact-cv-request")).toContainText("Request");

    await page.keyboard.press("Home");
    await expect(roster.getByTestId("roster-tab-projects")).toBeFocused();
    await expect(roster.locator("#roster-panel-projects")).toBeVisible();

    // The 2D table is fully interactive inside Quick Roster too.
    await roster.getByTestId("roster-tab-table").click();
    await roster.getByRole("button", { name: /^Fuel Crate/ }).click();
    await expect(roster.locator(".bottle-btn")).toHaveCount(6);
    await roster.getByRole("button", { name: /^Python fuel bottle/ }).click();
    await expect(
      roster.locator('.detail-card[aria-label="Selected language: Python"]'),
    ).toContainText("Haggle");

    // Honours tab reuses the verified broadcast counters.
    await roster.getByTestId("roster-tab-honours").click();
    await expect(roster.getByTestId("honours-stat-verified")).toHaveText("10");
    await expect(roster.getByTestId("honours-stat-events")).toHaveText("06");
    await expect(roster.getByTestId("honours-stat-categories")).toHaveText("04");
    await expect(roster.locator(".honour-card")).toHaveCount(10);
    await expect(roster.locator(".honour-card.is-placeholder")).toHaveCount(0);

    // Contact tab mirrors the public links and CV request; the message form is gone.
    await roster.getByTestId("roster-tab-contact").click();
    await expect(roster.getByTestId("contact-submit")).toHaveCount(0);
    await expect(roster.getByTestId("contact-form")).toHaveCount(0);
    await expect(roster.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(roster.locator("#roster-panel-contact form")).toHaveCount(1);
    await expect(roster.locator("#roster-panel-contact .channel[href]")).toHaveCount(3);

    // Escape closes and restores focus to the opener.
    await page.keyboard.press("Escape");
    await expect(roster).toBeHidden();
    await expect(trigger).toBeFocused();

    expectNoProblems(problems);
  });
});

test.describe("desktop resilience", () => {
  test("default quality tier boots the 3D room, shows the real hero and skips to exploration", async ({
    page,
  }, testInfo) => {
    const problems = trackProblems(page);
    const started = Date.now();

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () => {
        const phase = document
          .querySelector("[data-testid='experience']")
          ?.getAttribute("data-phase");
        return phase === "intro" || phase === "explore";
      },
      undefined,
      { timeout: 90_000 },
    );
    if ((await phaseOf(page)) === "intro") {
      await page.getByTestId("intro-skip").click();
    }
    await expect.poll(() => phaseOf(page)).toBe("explore");
    await expect(page.locator("canvas")).toBeVisible();
    await expect(page.getByTestId("experience")).toHaveAttribute(
      "data-quality",
      /^(high|medium|low)$/,
    );
    const hero = page.getByTestId("landing-hero");
    await expect(hero).toBeVisible();
    await expectImageLoaded(hero.getByTestId("hero-portrait-img"));
    await expect(hero.getByTestId("hero-explore-lockers")).toBeVisible();
    await expect(page.getByTestId("demo-chip")).toHaveCount(0);
    await attachScreenshot(page, testInfo, "default-quality-home");

    // A quick interaction to prove the default-tier room is interactive.
    await hero.getByTestId("hero-explore-lockers").click();
    await expectZone(page, "lockers");
    await expect(page.getByTestId("lockers-rail")).toBeVisible();
    await expect(page.getByTestId("lockers-rail").locator(".locker-card")).toHaveCount(6);
    await attachScreenshot(page, testInfo, "default-quality-lockers");
    expect(Date.now() - started).toBeGreaterThan(0);

    expectNoProblems(problems);
  });

  test("WebGL context loss shows the recovery UI and can switch to the accessible view", async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() !== "error" && message.type() !== "warning") return;
      const text = message.text();
      // Losing the context on purpose legitimately produces browser/Three notices.
      if (
        /CONTEXT_LOST_WEBGL|context lost|lost context|THREE\.WebGLRenderer: Context Lost|WEBGL_lose_context extension not supported/i.test(
          text,
        )
      ) {
        return;
      }
      if (/THREE\.Clock|PCFSoftShadowMap|GL Driver Message|GPU stall due to ReadPixels/.test(text)) {
        return;
      }
      problems.push(`[console.${message.type()}] ${text}`);
    });
    page.on("pageerror", (error) => {
      if (/context lost/i.test(error.message)) return;
      problems.push(`[pageerror] ${error.message}`);
    });

    await openRoom(page);
    await expect(page.locator("canvas")).toBeVisible();

    const lost = await page.evaluate(() => {
      const canvas = document.querySelector("canvas");
      const gl = canvas?.getContext("webgl2") as WebGL2RenderingContext | null;
      const extension = gl?.getExtension("WEBGL_lose_context");
      if (!extension) return false;
      extension.loseContext();
      return true;
    });
    test.skip(!lost, "WEBGL_lose_context is not available in this browser");

    const host = page.locator(".scene-canvas-host");
    await expect(host).toHaveAttribute("data-context-lost", "true");
    const alert = page.locator(".context-lost");
    await expect(alert).toBeVisible();
    await expect(alert).toHaveAttribute("role", "alert");
    await expect(alert).toContainText("lost its WebGL context");
    await expect(alert.getByRole("button", { name: "Reload room" })).toBeVisible();

    await alert.getByRole("button", { name: "Use accessible view" }).click();
    const fallback = page.getByTestId("fallback-root");
    await expect(fallback).toBeVisible();
    await expect(fallback.locator("#fallback-title")).toContainText("Abdullah");
    await expect(fallback.locator("[data-testid^='fallback-project-']")).toHaveCount(13);
    await expectImageLoaded(fallback.locator(".fallback__foot-logo"));

    expectNoProblems(problems);
  });
});
