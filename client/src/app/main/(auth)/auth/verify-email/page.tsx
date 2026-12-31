"use client";

import { Suspense, useState } from "react";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@lib/api";
import { loginSuccess } from "@store/authSlice";
import { ArrowRight, Mail } from "lucide-react";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const verify = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      const { token: sessionToken, ...user } = data;
      dispatch(loginSuccess({ user, token: sessionToken }));
      router.push("/");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Email verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const resend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setMessage(data?.message || "If the account needs verification, a link was sent.");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Could not resend the verification email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authContainer">
      <div className="authCard animate-fadeIn">
        <div className="authHeader">
          <h1>Verify your email</h1>
          <p>Use the link sent to your inbox to activate your TaskCorner account.</p>
        </div>
        {token ? (
          <button type="button" className="authSubmitBtn" disabled={loading} onClick={verify}>
            <span>{loading ? "Verifying..." : "Verify email"}</span>
            {!loading && <ArrowRight size={18} />}
          </button>
        ) : null}
        <form onSubmit={resend} className="authForm">
          <div className="inputGroup">
            <label htmlFor="email">Email address</label>
            <div className="inputWrapper">
              <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              <Mail className="inputWrapper__icon" size={18} />
            </div>
          </div>
          <button type="submit" className="authSubmitBtn" disabled={loading}>
            <span>{loading ? "Sending..." : "Resend verification email"}</span>
          </button>
        </form>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailForm />
    </Suspense>
  );
}
