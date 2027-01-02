import { useState } from "react";
import { Link } from "react-router-dom";
export function confirmSubmission(kind: string) {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer ??= [];
  w.dataLayer.push({ event: "jcac_submission", form: kind });
  window.history.replaceState(
    {
      ...window.history.state,
      usr: { sent: true, kind },
      key: Date.now().toString(36),
    },
    "",
    "/thank-you",
  );
  window.dispatchEvent(new PopStateEvent("popstate"));
}
export function AccountForm({ path, email }: { path: string; email: string }) {
  const [message, set] = useState(""),
    [busy, wait] = useState(false);
  const token =
    typeof window === "undefined"
      ? ""
      : new URLSearchParams(window.location.hash.slice(1)).get("token");
  const staff = ["/password-reset", "/verify-account"].includes(path);
  const reset = path === "/password-reset",
    signup = path === "/coming-soon",
    stop = path === "/unsubscribe";
  const purpose = staff
    ? reset
      ? "reset"
      : "verify"
    : signup
      ? "subscribe"
      : stop
        ? "unsubscribe"
        : "preferences";
  return (
    <div className="account-box">
      <h2>
        {staff
          ? "JCAC staff access"
          : signup
            ? "Letters from JCAC"
            : "Cultural newsletter"}
      </h2>
      <p>
        {staff
          ? token
            ? reset
              ? "Choose a new password for the staff account."
              : "Confirm the staff email address."
            : "Request a secure link at the registered staff address."
          : signup
            ? "Sign up for news of our launch, classes and performances."
            : stop
              ? "Stop receiving JCAC newsletter emails."
              : "Choose how often you hear from JCAC."}
      </p>
      <form className="request-form single-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const fields = Object.fromEntries(new FormData(e.currentTarget));
          wait(true);
          set("");
          try {
            const response = await fetch("/api/account", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...fields, purpose, token }),
            });
            const result = await response.json();
            if (response.ok && token) {
              confirmSubmission(purpose);
              return;
            }
            set(result.message || "Please try again later.");
          } catch {
            set("Unable to connect. Please try again.");
          } finally {
            wait(false);
          }
        }}
      >
        {!staff && !token && (
          <label>
            Email address
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
        )}
        {reset && token && (
          <label>
            New password (at least 12 characters)
            <input
              type="password"
              name="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {purpose === "preferences" && token && (
          <label>
            Delivery
            <select name="frequency" required defaultValue="">
              <option value="" disabled>
                Choose a frequency
              </option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="off">Unsubscribe</option>
            </select>
          </label>
        )}
        {signup && !token && (
          <label>
            <input type="checkbox" required /> I agree to receive JCAC news by
            email.
          </label>
        )}
        <button className="btn" disabled={busy}>
          {busy
            ? "Please wait…"
            : token
              ? {
                  reset: "Reset password",
                  verify: "Confirm email",
                  subscribe: "Confirm subscription",
                  unsubscribe: "Unsubscribe",
                  preferences: "Save preferences",
                }[purpose]
              : signup
                ? "Subscribe"
                : "Email a secure link"}
        </button>
        <output aria-live="polite">{message}</output>
      </form>
      {staff ? (
        <a href="/admin">Staff sign in →</a>
      ) : (
        !stop && <Link to="/unsubscribe">Unsubscribe →</Link>
      )}
      <p>
        Need help? <a href={"mailto:" + email}>{email}</a>
      </p>
    </div>
  );
}
