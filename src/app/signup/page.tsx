"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { signUpUser } from "../../lib/supabaseAuth";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      await signUpUser(email.trim(), password);
      router.push("/start-trading");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign up.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-12">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Sign Up" subtitle="Create your Aegis account." />
          <div className="space-y-5 mt-6">
            <Input label="Email" type="email" value={email} onChange={setEmail} />
            <Input label="Password" type="password" value={password} onChange={setPassword} />
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <Button full onClick={handleSubmit} disabled={loading || !email || !password}>
              {loading ? "Creating account…" : "Sign Up"}
            </Button>
            <div className="text-center text-sm text-slate-600">
              Already have an account? <button type="button" className="font-semibold text-slate-950" onClick={() => router.push("/login")}>Login</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
