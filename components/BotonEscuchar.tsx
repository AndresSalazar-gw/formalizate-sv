"use client";
import { useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { callarse, desbloquearVoz, hablar, usePuedeHablar } from "@/lib/voz";
import { cn } from "@/lib/utils";

/** Botón "Escuchar": lee el texto en voz alta. Tocá otra vez para parar. */
export function BotonEscuchar({ texto, className, etiqueta = "Escuchar" }: { texto: string; className?: string; etiqueta?: string }) {
  const puede = usePuedeHablar();
  const [sonando, setSonando] = useState(false);
  if (!puede) return null;

  async function tocar() {
    if (sonando) {
      callarse();
      setSonando(false);
      return;
    }
    desbloquearVoz();
    setSonando(true);
    await hablar(texto);
    setSonando(false);
  }

  return (
    <button
      type="button"
      onClick={tocar}
      aria-label={sonando ? "Parar" : etiqueta}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors",
        sonando ? "border-brand bg-brand text-white" : "border-border bg-white text-brand hover:border-brand/40 hover:bg-brand-soft",
        className
      )}
    >
      {sonando ? <Square className="size-4 fill-current" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
      {sonando ? "Parar" : etiqueta}
    </button>
  );
}
