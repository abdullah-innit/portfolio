import { test, expect } from "@playwright/test";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:http";
import net from "node:net";
import path from "node:path";
import { expectNoProblems, trackProblems } from "./helpers";

interface MockEmailRequest {
  method: string;
  url: string;
  authorization: string | undefined;
  contentType: string | undefined;
  body: Record<string, unknown> | null;
  raw: string;
}

type MockFailMode = "none" | "provider" | "network";

interface MockResend {
  port: number;
  requests: MockEmailRequest[];
  setFailMode: (mode: MockFailMode) => void;
  close: () => Promise<void>;
}

/** Local stand-in for the Resend `/emails` endpoint; no real email ever leaves the machine. */
async function startMockResend(): Promise<MockResend> {
  const requests: MockEmailRequest[] = [];
  const control: { failMode: MockFailMode } = { failMode: "none" };
  const server: Server = createServer((req, res) => {
    void (async () => {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString("utf8");
      let body: Record<string, unknown> | null = null;
      try {
        body = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
      } catch {
        body = null;
      }
      requests.push({
        method: req.method ?? "",
        url: req.url ?? "",
        authorization: req.headers.authorization,
        contentType: req.headers["content-type"],
        body,
        raw,
      });

      if (req.method !== "POST" || req.url !== "/emails") {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "not found" }));
        return;
      }

      const text = typeof body?.text === "string" ? body.text : "";
      if (control.failMode === "network" || text.includes("simulate-network-error")) {
        // Abruptly drop the connection so the route's fetch rejects.
        req.socket.destroy();
        return;
      }
      if (control.failMode === "provider" || text.includes("simulate-provider-error")) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "mock provider failure" }));
        return;
      }

      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: "mock-email-id" }));
    })();
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  return {
    port,
    requests,
    setFailMode: (mode) => {
      control.failMode = mode;
    },
    close: async () => {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    },
  };
}

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => resolve(port));
    });
  });
}

async function stopChild(child: ChildProcess | null): Promise<void> {
  if (!child || child.exitCode !== null) return;
  const exited = new Promise<void>((resolve) => {
    child.once("exit", () => resolve());
  });
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
  await Promise.race([
    exited,
    new Promise<void>((resolve) => setTimeout(() => resolve(), 5_000)),
  ]);
}

const CV_GENERIC_ERROR = "Your CV request could not be sent right now. Please try again in a moment.";
const CV_SUCCESS_TEXT = "Request sent. Abdullah has been notified and will email the CV to you.";

test.describe("CV request API: unconfigured deployment", () => {
  test("reports configured:false, refuses the CV request with a clean generic 503, and the removed message endpoint stays gone", async ({
    request,
  }) => {
    const status = await request.get("/api/request-info");
    expect(status.status()).toBe(200);
    const statusBody = await status.json();
    expect(statusBody).toEqual({ ok: true, configured: false });
    expect(JSON.stringify(statusBody)).not.toContain("abdullahop31@gmail.com");

    const post = await request.post("/api/request-info", {
      data: { item: "cv", email: "visitor@example.test" },
      headers: { "x-forwarded-for": "203.0.113.20" },
    });
    expect(post.status()).toBe(503);
    const body = await post.json();
    expect(body).toEqual({
      ok: false,
      configured: false,
      code: "NOT_CONFIGURED",
      error: CV_GENERIC_ERROR,
    });
    expect(JSON.stringify(body)).not.toContain("abdullahop31@gmail.com");

    // The message form and its API route were removed completely.
    const removedGet = await request.get("/api/contact");
    expect(removedGet.status()).toBe(404);
    const removedPost = await request.post("/api/contact", {
      data: {
        name: "Test Applicant",
        email: "applicant@example.test",
        message: "The message endpoint should no longer exist.",
      },
    });
    expect(removedPost.status()).toBe(404);
  });
});

