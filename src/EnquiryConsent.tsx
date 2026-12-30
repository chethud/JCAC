import { useState } from "react";

export async function sendEnquiry(kind: string, fields: Record<string,string>, consent: boolean) {
  if (!consent) return false;
  const response = await fetch("/api/enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...fields, kind, consent }),
  });
  return response.ok && (await response.json()).success === true;
}

export function useEnquiryConsent(minor = false) {
  const [agreement, setAgreement] = useState("");
  const scope = minor ? "guardian" : "self";
  const agreed = agreement === scope;
  const checkbox = (
    <label className="enquiry-consent">
      <input type="checkbox" required checked={agreed}
        onChange={e => setAgreement(e.target.checked ? scope : "")} />
      <span>
        {minor
          ? "I am the student’s parent or guardian. I agree to share the student’s details and my own with JCAC"
          : "I agree to share my information with JCAC"}{" "}
        and accept the{" "}
        <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer">
          <u>Terms and Conditions</u>
        </a>.
      </span>
    </label>
  );
  return { agreed, checkbox, clear: () => setAgreement("") };
}
export const failed = "Unable to send. Please try again or email info@jcacmysuru.com.";
