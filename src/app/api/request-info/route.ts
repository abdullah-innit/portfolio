import { NextResponse } from "next/server";
import {
  formatRequestSubject,
  formatRequestText,
  requestInfoSchema,
  type RequestInfoApiIssue,
  type RequestInfoApiResponse,
} from "@/lib/request-info";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Default destination for "shared on request" notifications. This address is
 * read on the server only and is never returned to the browser or bundled into
 * client code. `INFO_REQUEST_TO_EMAIL` may override it server-side.
 */
const DEFAULT_REQUEST_TO_EMAIL = "abdullahop31@gmail.com";

/** Resend HTTPS endpoint. `RESEND_API_BASE_URL` is an optional server-side override (e.g. for a local mock in tests). */
function resendEndpoint(): string {
  const base = process.env.RESEND_API_BASE_URL?.trim() || "https://api.resend.com";
  return `${base.replace(/\/+$/, "")}/emails`;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10;

/** Best-effort in-memory limiter (per server instance). */
const recentRequests = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (recentRequests.size > 600) {
    for (const [entryKey, stamps] of recentRequests) {
      if (stamps.every((stamp) => now - stamp > RATE_LIMIT_WINDOW_MS)) {
        recentRequests.delete(entryKey);
      }
    }
  }
  const stamps = (recentRequests.get(key) ?? []).filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_MS);
  if (stamps.length >= RATE_LIMIT_MAX) {
    recentRequests.set(key, stamps);
    return true;
  }
  stamps.push(now);
  recentRequests.set(key, stamps);
  return false;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

function json(body: RequestInfoApiResponse, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

interface DeliveryConfig {
  apiKey: string;
  to: string;
  from: string;
}

function getDeliveryConfig(): DeliveryConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!apiKey || !from) return null;
  const to = process.env.INFO_REQUEST_TO_EMAIL?.trim() || DEFAULT_REQUEST_TO_EMAIL;
  return { apiKey, to, from };
}

/** Reports whether request notifications are configured. Never exposes secrets or the destination address. */
export async function GET() {
  return json({ ok: true, configured: Boolean(getDeliveryConfig()) }, 200);
}

export async function POST(request: Request) {
  const config = getDeliveryConfig();
  if (!config) {
    return json(
      {
        ok: false,
        configured: false,
        code: "NOT_CONFIGURED",
        error: "Your CV request could not be sent right now. Please try again in a moment.",
      },
      503,
    );
  }

  if (isRateLimited(clientKey(request))) {
    return json(
      {
        ok: false,
        configured: true,
        code: "RATE_LIMITED",
        error: "Too many CV requests in a short time. Please wait a few minutes and try again.",
      },
      429,
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json(
      {
        ok: false,
        configured: true,
        code: "VALIDATION",
        error: "The request body must be valid JSON.",
      },
      400,
    );
  }

  const parsed = requestInfoSchema.safeParse(raw);
  if (!parsed.success) {
    const issues: RequestInfoApiIssue[] = parsed.error.issues.map((issue) => ({
      path: issue.path.join(".") || "form",
      message: issue.message,
    }));
    return json(
      {
        ok: false,
        configured: true,
        code: "VALIDATION",
        error: "Enter a valid email address and try again.",
        issues,
      },
      400,
    );
  }

  const { item, email } = parsed.data;
  const requestedAt = new Date();

  try {
    const response = await fetch(resendEndpoint(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: email,
        subject: formatRequestSubject(item, email),
        text: formatRequestText(item, email, requestedAt),
      }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

    if (!response.ok) {
      // Log only the status code. Never log the API key, destination, email or body.
      console.error(`[request-info] Email provider responded with status ${response.status}`);
      return json(
        {
          ok: false,
          configured: true,
          code: "PROVIDER_ERROR",
          error: "Your CV request could not be sent right now. Please try again in a moment.",
        },
        502,
      );
    }

    let id: string | undefined;
    try {
      const data = (await response.json()) as { id?: unknown };
      if (typeof data.id === "string") id = data.id;
    } catch {
      id = undefined;
    }

    return json({ ok: true, configured: true, id }, 200);
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    console.error(`[request-info] Delivery request failed (${timedOut ? "timeout" : "network error"})`);
    return json(
      {
        ok: false,
        configured: true,
        code: "PROVIDER_ERROR",
        error: "Your CV request could not be sent right now. Please try again in a moment.",
      },
      502,
    );
  }
}
