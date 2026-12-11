/**
 * Contenido de cada paso de la ruta: qué es, para qué le sirve, por qué le toca y con quién ir.
 * Fuentes y contactos tomados del prototipo. Es orientación, no un dictamen legal:
 * requisitos, costos y plazos se confirman en la fuente oficial.
 */
import type { Paso, Perfil } from "@/lib/rutas";
import { etiqueta, type Respuestas } from "@/lib/forma/conversacion";

export const FUENTES = {
  conamype: "https://www.conamype.gob.sv/ventanilla-integrada-de-tramites-empresariales/informacion-general/",
  cnr: "https://www.cnr.gob.sv/creaempresa/",
  mh: "https://www.mh.gob.sv/servicios/inscripcion-o-restitucion-como-contribuyente-de-iva-persona-natural-incluye-modificacion-de-datos-o-reposicion-de-tarjeta-de-iva/",
  mtps: "https://www.mtps.gob.sv/servicios/inscripcion-y-actualizacion-de-persona-juridica/",
};

export type Contacto = { name: string; simple: string; url: string; phone?: string };

const CONAMYPE: Contacto = {
  name: "CONAMYPE",
  simple: "Aquí pueden orientarle sobre los trámites de su negocio.",
  url: FUENTES.conamype,
  phone: "25929001",
};
const HACIENDA: Contacto = {
  name: "Hacienda",
  simple: "Aquí se revisan los trámites para dar los documentos de venta que le correspondan.",
  url: FUENTES.mh,
};
const CNR: Contacto = { name: "CNR (Crea Empresa)", simple: "Aquí se registran las empresas y los negocios.", url: FUENTES.cnr };
const MTPS: Contacto = {
  name: "Ministerio de Trabajo",
  simple: "Aquí puede consultar sobre las personas que trabajan con usted y el lugar donde trabajan.",
  url: FUENTES.mtps,
};

type Clave = "notario" | "cnr_crea" | "nit" | "cnr_matricula" | "alcaldia" | "facturacion" | "isss" | "afp" | "mintrab" | "minsal";

export function clavePaso(p: Paso): Clave {
  switch (p.institucion) {
    case "Notario":
      return "notario";
    case "CNR":
      return /crea empresa/i.test(p.titulo) ? "cnr_crea" : "cnr_matricula";
    case "Hacienda":
      return /factura/i.test(p.titulo) ? "facturacion" : "nit";
    case "Alcaldía":
      return "alcaldia";
    case "ISSS":
      return "isss";
    case "AFP":
      return "afp";
    case "Ministerio de Trabajo":
      return "mintrab";
    default:
      return "minsal";
  }
}

