"use client";
/**
 * Conversación de Forma (inicio → preguntas → resumen), fiel a prototype/forma-conversacion.fragment.html.
 * /            → entrada="inicio"
 * /llamada     → entrada="call"  (Forma lee cada pregunta; se responde tocando, sin micrófono)
 * /diagnostico → entrada="read"  (leer y tocar)
 */
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Icono } from "@/components/forma/Icono";
import { callarse, desbloquearVoz, hablar, mensajeVoz } from "@/lib/voz";
import {
  activas,
  aPerfil,
  completo,
  guardarEstado,
  leerEstado,
  perfilClave,
  primeraPendiente,
  PREGUNTAS,
  resumen,
  VOZ_INICIO,
  VOZ_SALUDO_LLAMADA,
  vozPregunta,
  type Estado,
} from "@/lib/forma/conversacion";
import { crearRuta } from "@/lib/forma/datos";

type Entrada = "inicio" | "call" | "read";

function estadoInicial(entrada: Entrada): Estado {
  const e = leerEstado();
  if (entrada === "inicio") return { ...e, page: "home", help: null };
  const pend = primeraPendiente(e.answers);
  // Si viene de otra pantalla, retoma donde quedó (o el resumen si ya respondió todo).
  const seguir = e.page !== "home" && e.mode === entrada;
  return {
    ...e,
    mode: entrada,
    page: seguir ? e.page : pend < 0 ? "summary" : "questions",
    q: seguir ? e.q : pend < 0 ? 0 : pend,
    paused: seguir ? e.paused : false,
    help: null,
    returnToSummary: seguir ? e.returnToSummary : false,
  };
}

