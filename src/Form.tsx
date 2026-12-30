import { failed, sendEnquiry, useEnquiryConsent } from "./EnquiryConsent";
import { confirmSubmission } from "./AccountForm";
import { ArrowRight, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { z } from "zod";
import { db, forms, type Item } from "./data";
export const fields = [
  "attendees",
  "age batch message",
  "date type attendees requirements",
  "subject message",
  "interest experience availability message",
  "",
].map((s) => s.split(" ").filter(Boolean));
export default function Form({ kind, item }: { kind: number; item?: Item }) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<Record<string, string>>();
  const [msg, set] = useState("");
  const useMail = kind === 5 && import.meta.env.VITE_JCAC_NEWSLETTER === "1";
  const enabled = !!db || useMail;
  const minor = kind === 1 && Number(watch("age")) < 18;
  const enquiry = ["", "course", "venue", "contact"][kind];
  const consent = useEnquiryConsent(minor);
  const list =
    kind === 5
      ? ["email"]
      : [
          "name",
          "email",
          "phone",
          ...fields[kind].filter(
            (field) =>
              field !== "batch" ||
              ["kathak", "bharatanatyam"].includes(item?.slug ?? ""),
          ),
          ...(minor ? ["guardian"] : []),
        ];
  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        if (useMail) {
          try {
            const r = await fetch("/api/account", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ purpose: "subscribe", email: v.email }),
            });
            const result = await r.json();
            set(result.message);
            if (r.ok) reset();
          } catch {
            set("Could not connect. Please retry.");
          }
          return;
        }
        if (enquiry) {
          if (!consent.agreed || isSubmitting) return;
          set("Sending…");
          try {
            const values = Object.fromEntries(list.map(k => [k,v[k]]));
            if (!await sendEnquiry(enquiry, {...values, website:v.website, target:item?.title || ""}, consent.agreed))
              return set(failed);
            reset();
            consent.clear();
            confirmSubmission(forms[kind]);
          } catch { set(failed); }
          return;
        }
        if (!db) return;
        if (!z.string().email().safeParse(v.email).success)
          return set("Check your email address.");
        set("Sending…");
        try {
          const { error } = await db.rpc("submit_request", {
            kind: forms[kind],
            payload: { ...v, target: item?.slug || "", consent: true },
          });
          if (error)
            return set(
              [
                "Already submitted",
                "Registration closed",
                "Capacity exceeded",
                "Please try again later",
                "Check your details",
              ].includes(error.message)
                ? error.message
                : "Unable to submit. Please contact JCAC.",
            );
          reset();
          confirmSubmission(forms[kind]);
        } catch {
          set("Connection failed. Please retry.");
        }
      })}
    >
      {kind === 5 ? (
        <div className="signup">
          <Mail size={20} aria-hidden="true" />
          <input
            type="email"
            aria-label="Email address"
            autoComplete="email"
            placeholder="Your email address"
            required
            maxLength={254}
            disabled={!enabled}
            {...register("email")}
          />
          <button className="btn" disabled={!enabled || isSubmitting}>
            {isSubmitting ? "Sending…" : "Subscribe"}{" "}
            <ArrowRight aria-hidden="true" />
          </button>
        </div>
      ) : (
        <>
          <h3>
            {
              [
                "Register now",
                "Course enquiry",
                "Enquire about venue",
                "Write to us",
                "Become a volunteer",
              ][kind]
            }
          </h3>
          {list.map((f) => (
            <label key={f}>
              {(
                {
                  name: kind === 1 ? "Student name" : "Full name",
                  batch: "Preferred batch",
                  type: "Event type",
                  date: "Preferred date",
                  guardian: "Parent or guardian name",
                  interest: "Area of interest",
                } as Record<string, string>
              )[f] || f}
              <input
                {...register(f)}
                required={!["experience", "requirements", "batch"].includes(f)}
                type={
                  ["age", "attendees"].includes(f)
                    ? "number"
                    : f === "phone"
                      ? "tel"
                      : ["email", "date"].includes(f)
                        ? f
                        : "text"
                }
                min={f === "age" ? item?.age : 1}
                maxLength={f === "name" ? 100 : f === "email" ? 254 : 1000}
                pattern={f === "phone" ? "[+0-9 ]{8,20}" : undefined}
              />
            </label>
          ))}
        </>
      )}
      <input hidden tabIndex={-1} {...register("website")} />
      {enquiry ? consent.checkbox : <label>
        <input type="checkbox" disabled={kind === 5 && !enabled} required />{" "}
        {minor
          ? "I am the parent or guardian and consent to processing this enquiry."
          : kind === 5
            ? "I agree to receive JCAC news by email."
            : "I consent to JCAC using my details to handle this request."}
      </label>}
      {enquiry ? (
        <button className="btn" disabled={!consent.agreed || isSubmitting}>
          {isSubmitting ? "Sending…" : "Send enquiry"}
        </button>
      ) : kind === 5 ? (
        !enabled && <small>Local preview · submissions disabled</small>
      ) : db ? (
        <button className="btn" disabled={isSubmitting}>
          Submit
        </button>
      ) : (
        <small>Local preview · submissions disabled</small>
      )}
      <output>{msg}</output>
    </form>
  );
}
