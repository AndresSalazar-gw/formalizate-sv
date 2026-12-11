"use client";
import { useEffect, useState } from "react";
import { Loader2, TriangleAlert } from "lucide-react";
import { ensureSession, supabase } from "@/lib/supabase";
import { IconoInstitucion } from "@/components/institucion";

type Stat = { institucion: string; titulo: string; pendientes: number; completados: number };

export default function Gobierno() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  async function cargar() {
    await ensureSession();
    const { data, error } = await supabase().rpc("stats_gobierno");
    if (error) setError(error.message);
    else {
      setError("");
      setStats(
        (data ?? []).map((s: Stat) => ({ ...s, pendientes: Number(s.pendientes), completados: Number(s.completados) }))
      );
    }
    setCargando(false);
  }

  useEffect(() => {
    const t0 = setTimeout(cargar, 0);
    const t = setInterval(cargar, 15000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);

  const pend = stats.reduce((a, s) => a + s.pendientes, 0);
  const comp = stats.reduce((a, s) => a + s.completados, 0);
  const total = pend + comp;
  const pct = total ? Math.round((comp / total) * 100) : 0;
  const max = Math.max(1, ...stats.map((s) => s.pendientes + s.completados));
  const ordenados = [...stats].sort((a, b) => b.pendientes - a.pendientes);
  const cuello = ordenados[0];

  const tarjetas = [
    { label: "Trámites en seguimiento", valor: total },
    { label: "Declarados por las personas", valor: comp },
    { label: "Pendientes", valor: pend },
    { label: "Declarados del total", valor: `${pct}%` },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-sm font-medium text-brand">Datos agregados y anónimos · “Declarado” lo marca la persona; no es una confirmación oficial</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Panel de formalización — para alianza con gobierno</h1>
        </div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-brand" />
          Se actualiza cada 15 segundos
        </p>
      </header>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">Error: {error}</p>
      )}
      {cargando && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Cargando…
        </p>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {tarjetas.map((t) => (
          <div key={t.label} className="bg-white p-5">
            <dt className="text-xs text-muted-foreground">{t.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{t.valor}</dd>
          </div>
        ))}
      </dl>

      {cuello && cuello.pendientes > 0 && (
        <div className="flex gap-3 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.75} />
          <p>
            <span className="font-medium">Mayor cuello de botella:</span> {cuello.titulo} ({cuello.institucion}), con{" "}
            <span className="tabular-nums">{cuello.pendientes}</span>{" "}
            {cuello.pendientes === 1 ? "trámite pendiente" : "trámites pendientes"}.
          </p>
        </div>
      )}

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Pendientes vs. declarados por trámite</h2>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-brand" />
              Declarados
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-[#c7d5ee]" />
              Pendientes
            </span>
          </div>
        </div>
        {!cargando && stats.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay datos.</p>}
        <ul className="divide-y divide-border rounded-lg border border-border">
          {ordenados.map((s) => {
            const t = s.pendientes + s.completados;
            return (
              <li key={s.institucion + s.titulo} className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-center sm:gap-6">
                <div className="flex min-w-0 items-start gap-2.5">
                  <IconoInstitucion nombre={s.institucion} className="mt-0.5 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-snug">{s.titulo}</p>
                    <p className="text-xs text-muted-foreground">{s.institucion}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div
                      className="flex h-2.5 overflow-hidden rounded-sm bg-muted"
                      style={{ width: `${(t / max) * 100}%`, minWidth: "1.5rem" }}
                    >
                      <div className="h-full bg-brand" style={{ width: `${t ? (s.completados / t) * 100 : 0}%` }} title={`${s.completados} declarados`} />
                      <div className="h-full flex-1 bg-[#c7d5ee]" title={`${s.pendientes} pendientes`} />
                    </div>
                  </div>
                  <span className="w-28 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                    <span className="font-medium text-foreground">{s.completados}</span> de {t} declarados
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
