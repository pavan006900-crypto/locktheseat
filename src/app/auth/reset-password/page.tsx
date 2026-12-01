
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage("Password updated successfully! Redirecting to login...");

      await supabase.auth.signOut();

      setTimeout(() => {
        router.push("/auth");
      }, 2000);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not update your password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      padding: "24px",
      background: "linear-gradient(135deg, #fff7ed, #ffedd5)",
      fontFamily: "Arial, sans-serif",
    }}>
      <section style={{
        width: "100%",
        maxWidth: "440px",
        padding: "32px",
        borderRadius: "24px",
        background: "white",
        boxShadow: "0 18px 60px rgba(124,45,18,0.12)",
      }}>
        <a href="/" style={{
          color: "#ea580c",
          textDecoration: "none",
          fontWeight: 800,
        }}>
          ← LockTheSeat
        </a>

        <h1 style={{ fontSize: "28px" }}>Set a new password</h1>

        <p style={{ color: "#78716c" }}>
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>
            New password
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
              placeholder="At least 8 characters"
            />
          </label>

          <label style={labelStyle}>
            Confirm new password
            <input
              style={inputStyle}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
              placeholder="Enter password again"
            />
          </label>

          {message && (
            <p role="status" style={{
              padding: "12px",
              borderRadius: "10px",
              background: "#fff7ed",
              color: "#9a3412",
              fontSize: "14px",
              overflowWrap: "anywhere",
            }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "12px",
              border: "none",
              borderRadius: "12px",
              background: loading ? "#fdba74" : "#ea580c",
              color: "white",
              fontWeight: 800,
              fontSize: "16px",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Please wait..." : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "16px",
  fontWeight: 700,
  fontSize: "14px",
  color: "#44403c",
};

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginTop: "7px",
  border: "1px solid #d6d3d1",
  borderRadius: "10px",
  fontSize: "15px",
};
