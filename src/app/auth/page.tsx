
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Role = "customer" | "owner";

export default function AuthPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleForgotPassword() {
    if (!email) {
      setMessage("Please enter your email address first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) throw error;

      setMessage("Password reset email sent! Please check your inbox.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not send reset email."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              phone,
              role,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Account created successfully! Redirecting...");
          router.push("/");
          router.refresh();
        } else {
          setMessage(
            "Account created! Please check your email to verify your account before logging in."
          );
          setMode("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        if (profileError) throw profileError;

        if (profile.role !== role) {
          await supabase.auth.signOut();
          throw new Error(
            "This account belongs to a different role. Please select the correct account type."
          );
        }

        router.push("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "linear-gradient(135deg, #fff7ed, #ffedd5)",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "440px",
          padding: "32px",
          borderRadius: "24px",
          background: "white",
          boxShadow: "0 18px 60px rgba(124,45,18,0.12)",
        }}
      >
        <a
          href="/"
          style={{
            color: "#ea580c",
            textDecoration: "none",
            fontWeight: 800,
          }}
        >
          ← LockTheSeat
        </a>

        <h1 style={{ fontSize: "30px", marginBottom: "8px" }}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>

        <p style={{ color: "#78716c", marginTop: 0 }}>
          {mode === "signup"
            ? "Join LockTheSeat and get started."
            : "Log in to your LockTheSeat account."}
        </p>

        <div style={{ display: "flex", gap: "10px", margin: "24px 0" }}>
          {(["customer", "owner"] as Role[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              style={{
                flex: 1,
                padding: "13px 8px",
                borderRadius: "12px",
                border:
                  role === item
                    ? "2px solid #ea580c"
                    : "1px solid #e7e5e4",
                background: role === item ? "#fff7ed" : "white",
                color: role === item ? "#c2410c" : "#57534e",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {item === "customer" ? "Customer" : "Restaurant Owner"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label style={labelStyle}>
                Full name
                <input
                  style={inputStyle}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </label>

              <label style={labelStyle}>
                Mobile number
                <input
                  style={inputStyle}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your mobile number"
                  type="tel"
                  required
                />
              </label>
            </>
          )}

          <label style={labelStyle}>
            Email address
            <input
              style={inputStyle}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label style={labelStyle}>
            Password
            <input
              style={inputStyle}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>

          {mode === "login" && (
            <div style={{ textAlign: "right", marginBottom: "12px" }}>
              <button
                type="button"
                disabled={loading}
                onClick={handleForgotPassword}
                style={{
                  border: "none",
                  background: "none",
                  color: "#ea580c",
                  fontWeight: 700,
                  cursor: loading ? "wait" : "pointer",
                }}
              >
                Forgot Password?
              </button>
            </div>
          )}

          {message && (
            <p
              role="status"
              style={{
                padding: "12px",
                borderRadius: "10px",
                background: "#fff7ed",
                color: "#9a3412",
                fontSize: "14px",
                overflowWrap: "anywhere",
              }}
            >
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
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", color: "#57534e" }}>
          {mode === "signup"
            ? "Already have an account?"
            : "New to LockTheSeat?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setMessage("");
            }}
            style={{
              border: "none",
              background: "none",
              color: "#ea580c",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {mode === "signup" ? "Log in" : "Sign up"}
          </button>
        </p>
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
  outlineColor: "#ea580c",
};
