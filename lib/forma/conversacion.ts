/**
 * Conversación de Forma: preguntas, ramas, resumen y persistencia.
 * Texto e identificadores tomados de prototype/forma-conversacion.fragment.html.
 */
import type { Perfil } from "@/lib/rutas";

export type Opcion = [valor: string, texto: string, icono: string];
export type Pregunta = { id: string; title: string; icon: string; options: Opcion[]; explain: string };

export const PREGUNTAS: Pregunta[] = [
  { id: "stage", title: "¿Ya vende o hace trabajos?", icon: "store", options: [["si", "Sí, ya empecé", "shopping-bag"], ["no", "Todavía no", "store"]], explain: "Así sabemos si le ayudamos a empezar o a revisar un negocio que ya funciona." },
  { id: "activity", title: "¿Qué vende o qué hace?", icon: "shopping-basket", options: [["comida", "Comida o bebidas", "utensils"], ["productos", "Cosas, como ropa", "shopping-bag"], ["servicios", "Trabajos o servicios", "wrench"], ["otro", "Otra cosa", "shapes"], ["no-se", "No sé cómo decirlo", "circle-help"]], explain: "Cada tipo de negocio puede necesitar papeles diferentes. Por ejemplo, no es lo mismo preparar comida que vender ropa." },
  { id: "site", title: "¿Dónde trabaja?", icon: "map-pin", options: [["casa", "En mi casa", "house"], ["local", "En un local", "store"], ["internet", "Por internet", "smartphone"], ["calle", "En mercado o calle", "shopping-cart"], ["movil", "Voy donde el cliente", "truck"], ["no-se", "Aún no sé", "circle-help"]], explain: "Esto ayuda a revisar qué le pueden pedir en el lugar donde trabaja. Vender por internet no decide por sí solo qué trámites le tocan." },
  { id: "place", title: "¿Dónde está su negocio?", icon: "map-pinned", options: [["san-salvador", "San Salvador", "map-pin"], ["santa-ana", "Santa Ana", "map-pin"], ["otro", "Otro lugar", "map"], ["no-se", "No sé todavía", "circle-help"]], explain: "El lugar sirve para saber qué alcaldía u oficina le puede atender. Esta prueba usa algunos lugares de ejemplo." },
  { id: "owners", title: "¿El negocio es solo suyo?", icon: "users", options: [["solo", "Sí, solo mío", "user-round"], ["otros", "Es de varias personas", "users-round"], ["no-se", "No estoy seguro", "circle-help"]], explain: "Primero cuéntenos quién es dueño; después le explicamos las opciones con ejemplos." },
  { id: "team", title: "¿Alguien trabaja con usted?", icon: "handshake", options: [["solo", "Trabajo solo", "user-round"], ["personas", "Sí, le pago a alguien", "users-round"], ["familia", "Me ayuda mi familia", "heart-handshake"], ["futuro", "Voy a contratar", "user-round-plus"], ["no-se", "No sé cómo explicarlo", "circle-help"]], explain: "Queremos entender cómo trabajan con usted. Después se revisa si necesita hacer algún trámite por esas personas." },
  { id: "records", title: "¿Ya sacó papeles para su negocio?", icon: "files", options: [["no", "Todavía no", "file-question"], ["si", "Sí, ya tengo algunos", "folder-check"], ["no-se", "No estoy seguro", "circle-help"]], explain: "Puede ser en Hacienda, la alcaldía u otra oficina. No pasa nada si no recuerda: podemos ayudarle a reconocer los papeles." },
  { id: "office", title: "¿Recuerda dónde los sacó?", icon: "landmark", options: [["hacienda", "Hacienda", "landmark"], ["alcaldia", "La alcaldía", "building-2"], ["cnr", "El CNR", "landmark"], ["varias", "En varias oficinas", "folders"], ["no-se", "No recuerdo", "circle-help"]], explain: "Por ahora solo anotamos lo que recuerda. Luego revisamos qué hizo, a nombre de quién y si está al día." },
  { id: "goal", title: "¿Qué quiere lograr primero?", icon: "signpost", options: [["registrar", "Registrar mi negocio", "badge-check"], ["factura", "Dar factura a un cliente", "receipt-text"], ["dinero", "Ordenar ventas y gastos", "notebook-pen"], ["no-se", "Saber qué hacer", "signpost"]], explain: "Su respuesta nos ayuda a recomendarle por dónde empezar. Si hay un aviso o un plazo de una oficina, también hay que revisarlo." },
];

export type Respuestas = Record<string, string>;

export type Estado = {
  version: 3;
  page: "home" | "questions" | "summary";
  mode: "call" | "read";
  answers: Respuestas;
  q: number;
  help: "question" | null;
  paused: boolean;
  returnToSummary: boolean;
  /** Perfil con el que se generó la ruta guardada (para "Volver a mis pasos"). */
  confirmedProfile: string;
};

export const ESTADO_INICIAL: Estado = {
  version: 3,
  page: "home",
  mode: "call",
  answers: {},
  q: 0,
  help: null,
  paused: false,
  returnToSummary: false,
  confirmedProfile: "",
};

export const activas = (a: Respuestas) => PREGUNTAS.filter((q) => q.id !== "office" || a.records === "si");
export const respondida = (q: Pregunta, a: Respuestas) => q.options.some((o) => o[0] === a[q.id]);
export const completo = (a: Respuestas) => activas(a).every((q) => respondida(q, a));
export const primeraPendiente = (a: Respuestas) => activas(a).findIndex((q) => !respondida(q, a));

