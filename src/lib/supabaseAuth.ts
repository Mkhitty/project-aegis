import { getSupabaseClient } from "./supabaseClient";
import type { Session as SupabaseSession } from "@supabase/supabase-js";

export type AuthUser = {
  id: string;
  email: string | null;
};

export async function getAuthSession(): Promise<SupabaseSession | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const session = await getAuthSession();
  if (!session?.user) {
    return null;
  }
  return { id: session.user.id, email: session.user.email ?? null };
}

export async function signUpUser(email: string, password: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) {
    throw error;
  }
  return data;
}

export async function signInUser(email: string, password: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw error;
  }
  return data;
}

export async function signOutUser() {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

export async function upsertProfile(user: AuthUser) {
  const supabase = getSupabaseClient();
  const response = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email ?? "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (response.error) {
    throw response.error;
  }
}
