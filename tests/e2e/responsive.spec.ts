import { test, expect } from "@playwright/test";
import {
  attachScreenshot,
  expectImageLoaded,
  expectNoHorizontalOverflow,
  expectNoProblems,
  expectZone,
  openRoom,
  trackProblems,
} from "./helpers";

/**
 * Representative laptop, 1080p, ultrawide and 4K viewports. The low quality
 * tier is forced so the 4K WebGL surface stays responsive on software/ANGLE
 * GPUs in CI; framing, interaction, dialogs and focus are identical to the
 * default tier apart from render resolution/shadows.
 */
const VIEWPORTS = [
  { width: 1024, height: 768, label: "1024x768-laptop" },
  { width: 1920, height: 1080, label: "1920x1080" },
  { width: 2560, height: 1440, label: "2560x1440" },
  { width: 2560, height: 1080, label: "2560x1080-ultrawide" },
  { width: 3840, height: 2160, label: "3840x2160-4k" },
] as const;

test.describe("desktop and large-screen framing", () => {
  test("laptop, 1080p, ultrawide and 4K keep the room complete, usable and overflow-free", async ({
    browser,
  }, testInfo) => {
    test.setTimeout(720_000);

    for (const viewport of VIEWPORTS) {
      await test.step(viewport.label, async () => {
        const context = await browser.newContext({
          baseURL: testInfo.project.use.baseURL,
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();
        const problems = trackProblems(page);
        try {
          await openRoom(page, "?quality=low");
          const experience = page.getByTestId("experience");
          await expect(experience).toHaveAttribute("data-layout", "desktop");
          await expect(experience).toHaveAttribute("data-quality", "low");
          await expect(page.locator("canvas")).toBeVisible();
          await expectNoHorizontalOverflow(page);

          // Landing hero: real portrait right of the editorial copy.
          const hero = page.getByTestId("landing-hero");
          await expect(hero).toBeVisible();
          await expect(hero.getByRole("heading", { level: 1 })).toHaveText("Abdullah");
          const portrait = hero.getByTestId("hero-portrait");
          await expect(portrait).toBeVisible();
          const portraitImg = hero.getByTestId("hero-portrait-img");
          await expect(portraitImg).toHaveAttribute("src", /abdullah-portrait\.webp/);
          await expectImageLoaded(portraitImg);
          const copyBox = await hero.locator(".landing-hero__copy").boundingBox();
          const portraitBox = await portrait.boundingBox();
          expect(copyBox, "hero copy should have a bounding box").not.toBeNull();
          expect(portraitBox, "hero portrait should have a bounding box").not.toBeNull();
          expect(portraitBox!.x).toBeGreaterThan(copyBox!.x + copyBox!.width * 0.75);
          await attachScreenshot(page, testInfo, `${viewport.label}-home`);

          // Lockers: rail is readable, project dossier opens beside the room.
          await page.getByTestId("top-nav-lockers").click();
          await expectZone(page, "lockers");
          const rail = page.getByTestId("lockers-rail");
          await expect(rail).toBeVisible();
          await expect(rail.locator(".locker-card")).toHaveCount(6);
          await expect(page.getByTestId("locker-card-0")).toContainText("SME Credit");
          await attachScreenshot(page, testInfo, `${viewport.label}-lockers`);

          await page.getByTestId("locker-card-1").click();
          const dialog = page.getByTestId("project-dialog");
          await expect(dialog).toBeVisible({ timeout: 25_000 });
          await expect(dialog.locator("#project-dialog-title")).toHaveText("Haggle");
          await expect(dialog.locator(".panel-head .eyebrow")).toContainText("Locker 02");
          await expect(dialog.locator(".panel-head__count")).toHaveText("2/13");
          await expect(dialog.getByTestId("project-close")).toBeFocused();

          // The panel is a side panel, not a full-width sheet, even at 1024.
          const panelBox = await dialog.boundingBox();
          expect(panelBox, "project dialog should have a measurable box").not.toBeNull();
          expect(panelBox!.width).toBeLessThan(viewport.width * 0.6);
          expect(panelBox!.x).toBeGreaterThan(viewport.width * 0.35);
          await expectNoHorizontalOverflow(page);
          await page.keyboard.press("Escape");
          await expect(dialog).toBeHidden();
          await expect(page.getByTestId("locker-card-1")).toBeFocused();

          // Matchday table panel.
          await page.getByTestId("top-nav-table").click();
          await expectZone(page, "table");
          const table = page.getByTestId("table-panel");
          await expect(table).toBeVisible();
          await expect(table.locator(".magnet")).toHaveCount(11);
          await expect(table.getByTestId("table-close")).toBeFocused();
          await expectNoHorizontalOverflow(page);
          await attachScreenshot(page, testInfo, `${viewport.label}-table`);
          await page.keyboard.press("Escape");
          await expect(table).toBeHidden();
          await expect(page.getByTestId("top-nav-table")).toBeFocused();

          // Honours broadcast panel.
          await page.getByTestId("top-nav-honours").click();
          const honours = page.getByTestId("achievements-panel");
          await expect(honours).toBeVisible();
          await expect(honours.getByTestId("honours-stat-verified")).toHaveText("10");
          await expect(honours.getByTestId("honours-stat-events")).toHaveText("06");
          await expect(honours.getByTestId("honours-stat-categories")).toHaveText("04");
          await expect(honours.locator(".honour-card")).toHaveCount(10);
          await expectNoHorizontalOverflow(page);
          await page.keyboard.press("Escape");
          await expect(honours).toBeHidden();

          // Tunnel → contact overlay; Email, LinkedIn and GitHub are direct public
          // links and the CV uses the email request form. The message form is removed.
          await page.getByTestId("top-nav-contact").click();
          const overlay = page.getByTestId("contact-overlay");
          await expect(overlay).toBeVisible({ timeout: 30_000 });
          await expect(overlay.getByTestId("contact-close")).toBeFocused();
          await expect(overlay.locator(".channel")).toHaveCount(3);
          await expect(overlay.locator(".channel[href]")).toHaveCount(3);
          await expect(overlay.getByTestId("contact-channel-email")).toHaveAttribute(
            "href",
            "mailto:abdullahop31@gmail.com",
          );
          await expect(overlay.getByTestId("contact-channel-linkedin")).toHaveAttribute(
            "href",
            "https://www.linkedin.com/in/abdullah-saif-138b09247/",
          );
          await expect(overlay.getByTestId("contact-channel-github")).toHaveAttribute(
            "href",
            "https://github.com/abdullah-innit",
          );
          await expect(overlay.getByTestId("contact-channel-location")).toHaveCount(0);
          await expect(overlay.getByTestId("request-note")).toHaveCount(0);
          const cv = overlay.getByTestId("contact-cv");
          expect(await cv.evaluate((node) => node.tagName)).toBe("DIV");
          expect(await cv.getAttribute("href")).toBeNull();
          await expect(cv.locator(".eyebrow")).toContainText("CV · Request");
          await expect(cv.locator("h4")).toHaveText("Shared on request");
          await expect(cv).not.toContainText("Not published");
          await expect(cv.getByTestId("contact-cv-request-email")).toBeVisible();
          await expect(cv.getByTestId("contact-cv-request")).toBeVisible();
          await expect(overlay.getByRole("link", { name: /Download CV/ })).toHaveCount(0);
          await expect(overlay.getByTestId("contact-config-notice")).toHaveCount(0);
          await expect(overlay.getByTestId("contact-form")).toHaveCount(0);
          await expect(overlay.getByTestId("contact-submit")).toHaveCount(0);
          await expect(overlay.getByTestId("contact-mailto")).toHaveCount(0);
          await expect(overlay.locator("form")).toHaveCount(1);
          await expect(overlay.getByRole("textbox")).toHaveCount(1);
          await expectNoHorizontalOverflow(page);
          await attachScreenshot(page, testInfo, `${viewport.label}-contact`);
          await page.keyboard.press("Escape");
          await expect(overlay).toBeHidden();
          await expectZone(page, "home");
          await expect(page.getByTestId("top-nav-contact")).toBeFocused();

          expectNoProblems(problems);
        } finally {
          await context.close();
        }
      });
    }
  });
});
