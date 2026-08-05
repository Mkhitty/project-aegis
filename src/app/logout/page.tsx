"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Button from "../../components/Button";
import { useSession } from "../../context/SessionContext";

export default function LogoutPage() {
  const router = useRouter();
  const { logout, loading, error } = useSession();

  React.useEffect(() => {
    logout().then(() => router.push("/login")).catch(() => router.push("/login"));
  }, [logout, router]);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-12">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Logout" subtitle="Signing you out." />
          <div className="space-y-5 mt-6">
            <p className="text-sm leading-7 text-slate-600">
              {loading ? "Signing out…" : error ? error : "Please wait while we sign you out."}
            </p>
            {!loading && error ? (
              <Button full onClick={() => logout().then(() => router.push("/login"))}>
                Try Again
              </Button>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