export function perfilClave(a: Respuestas) {
  return JSON.stringify(
    activas(a)
      .map((q) => [q.id, a[q.id] ?? null])
      .concat(a.place === "otro" ? [["placeText", a.placeText ?? ""]] : [])
  );
}

export function etiqueta(id: string, a: Respuestas) {
  const q = PREGUNTAS.find((x) => x.id === id);
  return q?.options.find((o) => o[0] === a[id])?.[1] ?? "Todavía no sabemos";
}

/* ---------- Persistencia (para retomar donde quedó) ---------- */

const CLAVE = "forma_conversacion_v3";

export function leerEstado(): Estado {
  try {
    const raw = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    if (!raw || raw.version !== 3) return ESTADO_INICIAL;
    const answers: Respuestas = {};
    for (const q of PREGUNTAS) if (q.options.some((o) => o[0] === raw.answers?.[q.id])) answers[q.id] = raw.answers[q.id];
    if (answers.place === "otro" && typeof raw.answers?.placeText === "string") answers.placeText = raw.answers.placeText.slice(0, 80);
    if (answers.records !== "si") delete answers.office;
    const e: Estado = {
      ...ESTADO_INICIAL,
      answers,
      mode: raw.mode === "read" ? "read" : "call",
      page: ["home", "questions", "summary"].includes(raw.page) ? raw.page : "home",
      q: Math.max(0, Math.min(Number.isInteger(raw.q) ? raw.q : 0, activas(answers).length - 1)),
      paused: !!raw.paused,
      returnToSummary: raw.returnToSummary === true,
      confirmedProfile: raw.confirmedProfile === perfilClave(answers) ? raw.confirmedProfile : "",
    };
    if (e.page === "summary" && !completo(answers)) {
      e.page = "questions";
      e.q = Math.max(0, primeraPendiente(answers));
    }
    return e;
  } catch {
    return ESTADO_INICIAL;
  }
}

export function guardarEstado(e: Estado) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ ...e, help: null }));
  } catch {
    /* almacenamiento lleno o bloqueado: la conversación sigue en memoria */
  }
}

/* ---------- Resumen ("Esto me contó") ---------- */

export function resumen(a: Respuestas) {
  const textos: Record<string, string> = {
    stage: a.stage === "si" ? "Ya vende o hace trabajos." : "Todavía no ha empezado.",
    activity: `Su negocio: ${etiqueta("activity", a).toLowerCase()}.`,
    site: `Trabaja: ${etiqueta("site", a).toLowerCase()}.`,
    place:
      a.place === "otro"
        ? a.placeText?.trim()
          ? `Su negocio está en: ${a.placeText.trim()}.`
          : "El lugar todavía está por confirmar."
        : `Lugar: ${etiqueta("place", a)}.`,
    owners: `Sobre los dueños: ${etiqueta("owners", a).toLowerCase()}.`,
    team: `Sobre quién trabaja con usted: ${etiqueta("team", a).toLowerCase()}.`,
    records:
      a.records === "si"
        ? "Ya sacó algunos papeles para el negocio."
        : a.records === "no"
          ? "Aún no ha sacado papeles para el negocio."
          : "Necesita ayuda para reconocer sus papeles.",
    office: `Recuerda que hizo trámites en: ${etiqueta("office", a).toLowerCase()}.`,
    goal: `Quiere: ${etiqueta("goal", a).toLowerCase()}.`,
  };
  return activas(a).map((q) => ({
    id: q.id,
    text: textos[q.id],
    icon: q.options.find((o) => o[0] === a[q.id])?.[2] ?? q.icon,
  }));
}

/* ---------- Voz ---------- */

export function vozPregunta(q: Pregunta) {
  return `${q.title} ${q.options.map((o, i) => `Opción ${i + 1}: ${o[1]}.`).join(" ")} Puede tocar el dibujo de su respuesta.`;
}

export const VOZ_INICIO =
  "Hola. Soy Forma. Le ayudo a saber qué necesita para registrar su negocio. Le voy a hacer unas preguntas fáciles. Puede probar una conversación o elegir leer y tocar los dibujos. Registrar su negocio puede ayudarle a prepararse para vender a clientes que piden factura. Primero veremos qué le corresponde a usted.";

export const VOZ_SALUDO_LLAMADA = "Hola. Soy Forma, una ayuda con inteligencia artificial para su negocio. ";

/* ---------- Respuestas → columnas de la tabla negocios ---------- */

const GIRO: Record<string, string> = {
  comida: "comida o bebidas",
  productos: "venta de productos",
  servicios: "trabajos o servicios",
  otro: "otra actividad",
  "no-se": "actividad por definir",
};

/**
 * Convierte las respuestas en un perfil para generar los pasos.
 * Varios dueños se guarda como "sociedad" para que la ruta muestre esa opción,
 * pero /ruta la presenta como opción a comparar, no como decisión tomada.
 */
export function aPerfil(a: Respuestas): Perfil {
  const giro = GIRO[a.activity] ?? "actividad por definir";
  const municipio =
    a.place === "san-salvador" ? "San Salvador" : a.place === "santa-ana" ? "Santa Ana" : a.place === "otro" ? (a.placeText ?? "").trim() : "";
  return {
    nombre: `Negocio de ${giro}`,
    giro,
    tipo: a.owners === "otros" ? "sociedad" : "natural",
    municipio,
    tiene_empleados: a.team === "personas" || a.team === "futuro",
    rubro_regulado: a.activity === "comida",
  };
}
