"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@lib/api";
import { Mail } from "lucide-react";

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setMessage(data?.message || "If the account exists, a reset link was sent.");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Could not request a password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authContainer">
      <div className="authCard animate-fadeIn">
        <div className="authHeader">
          <h1>Reset your password</h1>
          <p>If an account matches this email, we&apos;ll send a reset link.</p>
        </div>
        <form onSubmit={submit} className="authForm">
          <div className="inputGroup">
            <label htmlFor="email">Email address</label>
            <div className="inputWrapper">
              <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <Mail className="inputWrapper__icon" size={18} />
            </div>
          </div>
          <button type="submit" className="authSubmitBtn" disabled={loading}>
            <span>{loading ? "Sending..." : "Send reset link"}</span>
          </button>
        </form>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
        <div className="authFooter"><Link href="/main/auth/login">Back to sign in</Link></div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