test.describe("CV request API: configured Resend delivery (mocked provider)", () => {
  test.describe.configure({ mode: "serial", timeout: 150_000 });

  let mock: MockResend;
  let child: ChildProcess | null = null;
  let serverUrl = "";
  const serverLogs: string[] = [];

  test.beforeAll(async () => {
    mock = await startMockResend();
    const port = await getFreePort();
    serverUrl = `http://127.0.0.1:${port}`;
    const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
    child = spawn(process.execPath, [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: "production",
        NEXT_TELEMETRY_DISABLED: "1",
        RESEND_API_KEY: "re_test_mock_key",
        CONTACT_FROM_EMAIL: "Portfolio <portfolio@example.test>",
        RESEND_API_BASE_URL: `http://127.0.0.1:${mock.port}`,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const record = (chunk: Buffer) => {
      serverLogs.push(chunk.toString("utf8"));
      if (serverLogs.length > 80) serverLogs.shift();
    };
    child.stdout?.on("data", record);
    child.stderr?.on("data", record);

    // Wait until the temporary production server answers as a configured deployment.
    const deadline = Date.now() + 60_000;
    let lastProblem = "no response yet";
    while (Date.now() < deadline) {
      if (child.exitCode !== null) {
        throw new Error(
          `Temporary next server exited early with code ${child.exitCode}:\n${serverLogs.join("")}`,
        );
      }
      try {
        const response = await fetch(`${serverUrl}/api/request-info`, { cache: "no-store" });
        if (response.ok) {
          const body = (await response.json()) as { configured?: boolean };
          if (body.configured === true) return;
          lastProblem = `configured=${String(body.configured)}`;
        } else {
          lastProblem = `HTTP ${response.status}`;
        }
      } catch (error) {
        lastProblem = error instanceof Error ? error.message : String(error);
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    throw new Error(
      `Temporary server on ${serverUrl} did not become ready (${lastProblem}):\n${serverLogs.join("")}`,
    );
  });

  test.afterAll(async () => {
    await stopChild(child);
    child = null;
    if (mock) await mock.close();
  });

  test("GET reports configured, the removed message endpoint stays gone, and invalid CV payloads never reach Resend", async ({
    request,
  }) => {
    const status = await request.get(`${serverUrl}/api/request-info`);
    expect(status.status()).toBe(200);
    const statusBody = await status.json();
    expect(statusBody).toEqual({ ok: true, configured: true });
    expect(JSON.stringify(statusBody)).not.toContain("abdullahop31@gmail.com");

    const removedGet = await request.get(`${serverUrl}/api/contact`);
    expect(removedGet.status()).toBe(404);
    const removedPost = await request.post(`${serverUrl}/api/contact`, {
      data: {
        name: "Test Applicant",
        email: "applicant@example.test",
        message: "The message endpoint should no longer exist even when Resend is configured.",
      },
    });
    expect(removedPost.status()).toBe(404);

    const before = mock.requests.length;

    // Invalid JSON, unknown items and missing/invalid emails are rejected before Resend is called.
    const badJson = await request.post(`${serverUrl}/api/request-info`, {
      data: Buffer.from("{ nope", "utf8"),
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "198.51.100.21",
      },
    });
    expect(badJson.status()).toBe(400);
    expect(await badJson.json()).toMatchObject({
      ok: false,
      configured: true,
      code: "VALIDATION",
      error: "The request body must be valid JSON.",
    });

    const badItem = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "phone", email: "someone@example.test" },
      headers: { "x-forwarded-for": "198.51.100.21" },
    });
    expect(badItem.status()).toBe(400);
    const badItemBody = await badItem.json();
    expect(badItemBody).toMatchObject({
      ok: false,
      configured: true,
      code: "VALIDATION",
      error: "Enter a valid email address and try again.",
    });
    expect((badItemBody.issues as { path: string }[]).map((issue) => issue.path)).toContain("item");

    const missingEmail = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "cv" },
      headers: { "x-forwarded-for": "198.51.100.21" },
    });
    expect(missingEmail.status()).toBe(400);
    const missingEmailBody = await missingEmail.json();
    expect(missingEmailBody).toMatchObject({
      ok: false,
      configured: true,
      code: "VALIDATION",
      error: "Enter a valid email address and try again.",
    });
    expect((missingEmailBody.issues as { path: string }[]).map((issue) => issue.path)).toContain(
      "email",
    );

    const badEmail = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "cv", email: "not-an-email" },
      headers: { "x-forwarded-for": "198.51.100.21" },
    });
    expect(badEmail.status()).toBe(400);
    const badEmailBody = await badEmail.json();
    expect(badEmailBody).toMatchObject({
      ok: false,
      configured: true,
      code: "VALIDATION",
      error: "Enter a valid email address and try again.",
    });
    expect((badEmailBody.issues as { path: string }[]).map((issue) => issue.path)).toContain(
      "email",
    );
    expect(mock.requests.length).toBe(before);
  });

  test("valid CV request notifies the default inbox with requester details and provider or network failures fail cleanly", async ({
    request,
  }) => {
    const before = mock.requests.length;

    // Valid CV request: notification goes to the server-side default with the requester's email.
    const ok = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "cv", email: "  requester@example.test  " },
      headers: { "x-forwarded-for": "198.51.100.22" },
    });
    expect(ok.status()).toBe(200);
    const okBody = await ok.json();
    expect(okBody).toEqual({ ok: true, configured: true, id: "mock-email-id" });
    expect(JSON.stringify(okBody)).not.toContain("abdullahop31@gmail.com");
    expect(mock.requests.length).toBe(before + 1);
    const sent = mock.requests[mock.requests.length - 1];
    expect(sent.method).toBe("POST");
    expect(sent.url).toBe("/emails");
    expect(sent.authorization).toBe("Bearer re_test_mock_key");
    expect(sent.contentType).toContain("application/json");
    expect(sent.body).toMatchObject({
      from: "Portfolio <portfolio@example.test>",
      to: ["abdullahop31@gmail.com"],
      reply_to: "requester@example.test",
      subject: "CV request from requester@example.test",
    });
    const text = String(sent.body?.text);
    expect(text).toContain("Someone requested my CV");
    expect(text).toContain("Requested item: CV");
    expect(text).toContain("Requester email: requester@example.test");
    expect(text).toMatch(/Requested at: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z \(UTC\)/);
    expect(text).toContain("Reply to this email to send the CV to the requester.");

    // Provider and network failures return clean generic 502s and never claim success.
    mock.setFailMode("provider");
    try {
      const providerError = await request.post(`${serverUrl}/api/request-info`, {
        data: { item: "cv", email: "provider.cv@example.test" },
        headers: { "x-forwarded-for": "198.51.100.24" },
      });
      expect(providerError.status()).toBe(502);
      const providerBody = await providerError.json();
      expect(providerBody).toEqual({
        ok: false,
        configured: true,
        code: "PROVIDER_ERROR",
        error: CV_GENERIC_ERROR,
      });

      mock.setFailMode("network");
      const networkError = await request.post(`${serverUrl}/api/request-info`, {
        data: { item: "cv", email: "network.cv@example.test" },
        headers: { "x-forwarded-for": "198.51.100.25" },
      });
      expect(networkError.status()).toBe(502);
      expect(await networkError.json()).toEqual({
        ok: false,
        configured: true,
        code: "PROVIDER_ERROR",
        error: CV_GENERIC_ERROR,
      });
    } finally {
      mock.setFailMode("none");
    }
  });

  test("browser UI: contact overlay shows only public links and the CV request form, and CV requests report success and errors cleanly", async ({
    page,
  }) => {
    const problems = trackProblems(page);

    await page.goto(`${serverUrl}/?quality=low`, { waitUntil: "domcontentloaded" });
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
    if (
      (await page.getByTestId("experience").getAttribute("data-phase")) === "intro" &&
      (await page.getByTestId("intro-skip").isVisible().catch(() => false))
    ) {
      await page.getByTestId("intro-skip").click({ timeout: 5_000 }).catch(() => {
        // The intro may have auto-finished between visibility check and click.
      });
    }
    await page.waitForFunction(
      () =>
        document.querySelector("[data-testid='experience']")?.getAttribute("data-phase") ===
        "explore",
      undefined,
      { timeout: 30_000 },
    );

    // Walk the tunnel to the contact overlay on the configured temporary server.
    await page.getByTestId("top-nav-contact").click();
    const overlay = page.getByTestId("contact-overlay");
    await expect(overlay).toBeVisible({ timeout: 25_000 });

    // No unconfigured/ENV notices anywhere; public contact links and CV request form are shown.
    await expect(overlay.getByTestId("contact-config-notice")).toHaveCount(0);
    await expect(overlay.getByText(/not configured|environment variable|RESEND_API_KEY/i)).toHaveCount(
      0,
    );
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

    // The message form was removed completely: only public links and the CV request remain.
    await expect(overlay.getByTestId("contact-form")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-submit")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-copy")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-mailto")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-name")).toHaveCount(0);
    await expect(overlay.getByTestId("contact-message")).toHaveCount(0);
    await expect(overlay.getByRole("button", { name: /Send message|Copy message/i })).toHaveCount(0);
    await expect(overlay.locator("form")).toHaveCount(1);
    await expect(overlay.locator(".contact-card")).toHaveCount(0);

    // CV request form: client validation, clean error on provider failure, then success.
    const cvEmail = overlay.getByTestId("contact-cv-request-email");
    const cvRequest = overlay.getByTestId("contact-cv-request");
    const cvStatus = overlay.getByTestId("contact-cv-request-status");
    await expect(cvEmail).toBeVisible();
    await expect(cvRequest).toBeEnabled();
    await expect(cvRequest).toContainText("Request");

    await cvRequest.click();
    await expect(cvStatus).toHaveAttribute("data-kind", "error");
    await expect(cvStatus).toContainText("Please enter your email address.");
    await expect(cvRequest).toBeEnabled();

    mock.setFailMode("provider");
    try {
      await cvEmail.fill("cv.requester@example.test");
      const requestBefore = mock.requests.length;
      await cvRequest.click();
      await expect(cvStatus).toHaveAttribute("data-kind", "error");
      await expect(cvStatus).toHaveText(CV_GENERIC_ERROR);
      await expect(cvRequest).toBeEnabled();
      await expect(cvRequest).toContainText("Request");
      await expect(cvRequest).toHaveAttribute("data-state", "error");
      await expect(cvEmail).toHaveValue("cv.requester@example.test");
      expect(mock.requests.length).toBe(requestBefore + 1);
      const failedAttempt = mock.requests[mock.requests.length - 1];
      expect(failedAttempt.body).toMatchObject({
        to: ["abdullahop31@gmail.com"],
        reply_to: "cv.requester@example.test",
        subject: "CV request from cv.requester@example.test",
      });
    } finally {
      mock.setFailMode("none");
    }

    const successBefore = mock.requests.length;
    await cvRequest.click();
    await expect(cvStatus).toHaveAttribute("data-kind", "success");
    await expect(cvStatus).toHaveText(CV_SUCCESS_TEXT);
    await expect(cvRequest).toBeDisabled();
    await expect(cvRequest).toContainText("Requested");
    await expect(cvEmail).toBeDisabled();
    expect(mock.requests.length).toBe(successBefore + 1);
    const requested = mock.requests[mock.requests.length - 1];
    expect(requested.body).toMatchObject({
      from: "Portfolio <portfolio@example.test>",
      to: ["abdullahop31@gmail.com"],
      reply_to: "cv.requester@example.test",
      subject: "CV request from cv.requester@example.test",
    });
    expect(String(requested.body?.text)).toContain("Requested item: CV");
    expect(String(requested.body?.text)).toContain("Requester email: cv.requester@example.test");

    // Escape closes the overlay and restores focus to the nav trigger.
    await page.keyboard.press("Escape");
    await expect(overlay).toBeHidden();
    await expect(page.getByTestId("top-nav-contact")).toBeFocused();

    // The browser logs the deliberate 502 responses as resource errors; nothing
    // else is allowed. (The provider's 500 is server-to-server only.)
    const unexpected = problems.filter(
      (problem) =>
        !/Failed to load resource: the server responded with a status of 502/.test(problem),
    );
    expectNoProblems(unexpected);
  });

  test("request-info rate limiter allows ten attempts per client key and blocks the eleventh before parsing", async ({
    request,
  }) => {
    const before = mock.requests.length;
    const forwardedFor = "198.51.100.26, 10.0.0.9";

    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const response = await request.post(`${serverUrl}/api/request-info`, {
        data: Buffer.from(`{not-json-${attempt}`, "utf8"),
        headers: { "content-type": "application/json", "x-forwarded-for": forwardedFor },
      });
      expect(response.status(), `attempt ${attempt} should be parsed and validated`).toBe(400);
      expect((await response.json()).code).toBe("VALIDATION");
    }

    const limited = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "cv", email: "limited@example.test" },
      headers: { "x-forwarded-for": forwardedFor },
    });
    expect(limited.status()).toBe(429);
    const limitedBody = await limited.json();
    expect(limitedBody).toEqual({
      ok: false,
      configured: true,
      code: "RATE_LIMITED",
      error: "Too many CV requests in a short time. Please wait a few minutes and try again.",
    });
    expect(mock.requests.length).toBe(before);

    // Another client key is unaffected and can still notify.
    const other = await request.post(`${serverUrl}/api/request-info`, {
      data: { item: "cv", email: "other.cv@example.test" },
      headers: { "x-forwarded-for": "198.51.100.27" },
    });
    expect(other.status()).toBe(200);
    expect(await other.json()).toMatchObject({ ok: true, configured: true });
    expect(mock.requests.length).toBe(before + 1);
    expect(mock.requests[mock.requests.length - 1].body).toMatchObject({
      to: ["abdullahop31@gmail.com"],
      reply_to: "other.cv@example.test",
      subject: "CV request from other.cv@example.test",
    });
  });
});
