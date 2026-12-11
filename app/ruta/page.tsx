"use client";
/**
 * Mis pasos (prototipo: route() y detail()), con los pasos reales guardados en Supabase.
 * Estados separados: Aprendido → Preparado → Ya lo hice (declarado) → Confirmado oficialmente.
 * Marcar no es confirmar: la persona nunca registra la confirmación oficial.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icono } from "@/components/forma/Icono";
import { SoloCliente } from "@/components/forma/SoloCliente";
import { getNegocioId } from "@/lib/supabase";
import type { Perfil } from "@/lib/rutas";
import { callarse, desbloquearVoz, hablar, mensajeVoz } from "@/lib/voz";
import { etiqueta, guardarEstado, leerEstado, type Respuestas } from "@/lib/forma/conversacion";
import { guardarPaso, leerRuta, subir, type Etapa, type PasoForma } from "@/lib/forma/datos";
import { infoPaso, telefono, type Contacto } from "@/lib/forma/pasos";

type Negocio = Perfil & { id: string };
type Ayuda = "simple" | "where" | "required" | null;

const OPCIONES = ["Ver qué debo llevar", "Pedir ayuda con este paso"];
const ESTADOS: { etapa: Etapa; texto: string; detalle: string; icono: string }[] = [
  { etapa: "aprendido", texto: "Aprendido", detalle: "Escuchó o leyó qué es este paso.", icono: "book-open-check" },
  { etapa: "preparado", texto: "Preparado", detalle: "Reunió algunos papeles.", icono: "clipboard-check" },
  { etapa: "declarado", texto: "Ya lo hice (lo dice usted)", detalle: "Usted dice que ya lo presentó. Eso no significa que la oficina lo aprobó.", icono: "circle-check-big" },
  { etapa: "confirmado", texto: "Confirmado oficialmente", detalle: "Solo cuando hay un papel o una fuente oficial que lo demuestra.", icono: "shield-check" },
];
const ORDEN = ["pendiente", "aprendido", "preparado", "declarado", "confirmado"];
const llego = (actual: Etapa, meta: Etapa) => ORDEN.indexOf(actual) >= ORDEN.indexOf(meta);
const hecho = (p: PasoForma) => llego(p.etapa, "declarado");

function textoEstado(p: PasoForma) {
  switch (p.etapa) {
    case "confirmado":
      return "Confirmado oficialmente.";
    case "declarado":
      return "Usted dice que ya lo hizo. Falta la confirmación oficial.";
    case "preparado":
      return "Ya empezó a prepararlo.";
    case "aprendido":
      return "Ya sabe qué es. Falta prepararlo.";
    default:
      return "Este paso sigue.";
  }
}

const LOCAL_OPCION = "forma_opcion_por_paso";
const leerOpciones = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_OPCION) ?? "{}");
  } catch {
    return {};
  }
};

function MisPasos() {
  const router = useRouter();
  const [cargando, setCargando] = useState(true);
  const [negocio, setNegocio] = useState<Negocio | null>(null);
  const [pasos, setPasos] = useState<PasoForma[]>([]);
  const [respuestas, setRespuestas] = useState<Respuestas | null>(null);
  const [vista, setVista] = useState<"route" | "detail">("route");
  const [elegidoId, setElegidoId] = useState<string | null>(null);
  const [soloContacto, setSoloContacto] = useState(false);
  const [ayuda, setAyuda] = useState<Ayuda>(null);
  const [opciones, setOpciones] = useState<Record<string, number>>(leerOpciones);
  const [borrador, setBorrador] = useState<string[]>([]);
  const [guardado, setGuardado] = useState("");
  const [audio, setAudio] = useState("");
  const [error, setError] = useState("");
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const id = await getNegocioId();
      if (!id) return setCargando(false);
      try {
        const r = await leerRuta(id);
        setNegocio(r.negocio);
        setPasos(r.pasos);
        // Si la ruta no tiene respuestas guardadas, usa las de la conversación en este navegador.
        const locales = leerEstado().answers;
        setRespuestas(r.respuestas ?? (Object.keys(locales).length ? locales : null));
      } catch (e) {
        setError(e instanceof Error ? e.message : "No se pudo cargar");
      }
      setCargando(false);
    })();
    return () => callarse();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [vista, elegidoId, soloContacto]);

  if (cargando) return <div className="fs-page" aria-busy="true" style={{ minHeight: 600 }} />;

  if (!negocio || !pasos.length)
    return (
      <div className="fs-page" data-voz="Todavía no tiene sus pasos. Responda unas preguntas fáciles y le decimos por dónde empezar.">
        <div className="fs-content">
          <div className="fs-welcome-icon">
            <Icono nombre="signpost" />
          </div>
          <h2>Todavía no tiene sus pasos.</h2>
          <p>Responda unas preguntas fáciles y le decimos por dónde empezar.</p>
          {error && <p className="forma-alert">No pudimos cargar sus pasos. Revise su internet y pruebe otra vez.</p>}
          <div className="fs-stack">
            <Link className="fs-button fs-full" href="/llamada" onClick={() => desbloquearVoz()}>
              <Icono nombre="phone" /> Hablar con Forma
            </Link>
            <Link className="fs-button fs-secondary fs-full" href="/diagnostico">
              <Icono nombre="hand" /> Prefiero leer y tocar
            </Link>
          </div>
        </div>
      </div>
    );

  const siguiente = pasos.find((p) => !hecho(p));
  const m = pasos.find((p) => p.id === elegidoId) ?? siguiente ?? pasos[pasos.length - 1];
  const info = infoPaso(m, negocio, respuestas);
  const contacto = info.contacto;
  const todosHechos = !siguiente;

  /* ---------- Acciones ---------- */

  async function actualizar(p: PasoForma, etapa: Exclude<Etapa, "confirmado">, docs?: string[]) {
    try {
      const nuevo = await guardarPaso(p, etapa, docs);
      setPasos((xs) => xs.map((x) => (x.id === p.id ? nuevo : x)));
      return nuevo;
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar");
    }
  }

  function abrirDetalle(p: PasoForma, contactoSolo = false) {
    callarse();
    setElegidoId(p.id);
    setSoloContacto(contactoSolo);
    setAyuda(contactoSolo ? "where" : null);
    setBorrador(p.documentos_listos);
    setGuardado("");
    setAudio("");
    setError("");
    setVista("detail");
    // Revisar la explicación cuenta como "Aprendido" (nunca baja un estado).
    if (!contactoSolo && p.etapa === "pendiente") actualizar(p, "aprendido");
  }

  function volver() {
    callarse();
    setVista("route");
    setElegidoId(null);
    setSoloContacto(false);
    setAyuda(null);
    setAudio("");
  }

  function elegir(i: number) {
    const n = { ...opciones, [m.id]: i };
    setOpciones(n);
    localStorage.setItem(LOCAL_OPCION, JSON.stringify(n));
    abrirDetalle(m, i === 1);
  }

  async function guardarPreparacion() {
    const etapa: Exclude<Etapa, "confirmado"> = hecho(m)
      ? "declarado"
      : borrador.length
        ? "preparado"
        : (subir(m.etapa, "aprendido") as Exclude<Etapa, "confirmado">);
    const r = await actualizar(m, etapa, borrador);
    if (r) setGuardado("Listo. Guardamos lo que ya reunió. El trámite todavía debe revisarse.");
  }

  async function declarar(si: boolean) {
    const etapa = si ? "declarado" : m.documentos_listos.length ? "preparado" : "aprendido";
    const r = await actualizar(m, etapa);
    if (r) setGuardado(si ? "Guardamos que usted ya lo presentó. Falta la confirmación oficial." : "Quitamos la marca.");
  }

  function cambiarRespuestas() {
    callarse();
    guardarEstado({ ...leerEstado(), page: "summary", mode: "read", paused: false, returnToSummary: false });
    router.push("/diagnostico");
  }

  async function decir(texto: string) {
    desbloquearVoz();
    setAudio(mensajeVoz("preparando"));
    const r = await hablar(texto, { alEmpezar: () => setAudio(mensajeVoz("hablando")) });
    if (r !== "cancelado") setAudio(mensajeVoz(r));
  }

  /* ---------- Textos ---------- */

  const tel = telefono(contacto);
  const meta = respuestas?.goal ? etiqueta("goal", respuestas) : null;
  const respuestasAyuda: Record<Exclude<Ayuda, null>, string> = {
    simple:
      info.clave === "notario" || info.clave === "cnr_crea"
        ? "Una opción es hacer los trámites a nombre de una persona. Otra es crear una empresa con su propio nombre legal. Hay que comparar costos y responsabilidades antes de elegir."
        : `Vamos poco a poco. ${info.queEs} Primero reúna los papeles de la lista. Después pregunte en ${contacto.name}. Usted puede preguntar las veces que necesite.`,
    where: `${contacto.name}. ${contacto.simple}${tel ? ` Puede llamar al ${tel}.` : ""}`,
    required:
      "Todavía necesitamos revisar su caso. Esta es una ayuda para preparar el siguiente paso. No significa que una oficina ya haya aprobado su trámite.",
  };

  const vozRuta = todosHechos
    ? "Usted marcó todos sus pasos como presentados. Eso no significa que una oficina ya los aprobó. Puede pedir ayuda para revisarlos."
    : `${meta ? `Usted quiere: ${meta}. ` : ""}${m.titulo}. ${info.motivo} ${info.beneficio} Puede ver qué llevar o pedir ayuda.`;
  const vozDetalle = soloContacto
    ? `Puede pedir ayuda en ${contacto.name}. ${contacto.simple}${tel ? ` Puede llamar al ${tel}.` : ""}`
    : `${m.titulo}. ${info.queEs} ${info.motivo} ${info.beneficio} Papeles que puede preparar: ${m.documentos.join(". ")}.`;

  /* ---------- Bloques del prototipo ---------- */

  const listen = (texto: string, voz: string) => (
    <button className="fs-listen" data-listen onClick={() => decir(voz)}>
      <Icono nombre="volume-2" /> {texto}
    </button>
  );

  const beneficio = (
    <section className="fs-benefit-box">
      <div className="fs-row">
        <Icono nombre="sprout" /> ¿Para qué le sirve?
      </div>
      <p>{info.beneficio}</p>
    </section>
  );

  const elecciones = (
    <section className="fs-section">
      <h3>Usted puede elegir:</h3>
      <div className="fs-stack" style={{ marginTop: 16 }}>
        {OPCIONES.map((texto, i) => {
          const sel = opciones[m.id] === i;
          return (
            <button
              key={texto}
              className={`fs-button ${sel ? "" : "fs-secondary"} fs-full`}
              aria-pressed={sel}
              onClick={() => elegir(i)}
            >
              <Icono nombre={i === 0 ? "notebook-pen" : "handshake"} /> {texto}
              {sel ? " · Elegido" : ""}
            </button>
          );
        })}
      </div>
    </section>
  );

  const lugar = negocio.municipio?.trim();
  const recordada =
    respuestas?.records === "si" && respuestas.office && !["no-se", "varias"].includes(respuestas.office)
      ? etiqueta("office", respuestas)
      : null;
  const consulta = (
    <div className="fs-section">
      <p className="fs-small">
        {lugar ? `Nos dijo que su negocio está en ${lugar}.` : "Todavía falta confirmar dónde está su negocio."} Falta
        confirmar la oficina que le toca por ese lugar.
      </p>
      {recordada ? (
        <p className="fs-small">Para su consulta, busque los papeles que recibió en {recordada} y pregunte qué le falta.</p>
      ) : respuestas?.records === "si" ? (
        <p className="fs-small">Lleve los papeles que recuerde haber recibido. Le pueden ayudar a reconocerlos.</p>
      ) : null}
    </div>
  );

  const contactoBloque = (c: Contacto) => (
    <section className="fs-contact">
      <div className="fs-row">
        <Icono nombre="handshake" />
        <h3>{c.name}</h3>
      </div>
      <p>{c.simple}</p>
      <div className="fs-stack">
        {c.phone && (
          <a className="fs-button" href={`tel:+503${c.phone}`}>
            <Icono nombre="phone" /> Llamar al {telefono(c)}
          </a>
        )}
        <a className="fs-button fs-secondary" href={c.url} target="_blank" rel="noopener">
          <Icono nombre="external-link" /> Ver información oficial
        </a>
      </div>
      <p className="fs-small">
        {c.phone ? "El botón de llamar abre su teléfono." : "Confirme en el canal oficial dónde le pueden atender."}
      </p>
      {consulta}
    </section>
  );

  const ayudaBloque = (
    <section className="fs-help">
      <h3>¿Necesita ayuda?</h3>
      <div className="fs-stack" style={{ marginTop: 15 }}>
        <button className="fs-button fs-secondary" aria-pressed={ayuda === "simple"} onClick={() => setAyuda("simple")}>
          <Icono nombre="message-circle" /> Explíquemelo más fácil
        </button>
        <button className="fs-button fs-secondary" aria-pressed={ayuda === "where"} onClick={() => setAyuda("where")}>
          <Icono nombre="map-pinned" /> ¿Con quién voy?
        </button>
        <button className="fs-button fs-secondary" aria-pressed={ayuda === "required"} onClick={() => setAyuda("required")}>
          <Icono nombre="circle-help" /> ¿Eso me toca hacerlo?
        </button>
        <Link className="fs-button fs-secondary" href="/asesor">
          <Icono nombre="headset" /> Hacerle otra pregunta a Forma
        </Link>
      </div>
      {ayuda && (
        <div className="fs-answer" role="status">
          <p>{respuestasAyuda[ayuda]}</p>
          <button className="fs-listen" onClick={() => decir(respuestasAyuda[ayuda])}>
            <Icono nombre="volume-2" /> Escuchar respuesta
          </button>
        </div>
      )}
    </section>
  );

  const fuente = (
    <details>
      <summary>¿De dónde sale esta información?</summary>
      <p className="fs-source-note">
        {info.fuente}. La guía prepara su consulta; los requisitos de su negocio todavía deben revisarse.
      </p>
      <a href={contacto.url} target="_blank" rel="noopener">
        Abrir la fuente oficial ↗
      </a>
    </details>
  );

  const estadoAudio = (
    <p className="fs-audio-status" role="status">
      {audio}
    </p>
  );
  const alerta = error ? (
    <p className="forma-alert" role="alert">
      No pudimos guardar. Revise su internet y pruebe otra vez.
    </p>
  ) : null;

  /* ---------- Vista: detalle ---------- */

  if (vista === "detail") {
    const volverBtn = (
      <div className="fs-back-row">
        <button className="fs-text-button" onClick={volver}>
          <Icono nombre="arrow-left" /> Volver a mis pasos
        </button>
      </div>
    );
    if (soloContacto)
      return (
        <div className="fs-page" ref={raiz} data-voz={vozDetalle}>
          <div className="fs-content">
            {volverBtn}
            <h2>Puede pedir ayuda aquí.</h2>
            <p>Usted eligió: {OPCIONES[1]}.</p>
            {contactoBloque(contacto)}
            {ayudaBloque}
            {elecciones}
            {fuente}
            {estadoAudio}
          </div>
        </div>
      );

    return (
      <div className="fs-page" ref={raiz} data-voz={vozDetalle}>
        <div className="fs-content">
          {volverBtn}
          <h2>{m.titulo}</h2>
          <p className="fs-info-label">Qué es</p>
          <p style={{ marginTop: 0 }}>{info.queEs}</p>
          <p className="fs-info-label">Por qué le toca</p>
          <p style={{ marginTop: 0 }}>{info.motivo}</p>
          {listen("Escuchar qué hacer", vozDetalle)}
          {beneficio}

          <section className="fs-section">
            <h3>Papeles que puede preparar:</h3>
            {m.documentos.map((d) => (
              <label className="fs-check" key={d}>
                <input
                  type="checkbox"
                  checked={borrador.includes(d)}
                  onChange={(e) => setBorrador((b) => (e.target.checked ? [...b, d] : b.filter((x) => x !== d)))}
                />
                <span>{d}</span>
              </label>
            ))}
            <button className="fs-button fs-full" onClick={guardarPreparacion}>
              <Icono nombre="check" /> Guardar lo que ya hice
            </button>
            {guardado && (
              <p className="fs-small" role="status">
                {guardado}
              </p>
            )}
            {alerta}
          </section>

          <section className="fs-section">
            <h3>¿En qué va este paso?</h3>
            <ul className="fs-states">
              {ESTADOS.map((e) => {
                const alcanzado = llego(m.etapa, e.etapa);
                return (
                  <li key={e.etapa} data-activo={m.etapa === e.etapa}>
                    <Icono nombre={alcanzado ? e.icono : "circle-dashed"} />
                    <span>
                      <b>
                        {e.texto}
                        {alcanzado ? " · Sí" : " · Todavía no"}
                      </b>
                      <br />
                      {e.etapa === "confirmado" && m.confirmado_fuente ? `Fuente: ${m.confirmado_fuente}` : e.detalle}
                    </span>
                  </li>
                );
              })}
            </ul>
            {m.etapa !== "confirmado" && (
              <div className="fs-stack" style={{ marginTop: 16 }}>
                <button className="fs-button fs-secondary fs-full" aria-pressed={hecho(m)} onClick={() => declarar(!hecho(m))}>
                  <Icono nombre={hecho(m) ? "undo-2" : "circle-check-big"} />
                  {hecho(m) ? " Quitar la marca de “Ya lo hice”" : " Ya presenté este trámite"}
                </button>
                <p className="fs-small">Marcar no es confirmar. La confirmación oficial necesita un papel o una fuente de la oficina.</p>
              </div>
            )}
          </section>

          {elecciones}
          <h3 className="fs-section">También puede pedir ayuda.</h3>
          {contactoBloque(contacto)}
          {ayudaBloque}
          {fuente}
          {estadoAudio}
        </div>
      </div>
    );
  }

  /* ---------- Vista: Mis pasos ---------- */

  const metaPaso: Record<string, string> = { registrar: "cnr_matricula", factura: "facturacion" };
  const avisoMeta =
    respuestas?.goal && metaPaso[respuestas.goal] && metaPaso[respuestas.goal] !== info.clave
      ? "Este paso va antes. Su objetivo sigue en la ruta."
      : respuestas?.goal === "dinero"
        ? "También le conviene anotar sus ventas y gastos. Su objetivo sigue en la ruta."
        : "";

  return (
    <div className="fs-page" ref={raiz} data-voz={vozRuta}>
      <div className="fs-content">
        <p className="fs-kicker">Mis pasos</p>
        <h2>{todosHechos ? "Usted marcó todos sus pasos." : "Le sugerimos empezar aquí."}</h2>

        {meta && (
          <section className="fs-benefit-box">
            <div className="fs-row">
              <Icono nombre="signpost" /> Usted quiere:
            </div>
            <p>{meta}.</p>
            {avisoMeta && <p className="fs-small">{avisoMeta}</p>}
          </section>
        )}

        <section className="fs-next">
          <p className="fs-kicker">{todosHechos ? "Falta la confirmación oficial" : "Su primer paso sugerido"}</p>
          <h3>{todosHechos ? "Revise sus pasos con una oficina." : m.titulo}</h3>
          <p>{todosHechos ? "Marcar no es confirmar. Pida ayuda para revisar que todo esté en orden." : info.motivo}</p>
          {!todosHechos && (
            <button className="fs-button fs-light fs-full" onClick={() => abrirDetalle(m)}>
              <Icono nombre="arrow-right" /> Ver qué hacer
            </button>
          )}
        </section>
        <div className="fs-section">{listen("Escuchar mi primer paso", vozRuta)}</div>
        {!todosHechos && beneficio}
        {!todosHechos && elecciones}

        <section className="fs-section">
          <h3>Vamos paso a paso.</h3>
          <ol className="fs-steps">
            <li>
              <span className="fs-step-circle">✓</span>
              <p>Conocemos su negocio.</p>
              <small>Ya respondió las preguntas.</small>
            </li>
            {pasos.map((p, i) => (
              <li key={p.id}>
                <span className="fs-step-circle" aria-label={hecho(p) ? "Hecho" : `Paso ${i + 2}`}>
                  {hecho(p) ? "✓" : i + 2}
                </span>
                <p>{p.titulo}</p>
                <small>
                  {textoEstado(p)}
                  {p.id === siguiente?.id ? " Este es el siguiente." : ""}
                </small>
                <div className="fs-step-actions">
                  <button className="fs-text-button" onClick={() => abrirDetalle(p)}>
                    Ver qué hacer →
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <h3 className="fs-section">¿Quién puede ayudarle?</h3>
        {contactoBloque(contacto)}
        {ayudaBloque}
        <button className="fs-text-button" onClick={cambiarRespuestas}>
          <Icono nombre="undo-2" /> Cambiar mis respuestas
        </button>
        {fuente}
        {alerta}
        {estadoAudio}
      </div>
    </div>
  );
}

export default function Pagina() {
  return (
    <SoloCliente mientras={<div className="fs-page" aria-busy="true" style={{ minHeight: 600 }} />}>
      <MisPasos />
    </SoloCliente>
  );
}
