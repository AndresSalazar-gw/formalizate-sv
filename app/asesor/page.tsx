"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { getNegocioId, supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Paso, Perfil } from "@/lib/rutas";

type Msg = { rol: "user" | "assistant"; contenido: string };

const SUGERENCIAS = [
  "¿Qué hago primero?",
  "¿Qué documentos llevo a Hacienda?",
  "¿Qué es el NRC?",
  "¿Necesito contador?",
];

/** Markdown mínimo: **negrita**, *cursiva* y viñetas. */
function Texto({ t }: { t: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) =>
      part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b>
      : part.startsWith("*") && part.length > 2 ? <i key={i}>{part.slice(1, -1)}</i>
      : <Fragment key={i}>{part}</Fragment>
    );
  return (
    <div className="space-y-1.5">
      {t.split("\n").map((line, i) => {
        const m = line.match(/^(\s*)[-•*]\s+(.*)/);
        if (m)
          return (
            <p key={i} className={cn("relative", m[1].length ? "pl-9" : "pl-4")}>
              <span className={cn("absolute top-[0.6em] size-1 rounded-full bg-current opacity-50", m[1].length ? "left-5" : "left-1")} />
              {inline(m[2])}
            </p>
          );
        if (/^#+\s/.test(line)) return <p key={i} className="font-semibold">{inline(line.replace(/^#+\s/, ""))}</p>;
        return line.trim() ? <p key={i}>{inline(line)}</p> : <div key={i} className="h-1" />;
      })}
    </div>
  );
}

export default function Asesor() {
  const [negocioId, setNid] = useState<string | null>(null);
  const [negocio, setNegocio] = useState<Perfil | null>(null);
  const [pasos, setPasos] = useState<Paso[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  // Alto visible real: en móvil se achica cuando sale el teclado.
  const [altoVisible, setAltoVisible] = useState<number | null>(null);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const medir = () => setAltoVisible(vv.height);
    vv.addEventListener("resize", medir);
    return () => vv.removeEventListener("resize", medir);
  }, []);

  useEffect(() => {
    (async () => {
      const id = await getNegocioId();
      setNid(id);
      if (!id) return;
      const sb = supabase();
      const [{ data: n }, { data: ps }, { data: ms }] = await Promise.all([
        sb.from("negocios").select("*").eq("id", id).maybeSingle(),
        sb.from("pasos").select("*").eq("negocio_id", id).order("orden"),
        sb.from("mensajes").select("rol, contenido").eq("negocio_id", id).order("created_at"),
      ]);
      setNegocio(n);
      setPasos(ps ?? []);
      setMsgs(ms ?? []);
    })();
  }, []);

  useEffect(() => {
    // Con llaves: en Chrome reciente scrollIntoView() devuelve una Promise,
    // y React la tomaría como función de limpieza ("destroy is not a function").
    fin.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, pensando]);

  async function enviar(contenido: string) {
    contenido = contenido.trim();
    if (!contenido || pensando) return;
    const nuevos: Msg[] = [...msgs, { rol: "user", contenido }];
    setMsgs(nuevos);
    setTexto("");
    setPensando(true);
    const sb = supabase();
    if (negocioId) sb.from("mensajes").insert({ negocio_id: negocioId, rol: "user", contenido }).then();
    try {
      const r = await fetch("/api/asesor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mensajes: nuevos, negocio, pasos }),
      });
      const { respuesta } = await r.json();
      setMsgs([...nuevos, { rol: "assistant", contenido: respuesta }]);
      if (negocioId) await sb.from("mensajes").insert({ negocio_id: negocioId, rol: "assistant", contenido: respuesta });
    } catch {
      setMsgs([...nuevos, { rol: "assistant", contenido: "Ups, no pude responder. Pruebe de nuevo." }]);
    } finally {
      setPensando(false);
    }
  }

  return (
    <div
      className="mx-auto flex h-[calc(100dvh-11rem)] min-h-80 max-w-3xl flex-col sm:h-[calc(100dvh-13rem)]"
      style={altoVisible ? { height: `max(20rem, calc(${altoVisible}px - 9rem))` } : undefined}
    >
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Asesor</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {negocio
            ? "Respuestas según la ruta de su negocio."
            : "Haga el diagnóstico para recibir respuestas según su negocio."}
        </p>
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto py-6 pr-1">
        {msgs.length === 0 && (
          <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
            Pregunte sobre cualquier trámite de su ruta: qué es, dónde se hace y qué documentos llevar. Para temas legales
            o contables complejos le vamos a recomendar validar con un notario o contador.
          </p>
        )}
        {msgs.map((m, i) =>
          m.rol === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] rounded-lg bg-brand px-4 py-2.5 text-sm leading-relaxed text-white">{m.contenido}</div>
            </div>
          ) : (
            <div key={i} className="max-w-[92%] border-l-2 border-brand/30 pl-4 text-sm leading-relaxed text-foreground">
              <p className="mb-1.5 text-xs font-medium text-brand">Forma</p>
              <Texto t={m.contenido} />
            </div>
          )
        )}
        {pensando && (
          <p className="flex items-center gap-2 pl-4 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Escribiendo…
          </p>
        )}
        <div ref={fin} />
      </div>

      <div className="border-t border-border pt-3">
        <div className="flex gap-2 overflow-x-auto pb-3">
          {SUGERENCIAS.map((s) => (
            <button
              key={s}
              onClick={() => enviar(s)}
              disabled={pensando}
              className="h-11 shrink-0 rounded-md border border-border px-3 text-sm text-muted-foreground transition-colors hover:border-brand/40 hover:text-brand disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            enviar(texto);
          }}
          className="flex gap-2"
        >
          <Input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escriba su pregunta…"
            aria-label="Su pregunta"
            onFocus={(e) => {
              const el = e.currentTarget;
              setTimeout(() => el.scrollIntoView({ block: "end", behavior: "smooth" }), 300);
            }}
            className="h-11 bg-white text-base"
          />
          <Button type="submit" disabled={pensando || !texto.trim()} className="size-11" aria-label="Enviar">
            <ArrowUp className="size-4" strokeWidth={2} />
          </Button>
        </form>
      </div>
    </div>
  );
}
