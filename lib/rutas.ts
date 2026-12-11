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
  titulo: "Ir con un notario para crear su empresa con sus socios",
  documentos: [
    "El DUI de cada socio",
    "El nombre que le quieren poner a la empresa",
    "Cuánto dinero pone cada socio",
    "Quién va a mandar en la empresa",
  ],
};

const CNR_CREA: PasoBase = {
  institucion: "CNR",
  titulo: "Inscribir su empresa en el CNR (por internet, en Crea Empresa)",
  documentos: [
    "El papel que le dio el notario (escritura)",
    "El DUI de quien representa a la empresa",
    "El formulario de Crea Empresa lleno",
  ],
};

const HACIENDA_NIT = (tipo: Perfil["tipo"]): PasoBase => ({
  institucion: "Hacienda",
  titulo: "Sacar su número para pagar impuestos (NIT y NRC)",
  documentos:
    tipo === "natural"
      ? [
          "Su DUI (también sirve como NIT)",
          "Un recibo de agua o luz con su dirección",
          "El formulario F-210 (le lo dan en Hacienda)",
        ]
      : [
          "El papel del notario ya inscrito en el CNR",
          "El DUI de quien representa a la empresa",
          "El papel que dice quién representa a la empresa (credencial)",
          "El formulario F-210 (le lo dan en Hacienda)",
        ],
});

const CNR_MATRICULA: PasoBase = {
  institucion: "CNR",
  titulo: "Registrar su negocio en el CNR (matrícula)",
  documentos: [
    "La solicitud de registro del negocio",
    "Su número para pagar impuestos (NIT y NRC)",
    "Cuánto tiene su negocio al empezar (le lo hace un contador)",
    "El recibo de pago del registro",
  ],
};

const ALCALDIA = (municipio: string): PasoBase => ({
  institucion: "Alcaldía",
  titulo: `Registrar su negocio en la alcaldía de ${municipio || "su municipio"}`,
  documentos: [
    "La solicitud de la alcaldía",
    "Su DUI",
    "La dirección de su negocio",
    "Constancia de que no debe a la alcaldía (si le la piden)",
  ],
});

const FACTURACION: PasoBase = {
  institucion: "Hacienda",
  titulo: "Empezar a dar facturas (factura electrónica)",
  documentos: [
    "Su número para pagar impuestos (NIT y NRC)",
    "Su usuario y clave de la página de Hacienda",
    "Un sistema o app para hacer facturas",
  ],
};

const ISSS: PasoBase = {
  institucion: "ISSS",
  titulo: "Inscribirse en el Seguro Social (ISSS) como patrono",
  documentos: [
    "El formulario del Seguro Social",
    "Su número para pagar impuestos (NIT y NRC)",
    "Su DUI",
    "La lista de sus trabajadores",
  ],
};

const AFP: PasoBase = {
  institucion: "AFP",
  titulo: "Inscribir a sus trabajadores en una AFP (para su pensión)",
  documentos: ["El formulario de la AFP", "Su NIT", "La lista de sus trabajadores con su DUI"],
};

const MINTRAB: PasoBase = {
  institucion: "Ministerio de Trabajo",
  titulo: "Avisar al Ministerio de Trabajo que tiene trabajadores",
  documentos: [
    "La solicitud del Ministerio de Trabajo",
    "Su NIT y el registro del CNR",
    "Su número del Seguro Social (número patronal)",
  ],
};

const MINSAL: PasoBase = {
  institucion: "MINSAL",
  titulo: "Sacar el permiso de salud (MINSAL)",
  documentos: [
    "La solicitud del permiso de salud",
    "Un dibujo de dónde queda su local (croquis)",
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
  return `Paso ${p.orden}. ${p.titulo}. Esto se hace en ${donde}. Tiene que llevar: ${docs}.`;
}

export const SYSTEM_PROMPT =
  "Usted es Forma, asesor para emprendedores en El Salvador. Habla claro, sin jerga, y siempre trata a la persona de 'usted'. Guía la formalización paso a paso según el perfil del negocio: qué es cada trámite, dónde se hace y qué documentos llevar. No invente costos ni plazos exactos; si no está seguro, dígalo y remita a la fuente oficial. En temas legales o contables complejos, oriente y recomiende validar con notario o contador. Respuestas cortas con viñetas y un 'Siguiente paso' al final. " +
  "Muchas personas que le consultan leen poco o no saben leer, y sus respuestas se pueden escuchar en voz alta: use palabras de nivel primaria, frases de menos de 15 palabras y como máximo 5 viñetas. " +
  "Si usa una sigla o palabra técnica, explíquela primero con palabras simples, por ejemplo: 'su número para pagar impuestos (NRC)'. Nunca diga 'persona natural' ni 'persona jurídica': diga 'trabaja solo' o 'con socios'.";
