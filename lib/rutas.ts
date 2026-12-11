export type Perfil = {
  nombre: string;
  giro: string;
  tipo: "natural" | "sociedad";
  municipio: string;
  tiene_empleados: boolean;
  rubro_regulado: boolean;
};

export type Paso = {
  id?: string;
  negocio_id?: string;
  orden: number;
  institucion: string;
  titulo: string;
  documentos: string[];
  estado: "pendiente" | "hecho";
};

type PasoBase = Omit<Paso, "orden" | "estado" | "negocio_id" | "id">;

// Lenguaje simple: frases cortas, la sigla entre paréntesis solo como referencia.

const NOTARIO: PasoBase = {
  institucion: "Notario",
  titulo: "Ir con un notario para crear tu empresa con tus socios",
  documentos: [
    "El DUI de cada socio",
    "El nombre que le quieren poner a la empresa",
    "Cuánto dinero pone cada socio",
    "Quién va a mandar en la empresa",
  ],
};

const CNR_CREA: PasoBase = {
  institucion: "CNR",
  titulo: "Inscribir tu empresa en el CNR (por internet, en Crea Empresa)",
  documentos: [
    "El papel que te dio el notario (escritura)",
    "El DUI de quien representa a la empresa",
    "El formulario de Crea Empresa lleno",
  ],
};

const HACIENDA_NIT = (tipo: Perfil["tipo"]): PasoBase => ({
  institucion: "Hacienda",
  titulo: "Sacar tu número para pagar impuestos (NIT y NRC)",
  documentos:
    tipo === "natural"
      ? [
          "Tu DUI (también sirve como NIT)",
          "Un recibo de agua o luz con tu dirección",
          "El formulario F-210 (te lo dan en Hacienda)",
        ]
      : [
          "El papel del notario ya inscrito en el CNR",
          "El DUI de quien representa a la empresa",
          "El papel que dice quién representa a la empresa (credencial)",
          "El formulario F-210 (te lo dan en Hacienda)",
        ],
});

const CNR_MATRICULA: PasoBase = {
  institucion: "CNR",
  titulo: "Registrar tu negocio en el CNR (matrícula)",
  documentos: [
    "La solicitud de registro del negocio",
    "Tu número para pagar impuestos (NIT y NRC)",
    "Cuánto tiene tu negocio al empezar (te lo hace un contador)",
    "El recibo de pago del registro",
  ],
};

const ALCALDIA = (municipio: string): PasoBase => ({
  institucion: "Alcaldía",
  titulo: `Registrar tu negocio en la alcaldía de ${municipio || "tu municipio"}`,
  documentos: [
    "La solicitud de la alcaldía",
    "Tu DUI",
    "La dirección de tu negocio",
    "Constancia de que no debés a la alcaldía (si te la piden)",
  ],
});

const FACTURACION: PasoBase = {
  institucion: "Hacienda",
  titulo: "Empezar a dar facturas (factura electrónica)",
  documentos: [
    "Tu número para pagar impuestos (NIT y NRC)",
    "Tu usuario y clave de la página de Hacienda",
    "Un sistema o app para hacer facturas",
  ],
};

const ISSS: PasoBase = {
  institucion: "ISSS",
  titulo: "Inscribirte en el Seguro Social (ISSS) como patrono",
  documentos: [
    "El formulario del Seguro Social",
    "Tu número para pagar impuestos (NIT y NRC)",
    "Tu DUI",
    "La lista de tus trabajadores",
  ],
};

const AFP: PasoBase = {
  institucion: "AFP",
  titulo: "Inscribir a tus trabajadores en una AFP (para su pensión)",
  documentos: ["El formulario de la AFP", "Tu NIT", "La lista de tus trabajadores con su DUI"],
};

const MINTRAB: PasoBase = {
  institucion: "Ministerio de Trabajo",
  titulo: "Avisar al Ministerio de Trabajo que tenés trabajadores",
  documentos: [
    "La solicitud del Ministerio de Trabajo",
    "Tu NIT y el registro del CNR",
    "Tu número del Seguro Social (número patronal)",
  ],
};

const MINSAL: PasoBase = {
  institucion: "MINSAL",
  titulo: "Sacar el permiso de salud (MINSAL)",
  documentos: [
    "La solicitud del permiso de salud",
    "Un dibujo de dónde queda tu local (croquis)",
    "La constancia de salud de quienes trabajan",
    "Constancia de fumigación del local",
  ],
};

export function generarPasos(p: Perfil): Paso[] {
  const base: PasoBase[] =
    p.tipo === "natural"
      ? [HACIENDA_NIT("natural"), CNR_MATRICULA, ALCALDIA(p.municipio), FACTURACION]
      : [NOTARIO, CNR_CREA, HACIENDA_NIT("sociedad"), CNR_MATRICULA, ALCALDIA(p.municipio), FACTURACION];

  if (p.tiene_empleados) base.push(ISSS, AFP, MINTRAB);
  if (p.rubro_regulado) base.push(MINSAL);

  return base.map((b, i) => ({ ...b, orden: i + 1, estado: "pendiente" }));
}

/** Nombre de la institución dicho en voz alta, en palabras simples. */
export const INSTITUCION_HABLADA: Record<string, string> = {
  Notario: "un notario",
  CNR: "el CNR, el Centro Nacional de Registros",
  Hacienda: "Hacienda",
  Alcaldía: "la alcaldía",
  ISSS: "el Seguro Social",
  AFP: "una AFP",
  "Ministerio de Trabajo": "el Ministerio de Trabajo",
  MINSAL: "el Ministerio de Salud",
};

export function pasoEnVoz(p: Paso) {
  const donde = INSTITUCION_HABLADA[p.institucion] ?? p.institucion;
  const docs = (p.documentos ?? []).join(". ");
  return `Paso ${p.orden}. ${p.titulo}. Esto se hace en ${donde}. Tenés que llevar: ${docs}.`;
}

export const SYSTEM_PROMPT =
  "Sos Formalízate, asesor para emprendedores en El Salvador. Hablás claro, sin jerga. Guiás la formalización paso a paso según el perfil del negocio: qué es cada trámite, dónde se hace y qué documentos llevar. No inventes costos ni plazos exactos; si no estás seguro, decilo y remití a la fuente oficial. En temas legales o contables complejos, orientá y recomendá validar con notario o contador. Respuestas cortas con viñetas y un 'Siguiente paso' al final. Usá voseo salvadoreño (vos, tenés, andá). " +
  "Muchas personas que te consultan leen poco o no saben leer, y tus respuestas se pueden escuchar en voz alta: usá palabras de nivel primaria, frases de menos de 15 palabras y como máximo 5 viñetas. " +
  "Si usás una sigla o palabra técnica, explicala primero con palabras simples, por ejemplo: 'tu número para pagar impuestos (NRC)'. Nunca digas 'persona natural' ni 'persona jurídica': decí 'trabajás solo' o 'con socios'.";
