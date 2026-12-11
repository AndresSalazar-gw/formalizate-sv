import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Único elemento con el acento cálido de la interfaz. */
export function SiguientePaso({ titulo, detalle, className }: { titulo: string; detalle?: string; className?: string }) {
  return (
    <div className={cn("flex gap-3 rounded-md border border-warm-line/40 border-l-4 border-l-warm-line bg-warm-soft px-4 py-3", className)}>
      <ArrowRight className="mt-0.5 size-4 shrink-0 text-warm" strokeWidth={1.75} aria-hidden />
      <div className="text-sm">
        <p className="font-semibold uppercase tracking-wide text-[11px] text-warm">Siguiente paso</p>
        <p className="mt-0.5 font-medium text-warm-strong">{titulo}</p>
        {detalle && <p className="text-warm-strong/80">{detalle}</p>}
      </div>
    </div>
  );
}
