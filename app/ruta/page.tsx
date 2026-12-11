"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, CircleCheck, Loader2, MessageSquare } from "lucide-react";
import { getNegocioId, supabase } from "@/lib/supabase";
import type { Paso, Perfil } from "@/lib/rutas";
import { buttonVariants } from "@/components/ui/button";
import { IconoInstitucion } from "@/components/institucion";
import { SiguientePaso } from "@/components/SiguientePaso";
import { cn } from "@/lib/utils";

type Negocio = Perfil & { id: string };

export default function Ruta() {
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [pasos, setPasos] = useState<Paso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [abierto, setAbierto] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const id = await getNegocioId();
      if (!id) return setCargando(false);
      const sb = supabase();
      const [{ data: n }, { data: ps }] = await Promise.all([
        sb.from("negocios").select("*").eq("id", id).maybeSingle(),
        sb.from("pasos").select("*").eq("negocio_id", id).order("orden"),
      ]);
      setNegocio(n);
      setPasos(ps ?? []);
      setCargando(false);
    })();
  }, []);

  const grupos = useMemo(() => {
    const g: { institucion: string; pasos: Paso[] }[] = [];
    for (const p of pasos) {
      const ex = g.find((x) => x.institucion === p.institucion);
      if (ex) ex.pasos.push(p);
      else g.push({ institucion: p.institucion, pasos: [p] });
    }
    return g;
  }, [pasos]);

  const hechos = pasos.filter((p) => p.estado === "hecho").length;
  const pct = pasos.length ? Math.round((hechos / pasos.length) * 100) : 0;
  const siguiente = pasos.find((p) => p.estado === "pendiente");

  async function toggle(p: Paso) {
    const nuevo = p.estado === "hecho" ? "pendiente" : "hecho";
    setPasos((xs) => xs.map((x) => (x.id === p.id ? { ...x, estado: nuevo } : x)));
    const { error } = await supabase().from("pasos").update({ estado: nuevo }).eq("id", p.id);
    if (error) {
      setPasos((xs) => xs.map((x) => (x.id === p.id ? { ...x, estado: p.estado } : x)));
      alert("No se pudo guardar: " + error.message);
    }
  }

  if (cargando)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Cargando su ruta…
      </p>
    );

  if (!negocio)
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Todavía no tiene una ruta</h1>
        <p className="mt-2 text-muted-foreground">Responda 5 preguntas y le la armamos en un par de minutos.</p>
        <Link href="/diagnostico" className={cn(buttonVariants(), "mt-6 h-11 px-5")}>
          Empezar diagnóstico
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-medium text-brand">Su ruta de formalización</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Formalice {negocio.nombre} en {pasos.length} pasos
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {negocio.giro} · {negocio.tipo === "natural" ? "Persona natural" : "Sociedad"} · {negocio.municipio}
        </p>
      </header>

      <section className="space-y-4">
        <div>
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{hechos}</span> de {pasos.length} trámites
              completados
            </span>
            <span className="font-semibold tabular-nums text-brand">{pct} %</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-brand transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {siguiente ? (
          <SiguientePaso titulo={siguiente.titulo} detalle={`Se hace en: ${siguiente.institucion}`} />
        ) : (
          <div className="flex items-center gap-3 rounded-md border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-brand">
            <CircleCheck className="size-5" strokeWidth={1.5} />
            Completó todos los trámites de su ruta.
          </div>
        )}
      </section>

      <div className="space-y-6">
        {grupos.map((g) => {
          const listos = g.pasos.filter((p) => p.estado === "hecho").length;
          return (
            <section key={g.institucion} className="overflow-hidden rounded-lg border border-border">
              <div className="flex items-center justify-between border-b border-border bg-muted/50 px-5 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <IconoInstitucion nombre={g.institucion} className="text-brand" />
                  {g.institucion}
                </h2>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {listos}/{g.pasos.length}
                </span>
              </div>
              <ul className="divide-y divide-border">
                {g.pasos.map((p) => {
                  const hecho = p.estado === "hecho";
                  const key = String(p.id);
                  const esSiguiente = siguiente?.id === p.id;
                  return (
                    <li key={key} className="px-5 py-4">
                      <div className="flex items-start gap-4">
                        <button
                          onClick={() => toggle(p)}
                          aria-label={hecho ? `Marcar "${p.titulo}" como pendiente` : `Marcar "${p.titulo}" como hecho`}
                          className="group -m-2.5 grid size-11 shrink-0 place-items-center rounded-md"
                        >
                          <span
                            className={cn(
                              "grid size-6 place-items-center rounded border transition-colors",
                              hecho ? "border-brand bg-brand text-white" : "border-input bg-white group-hover:border-brand"
                            )}
                          >
                            {hecho && <Check className="size-4" strokeWidth={2.5} />}
                          </span>
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={cn("font-medium leading-snug", hecho && "text-muted-foreground line-through")}>
                            <span className="mr-1.5 tabular-nums text-muted-foreground">{p.orden}.</span>
                            {p.titulo}
                            {esSiguiente && (
                              <span className="ml-2 rounded-sm bg-warm-soft px-1.5 py-0.5 align-middle text-[11px] font-medium text-warm">
                                Siguiente
                              </span>
                            )}
                          </p>
                          <button
                            onClick={() => setAbierto(abierto === key ? null : key)}
                            aria-expanded={abierto === key}
                            className="-my-1.5 inline-flex h-11 items-center gap-1 text-sm text-brand hover:underline"
                          >
                            {p.documentos?.length ?? 0} documentos
                            <ChevronDown className={cn("size-3.5 transition-transform", abierto === key && "rotate-180")} />
                          </button>
                          {abierto === key && (
                            <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                              {p.documentos?.map((d) => (
                                <li key={d} className="flex gap-2">
                                  <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                                  {d}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* sticky (no fixed): nunca tapa el último paso ni el pie de página */}
      <div className="sticky bottom-0 -mx-4 border-t border-border bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-sm text-muted-foreground sm:block">¿Dudas sobre algún trámite?</p>
          <Link href="/asesor" className={cn(buttonVariants(), "h-11 w-full px-5 sm:w-auto")}>
            <MessageSquare className="size-4" strokeWidth={1.75} />
            Preguntar al asesor
          </Link>
        </div>
      </div>
    </div>
  );
}
