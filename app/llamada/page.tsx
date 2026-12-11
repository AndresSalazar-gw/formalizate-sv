"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Check,
  Headset,
  Keyboard,
  ListChecks,
  Loader2,
  MapPin,
  Mic,
  Phone,
  PhoneOff,
  RotateCcw,
  Scissors,
  SendHorizontal,
  Shirt,
  Store,
  ThumbsDown,
  ThumbsUp,
  User,
  Users,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  callarse,
  cancelarEscucha,
  desbloquearVoz,
  escuchar,
  hablar,
  terminarEscucha,
  usePuedeEscuchar,
  usePuedeHablar,
} from "@/lib/voz";
import { crearRuta } from "@/lib/guardar";
import type { Paso, Perfil } from "@/lib/rutas";
import { Beneficios } from "@/components/Beneficios";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Campo = "giro" | "tipo" | "municipio" | "empleados" | "regulado";
type Opcion = { label: string; icon: LucideIcon; datos: Partial<Perfil> };
type Pregunta = { campo: Campo; voz: string; icon: LucideIcon; opciones: Opcion[] };

const SI_NO = (campo: "tiene_empleados" | "rubro_regulado"): Opcion[] => [
  { label: "Sí", icon: ThumbsUp, datos: { [campo]: true } },
  { label: "No", icon: ThumbsDown, datos: { [campo]: false } },
];

const PREGUNTAS: Pregunta[] = [
  {
    campo: "giro",
    voz: "¿Qué vende o a qué le dedica?",
    icon: Store,
    opciones: [
      { label: "Comida", icon: UtensilsCrossed, datos: { giro: "venta de comida" } },
      { label: "Tienda", icon: Store, datos: { giro: "tienda" } },
      { label: "Ropa", icon: Shirt, datos: { giro: "venta de ropa" } },
      { label: "Belleza", icon: Scissors, datos: { giro: "salón de belleza" } },
      { label: "Taller", icon: Wrench, datos: { giro: "taller" } },
      { label: "Otro servicio", icon: Briefcase, datos: { giro: "servicios" } },
    ],
  },
  {
    campo: "tipo",
    voz: "¿Trabaja solo o tiene socios?",
    icon: Users,
    opciones: [
      { label: "Solo yo", icon: User, datos: { tipo: "natural" } },
      { label: "Con socios", icon: Users, datos: { tipo: "sociedad" } },
    ],
  },
  { campo: "municipio", voz: "¿En qué municipio tiene su negocio?", icon: MapPin, opciones: [] },
  { campo: "empleados", voz: "¿Alguien trabaja con usted y le paga?", icon: Users, opciones: SI_NO("tiene_empleados") },
  { campo: "regulado", voz: "¿Vende comida o algo de salud?", icon: UtensilsCrossed, opciones: SI_NO("rubro_regulado") },
];

const ACUSES = ["Muy bien.", "Perfecto.", "Entendido.", "Gracias."];
const MUNICIPIOS = ["San Salvador", "Soyapango", "Santa Tecla", "Mejicanos", "Apopa", "San Miguel", "Santa Ana", "Sonsonate", "Usulután", "La Libertad"];

type Fase = "inicio" | "llamada" | "guardando" | "fin" | "colgada";