export function Conversacion({ entrada }: { entrada: Entrada }) {
  const router = useRouter();
  const [s, setS] = useState<Estado>(() => estadoInicial(entrada));
  const [audio, setAudio] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const audioActivo = useRef(false); // el prototipo habla solo después de que la voz funcionó una vez
  const anunciador = useRef<HTMLParagraphElement>(null);
  const contenido = useRef<HTMLDivElement>(null);

  const lista = activas(s.answers);
  const q = lista[Math.min(s.q, lista.length - 1)];

  /* ---------- Voz ---------- */

  function textoActual(e: Estado = s): string {
    if (e.paused && e.page === "questions")
      return "Podemos seguir después. Sus respuestas siguen aquí. Toque seguir con Forma cuando quiera continuar.";
    if (e.page === "home") return VOZ_INICIO;
    if (e.page === "questions") {
      const l = activas(e.answers);
      return vozPregunta(l[Math.min(e.q, l.length - 1)]);
    }
    return `Esto me contó. ${resumen(e.answers)
      .map((x) => x.text)
      .join(" ")} ¿Está bien o quiere cambiar algo?`;
  }

  async function decir(texto: string) {
    setAudio(mensajeVoz("preparando"));
    const r = await hablar(texto, { alEmpezar: () => setAudio(mensajeVoz("hablando")) });
    if (r === "ok") audioActivo.current = true;
    if (r === "sin-voz" || r === "error") audioActivo.current = false;
    if (r !== "cancelado") setAudio(mensajeVoz(r));
  }

  const escuchar = () => {
    desbloquearVoz();
    decir(textoActual());
  };

  /* ---------- Estado ---------- */

  function cambiar(nuevo: Estado, { hablarSiLlamada = true } = {}) {
    callarse();
    setS(nuevo);
    setAudio("");
    guardarEstado(nuevo);
    if (hablarSiLlamada && nuevo.mode === "call" && audioActivo.current) decir(textoActual(nuevo));
  }

  // Al entrar a /llamada: saludo + primera pregunta (el toque en "Hablar con Forma" ya desbloqueó la voz).
  useEffect(() => {
    if (entrada !== "call") return;
    const t = setTimeout(() => {
      if (!s.paused) decir(VOZ_SALUDO_LLAMADA + textoActual());
    }, 0);
    return () => {
      clearTimeout(t);
      callarse();
    };
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => callarse(), []);

  // Foco y aviso para lectores de pantalla al cambiar de pantalla (prototipo: restoreContext).
  const clavePantalla = `${s.page}-${s.q}-${s.paused}`;
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    const raiz = contenido.current;
    if (!raiz) return;
    const destino =
      raiz.querySelector<HTMLElement>(s.page === "home" ? "button, a" : "[data-listen]") ??
      raiz.querySelector<HTMLElement>("button:not(:disabled), a");
    destino?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    const titulo = raiz.querySelector("h2")?.textContent ?? "";
    if (anunciador.current)
      anunciador.current.textContent =
        s.page === "questions" && !s.paused ? `Pregunta ${s.q + 1} de ${lista.length}. ${titulo}` : titulo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clavePantalla]);

  /* ---------- Acciones (mismas reglas que el prototipo) ---------- */

  function continuar(mode?: "call" | "read") {
    const pend = primeraPendiente(s.answers);
    cambiar({
      ...s,
      mode: mode ?? s.mode,
      page: pend < 0 ? "summary" : "questions",
      q: pend < 0 ? 0 : pend,
      help: null,
      paused: false,
      returnToSummary: false,
    });
  }

  function avanzar(e: Estado) {
    const l = activas(e.answers);
    const n: Estado = { ...e, q: Math.min(e.q, l.length - 1), help: null };
    if (n.returnToSummary) {
      const pend = primeraPendiente(n.answers);
      if (pend < 0) Object.assign(n, { page: "summary", returnToSummary: false });
      else Object.assign(n, { page: "questions", q: pend });
    } else if (n.q === l.length - 1) {
      if (completo(n.answers)) n.page = "summary";
      else n.q = Math.max(0, primeraPendiente(n.answers));
    } else n.q++;
    cambiar(n);
  }

  function responder(valor: string) {
    const answers = { ...s.answers, [q.id]: valor };
    if (q.id === "records" && valor !== "si") delete answers.office;
    if (q.id === "place" && s.answers.place !== valor) delete answers.placeText;
    const n: Estado = { ...s, answers, help: null };
    if (q.id === "place" && valor === "otro") {
      cambiar(n, { hablarSiLlamada: false });
      if (n.mode === "call" && audioActivo.current) decir("Puede escribir el lugar o dejarlo para una consulta. Toque seguir para continuar.");
      return;
    }
    avanzar(n);
  }

  function atras() {
    if (s.returnToSummary && completo(s.answers)) cambiar({ ...s, page: "summary", returnToSummary: false, help: null });
    else cambiar({ ...s, q: Math.max(0, s.q - 1), help: null });
  }

  function explicar() {
    const n: Estado = { ...s, help: "question" };
    setS(n);
    if (n.mode === "call" && audioActivo.current) decir(q.explain);
  }

  function editar(id: string) {
    const i = activas(s.answers).findIndex((x) => x.id === id);
    if (i >= 0) cambiar({ ...s, page: "questions", q: i, returnToSummary: true, paused: false, help: null });
  }

  async function confirmar() {
    if (!completo(s.answers)) return continuar();
    const clave = perfilClave(s.answers);
    if (s.confirmedProfile === clave && localStorage.getItem("formalizate_negocio_id")) return router.push("/ruta");
    setGuardando(true);
    setError("");
    try {
      await crearRuta(aPerfil(s.answers), s.answers);
      const n = { ...s, confirmedProfile: clave, returnToSummary: false, help: null };
      guardarEstado(n);
      callarse();
      router.push("/ruta");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
      setGuardando(false);
    }
  }

  function empezar(mode: "call" | "read") {
    desbloquearVoz(); // dentro del toque: permite que /llamada hable al cargar (iOS)
    const pend = primeraPendiente(s.answers);
    guardarEstado({
      ...s,
      mode,
      page: pend < 0 ? "summary" : "questions",
      q: pend < 0 ? 0 : pend,
      paused: false,
      help: null,
      returnToSummary: false,
    });
    router.push(mode === "call" ? "/llamada" : "/diagnostico");
  }

  /* ---------- Pantallas ---------- */

  const botonEscuchar = (texto: string) => (
    <button className="fs-listen" data-listen onClick={escuchar}>
      <Icono nombre="volume-2" /> {texto}
    </button>
  );
  const EstadoAudio = (
    <p className="fs-audio-status" role="status">
      {audio}
    </p>
  );

  let pantalla: React.ReactNode;

  if (s.page === "home") {
    const hayRespuestas = lista.some((x) => s.answers[x.id]);
    const listo = completo(s.answers) && s.confirmedProfile === perfilClave(s.answers);
    pantalla = (
      <div className="fs-content fs-home">
        <div className="fs-human-layout">
          <div className="fs-human-copy">
            <div className="fs-welcome-icon">
              <Icono nombre="headset" />
            </div>
            <h2>
              Su negocio, con ayuda.
              <br />
              <span>Un paso a la vez.</span>
            </h2>
            <p className="fs-intro">Le explicamos qué necesita para registrar su negocio. Se lo explicamos paso a paso.</p>
            {hayRespuestas && !completo(s.answers) && (
              <div className="fs-section">
                <button className="fs-button fs-full" onClick={() => empezar(s.mode)}>
                  <Icono nombre="play" /> Seguir donde me quedé
                </button>
                <p className="fs-small">Sus respuestas siguen aquí.</p>
              </div>
            )}
            <div className="fs-start-actions">
              <button className="fs-button fs-full" onClick={() => empezar("call")}>
                <Icono nombre="phone" /> Hablar con Forma
              </button>
              <button className="fs-button fs-secondary fs-full" onClick={() => empezar("read")}>
                <Icono nombre="hand" /> Prefiero leer y tocar
              </button>
            </div>
          </div>
          <figure className="fs-portrait">
            <Image
              src="/assets/forma-emprendedora-v1.jpg"
              alt="Una emprendedora en su tienda, con un celular y una libreta."
              width={1536}
              height={1024}
              priority
              sizes="(max-width: 720px) 100vw, 480px"
            />
            <figcaption>Cada negocio empieza con una persona.</figcaption>
          </figure>
        </div>
        <ul className="fs-benefits">
          <li>
            <span className="fs-benefit-icon">
              <Icono nombre="files" />
            </span>
            Sepa qué papeles necesita.
          </li>
          <li>
            <span className="fs-benefit-icon">
              <Icono nombre="receipt-text" />
            </span>
            Prepárese si un cliente le pide factura.
          </li>
          <li>
            <span className="fs-benefit-icon">
              <Icono nombre="map-pinned" />
            </span>
            Sepa dónde ir y qué llevar.
          </li>
        </ul>
        <p className="fs-small">Vamos con usted, paso a paso.</p>
        {listo && (
          <button className="fs-text-button" onClick={() => router.push("/ruta")}>
            Volver a mis pasos →
          </button>
        )}
        {EstadoAudio}
      </div>
    );
  } else if (s.page === "questions" && s.paused) {
    pantalla = (
      <div className="fs-content">
        <div className="fs-welcome-icon">
          <Icono nombre="pause" />
        </div>
        <h2>Podemos seguir después.</h2>
        <p>Sus respuestas siguen aquí.</p>
        <button className="fs-button fs-full" onClick={() => cambiar({ ...s, paused: false })}>
          <Icono nombre="phone" /> Seguir con Forma
        </button>
        <button className="fs-text-button" onClick={() => router.push("/")}>
          Volver al inicio
        </button>
      </div>
    );
  } else if (s.page === "questions") {
    pantalla = (
      <div className="fs-content">
        <div className="fs-call-top">
          <span className="fs-avatar">
            <Icono nombre={s.mode === "call" ? "headset" : "store"} />
          </span>
          <div>
            <p>Está con Forma</p>
            <p className="fs-small">{s.mode === "call" ? "Conversación con voz" : "Una pregunta a la vez"}</p>
          </div>
        </div>
        <div className="fs-row fs-between">
          <span className="fs-small">
            Pregunta {s.q + 1} de {lista.length}
          </span>
          {botonEscuchar("Escuchar pregunta")}
        </div>
        <div className="fs-progress" aria-hidden="true">
          {lista.map((x, i) => (
            <span key={x.id} className={i <= s.q ? "done" : ""} />
          ))}
        </div>
        <h2 className="fs-question-title">{q.title}</h2>
        <div className="fs-choices">
          {q.options.map(([valor, titulo, icono], i) => (
            <button
              key={valor}
              className="fs-choice"
              aria-label={`${i + 1}. ${titulo}`}
              aria-pressed={s.answers[q.id] === valor}
              onClick={() => responder(valor)}
            >
              <span className="fs-choice-num" aria-hidden="true">
                {i + 1}
              </span>
              <Icono nombre={icono} />
              <span>{titulo}</span>
            </button>
          ))}
        </div>
        {q.id === "place" && s.answers.place === "otro" && (
          <>
            <label className="fs-input-label" htmlFor="fs-place">
              Puede escribir el lugar
            </label>
            <input
              className="fs-input"
              id="fs-place"
              placeholder="Por ejemplo: Soyapango"
              maxLength={80}
              value={s.answers.placeText ?? ""}
              onChange={(e) => {
                const n = { ...s, answers: { ...s.answers, placeText: e.target.value } };
                setS(n);
                guardarEstado(n);
              }}
            />
            <button className="fs-button fs-full" onClick={() => avanzar(s)}>
              Seguir
            </button>
            <p className="fs-small">Si no puede escribirlo, puede dejarlo para una consulta.</p>
          </>
        )}
        <button className="fs-text-button" onClick={explicar}>
          <Icono nombre="circle-help" /> No entiendo la pregunta
        </button>
        {s.help === "question" && (
          <div className="fs-answer" role="status">
            <p>{q.explain}</p>
            <button
              className="fs-listen"
              onClick={() => {
                desbloquearVoz();
                decir(q.explain);
              }}
            >
              <Icono nombre="volume-2" /> Escuchar ayuda
            </button>
          </div>
        )}
        <div className="fs-call-controls">
          <button className="fs-text-button" onClick={atras} disabled={s.q === 0 && !s.returnToSummary}>
            <Icono nombre="arrow-left" /> Atrás
          </button>
          <button className="fs-phone-end" onClick={() => cambiar({ ...s, paused: true }, { hablarSiLlamada: false })}>
            <Icono nombre="pause" /> Parar por ahora
          </button>
        </div>
        {EstadoAudio}
      </div>
    );
  } else {
    pantalla = (
      <div className="fs-content">
        <p className="fs-kicker">Vamos a revisar</p>
        <h2>Esto me contó.</h2>
        <ul className="fs-summary">
          {resumen(s.answers).map((x) => (
            <li key={x.id}>
              <Icono nombre={x.icon} />
              <span style={{ flex: 1 }}>{x.text}</span>
              <button
                className="fs-text-button"
                onClick={() => editar(x.id)}
                aria-label={`Cambiar respuesta: ${PREGUNTAS.find((p) => p.id === x.id)?.title}`}
              >
                Cambiar
              </button>
            </li>
          ))}
        </ul>
        {botonEscuchar("Escuchar mis respuestas")}
        <p className="fs-small">Si algo cambió, toque Cambiar junto a esa respuesta.</p>
        <div className="fs-stack fs-section">
          <button className="fs-button" onClick={confirmar} disabled={guardando}>
            <Icono nombre="check" /> {guardando ? "Preparando sus pasos…" : "Sí, está bien"}
          </button>
          {error && (
            <p className="forma-alert" role="alert">
              No pudimos guardar sus pasos. Revise su internet y pruebe otra vez. ({error})
            </p>
          )}
        </div>
        {EstadoAudio}
      </div>
    );
  }

  return (
    <div className="fs-page" ref={contenido} data-voz={textoActual()}>
      {pantalla}
      <p className="fs-announcer" role="status" aria-live="polite" aria-atomic="true" ref={anunciador} />
    </div>
  );
}

/** Marcador mientras se lee el avance guardado en el navegador (evita parpadeos de hidratación). */
export function ConversacionVacia() {
  return <div className="fs-page" aria-busy="true" style={{ minHeight: 600 }} />;
}

