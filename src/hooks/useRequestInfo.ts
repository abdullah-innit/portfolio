"use client";

import { useCallback, useRef, useState } from "react";
import { audioEngine } from "@/lib/audio";
import {
  requestInfoSchema,
  type RequestInfoApiResponse,
  type RequestItem,
} from "@/lib/request-info";

export type RequestInfoState =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; text: string }
  | { kind: "error"; text: string };

const SUCCESS_TEXT = "Request sent. Abdullah has been notified and will email the CV to you.";
const ERROR_TEXT = "Your CV request could not be sent right now. Please try again in a moment.";

/**
 * Sends a CV request notification. The server owns the destination address and
 * the Resend credentials; the browser sends the item key plus the requester's
 * email and reports the server's answer.
 */
export function useRequestInfo(item: RequestItem) {
  const [state, setState] = useState<RequestInfoState>({ kind: "idle" });
  const inFlight = useRef(false);

  const request = useCallback(
    async (email: string) => {
      if (inFlight.current) return;
      const parsed = requestInfoSchema.safeParse({ item, email });
      if (!parsed.success) {
        setState({
          kind: "error",
          text: parsed.error.issues[0]?.message ?? "Please enter a valid email address.",
        });
        audioEngine.play("error");
        return;
      }

      inFlight.current = true;
      setState({ kind: "sending" });
      try {
        const response = await fetch("/api/request-info", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
          cache: "no-store",
        });
        let data: RequestInfoApiResponse | null = null;
        try {
          data = (await response.json()) as RequestInfoApiResponse;
        } catch {
          data = null;
        }

        if (response.ok && data?.ok === true) {
          setState({ kind: "success", text: SUCCESS_TEXT });
          audioEngine.play("success");
          return;
        }

        setState({
          kind: "error",
          text: data?.error ?? ERROR_TEXT,
        });
        audioEngine.play("error");
      } catch {
        setState({ kind: "error", text: ERROR_TEXT });
        audioEngine.play("error");
      } finally {
        inFlight.current = false;
      }
    },
    [item],
  );

  const clearError = useCallback(() => {
    setState((current) => (current.kind === "error" ? { kind: "idle" } : current));
  }, []);

  return { state, request, clearError };
}
