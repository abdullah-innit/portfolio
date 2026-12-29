import { test, expect } from "@playwright/test";
import {
  auditTouchTargets,
  expectImageLoaded,
  expectNoHorizontalOverflow,
  expectNoProblems,
  trackProblems,
} from "./helpers";

const ALL_PROJECT_IDS = [
  "sme-credit",
  "haggle",
  "campuspilot-ai",
  "channel-wingman",
  "no-cap",
  "madad",
  "team-pulse",
  "raah-e-iftar",
  "vlm-microscopy-eval",
  "focusflow",
  "activity-recommender",
  "promise-keeper",
  "medical-reception-ai",
] as const;

test.describe("non-WebGL fallback (desktop 1440x900)", () => {
  test("?fallback=1 serves the complete accessible portfolio: hero, 13 projects, table, honours, contact", async ({
    page,
  }) => {
    const problems = trackProblems(page);

    await page.goto("/?fallback=1", { waitUntil: "domcontentloaded" });
    const root = page.getByTestId("fallback-root");
    await expect(root).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("canvas")).toHaveCount(0);

    // Branding: the public identity is Abdullah | Portfolio, never a name + number.
    await expect(page).toHaveTitle("Abdullah | Portfolio");
    const brand = root.locator(".fallback__top .brand");
    await expect(brand.locator(".brand__name")).toHaveText("Abdullah");
    await expect(brand.locator(".brand__sub")).toHaveText("Portfolio");
    const crest = brand.locator(".brand__crest");
    await expect(crest).toHaveAttribute("aria-label", "Abdullah | Portfolio crest");
    await expect(crest).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
    await expectImageLoaded(crest);
    await expect(root.locator(".fallback__foot-brand")).toContainText("Abdullah | Portfolio");
    const footerLogo = root.locator(".fallback__foot-logo");
    await expect(footerLogo).toHaveAttribute("src", /\/media\/abdullah-logo\.png/);
    await expectImageLoaded(footerLogo);
    await expect(root.locator(".fallback-chip")).toContainText("Accessible view · WebGL off");
    await expect(page.locator("#fallback-title")).toHaveText("Abdullah");
    const fallbackText = await root.innerText();
    expect(fallbackText).not.toMatch(/A29|abdullah\s*29|Abdullah\s*29/);
    expect(fallbackText).not.toContain("Demo placeholder");

    // Hero: real portrait on the right of the editorial copy, authentic stats.
    const hero = root.locator(".fallback-hero");
    await expect(hero.locator(".eyebrow")).toContainText("Portfolio");
    await expect(hero.locator(".fallback-hero__headline")).toHaveText(
      "AI Agents | AI & ML | Software Engineering",
    );
    await expect(hero.locator(".fallback-hero__bio")).toContainText(
      "I'm Abdullah. I study Software Engineering at UET Taxila",
    );
    await expect(root.getByRole("link", { name: /Try 3D room/ })).toHaveAttribute("href", "/");
    await expect(hero.getByRole("link", { name: /Explore the projects/ })).toHaveAttribute(
      "href",
      "#projects",
    );
    await expect(hero.getByRole("link", { name: /Get in touch/ })).toHaveAttribute("href", "#contact");
    await expect(hero.locator(".demo-banner")).toHaveCount(0);

    const stats = hero.locator(".fallback-hero__stats > div");
    await expect(stats).toHaveCount(4);
    await expect(stats.nth(0).locator("strong")).toHaveText("13");
    await expect(stats.nth(0)).toContainText("Projects");
    await expect(stats.nth(1).locator("strong")).toHaveText("06");
    await expect(stats.nth(1)).toContainText("Main lockers");
    await expect(stats.nth(2).locator("strong")).toHaveText("07");
    await expect(stats.nth(2)).toContainText("On the bench");
    await expect(stats.nth(3).locator("strong")).toHaveText("10");
    await expect(stats.nth(3)).toContainText("Verified honours");

    const heroCopy = hero.locator(".fallback-hero__copy");
    const heroPortrait = hero.getByTestId("fallback-hero-portrait");
    const copyBox = await heroCopy.boundingBox();
    const portraitBox = await heroPortrait.boundingBox();
    expect(copyBox, "fallback hero copy should have a bounding box").not.toBeNull();
    expect(portraitBox, "fallback hero portrait should have a bounding box").not.toBeNull();
    expect(portraitBox!.x).toBeGreaterThanOrEqual(copyBox!.x + copyBox!.width);
    expect(portraitBox!.width).toBeGreaterThan(260);
    const heroPortraitImg = heroPortrait.locator(".hero-portrait__img");
    await expect(heroPortraitImg).toHaveAttribute("src", /abdullah-portrait\.webp/);
    await expectImageLoaded(heroPortraitImg);
    const heroBadge = heroPortrait.locator(".hero-portrait__badge img");
    await expect(heroBadge).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
    await expectImageLoaded(heroBadge);
    await expect(heroPortrait).toContainText("Abdullah");
    await expect(heroPortrait).toContainText("BS Software Engineering · UET Taxila");

    // Navigation anchors match the sections.
    const nav = root.getByRole("navigation", { name: "Fallback sections" });
    await expect(nav.getByRole("link")).toHaveCount(4);
    for (const [name, href] of [
      ["Projects", "#projects"],
      ["Table", "#table"],
      ["Honours", "#honours"],
      ["Contact", "#contact"],
    ] as const) {
      await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }

    // Every project dossier is present: 6 lockers + 7 on the substitutes' bench.
    const cards = root.locator("[data-testid^='fallback-project-']");
    await expect(cards).toHaveCount(13);
    for (const id of ALL_PROJECT_IDS) {
      await expect(page.getByTestId(`fallback-project-${id}`)).toHaveCount(1);
    }
    for (const id of ["haggle", "campuspilot-ai", "no-cap", "medical-reception-ai"]) {
      await expect(page.getByTestId(`fallback-project-${id}`).locator(".arch-step").first()).toBeVisible();
    }
    await expect(page.getByTestId("fallback-project-medical-reception-ai")).toContainText(
      "Substitutes' bench",
    );
    await expect(page.getByTestId("fallback-project-team-pulse")).toContainText(
      "Substitutes' bench",
    );
    // No project renders an arbitrary squad number.
    await expect(root.locator(".fallback-project__axis").filter({ hasText: "#" })).toHaveCount(0);
    await expect(root.locator(".project-hero .eyebrow").filter({ hasText: "#" })).toHaveCount(0);

    // Ownership: exactly three collaborative team projects, ten individual.
    const ownership = root.locator("[data-testid='project-ownership']");
    await expect(ownership).toHaveCount(13);
    await expect(ownership.filter({ hasText: /^Team project$/ })).toHaveCount(3);
    await expect(ownership.filter({ hasText: /^Individual project$/ })).toHaveCount(10);

    // SME Credit: individual with verified GitHub + live deployment links.
    const sme = page.getByTestId("fallback-project-sme-credit");
    await expect(sme.getByTestId("project-ownership")).toHaveText("Individual project");
    await expect(sme.getByTestId("project-team-credit")).toHaveCount(0);
    await expect(sme.getByTestId("project-context")).toContainText("AI CON'26, NUST");
    await expect(sme.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/abdullah-innit/SME-Credit",
    );
    await expect(sme.getByRole("link", { name: /Live project/ })).toHaveAttribute(
      "href",
      "https://sme-credit-2-0.vercel.app",
    );

    // Haggle: individual prototype with repo only; no live-URL row or placeholder is rendered.
    const haggle = page.getByTestId("fallback-project-haggle");
    await expect(haggle.getByRole("heading", { name: /^The problem$/ })).toBeVisible();
    await expect(haggle.getByRole("heading", { name: /^My contribution$/ })).toBeVisible();
    await expect(haggle.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/abdullah-innit/haggle",
    );
    await expect(haggle.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(haggle.locator(".project-links .link-missing")).toHaveCount(0);

    // CampusPilot AI: verified demo video link, honest empty-media note for images.
    const campus = page.getByTestId("fallback-project-campuspilot-ai");
    await expect(campus.getByRole("link", { name: /Demo video/ })).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=mDfT_xYmVCA",
    );
    await expect(campus.locator(".empty-media")).toContainText(
      "No screenshots or demo video available for this project yet.",
    );
    await expect(campus.locator(".empty-media")).toContainText(
      "A demo video walkthrough is linked below",
    );

    // No Cap: collaborative three-person team; Abdullah's specific credit is Backend Development.
    const noCap = page.getByTestId("fallback-project-no-cap");
    await expect(noCap.getByTestId("project-ownership")).toHaveText("Team project");
    await expect(noCap.getByRole("heading", { name: /^Abdullah's contribution$/ })).toBeVisible();
    await expect(noCap.getByRole("heading", { name: /^My contribution$/ })).toHaveCount(0);
    const noCapCredit = noCap.getByTestId("project-team-credit");
    await expect(noCapCredit).toBeVisible();
    await expect(noCapCredit).toContainText("3-person team · equal overall contribution");
    await expect(noCapCredit).toContainText("Backend Development");
    await expect(noCapCredit).toContainText("NaSCon '26 App Dev");
    await expect(noCapCredit).not.toContainText("NUST AI Con");
    await expect(noCapCredit).toContainText("Somaan Malik, Iqrash Khan");
    await expect(noCapCredit).toContainText("Abdullah focused on Backend Development");
    await expect(noCap.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/NoCapbyKY/NoCap",
    );
    await expect(noCap.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(noCap.locator(".project-links .link-missing")).toHaveCount(0);

    // Medical Reception AI: collaborative Bilt.me hackathon prototype; no public repo.
    const med = page.getByTestId("fallback-project-medical-reception-ai");
    await expect(med.getByTestId("project-ownership")).toHaveText("Team project");
    await expect(med.getByRole("heading", { name: /^Abdullah's contribution$/ })).toBeVisible();
    const medCredit = med.getByTestId("project-team-credit");
    await expect(medCredit).toContainText("3-person team · equal overall contribution");
    await expect(medCredit).toContainText("YMF × Bilt.me Mobile App Hackathon");
    await expect(medCredit).toContainText("BILT · BuildBILT");
    await expect(medCredit).toContainText("Ibrahim Haroon");
    // The unnamed third teammate must not be disclosed anywhere on the site.
    await expect(med).not.toContainText("third teammate");
    await expect(med).not.toContainText("still to be confirmed");
    // Only the live call was missing; all other features were working.
    await expect(med).toContainText(
      "All other features were working, and only the live call was missing",
    );
    await expect(med).not.toContainText(/explores/i);
    await expect(med.getByRole("link", { name: /Live project/ })).toHaveAttribute(
      "href",
      "https://c52304e7-05fb-4a2e-8eae-e3479204b2c5.web.bilt.me/",
    );
    await expect(med.getByText("No public repository linked")).toBeVisible();
    await expect(med.getByRole("link", { name: /GitHub repository/ })).toHaveCount(0);

    // Promise Keeper: team prototype with Ibrahim Haroon at "Build with FASTn" by MLSA;
    // no public repo/live link and no invented role or equal-contribution claim.
    const promiseKeeper = page.getByTestId("fallback-project-promise-keeper");
    await expect(promiseKeeper.getByTestId("project-ownership")).toHaveText("Team project");
    await expect(
      promiseKeeper.getByRole("heading", { name: /^Abdullah's contribution$/ }),
    ).toBeVisible();
    const pkCredit = promiseKeeper.getByTestId("project-team-credit");
    await expect(pkCredit).toBeVisible();
    await expect(pkCredit).toContainText("Ibrahim Haroon");
    await expect(pkCredit).toContainText('"Build with FASTn" by MLSA');
    await expect(pkCredit).not.toContainText("equal overall contribution");
    await expect(pkCredit).not.toContainText("person team");
    await expect(pkCredit).toContainText("test results are as reported in the supplied project notes");
    await expect(promiseKeeper.getByText("No public repository linked")).toBeVisible();
    await expect(promiseKeeper.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(promiseKeeper.locator(".project-links .link-missing")).toHaveCount(1);
    await expect(promiseKeeper.getByTestId("project-context")).toContainText(
      "test results are as reported",
    );
    await expect(promiseKeeper.getByTestId("project-context")).toContainText(
      "Stripe runs in test mode",
    );

    // Table section: interactive tabs and content.
    await nav.getByRole("link", { name: "Table", exact: true }).click();
    const table = page.getByTestId("fallback-table");
    await expect(table).toBeVisible();
    await expect(table.locator(".magnet")).toHaveCount(11);
    await table.getByRole("button", { name: /^Fuel Crate/ }).click();
    await expect(table.locator(".bottle-btn")).toHaveCount(6);
    await table.getByRole("button", { name: /^Java fuel bottle/ }).click();
    await expect(
      table.locator('.detail-card[aria-label="Selected language: Java"]'),
    ).toContainText("FocusFlow");
    await table.getByRole("button", { name: /^Coach's Clipboard/ }).click();
    await expect(table.locator(".edu-card")).toContainText(
      "University of Engineering and Technology (UET) Taxila",
    );
    // Clipboard: the three confirmed coursework subjects, leadership roles and the CV form.
    const clipboardCoursework = table.locator(
      'section[aria-labelledby="clipboard-coursework-heading"]',
    );
    await expect(clipboardCoursework.locator(".tag")).toHaveCount(3);
    await expect(clipboardCoursework.locator(".tag")).toHaveText([
      "Object Oriented Programming",
      "Software Engineering Fundamentals",
      "Discrete Structures",
    ]);
    await expect(clipboardCoursework).not.toContainText(
      "Coursework details are not listed here yet",
    );
    await expect(clipboardCoursework).not.toContainText(/CGPA|SGPA|3\.23|3\.30|2025-UET/i);
    const clipboardLeadership = table.locator(
      'section[aria-labelledby="clipboard-leadership-heading"]',
    );
    await expect(clipboardLeadership.locator("li")).toHaveCount(2);
    await expect(clipboardLeadership).toContainText("House Captain in 9th grade");
    await expect(clipboardLeadership).toContainText(
      "Class Representative (CR) of the class, multiple times",
    );
    await expect(table).not.toContainText("No leadership or service roles are published here yet.");
    const tableCv = table.locator(".cv-card");
    await expect(tableCv.locator(".eyebrow")).toContainText("CV · Request");
    await expect(tableCv.locator("h4")).toHaveText("Shared on request");
    await expect(tableCv).toContainText(
      "Shared on request. Enter your email and Abdullah will send the verified CV to you.",
    );
    await expect(tableCv).not.toContainText("Not published");
    await expect(tableCv.getByTestId("cv-locked")).toBeVisible();
    await expect(tableCv.getByTestId("cv-request-email")).toBeVisible();
    await expect(tableCv.getByTestId("cv-request")).toBeVisible();
    await expect(tableCv.getByTestId("cv-request")).toContainText("Request");
    // Empty submit is caught client-side; nothing is sent and the form stays usable.
    await tableCv.getByTestId("cv-request").click();
    await expect(tableCv.getByTestId("cv-request-status")).toHaveAttribute("data-kind", "error");
    await expect(tableCv.getByTestId("cv-request-status")).toContainText(
      "Please enter your email address.",
    );
    await expect(tableCv.getByTestId("cv-request")).toBeEnabled();
    await expect(table.getByTestId("cv-download")).toHaveCount(0);
    await table.getByRole("button", { name: /^Match Boots/ }).click();
    await expect(table.locator(".tool-chip")).toHaveCount(7);
    await table.getByRole("button", { name: /^Shin Guards & Tape/ }).click();
    await expect(table.locator(".discipline-btn")).toHaveCount(6);
    await table.getByRole("button", { name: /^Match Ball/ }).click();
    await expect(table.locator(".atmo-card")).toHaveCount(4);
    const goldenHour = table.locator(".atmo-card").filter({ hasText: "Golden Hour" });
    await goldenHour.click();
    await expect(goldenHour).toHaveAttribute("aria-pressed", "true");
    await expect(
      table.locator("p.fine-print").filter({ hasText: "Active atmosphere:" }),
    ).toContainText("Golden Hour");

    // Honours section reuses the verified broadcast component.
    await nav.getByRole("link", { name: "Honours", exact: true }).click();
    const honours = page.locator("#honours");
    await expect(honours.getByTestId("honours-stat-verified")).toHaveText("10");
    await expect(honours.getByTestId("honours-stat-events")).toHaveText("06");
    await expect(honours.getByTestId("honours-stat-categories")).toHaveText("04");
    await expect(honours.locator(".honour-card")).toHaveCount(10);
    await expect(honours.locator(".honour-card.is-placeholder")).toHaveCount(0);
    await expect(honours.locator(".filter-chip")).toHaveCount(7);
    expect(
      await honours
        .locator(".filter-chip")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-testid"))),
    ).toEqual([
      "honours-filter-All",
      "honours-filter-Hackathons",
      "honours-filter-Competitions",
      "honours-filter-Certifications",
      "honours-filter-Leadership",
      "honours-filter-Events",
      "honours-filter-Research",
    ]);
    await expect(honours.getByTestId("honours-filter-Hackathons")).toContainText("0");
    await expect(honours.getByTestId("honours-filter-Research")).toContainText("0");
    await honours.getByTestId("honours-filter-Certifications").click();
    await expect(honours.locator(".honour-card")).toHaveCount(1);
    const certCard = honours.getByTestId("honour-card-jpmorgan-forage-se-2026");
    await expect(certCard).toContainText("JPMorgan Chase Forage Software Engineering Job Simulation");
    await expect(certCard).toContainText(
      "Completed the software engineering job simulation. This is a virtual job simulation, not a full-time role.",
    );
    await honours.getByTestId("honours-filter-Competitions").click();
    await expect(honours.locator(".honour-card")).toHaveCount(1);
    await expect(honours.getByTestId("honour-card-code-with-affaq-2026")).toContainText(
      "Code With Affaq Coding Challenge #1, 10th place",
    );
    await honours.getByTestId("honours-filter-Events").click();
    await expect(honours.locator(".honour-card")).toHaveCount(6);
    const buildFastn = honours.getByTestId("honour-card-build-with-fastn-2026");
    await expect(buildFastn).toContainText('"Build with FASTn" by MLSA');
    await expect(buildFastn).toContainText("19 Sept 2026");
    await expect(buildFastn).toContainText("SEECS, NUST Islamabad");
    await expect(honours.getByTestId("honour-card-nascon-26-fast")).toContainText(
      "NaSCon '26 App Dev",
    );
    await expect(honours.getByTestId("honour-card-nascon-26-fast")).toContainText(
      "16 to 18 Oct 2026",
    );
    await expect(honours.getByTestId("honour-card-google-all-things-agentic-2026")).toContainText(
      "4 to 31 Aug 2026",
    );
    await expect(honours.getByTestId("honour-card-ai-con-26-nust")).toContainText("2026");
    await expect(honours.getByTestId("honour-card-caspian-15-day-2026")).toContainText("2026");
    await honours.getByTestId("honours-filter-Leadership").click();
    await expect(honours.locator(".honour-card")).toHaveCount(2);
    const captain = honours.getByTestId("honour-card-house-captain-grade-9");
    await expect(captain).toContainText("Leadership");
    await expect(captain).toContainText("House Captain, Grade 9");
    await expect(captain).toContainText("Grade 9");
    await expect(captain).toContainText("School");
    await expect(captain).toContainText("Served as House Captain in ninth grade.");
    const cr = honours.getByTestId("honour-card-class-representative");
    await expect(cr).toContainText("Leadership");
    await expect(cr).toContainText("Class Representative (CR)");
    await expect(cr).toContainText("Multiple times");
    await honours.getByTestId("honours-filter-All").click();
    await expect(honours.locator(".honour-card")).toHaveCount(10);

    // Contact section: direct public links and the CV email request form only; the message form is gone.
    await nav.getByRole("link", { name: "Contact", exact: true }).click();
    const contact = page.locator("#contact");
    await expect(contact.locator(".channel")).toHaveCount(3);
    await expect(contact.locator(".channel[href]")).toHaveCount(3);
    const emailChannel = contact.getByTestId("contact-channel-email");
    await expect(emailChannel).toHaveAttribute("data-state", "available");
    await expect(emailChannel).toHaveAttribute("href", "mailto:abdullahop31@gmail.com");
    await expect(emailChannel).toContainText("abdullahop31@gmail.com");
    await expect(emailChannel).toContainText("Write");
    const linkedinChannel = contact.getByTestId("contact-channel-linkedin");
    await expect(linkedinChannel).toHaveAttribute("data-state", "available");
    await expect(linkedinChannel).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/abdullah-saif-138b09247/",
    );
    await expect(linkedinChannel).toHaveAttribute("target", "_blank");
    await expect(linkedinChannel).toContainText("Open");
    const githubChannel = contact.getByTestId("contact-channel-github");
    await expect(githubChannel).toHaveAttribute("data-state", "available");
    await expect(githubChannel).toHaveAttribute("href", "https://github.com/abdullah-innit");
    await expect(githubChannel).toHaveAttribute("target", "_blank");
    await expect(githubChannel).toContainText("Open");
    await expect(contact.getByTestId("contact-channel-location")).toHaveCount(0);
    for (const channel of ["email", "linkedin", "github", "location"]) {
      await expect(contact.getByTestId(`contact-channel-${channel}-request`)).toHaveCount(0);
    }
    await expect(contact.getByTestId("request-note")).toHaveCount(0);
    const cv = contact.getByTestId("contact-cv");
    await expect(cv).toBeVisible();
    expect(await cv.evaluate((node) => node.tagName)).toBe("DIV");
    expect(await cv.getAttribute("href")).toBeNull();
    await expect(cv.locator(".eyebrow")).toContainText("CV · Request");
    await expect(cv.locator("h4")).toHaveText("Shared on request");
    await expect(cv).toContainText("Enter your email and Abdullah will send you the verified CV.");
    await expect(cv).not.toContainText("Not published");
    await expect(cv.getByTestId("contact-cv-request-email")).toBeVisible();
    await expect(cv.getByTestId("contact-cv-request")).toBeVisible();
    await expect(cv.getByTestId("contact-cv-request")).toContainText("Request");
    await expect(contact.getByRole("link", { name: /Download CV/ })).toHaveCount(0);
    // The message form is completely removed; only the CV request form remains.
    await expect(contact.getByTestId("contact-form")).toHaveCount(0);
    await expect(contact.getByTestId("contact-submit")).toHaveCount(0);
    await expect(contact.getByTestId("contact-copy")).toHaveCount(0);
    await expect(contact.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(contact.getByTestId("contact-name")).toHaveCount(0);
    await expect(contact.getByTestId("contact-email")).toHaveCount(0);
    await expect(contact.getByTestId("contact-message")).toHaveCount(0);
    await expect(contact.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(contact.locator(".contact-card")).toHaveCount(0);
    await expect(contact.locator("form")).toHaveCount(1);
    await expect(contact.getByRole("textbox")).toHaveCount(1);
    await expect(
      contact.getByRole("button", { name: /Send message|Copy message|Open in email app/i }),
    ).toHaveCount(0);
    await expect(contact).not.toContainText(/Send message|Copy message|Direct message/i);

    // Footer logo + top link.
    await expect(root.locator(".fallback__foot a[href='#top']")).toBeVisible();

    // No horizontal scrolling at any point.
    await expectNoHorizontalOverflow(page, { fallback: true });

    expectNoProblems(problems);
  });

  test("missing WebGL2 (getContext returns null) is detected and automatically shows the fallback", async ({
    page,
  }) => {
    const problems = trackProblems(page);
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // Simulate a browser/device with WebGL disabled.
      HTMLCanvasElement.prototype.getContext = function patched(
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
          return null;
        }
        return (original as (...a: unknown[]) => RenderingContext | null).apply(this, [
          type,
          ...args,
        ]);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto("/?quality=low", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("fallback-root")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("#fallback-title")).toHaveText("Abdullah");
    await expect(page).toHaveTitle("Abdullah | Portfolio");
    await expect(page.locator("[data-testid^='fallback-project-']")).toHaveCount(13);
    await expect(page.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(page.getByTestId("contact-form")).toHaveCount(0);
    await expect(page.getByTestId("contact-submit")).toHaveCount(0);
    await expect(page.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(page.getByTestId("contact-cv")).toContainText("Shared on request");
    await expect(page.getByTestId("contact-cv")).not.toContainText("Not published");
    await expect(page.getByTestId("contact-cv-request-email")).toBeVisible();
    await expect(page.getByTestId("contact-cv-request")).toBeVisible();
    await expect(page.locator("#contact .channel[href]")).toHaveCount(3);
    await expectImageLoaded(page.getByTestId("fallback-hero-portrait").locator(".hero-portrait__img"));
    await expectNoHorizontalOverflow(page, { fallback: true });

    expectNoProblems(problems);
  });
});

test.describe("non-WebGL fallback (mobile 390x844)", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });

  test("?webgl=0 renders the real portrait, same content on mobile with no overflow and 44px targets", async ({
    page,
  }) => {
    const problems = trackProblems(page);

    await page.goto("/?webgl=0", { waitUntil: "domcontentloaded" });
    const root = page.getByTestId("fallback-root");
    await expect(root).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("#fallback-title")).toContainText("Abdullah");
    await expect(root.locator(".fallback-hero .demo-banner")).toHaveCount(0);

    // Hero portrait stacks under the copy without overflowing the 390px viewport.
    const hero = root.locator(".fallback-hero");
    const portrait = root.getByTestId("fallback-hero-portrait");
    await expect(portrait).toBeVisible();
    const copyBox = await hero.locator(".fallback-hero__copy").boundingBox();
    const portraitBox = await portrait.boundingBox();
    expect(copyBox, "mobile fallback hero copy should have a bounding box").not.toBeNull();
    expect(portraitBox, "mobile fallback portrait should have a bounding box").not.toBeNull();
    expect(portraitBox!.y).toBeGreaterThanOrEqual(copyBox!.y + copyBox!.height);
    expect(portraitBox!.x).toBeGreaterThanOrEqual(0);
    expect(portraitBox!.x + portraitBox!.width).toBeLessThanOrEqual(390);
    await expectImageLoaded(portrait.locator(".hero-portrait__img"));
    await expectImageLoaded(portrait.locator(".hero-portrait__badge img"));
    await expectImageLoaded(root.locator(".fallback__top .brand__crest"));
    await expectImageLoaded(root.locator(".fallback__foot-logo"));

    await expect(root.locator("[data-testid^='fallback-project-']")).toHaveCount(13);
    await expect(
      root.getByRole("navigation", { name: "Fallback sections" }).getByRole("link"),
    ).toHaveCount(4);
    await expect(root.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(root.getByTestId("contact-form")).toHaveCount(0);
    await expect(root.getByTestId("contact-submit")).toHaveCount(0);
    await expect(root.getByTestId("contact-mailto")).toHaveCount(0);
    const cv = root.getByTestId("contact-cv");
    await expect(cv.locator(".eyebrow")).toContainText("CV · Request");
    await expect(cv.locator("h4")).toHaveText("Shared on request");
    await expect(cv).not.toContainText("Not published");
    expect(await cv.getAttribute("href")).toBeNull();
    await expect(root.getByTestId("contact-cv-request-email")).toBeVisible();
    await expect(root.getByTestId("contact-cv-request")).toBeVisible();
    await expect(root.locator("#contact .channel[href]")).toHaveCount(3);
    await expect(root.getByTestId("contact-channel-email")).toHaveAttribute(
      "href",
      "mailto:abdullahop31@gmail.com",
    );
    await expect(root.getByTestId("contact-channel-location")).toHaveCount(0);
    await expect(root.getByTestId("contact-channel-location-request")).toHaveCount(0);
    await expectNoHorizontalOverflow(page, { fallback: true });

    // Every visible control in the mobile fallback meets the touch target size.
    const small = await auditTouchTargets(page, "[data-testid='fallback-root']");
    expect(small, `fallback controls below 44px: ${JSON.stringify(small)}`).toEqual([]);

    expectNoProblems(problems);
  });
});
