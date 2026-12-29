import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

/**
 * Console output that is harmless and expected from Three.js / Chromium on
 * some GPUs. Everything else (errors, warnings, page errors) fails a test.
 */
const HARMLESS_CONSOLE = [
  /THREE\.Clock: This module has been deprecated/,
  /THREE\.WebGLShadowMap: PCFSoftShadowMap has been removed/,
  /GL Driver Message/,
  /GPU stall due to ReadPixels/,
];

/** Collect unexpected browser console errors/warnings and uncaught page errors. */
export function trackProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() !== "error" && message.type() !== "warning") return;
    const text = message.text();
    if (HARMLESS_CONSOLE.some((pattern) => pattern.test(text))) return;
    problems.push(`[console.${message.type()}] ${text}`);
  });
  page.on("pageerror", (error) => {
    problems.push(`[pageerror] ${error.message}`);
  });
  return problems;
}

export function expectNoProblems(problems: string[]): void {
  expect(problems, `Unexpected browser console/page errors:\n${problems.join("\n")}`).toEqual([]);
}

export async function phaseOf(page: Page): Promise<string | null> {
  // Read after boot can briefly queue behind software-WebGL shader compilation
  // on the main thread, so allow more than the default 15s action timeout.
  return page
    .locator("[data-testid='experience']")
    .getAttribute("data-phase", { timeout: 60_000 });
}

/** Load the 3D room, wait until boot finishes and skip the cinematic intro. */
export async function openRoom(page: Page, query = "?quality=low"): Promise<void> {
  await page.goto(`/${query}`, { waitUntil: "domcontentloaded" });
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

  if ((await phaseOf(page)) === "intro") {
    const skip = page.getByTestId("intro-skip");
    if (await skip.isVisible().catch(() => false)) {
      await skip.click({ timeout: 5_000 }).catch(() => {
        // The intro may have auto-finished between the visibility check and click.
      });
    }
  }

  await page.waitForFunction(
    () =>
      document.querySelector("[data-testid='experience']")?.getAttribute("data-phase") ===
      "explore",
    undefined,
    { timeout: 30_000 },
  );
  await expect(page.getByTestId("topbar")).toBeVisible();
}

export async function expectZone(page: Page, zone: string): Promise<void> {
  await expect
    .poll(() => page.locator("[data-testid='experience']").getAttribute("data-zone"))
    .toBe(zone);
}

/** Horizontal overflow check for the document, body and (optionally) .fallback. */
export async function expectNoHorizontalOverflow(
  page: Page,
  options: { fallback?: boolean } = {},
): Promise<void> {
  const metrics = await page.evaluate((includeFallback) => {
    const doc = document.documentElement;
    const body = document.body;
    const fallback = includeFallback ? document.querySelector<HTMLElement>(".fallback") : null;
    return {
      doc: doc.scrollWidth - doc.clientWidth,
      body: body.scrollWidth - body.clientWidth,
      fallback: fallback ? fallback.scrollWidth - fallback.clientWidth : 0,
      viewport: window.innerWidth,
    };
  }, options.fallback ?? false);

  expect(metrics.doc, `document overflows horizontally by ${metrics.doc}px`).toBeLessThanOrEqual(1);
  expect(metrics.body, `body overflows horizontally by ${metrics.body}px`).toBeLessThanOrEqual(1);
  expect(
    metrics.fallback,
    `.fallback overflows horizontally by ${metrics.fallback}px`,
  ).toBeLessThanOrEqual(1);
}

export interface SmallTarget {
  tag: string;
  testid: string | null;
  cls: string;
  label: string;
  width: number;
  height: number;
}

/**
 * Mobile touch-target audit: every rendered button, link and ARIA tab must be
 * at least ~44 CSS pixels in both dimensions. Returns the offending elements
 * so assertions can print exactly what failed.
 */
export async function auditTouchTargets(
  page: Page,
  scope = "body",
  minSize = 43.5,
): Promise<SmallTarget[]> {
  return page.evaluate(
    ({ scope, minSize }) => {
      const root = document.querySelector(scope) ?? document.body;
      const results: SmallTarget[] = [];
      const elements = root.querySelectorAll<HTMLElement>("button, a[href], [role='tab']");
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (el.closest("[aria-hidden='true']")) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
          continue;
        }
        if (el.closest(".skip-link")) continue;
        if (rect.width < minSize || rect.height < minSize) {
          results.push({
            tag: el.tagName,
            testid: el.getAttribute("data-testid"),
            cls: (el.className || "").toString().slice(0, 48),
            label: (el.getAttribute("aria-label") || el.textContent || "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 40),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          });
        }
      }
      return results;
    },
    { scope, minSize },
  );
}

/** Assert an <img> is visible and decoded with a real natural size (no broken path). */
export async function expectImageLoaded(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible();
  await expect
    .poll(
      () =>
        locator.evaluate((node) => {
          const img = node as HTMLImageElement;
          return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
        }),
      {
        message: "image should finish loading with a non-zero natural size",
        timeout: 20_000,
      },
    )
    .toBe(true);
}

/** Attach a screenshot to the Playwright HTML report. */
export async function attachScreenshot(
  page: Page,
  testInfo: TestInfo,
  name: string,
): Promise<void> {
  const body = await page.screenshot({ fullPage: false });
  await testInfo.attach(name, { body, contentType: "image/png" });
}
