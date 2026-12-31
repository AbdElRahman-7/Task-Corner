"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@lib/api";
import { Lock } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      router.push("/main/auth/login?reset=success");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Could not reset your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authContainer">
      <div className="authCard animate-fadeIn">
        <div className="authHeader">
          <h1>Choose a new password</h1>
          <p>Reset links expire after 30 minutes.</p>
        </div>
        {token ? (
          <form onSubmit={submit} className="authForm">
            <div className="inputGroup">
              <label htmlFor="password">New password</label>
              <div className="inputWrapper">
                <input id="password" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
                <Lock className="inputWrapper__icon" size={18} />
              </div>
            </div>
            <button type="submit" className="authSubmitBtn" disabled={loading}>
              <span>{loading ? "Updating..." : "Update password"}</span>
            </button>
          </form>
        ) : <p role="alert">This reset link is missing or invalid.</p>}
        {error && <p role="alert">{error}</p>}
        <div className="authFooter"><Link href="/main/auth/login">Back to sign in</Link></div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