function reloj(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function Llamada() {
  const puedeHablar = usePuedeHablar();
  const puedeEscuchar = usePuedeEscuchar();

  const [fase, setFase] = useState<Fase>("inicio");
  const [idx, setIdx] = useState(0);
  const [segundos, setSegundos] = useState(0);
  const [hablando, setHablando] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [pensando, setPensando] = useState(false);
  const [oido, setOido] = useState("");
  const [escribir, setEscribir] = useState(false);
  const [texto, setTexto] = useState("");
  const [sinMic, setSinMic] = useState(false);
  const [resultado, setResultado] = useState<{ pasos: Paso[]; frase: string } | null>(null);
  const [error, setError] = useState("");

  const activa = useRef(false);
  const perfil = useRef<Partial<Perfil>>({});
  const intentos = useRef<number[]>([0, 0, 0, 0, 0]);

  const vozOk = puedeEscuchar && !sinMic;
  const pregunta = PREGUNTAS[idx];

  // Temporizador de la llamada.
  useEffect(() => {
    if (fase !== "llamada" && fase !== "guardando") return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [fase]);

  // Si salen de la página, colgar.
  useEffect(
    () => () => {
      activa.current = false;
      callarse();
      cancelarEscucha();
    },
    []
  );

  async function decir(t: string) {
    if (!activa.current) return;
    setHablando(true);
    await hablar(t);
    setHablando(false);
  }

  async function preguntar(i: number) {
    if (!activa.current) return;
    setIdx(i);
    setOido("");
    setTexto("");
    await decir(PREGUNTAS[i].voz);
    if (activa.current && puedeEscuchar && !sinMic) await oir(i);
  }

  async function oir(i: number) {
    if (!activa.current) return;
    callarse();
    setHablando(false);
    setOido("");
    setEscuchando(true);
    try {
      const t = await escuchar(setOido);
      setEscuchando(false);
      if (!activa.current) return;
      if (!t) {
        await decir("No le escuché. Toque el micrófono y hable, o toque un botón.");
        return;
      }
      await procesar(i, t);
    } catch (e) {
      setEscuchando(false);
      const m = e instanceof Error ? e.message : "";
      if (m === "permiso" || m === "sin-soporte" || m === "red") {
        setSinMic(true);
        await decir(
          m === "red"
            ? "No pude usar el micrófono. Toque un botón para responder."
            : "No tengo permiso para usar el micrófono. Toque un botón para responder."
        );
      }
    }
  }

  async function procesar(i: number, respuesta: string) {
    setPensando(true);
    let datos: Partial<Perfil> | null = null;
    try {
      const r = await fetch("/api/extraer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campo: PREGUNTAS[i].campo, respuesta }),
      });
      datos = (await r.json()).datos ?? null;
    } catch {
      datos = null;
    }
    setPensando(false);
    if (!activa.current) return;
    if (!datos) {
      intentos.current[i]++;
      if (intentos.current[i] < 2) {
        await decir("Perdone, no le entendí bien.");
        return preguntar(i);
      }
      return decir(
        PREGUNTAS[i].opciones.length ? "No le entendí. Toque uno de los botones." : "No le entendí. Escríbalo, por favor."
      ).then(() => setEscribir(PREGUNTAS[i].opciones.length === 0));
    }
    await responder(i, datos);
  }

  async function responder(i: number, datos: Partial<Perfil>) {
    callarse();
    cancelarEscucha();
    setEscuchando(false);
    setEscribir(false);
    perfil.current = { ...perfil.current, ...datos };
    if (i < PREGUNTAS.length - 1) {
      await decir(ACUSES[i % ACUSES.length]);
      return preguntar(i + 1);
    }
    await terminar();
  }

  async function terminar() {
    setFase("guardando");
    await decir("Gracias. Estoy armando su ruta.");
    const p = perfil.current;
    const giro = p.giro ?? "mi negocio";
    const completo: Perfil = {
      nombre: p.nombre || giro.charAt(0).toUpperCase() + giro.slice(1),
      giro,
      tipo: p.tipo ?? "natural",
      municipio: p.municipio ?? "",
      tiene_empleados: p.tiene_empleados ?? false,
      rubro_regulado: p.rubro_regulado ?? false,
    };
    try {
      const { pasos } = await crearRuta(completo);
      const frase = `Listo, ya tiene su ruta. Son ${pasos.length} pasos. El primero es: ${pasos[0].titulo}. Toque el botón azul para ver su ruta.`;
      setResultado({ pasos, frase });
      setFase("fin");
      await decir(frase);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar");
      setFase("fin");
      await decir("Perdone, hubo un problema al guardar su ruta. Pruebe otra vez.");
    }
    activa.current = false;
  }

  function llamar() {
    desbloquearVoz(); // tiene que ser síncrono dentro del toque (iOS)
    perfil.current = {};
    intentos.current = [0, 0, 0, 0, 0];
    activa.current = true;
    setSegundos(0);
    setResultado(null);
    setError("");
    setEscribir(!puedeEscuchar);
    setFase("llamada");
    (async () => {
      await decir("Hola, soy Ana, su asesora de Forma. Le voy a hacer cinco preguntas cortas. Puede hablar o tocar los botones.");
      await preguntar(0);
    })();
  }

  function colgar() {
    activa.current = false;
    callarse();
    cancelarEscucha();
    setHablando(false);
    setEscuchando(false);
    setPensando(false);
    setFase("colgada");
  }

  function tocarMic() {
    if (escuchando) terminarEscucha();
    else oir(idx);
  }

  function enviarTexto(e: React.FormEvent) {
    e.preventDefault();
    const t = texto.trim();
    if (!t || pensando) return;
    callarse();
    cancelarEscucha();
    setEscuchando(false);
    setOido(t);
    procesar(idx, t);
  }

  /* ---------- Pantallas ---------- */


  if (fase === "inicio")
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-6 text-center">
        <Avatar grande hablando={hablando} />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Ana, asesora de Forma</h1>
        <p className="mt-2 text-muted-foreground">Le hago 5 preguntas. Dura 2 minutos.</p>
        <button
          onClick={llamar}
          aria-label="Llamar"
          className="mt-10 grid size-24 place-items-center rounded-full bg-[#15803d] text-white transition-colors hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#15803d]/30"
        >
          <Phone className="size-10" strokeWidth={1.5} />
        </button>
        <p className="mt-3 text-sm font-medium">Llamar</p>
        {!puedeHablar && (
          <p className="mt-6 text-sm text-muted-foreground">
            Este navegador no puede hablar. Va a ver las preguntas escritas y botones para responder.
          </p>
        )}
      </div>
    );

  if (fase === "colgada")
    return (
      <div className="mx-auto max-w-3xl space-y-14">
        <div className="flex flex-col items-center py-6 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-muted text-muted-foreground">
            <PhoneOff className="size-9" strokeWidth={1.5} />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">Llamada terminada</h1>
          <p className="mt-1 text-sm tabular-nums text-muted-foreground">{reloj(segundos)}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={llamar}
              className={cn(buttonVariants(), "h-12 gap-2 px-6 text-base")}
            >
              <Phone className="size-5" strokeWidth={1.75} /> Llamar otra vez
            </button>
            <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-12 px-6 text-base")}>
              Volver al inicio
            </Link>
          </div>
        </div>
        <Beneficios />
      </div>
    );

  if (fase === "fin")
    return (
      <div className="mx-auto max-w-3xl space-y-14">
        <div className="flex flex-col items-center py-6 text-center">
          {error ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">No se pudo guardar su ruta</h1>
              <p className="mt-2 text-sm text-destructive">{error}</p>
              <button onClick={llamar} className={cn(buttonVariants(), "mt-6 h-12 gap-2 px-6 text-base")}>
                <Phone className="size-5" strokeWidth={1.75} /> Llamar otra vez
              </button>
            </>
          ) : (
            <>
              <div className="grid size-24 place-items-center rounded-full bg-brand text-white">
                <Check className="size-12" strokeWidth={1.75} />
              </div>
              <h1 className="mt-5 text-3xl font-semibold tracking-tight">Su ruta está lista</h1>
              <p className="mt-2 text-lg text-muted-foreground">
                <span className="font-semibold tabular-nums text-foreground">{resultado?.pasos.length}</span> pasos
              </p>
              <Link href="/ruta" className={cn(buttonVariants(), "mt-8 h-14 gap-3 px-8 text-lg")}>
                <ListChecks className="size-6" strokeWidth={1.75} /> Ver mi ruta
              </Link>
              {resultado && puedeHablar && (
                <button
                  onClick={() => {
                    desbloquearVoz();
                    activa.current = true;
                    decir(resultado.frase).then(() => (activa.current = false));
                  }}
                  className="mt-2 inline-flex h-11 items-center gap-2 px-3 text-sm font-medium text-brand hover:underline"
                >
                  <RotateCcw className="size-4" /> Escuchar otra vez
                </button>
              )}
            </>
          )}
        </div>
        <Beneficios />
      </div>
    );

  // fase === "llamada" | "guardando"
  const PreguntaIcon = pregunta.icon;
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-12rem)] max-w-md flex-col items-center text-center">
      <div className="flex flex-col items-center">
        <Avatar hablando={hablando} />
        <p className="mt-4 font-semibold">Ana · Forma</p>
        <p className="text-sm tabular-nums text-muted-foreground">{reloj(segundos)}</p>
      </div>

      {/* Avance: un punto por pregunta */}
      <div className="mt-6 flex gap-2" aria-label={`Pregunta ${idx + 1} de ${PREGUNTAS.length}`}>
        {PREGUNTAS.map((_, i) => (
          <span key={i} className={cn("size-2.5 rounded-full", i < idx || fase === "guardando" ? "bg-brand" : i === idx ? "bg-brand/40" : "bg-border")} />
        ))}
      </div>

      <div className="mt-8 flex w-full flex-1 flex-col items-center">
        {fase === "guardando" ? (
          <div className="flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="size-10 animate-spin text-brand" strokeWidth={1.5} />
            <p>Armando su ruta…</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-3">
              <PreguntaIcon className="size-9 shrink-0 text-brand" strokeWidth={1.5} aria-hidden />
              <p className="text-xl font-semibold leading-snug">{pregunta.voz}</p>
            </div>

            <p className="mt-4 min-h-7 text-lg text-muted-foreground" aria-live="polite">
              {pensando ? (
                <Loader2 className="mx-auto size-5 animate-spin" />
              ) : oido ? (
                `“${oido}”`
              ) : escuchando ? (
                "Le escucho…"
              ) : (
                ""
              )}
            </p>

            {pregunta.opciones.length > 0 && (
              <div className={cn("mt-4 grid w-full gap-3", pregunta.opciones.length > 2 ? "grid-cols-3" : "grid-cols-2")}>
                {pregunta.opciones.map(({ label, icon: Icon, datos }) => (
                  <button
                    key={label}
                    disabled={pensando}
                    onClick={() => {
                      setOido(label);
                      responder(idx, datos);
                    }}
                    className="flex flex-col items-center gap-2 rounded-lg border border-border bg-white px-2 py-4 transition-colors hover:border-brand hover:bg-brand-soft disabled:opacity-50"
                  >
                    <Icon className="size-8 text-brand" strokeWidth={1.5} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            )}

            {(escribir || !vozOk || pregunta.opciones.length === 0) && (
              <form onSubmit={enviarTexto} className="mt-4 flex w-full gap-2">
                <input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  list={pregunta.campo === "municipio" ? "municipios-llamada" : undefined}
                  placeholder={pregunta.campo === "municipio" ? "Ej: Soyapango" : "Escriba su respuesta"}
                  aria-label="Su respuesta"
                  className="h-12 flex-1 rounded-md border border-input bg-white px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                />
                <datalist id="municipios-llamada">
                  {MUNICIPIOS.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
                <button
                  type="submit"
                  disabled={!texto.trim() || pensando}
                  aria-label="Enviar"
                  className={cn(buttonVariants(), "size-12")}
                >
                  <SendHorizontal className="size-5" strokeWidth={1.75} />
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {/* Controles de la llamada */}
      <div className="mt-10 flex w-full items-center justify-center gap-6 pb-4">
        <ControlRedondo etiqueta="Repetir" onClick={() => preguntar(idx)} disabled={fase === "guardando"}>
          <RotateCcw className="size-6" strokeWidth={1.5} />
        </ControlRedondo>

        {vozOk ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={tocarMic}
              disabled={fase === "guardando" || pensando}
              aria-label={escuchando ? "Terminar de hablar" : "Hablar"}
              className={cn(
                "relative grid size-24 place-items-center rounded-full transition-colors disabled:opacity-40",
                escuchando ? "bg-brand text-white" : "border-2 border-brand bg-white text-brand hover:bg-brand-soft"
              )}
            >
              {escuchando && <span className="absolute inset-0 animate-ping rounded-full bg-brand/25" />}
              <Mic className="relative size-10" strokeWidth={1.5} />
            </button>
            <span className="text-xs font-medium">{escuchando ? "Le escucho" : "Hablar"}</span>
          </div>
        ) : (
          <ControlRedondo etiqueta="Escribir" onClick={() => setEscribir(true)} grande>
            <Keyboard className="size-9" strokeWidth={1.5} />
          </ControlRedondo>
        )}

        <div className="flex flex-col items-center gap-2">
          <button
            onClick={colgar}
            aria-label="Colgar"
            className="grid size-16 place-items-center rounded-full bg-[#dc2626] text-white transition-colors hover:bg-[#b91c1c]"
          >
            <PhoneOff className="size-7" strokeWidth={1.5} />
          </button>
          <span className="text-xs font-medium">Colgar</span>
        </div>
      </div>
    </div>
  );
}

function Avatar({ grande = false, hablando }: { grande?: boolean; hablando: boolean }) {
  return (
    <div className="relative">
      {hablando && <span className="absolute inset-0 animate-ping rounded-full bg-brand/20" />}
      <div className={cn("relative grid place-items-center rounded-full bg-brand text-white", grande ? "size-32" : "size-24")}>
        <Headset className={grande ? "size-14" : "size-11"} strokeWidth={1.25} />
      </div>
    </div>
  );
}

function ControlRedondo({
  etiqueta,
  onClick,
  disabled,
  grande,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  disabled?: boolean;
  grande?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={onClick}
        disabled={disabled}
        aria-label={etiqueta}
        className={cn(
          "grid place-items-center rounded-full border border-border bg-white text-foreground transition-colors hover:bg-muted disabled:opacity-40",
          grande ? "size-24 border-2 border-brand text-brand" : "size-16"
        )}
      >
        {children}
      </button>
      <span className="text-xs font-medium">{etiqueta}</span>
    </div>
  );
}
