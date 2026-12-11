"use client";
/**
 * Acceso a Supabase para la conversación y la ruta.
 *
 * Las tablas actuales solo tienen pasos.estado ('pendiente' | 'hecho').
 * Si se corrió la migración de docs/supabase-forma.sql, se usan además
 * pasos.etapa, pasos.documentos_listos, pasos.confirmado_fuente y negocios.respuestas.
 * Sin migración, esos datos se guardan en este navegador y la app sigue funcionando.
 */
import { ensureSession, setNegocioId, supabase } from "@/lib/supabase";
import { generarPasos, type Paso, type Perfil } from "@/lib/rutas";
import type { Respuestas } from "@/lib/forma/conversacion";

export type Etapa = "pendiente" | "aprendido" | "preparado" | "declarado" | "confirmado";
export const ORDEN_ETAPA: Etapa[] = ["pendiente", "aprendido", "preparado", "declarado", "confirmado"];

export type PasoForma = Paso & { id: string; etapa: Etapa; documentos_listos: string[]; confirmado_fuente?: string | null };

const esColumnaFaltante = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === "42703" || e.code === "PGRST204" || /column .* does not exist|Could not find the .* column/i.test(e.message ?? ""));

let columnasPasos: boolean | null = null;
let columnaRespuestas: boolean | null = null;

async function hayColumnasPasos() {
  if (columnasPasos === null) {
    const { error } = await supabase().from("pasos").select("etapa,documentos_listos,confirmado_fuente").limit(1);
    columnasPasos = !error;
  }
  return columnasPasos;
}

/* ---------- Respaldo local ---------- */

const LOCAL_PASOS = "forma_pasos_extra";
const LOCAL_RESPUESTAS = "forma_respuestas_por_negocio";
type ExtraLocal = { etapa: Etapa; documentos_listos: string[] };

function leerLocal<T>(clave: string): Record<string, T> {
  try {
    return JSON.parse(localStorage.getItem(clave) ?? "{}");
  } catch {
    return {};
  }
}
function escribirLocal<T>(clave: string, id: string, valor: T) {
  const todo = leerLocal<T>(clave);
  todo[id] = valor;
  try {
    localStorage.setItem(clave, JSON.stringify(todo));
  } catch {
    /* sin almacenamiento */
  }
}

/* ---------- Crear la ruta ---------- */

export async function crearRuta(perfil: Perfil, respuestas: Respuestas) {
  const uid = await ensureSession();
  if (!uid) throw new Error("No pudimos conectarnos. Revise su internet y pruebe otra vez.");
  const sb = supabase();

  let { data: neg, error } = await sb
    .from("negocios")
    .insert({ user_id: uid, ...perfil, ...(columnaRespuestas === false ? {} : { respuestas }) })
    .select("id")
    .single();
  if (esColumnaFaltante(error)) {
    columnaRespuestas = false;
    ({ data: neg, error } = await sb.from("negocios").insert({ user_id: uid, ...perfil }).select("id").single());
  } else if (!error) columnaRespuestas = true;
  if (error || !neg) throw new Error(error?.message ?? "No se pudo guardar");

  const id = String(neg.id);
  if (columnaRespuestas === false) escribirLocal(LOCAL_RESPUESTAS, id, respuestas);

  const pasos = generarPasos(perfil).map((x) => ({ ...x, negocio_id: neg.id }));
  const { error: e2 } = await sb.from("pasos").insert(pasos);
  if (e2) throw new Error(e2.message);
  setNegocioId(id);
  return id;
}

/* ---------- Leer la ruta ---------- */

export async function leerRuta(negocioId: string) {
  const sb = supabase();
  const [{ data: negocio }, { data: filas }] = await Promise.all([
    sb.from("negocios").select("*").eq("id", negocioId).maybeSingle(),
    sb.from("pasos").select("*").eq("negocio_id", negocioId).order("orden"),
  ]);
  const conColumnas = await hayColumnasPasos();
  const local = leerLocal<ExtraLocal>(LOCAL_PASOS);
  const pasos: PasoForma[] = (filas ?? []).map((f) => {
    const id = String(f.id);
    const extra: Partial<ExtraLocal> = conColumnas ? { etapa: f.etapa, documentos_listos: f.documentos_listos } : (local[id] ?? {});
    let etapa: Etapa = ORDEN_ETAPA.includes(extra.etapa as Etapa) ? (extra.etapa as Etapa) : "pendiente";
    // Filas marcadas "hecho" antes de que existieran las etapas: es una gestión declarada.
    if (f.estado === "hecho" && ORDEN_ETAPA.indexOf(etapa) < ORDEN_ETAPA.indexOf("declarado")) etapa = "declarado";
    return { ...f, id, etapa, documentos_listos: extra.documentos_listos ?? [], confirmado_fuente: f.confirmado_fuente ?? null };
  });
  const respuestas: Respuestas | null =
    (negocio?.respuestas as Respuestas | undefined) ?? leerLocal<Respuestas>(LOCAL_RESPUESTAS)[negocioId] ?? null;
  return { negocio: negocio as (Perfil & { id: string }) | null, pasos, respuestas };
}

/* ---------- Guardar el estado de un paso ---------- */

/**
 * La persona nunca marca "confirmado": eso requiere evidencia oficial y lo registra el equipo.
 * pasos.estado se mantiene: 'hecho' = gestión declarada (o confirmada), para stats_gobierno().
 */
export async function guardarPaso(p: PasoForma, etapa: Exclude<Etapa, "confirmado">, documentos_listos = p.documentos_listos) {
  if (p.etapa === "confirmado") return p;
  const estado = etapa === "declarado" ? "hecho" : "pendiente";
  const sb = supabase();
  if (await hayColumnasPasos()) {
    const { error } = await sb.from("pasos").update({ etapa, documentos_listos, estado }).eq("id", p.id);
    if (error) throw new Error(error.message);
  } else {
    escribirLocal<ExtraLocal>(LOCAL_PASOS, p.id, { etapa, documentos_listos });
    if (estado !== p.estado) {
      const { error } = await sb.from("pasos").update({ estado }).eq("id", p.id);
      if (error) throw new Error(error.message);
    }
  }
  return { ...p, etapa, documentos_listos, estado } as PasoForma;
}

export const subir = (actual: Etapa, nueva: Etapa) =>
  ORDEN_ETAPA.indexOf(nueva) > ORDEN_ETAPA.indexOf(actual) ? nueva : actual;
