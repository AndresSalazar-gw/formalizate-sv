"use client";
import { ensureSession, setNegocioId, supabase } from "@/lib/supabase";
import { generarPasos, type Paso, type Perfil } from "@/lib/rutas";

/** Guarda el negocio, genera sus pasos y lo deja como negocio activo. */
export async function crearRuta(perfil: Perfil): Promise<{ negocioId: string; pasos: Paso[] }> {
  const uid = await ensureSession();
  if (!uid) throw new Error("No se pudo iniciar sesión. Revisá la conexión.");
  const sb = supabase();
  const { data: neg, error: e1 } = await sb
    .from("negocios")
    .insert({ user_id: uid, ...perfil })
    .select("id")
    .single();
  if (e1) throw new Error(e1.message);
  const pasos = generarPasos(perfil).map((x) => ({ ...x, negocio_id: neg.id }));
  const { error: e2 } = await sb.from("pasos").insert(pasos);
  if (e2) throw new Error(e2.message);
  setNegocioId(String(neg.id));
  return { negocioId: String(neg.id), pasos };
}
