"use client";

import { useId, useState, type FormEvent } from "react";
import { Check, Info, Send } from "lucide-react";
import { useRequestInfo } from "@/hooks/useRequestInfo";
import type { RequestItem } from "@/lib/request-info";

/**
 * CV request form. The visitor enters their email, the server emails Abdullah
 * a notification with that address, and the destination inbox stays private.
 */
export function RequestInfoButton({
  item,
  testId,
}: {
  item: RequestItem;
  testId: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const emailId = `${uid}-email`;
  const statusId = `${uid}-status`;
  const [email, setEmail] = useState("");
  const { state, request, clearError } = useRequestInfo(item);
  const sending = state.kind === "sending";
  const sent = state.kind === "success";
  const errored = state.kind === "error";

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void request(email);
  };

  return (
    <form className="request-action" onSubmit={onSubmit} noValidate>
      <div className={`field${errored ? " has-error" : ""}`}>
        <label htmlFor={emailId}>
          Your email <span className="field__req" aria-hidden="true">*</span>
        </label>
        <input
          id={emailId}
          type="email"
          className="input"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          maxLength={200}
          value={email}
          disabled={sending || sent}
          aria-invalid={errored ? "true" : undefined}
          aria-describedby={errored ? statusId : undefined}
          data-testid={`${testId}-email`}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errored) clearError();
          }}
        />
      </div>
      <button
        type="submit"
        className={`btn btn--ghost btn--sm request-btn${sent ? " request-btn--sent" : ""}`}
        data-testid={testId}
        data-state={state.kind}
        disabled={sending || sent}
        aria-label={sent ? "Request sent" : "Request the CV by email"}
      >
        {sent ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Send size={14} aria-hidden="true" />
        )}
        {sent ? "Requested" : sending ? "Requesting…" : "Request"}
      </button>
      {errored || sent ? (
        <p
          id={statusId}
          className={`request-status request-status--${state.kind}`}
          role={errored ? "alert" : "status"}
          aria-live="polite"
          data-testid={`${testId}-status`}
          data-kind={state.kind}
        >
          {errored ? <Info size={13} aria-hidden="true" /> : null}
          <span>{state.text}</span>
        </p>
      ) : null}
    </form>
  );
}
