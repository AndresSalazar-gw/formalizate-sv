"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ensureSession, setNegocioId, supabase } from "@/lib/supabase";
import { generarPasos, type Perfil } from "@/lib/rutas";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const MUNICIPIOS = [
  "San Salvador Centro", "San Salvador Norte", "San Salvador Sur", "San Salvador Este", "San Salvador Oeste",
  "La Libertad Sur", "La Libertad Este", "Santa Ana Centro", "San Miguel Centro", "Sonsonate Centro",
  "Usulután Este", "La Paz Centro", "Ahuachapán Centro", "Chalatenango Centro", "Cuscatlán Sur",
];

function Opcion({ activo, onClick, titulo, desc }: { activo: boolean; onClick: () => void; titulo: string; desc?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={cn(
        "flex w-full items-start gap-3 rounded-md border bg-white p-4 text-left transition-colors",
        activo ? "border-brand ring-1 ring-brand" : "border-border hover:border-input hover:bg-muted/40"
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
          activo ? "border-brand bg-brand text-white" : "border-input"
        )}
      >
        {activo && <Check className="size-2.5" strokeWidth={3} />}
      </span>
      <span>
        <span className="block font-medium">{titulo}</span>
        {desc && <span className="mt-0.5 block text-sm text-muted-foreground">{desc}</span>}
      </span>
    </button>
  );
}

const input = "h-11 bg-white text-base";

export default function Diagnostico() {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [p, setP] = useState<Partial<Perfil>>({ nombre: "", giro: "", municipio: "" });

  const preguntas = [
    {
      titulo: "¿Cómo se llama tu negocio y a qué se dedica?",
      valido: !!p.nombre?.trim() && !!p.giro?.trim(),
      ui: (
        <div className="space-y-3">
          <Input className={input} placeholder="Ej: Pupusería La Bendición" value={p.nombre} onChange={(e) => setP({ ...p, nombre: e.target.value })} />
          <Input className={input} placeholder="Giro: Ej. venta de comida, diseño gráfico, tienda" value={p.giro} onChange={(e) => setP({ ...p, giro: e.target.value })} />
        </div>
      ),
    },
    {
      titulo: "¿Vas a operar como persona natural o como sociedad?",
      valido: !!p.tipo,
      ui: (
        <div className="space-y-3">
          <Opcion activo={p.tipo === "natural"} onClick={() => setP({ ...p, tipo: "natural" })} titulo="Persona natural" desc="El negocio está a tu nombre. Es lo más común para empezar." />
          <Opcion activo={p.tipo === "sociedad"} onClick={() => setP({ ...p, tipo: "sociedad" })} titulo="Sociedad" desc="Una empresa con socios (S.A. de C.V. u otra). Requiere escritura ante notario." />
        </div>
      ),
    },
    {
      titulo: "¿En qué municipio está tu negocio?",
      valido: !!p.municipio?.trim(),
      ui: (
        <>
          <Input className={input} list="municipios" placeholder="Ej: San Salvador Centro" value={p.municipio} onChange={(e) => setP({ ...p, municipio: e.target.value })} />
          <datalist id="municipios">{MUNICIPIOS.map((m) => <option key={m} value={m} />)}</datalist>
        </>
      ),
    },
    {
      titulo: "¿Tenés o vas a tener empleados?",
      valido: p.tiene_empleados !== undefined,
      ui: (
        <div className="grid grid-cols-2 gap-3">
          <Opcion activo={p.tiene_empleados === true} onClick={() => setP({ ...p, tiene_empleados: true })} titulo="Sí" />
          <Opcion activo={p.tiene_empleados === false} onClick={() => setP({ ...p, tiene_empleados: false })} titulo="No, solo yo" />
        </div>
      ),
    },
    {
      titulo: "¿Vendés comida, bebidas o productos/servicios de salud?",
      valido: p.rubro_regulado !== undefined,
      ui: (
        <div className="grid grid-cols-2 gap-3">
          <Opcion activo={p.rubro_regulado === true} onClick={() => setP({ ...p, rubro_regulado: true })} titulo="Sí" />
          <Opcion activo={p.rubro_regulado === false} onClick={() => setP({ ...p, rubro_regulado: false })} titulo="No" />
        </div>
      ),
    },
  ];

  const actual = preguntas[paso];
  const ultimo = paso === preguntas.length - 1;

  async function terminar() {
    setGuardando(true);
    setError("");
    try {
      const uid = await ensureSession();
      if (!uid) throw new Error("No se pudo iniciar sesión anónima. Revisá las llaves de Supabase.");
      const perfil = p as Perfil;
      const sb = supabase();
      const { data: neg, error: e1 } = await sb
        .from("negocios")
        .insert({ user_id: uid, ...perfil })
        .select("id")
        .single();
      if (e1) throw e1;
      const pasos = generarPasos(perfil).map((x) => ({ ...x, negocio_id: neg.id }));
      const { error: e2 } = await sb.from("pasos").insert(pasos);
      if (e2) throw e2;
      setNegocioId(String(neg.id));
      router.push("/ruta");
    } catch (e) {
      setError(e instanceof Error ? e.message : (e as { message?: string })?.message ?? "Error al guardar");
      setGuardando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center justify-between text-sm">
        <p className="font-medium text-brand">Diagnóstico</p>
        <p className="tabular-nums text-muted-foreground">
          {paso + 1} de {preguntas.length}
        </p>
      </div>
      <div className="mt-3 flex gap-1">
        {preguntas.map((_, i) => (
          <div key={i} className={cn("h-1 flex-1 rounded-full", i <= paso ? "bg-brand" : "bg-border")} />
        ))}
      </div>

      <h1 className="mt-10 mb-6 text-2xl font-semibold tracking-tight">{actual.titulo}</h1>
      {actual.ui}

      {error && (
        <p className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>
      )}

      <div className="mt-10 flex gap-3 border-t border-border pt-6">
        {paso > 0 && (
          <Button variant="outline" className="h-11 px-4" onClick={() => setPaso(paso - 1)}>
            <ArrowLeft className="size-4" strokeWidth={1.75} />
            Atrás
          </Button>
        )}
        <Button
          className="h-11 flex-1 text-[15px]"
          disabled={!actual.valido || guardando}
          onClick={() => (ultimo ? terminar() : setPaso(paso + 1))}
        >
          {guardando ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Armando tu ruta…
            </>
          ) : (
            <>
              {ultimo ? "Ver mi ruta" : "Siguiente"}
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
