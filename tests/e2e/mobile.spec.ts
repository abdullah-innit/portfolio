import { test, expect, type Page, type TestInfo } from "@playwright/test";
import {
  attachScreenshot,
  auditTouchTargets,
  expectImageLoaded,
  expectNoHorizontalOverflow,
  expectNoProblems,
  expectZone,
  openRoom,
  trackProblems,
} from "./helpers";

const MAX_NAV = ["lockers", "table", "achievements", "contact"] as const;

/**
 * Shared journey through the dedicated mobile experience. The full variant
 * (390x844) exercises every interaction; the responsive matrix runs the same
 * critical path with lighter assertions at each viewport.
 */
async function runMobileJourney(
  page: Page,
  testInfo: TestInfo,
  options: { full: boolean; label: string },
): Promise<void> {
  const { full, label } = options;
  const problems = trackProblems(page);
  await openRoom(page, "?quality=low");

  const experience = page.getByTestId("experience");
  await expect(experience).toHaveAttribute("data-layout", "mobile");
  await expect(experience).toHaveAttribute("data-quality", "low");
  await expect(page).toHaveTitle("Abdullah | Portfolio");
  const brand = page.getByTestId("brand-home");
  await expect(brand).toContainText("Abdullah");
  await expect(brand).toContainText("Portfolio");
  await expect(brand).not.toContainText("29");
  const brandCrest = brand.locator(".brand__crest");
  await expect(brandCrest).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
  await expectImageLoaded(brandCrest);

  /* ── Lockers: one large locker at a time + persistent navigation ── */
  const nav = page.getByTestId("mobile-nav");
  await expect(nav).toBeVisible();
  for (const id of MAX_NAV) {
    await expect(page.getByTestId(`mobile-nav-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId("mobile-nav-lockers")).toHaveAttribute("aria-current", "page");
  const lockersView = page.getByTestId("mobile-lockers-view");
  await expect(lockersView).toBeVisible();
  const lockerTitle = page.getByTestId("mobile-locker-title");
  await expect(lockerTitle).toHaveText("SME Credit");
  await expect(lockersView.locator(".mobile-lockers__top .eyebrow")).toHaveText(
    "Locker 01 / 06",
  );
  await expect(lockersView.locator(".mobile-lockers__chips")).toContainText("Solo");
  await expect(lockersView.getByTestId("bench-link-mobile")).toHaveText("Bench · 07");
  await expect(lockersView.locator(".mobile-lockers__top .eyebrow")).not.toContainText("#");
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: locker view touch targets`).toEqual([]);
  await attachScreenshot(page, testInfo, `${label}-lockers`);

  if (full) {
    // Horizontal swipe on the 3D stage goes to the next locker and back.
    const height = page.viewportSize()?.height ?? 844;
    const swipe = async (fromFraction: number, toFraction: number) => {
      await page.evaluate(
        ({ y, from, to }) => {
          const stage = document.querySelector<HTMLElement>("[data-testid='scene-stage']");
          if (!stage) throw new Error("scene stage not found");
          const base = {
            bubbles: true,
            cancelable: true,
            pointerId: 41,
            pointerType: "touch",
            isPrimary: true,
            button: 0,
            buttons: 1,
          };
          stage.dispatchEvent(
            new PointerEvent("pointerdown", {
              ...base,
              clientX: window.innerWidth * from,
              clientY: y,
            }),
          );
          stage.dispatchEvent(
            new PointerEvent("pointerup", {
              ...base,
              buttons: 0,
              clientX: window.innerWidth * to,
              clientY: y,
            }),
          );
        },
        { y: Math.round(height * 0.28), from: fromFraction, to: toFraction },
      );
    };
    await swipe(0.76, 0.24);
    await expect(lockerTitle).toHaveText("Haggle", { timeout: 5_000 });
    await swipe(0.24, 0.76);
    await expect(lockerTitle).toHaveText("SME Credit");
  }

  // Obvious previous / next controls.
  await page.getByTestId("mobile-locker-next").click();
  await expect(lockerTitle).toHaveText("Haggle");
  await expect(lockersView.locator(".mobile-lockers__top .eyebrow")).toHaveText(
    "Locker 02 / 06",
  );
  await page.getByTestId("mobile-locker-prev").click();
  await expect(lockerTitle).toHaveText("SME Credit");
  await page.getByTestId("mobile-locker-next").click();
  await expect(lockerTitle).toHaveText("Haggle");

  /* ── Project dossier sheet ── */
  await page.getByTestId("mobile-open-project").click();
  const dialog = page.getByTestId("project-dialog");
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
  await expect(dialog.locator(".panel-head .eyebrow")).toContainText("Locker 02");
  await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");
  await expect(dialog.locator(".project-hero .eyebrow")).not.toContainText("#");
  await expect(dialog.getByTestId("project-close")).toBeFocused();
  if (full) {
    await expect(dialog.getByTestId("project-ownership")).toHaveText("Individual project");
    await expect(dialog.getByTestId("project-team-credit")).toHaveCount(0);
    await expect(dialog.getByTestId("project-context")).toContainText(
      "All Things Agentic Hackathon",
    );
    await expect(dialog).not.toContainText("Demo placeholder");
    for (const heading of [
      "The problem",
      "My contribution",
      "Key features",
      "Architecture",
      "Screenshots & video",
      "Code, live & status",
    ]) {
      await expect(
        dialog.getByRole("heading", {
          name: new RegExp(`${heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
        }),
      ).toBeVisible();
    }
    await expect(dialog.getByRole("link", { name: /GitHub repository/ })).toHaveAttribute(
      "href",
      "https://github.com/abdullah-innit/haggle",
    );
    await expect(dialog.getByRole("link", { name: /Live project/ })).toHaveCount(0);
    await expect(dialog.locator(".project-links .link-missing")).toHaveCount(0);
    await attachScreenshot(page, testInfo, `${label}-project-sheet`);
  }

  await dialog.getByTestId("project-next").click();
  await expect(dialog.locator("#project-dialog-title")).toHaveText("CampusPilot AI");
  await expect(dialog.locator(".panel-head__count")).toHaveText("3/13");
  await expect(dialog.getByRole("link", { name: /Demo video/ })).toHaveAttribute(
    "href",
    "https://www.youtube.com/watch?v=mDfT_xYmVCA",
  );
  // Step back to Haggle so Escape returns to that active locker card.
  await dialog.getByTestId("project-prev").click();
  await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
  await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");
  await page.waitForTimeout(450);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: project sheet touch targets`).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(lockersView).toBeVisible();
  await expect(lockerTitle).toHaveText("Haggle");
  // The opener was replaced while the sheet was open; focus lands on its successor.
  await expect(page.getByTestId("mobile-open-project")).toBeFocused();

  /* ── Table: equipment sheet → dock → selected object sheet ── */
  await page.getByTestId("mobile-nav-table").click();
  await expectZone(page, "table");
  await expect(page.getByTestId("mobile-nav-table")).toHaveAttribute("aria-current", "page");
  const tableSheet = page.getByTestId("table-sheet");
  await expect(tableSheet).toBeVisible();
  await expect(tableSheet.locator("#mobile-table-title")).toHaveText("Tactical Board");
  await expect(tableSheet.getByTestId("table-sheet-close")).toBeFocused();
  await expect(tableSheet.locator(".magnet")).toHaveCount(11);
  if (full) {
    await tableSheet.getByRole("button", { name: /^ATTACK/ }).click();
    await expect(tableSheet.locator(".skill-row")).toHaveCount(3);
    await tableSheet.getByRole("button", { name: /^DEFENCE/ }).click();
    await expect(tableSheet.locator(".skill-row")).toHaveCount(4);
    await tableSheet.getByRole("button", { name: /^GK 1$/ }).click();
    await expect(tableSheet.locator(".skill-row")).toHaveCount(1);
    await attachScreenshot(page, testInfo, `${label}-table-sheet`);
  }
  await page.waitForTimeout(450);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: tactical sheet touch targets`).toEqual([]);

  await tableSheet.getByTestId("table-sheet-close").click();
  await expect(tableSheet).toBeHidden();
  const dock = page.getByTestId("table-dock");
  await expect(dock).toBeVisible();
  await expect(dock.locator(".object-tab")).toHaveCount(6);
  await page.waitForTimeout(350);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: table dock touch targets`).toEqual([]);

  await dock.getByRole("button", { name: /^Fuel Crate/ }).click();
  await expect(tableSheet).toBeVisible();
  await expect(tableSheet.locator("#mobile-table-title")).toHaveText("Fuel Crate");
  await expect(tableSheet.locator(".bottle-btn")).toHaveCount(6);
  if (full) {
    await tableSheet.getByRole("button", { name: /^Java fuel bottle/ }).click();
    await expect(
      tableSheet.locator('.detail-card[aria-label="Selected language: Java"]'),
    ).toContainText("FocusFlow");
    await tableSheet.getByRole("button", { name: /^Match Ball$/ }).click();
    await expect(tableSheet.locator("#mobile-table-title")).toHaveText("Match Ball");
    await expect(tableSheet.locator(".atmo-card")).toHaveCount(4);
    await tableSheet.getByRole("button", { name: /Golden Hour/ }).click();
    await expect(tableSheet.getByRole("button", { name: /Golden Hour/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      tableSheet.locator("p.fine-print").filter({ hasText: "Active atmosphere:" }),
    ).toContainText("Golden Hour");
  }
  await tableSheet.getByTestId("table-sheet-close").click();
  await expect(tableSheet).toBeHidden();
  await expect(dock).toBeVisible();

  /* ── Achievements: dedicated portrait/broadcast interface ── */
  await page.getByTestId("mobile-nav-achievements").click();
  await expectZone(page, "achievements");
  await expect(page.getByTestId("mobile-nav-achievements")).toHaveAttribute(
    "aria-current",
    "page",
  );
  const achievements = page.getByTestId("achievements-view");
  await expect(achievements).toBeVisible();
  await expect(achievements.getByTestId("honours-stat-verified")).toHaveText("10");
  await expect(achievements.getByTestId("honours-stat-events")).toHaveText("06");
  await expect(achievements.getByTestId("honours-stat-categories")).toHaveText("04");
  await expect(achievements.locator(".honour-card")).toHaveCount(10);
  await expect(achievements.locator(".filter-chip")).toHaveCount(7);
  expect(
    await achievements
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
  if (full) {
    await achievements.getByTestId("honours-filter-Certifications").click();
    await expect(achievements.locator(".honour-card")).toHaveCount(1);
    await expect(
      achievements.getByTestId("honour-card-jpmorgan-forage-se-2026"),
    ).toContainText("JPMorgan Chase Forage Software Engineering Job Simulation");
    await achievements.getByTestId("honours-filter-Leadership").click();
    await expect(achievements.locator(".honour-card")).toHaveCount(2);
    await expect(achievements.getByTestId("honour-card-house-captain-grade-9")).toContainText(
      "House Captain, Grade 9",
    );
    await expect(achievements.getByTestId("honour-card-class-representative")).toContainText(
      "Class Representative (CR)",
    );
    await achievements.getByTestId("honours-filter-Events").click();
    await expect(achievements.locator(".honour-card")).toHaveCount(6);
    await achievements.getByTestId("honours-filter-All").click();
    await expect(achievements.locator(".honour-card")).toHaveCount(10);
    await attachScreenshot(page, testInfo, `${label}-achievements`);
  }
  await page.waitForTimeout(350);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: achievements touch targets`).toEqual([]);

  await page.getByTestId("achievements-back").click();
  await expect(achievements).toBeHidden();
  await expect(lockersView).toBeVisible();
  await expectZone(page, "lockers");

  /* ── Tunnel → contact overlay ── */
  await page.getByTestId("mobile-nav-contact").click();
  const overlay = page.getByTestId("contact-overlay");
  await expect(overlay).toBeVisible({ timeout: 20_000 });
  await expectZone(page, "tunnel");
  await expect(page.getByTestId("mobile-nav-contact")).toHaveAttribute("aria-current", "page");
  await expect(overlay.getByTestId("contact-close")).toBeFocused();
  const roleCrest = overlay.locator(".contact-role__crest");
  await expect(roleCrest).toHaveAttribute("src", /\/media\/abdullah-mark\.png/);
  await expectImageLoaded(roleCrest);

  await expect(overlay.locator(".channel")).toHaveCount(3);
  await expect(overlay.locator(".channel[href]")).toHaveCount(3);
  const emailRow = overlay.getByTestId("contact-channel-email");
  await expect(emailRow).toHaveAttribute("data-state", "available");
  await expect(emailRow).toHaveAttribute("href", "mailto:abdullahop31@gmail.com");
  await expect(emailRow).toContainText("abdullahop31@gmail.com");
  await expect(emailRow).toContainText("Write");
  const linkedinRow = overlay.getByTestId("contact-channel-linkedin");
  await expect(linkedinRow).toHaveAttribute("data-state", "available");
  await expect(linkedinRow).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/abdullah-saif-138b09247/",
  );
  await expect(linkedinRow).toHaveAttribute("target", "_blank");
  await expect(linkedinRow).toContainText("Open");
  const githubRow = overlay.getByTestId("contact-channel-github");
  await expect(githubRow).toHaveAttribute("data-state", "available");
  await expect(githubRow).toHaveAttribute("href", "https://github.com/abdullah-innit");
  await expect(githubRow).toHaveAttribute("target", "_blank");
  await expect(githubRow).toContainText("Open");
  await expect(overlay.getByTestId("contact-channel-location")).toHaveCount(0);
  for (const channel of ["email", "linkedin", "github", "location"]) {
    await expect(overlay.getByTestId(`contact-channel-${channel}-request`)).toHaveCount(0);
  }
  await expect(overlay.getByTestId("request-note")).toHaveCount(0);
  const cv = overlay.getByTestId("contact-cv");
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
  await expect(overlay.getByRole("link", { name: /Download CV/ })).toHaveCount(0);
  // The message form is completely removed; only the public links and CV request remain.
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
  if (full) {
    await attachScreenshot(page, testInfo, `${label}-contact`);
  }
  await page.waitForTimeout(450);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: contact overlay touch targets`).toEqual([]);

  await overlay.getByTestId("contact-close").click();
  await expect(overlay).toBeHidden();
  await expectZone(page, "lockers");
  await expect(lockersView).toBeVisible();
  await expect(page.getByTestId("mobile-nav-contact")).toBeFocused();

  /* ── Quick Roster remains reachable on mobile ── */
  await page.getByTestId("open-roster").click();
  const roster = page.getByTestId("quick-roster");
  await expect(roster).toBeVisible();
  await expect(roster.getByTestId("roster-close")).toBeFocused();
  await expect(roster.locator(".roster-project-btn")).toHaveCount(13);
  await expect(roster.locator(".roster-project-btn.is-active")).toContainText("SME Credit");
  await page.waitForTimeout(350);
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: Quick Roster touch targets`).toEqual([]);
  if (full) {
    await roster.getByTestId("roster-project-next").click();
    await expect(roster.locator(".roster-projects__detail .project-hero__title")).toHaveText(
      "Haggle",
    );
    await expect(roster.locator(".roster-detail-nav .eyebrow")).toContainText("2/13");
    await roster.getByTestId("roster-tab-table").click();
    await expect(roster.locator("#roster-panel-table")).toContainText("Tactical Board");
    await roster.getByTestId("roster-tab-honours").click();
    await expect(roster.getByTestId("honours-stat-verified")).toHaveText("10");
    await expect(roster.getByTestId("honours-stat-events")).toHaveText("06");
    await expect(roster.getByTestId("honours-stat-categories")).toHaveText("04");
    await expect(roster.locator(".honour-card")).toHaveCount(10);
    await roster.getByTestId("roster-tab-contact").click();
    await expect(roster.getByTestId("contact-form")).toHaveCount(0);
    await expect(roster.getByTestId("contact-submit")).toHaveCount(0);
    await expect(roster.getByTestId("contact-copy")).toHaveCount(0);
    await expect(roster.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(roster.getByTestId("contact-config-notice")).toHaveCount(0);
    const rosterContact = roster.locator("#roster-panel-contact");
    await expect(rosterContact.locator(".contact-card")).toHaveCount(0);
    await expect(rosterContact.locator("form")).toHaveCount(1);
    await expect(rosterContact.getByRole("textbox")).toHaveCount(1);
    await expect(rosterContact.locator(".channel[href]")).toHaveCount(3);
    await expect(rosterContact.getByTestId("contact-channel-email")).toHaveAttribute(
      "href",
      "mailto:abdullahop31@gmail.com",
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
    await roster.getByTestId("roster-tab-projects").click();
    await attachScreenshot(page, testInfo, `${label}-roster`);
  }
  await page.keyboard.press("Escape");
  await expect(roster).toBeHidden();
  await expect(page.getByTestId("open-roster")).toBeFocused();
  await expectNoHorizontalOverflow(page);
  expect(await auditTouchTargets(page), `${label}: final lockers touch targets`).toEqual([]);

  expectNoProblems(problems);
}

test.describe("mobile experience (390x844 touch viewport)", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });

  test("full journey: swipe lockers, project sheet, table, achievements, tunnel/contact, Quick Roster", async ({
    page,
  }, testInfo) => {
    await runMobileJourney(page, testInfo, { full: true, label: "390x844" });
  });
});

test.describe("mobile responsive matrix", () => {
  const VIEWPORTS = [
    { width: 360, height: 800, label: "360x800" },
    { width: 430, height: 932, label: "430x932" },
    { width: 768, height: 1024, label: "768x1024" },
    { width: 844, height: 390, label: "844x390-landscape" },
    { width: 667, height: 375, label: "667x375-small-landscape" },
  ] as const;

  test("every viewport keeps navigation, sheets, content paths, 44px targets and zero overflow", async ({
    browser,
  }, testInfo) => {
    test.setTimeout(420_000);

    for (const viewport of VIEWPORTS) {
      await test.step(viewport.label, async () => {
        const context = await browser.newContext({
          baseURL: testInfo.project.use.baseURL,
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
          isMobile: true,
          hasTouch: true,
        });
        const page = await context.newPage();
        try {
          await runMobileJourney(page, testInfo, { full: false, label: viewport.label });
        } finally {
          await context.close();
        }
      });
    }
  });
});