const BASE: Record<Clave, { queEs: string; beneficio: string; contacto: Contacto; fuente: string }> = {
  notario: {
    queEs: "Es un papel que se firma ante un notario. Dice quiénes son los dueños y cómo funcionará la empresa.",
    beneficio: "Así pueden dejar claros los acuerdos entre los dueños antes de hacer otros trámites.",
    contacto: CONAMYPE,
    fuente: "Información de Crea Empresa y CONAMYPE",
  },
  cnr_crea: {
    queEs: "Es inscribir la empresa de los dueños en el CNR, el Centro Nacional de Registros. Se puede iniciar por internet en Crea Empresa.",
    beneficio: "Así la empresa puede tener su propio nombre legal.",
    contacto: CNR,
    fuente: "Información de Crea Empresa",
  },
  nit: {
    queEs: "Es su número para pagar impuestos. El NIT le identifica ante Hacienda y el NRC es su registro para cobrar IVA.",
    beneficio: "Así puede prepararse para dar factura cuando un cliente se la pida.",
    contacto: HACIENDA,
    fuente: "Información de Hacienda",
  },
  cnr_matricula: {
    queEs: "Es anotar su negocio en el registro de comercio del CNR (matrícula).",
    beneficio: "Así puede mostrar que su negocio está registrado.",
    contacto: CNR,
    fuente: "Información de Crea Empresa y CONAMYPE",
  },
  alcaldia: {
    queEs: "Es avisarle a la alcaldía que su negocio funciona en ese lugar.",
    beneficio: "Así puede preparar lo que la alcaldía le pide para trabajar en su lugar.",
    contacto: { ...CONAMYPE, simple: "Aquí pueden orientarle sobre qué alcaldía u oficina le atiende." },
    fuente: "Información de CONAMYPE",
  },
  facturacion: {
    queEs: "Es empezar a dar facturas. Hacienda usa la factura electrónica: se hace con un sistema en el celular o la computadora.",
    beneficio: "Así puede atender a empresas y clientes que le piden factura.",
    contacto: HACIENDA,
    fuente: "Información de Hacienda",
  },
  isss: {
    queEs: "Es inscribirse como patrono en el Seguro Social (ISSS), para las personas a las que les paga por trabajar.",
    beneficio: "Así puede preparar el seguro de salud de las personas que trabajan con usted.",
    contacto: CONAMYPE,
    fuente: "Información de CONAMYPE",
  },
  afp: {
    queEs: "Es inscribir a sus trabajadores en una AFP. La AFP guarda dinero para su pensión.",
    beneficio: "Así puede preparar el ahorro para la pensión de quienes trabajan con usted.",
    contacto: CONAMYPE,
    fuente: "Información de CONAMYPE",
  },
  mintrab: {
    queEs: "Es registrar su lugar de trabajo en el Ministerio de Trabajo, porque hay personas que trabajan con usted.",
    beneficio: "Así puede preparar sus preguntas antes de contratar o hacer un trámite.",
    contacto: MTPS,
    fuente: "Información del Ministerio de Trabajo",
  },
  minsal: {
    queEs: "Es el permiso del Ministerio de Salud para lugares que preparan o venden comida.",
    beneficio: "Así puede preparar lo que le revisan sobre higiene antes de vender comida.",
    contacto: CONAMYPE,
    fuente: "Información de CONAMYPE",
  },
};

/** "Por qué le toca": la respuesta que motivó el paso. */
function motivo(clave: Clave, negocio: Perfil, a: Respuestas | null): string {
  const lugar = negocio.municipio?.trim();
  switch (clave) {
    case "notario":
    case "cnr_crea":
      return "Usted nos contó que el negocio es de varias personas. Una opción es crear una empresa con su propio nombre legal. Otra es hacer los trámites a nombre de una persona. Hay que comparar antes de elegir.";
    case "alcaldia":
      return lugar
        ? `Usted nos dijo que su negocio está en ${lugar}. Falta confirmar la oficina que le toca por ese lugar.`
        : "Todavía falta confirmar dónde está su negocio y qué alcaldía le atiende.";
    case "facturacion":
      return a?.goal === "factura"
        ? "Usted quiere dar factura a un cliente."
        : "Para vender con factura, primero necesita su número para pagar impuestos.";
    case "isss":
    case "afp":
    case "mintrab":
      return a?.team === "futuro"
        ? "Usted nos dijo que va a contratar a alguien."
        : "Usted nos dijo que le paga a alguien por trabajar.";
    case "minsal":
      return "Usted nos dijo que vende comida o bebidas.";
    default:
      if (a?.owners === "no-se") return "Usted no está seguro de quién es dueño. Mientras lo aclara, este paso es la base para registrar un negocio.";
      if (a?.records === "si")
        return `Usted nos dijo que ya tiene algunos papeles${a.office && !["no-se", "varias"].includes(a.office) ? ` de ${etiqueta("office", a).toLowerCase()}` : ""}. Revise si este ya lo tiene.`;
      return negocio.tipo === "sociedad"
        ? "Usted nos contó que el negocio es de varias personas. Este paso es parte de registrar el negocio."
        : "Usted nos dijo que el negocio es solo suyo. Este paso es la base para registrarlo.";
  }
}

export function infoPaso(p: Paso, negocio: Perfil, respuestas: Respuestas | null) {
  const clave = clavePaso(p);
  const base = BASE[clave];
  return { clave, ...base, motivo: motivo(clave, negocio, respuestas) };
}

export function telefono(c: Contacto) {
  return c.phone ? `${c.phone.slice(0, 4)} ${c.phone.slice(4)}` : null;
}
