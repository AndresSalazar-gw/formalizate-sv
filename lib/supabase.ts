"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;
let sessionPromise: Promise<string | null> | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );
  }
  return client;
}

/** Garantiza una sesión anónima y devuelve el user id. */
export function ensureSession(): Promise<string | null> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const sb = supabase();
      const { data } = await sb.auth.getSession();
      if (data.session?.user) return data.session.user.id;
      const { data: anon, error } = await sb.auth.signInAnonymously();
      if (error) {
        console.error("Error en auth anónima:", error.message);
        sessionPromise = null;
        return null;
      }
      return anon.user?.id ?? null;
    })();
  }
  return sessionPromise;
}

const KEY = "formalizate_negocio_id";

export function setNegocioId(id: string) {
  localStorage.setItem(KEY, id);
}

/** Devuelve el negocio actual: el guardado localmente o el más reciente del usuario. */
export async function getNegocioId(): Promise<string | null> {
  const uid = await ensureSession();
  const local = localStorage.getItem(KEY);
  if (local) return local;
  if (!uid) return null;
  const { data } = await supabase()
    .from("negocios")
    .select("id")
    .eq("user_id", uid)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (data?.id) setNegocioId(String(data.id));
  return data?.id ? String(data.id) : null;
}
