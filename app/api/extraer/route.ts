/**
 * Convierte una respuesta hablada (o escrita) en un campo de la tabla negocios.
 * Devuelve { datos: {...} } o { datos: null } si no se entendió.
 */
type Campo = "giro" | "tipo" | "municipio" | "empleados" | "regulado";

const INSTRUCCIONES: Record<Campo, string> = {
  giro: `Pregunta: "¿Qué vendés o a qué te dedicás?". Devolvé {"giro": descripción corta en minúsculas, por ejemplo "venta de pupusas" o "taller de motos", "nombre": el nombre propio del negocio solo si lo dijo, si no null}. Si la respuesta no describe una actividad, devolvé {"giro": null}.`,
  tipo: `Pregunta: "¿Trabajás solo o tenés socios?". Devolvé {"tipo": "natural"} si es dueño único (aunque tenga empleados o le ayude la familia sin ser socios), {"tipo": "sociedad"} si tiene socios o quiere formar una empresa con otras personas, o {"tipo": null} si no está claro.`,
  municipio: `Pregunta: "¿En qué municipio tenés tu negocio?" (El Salvador). Devolvé {"municipio": el nombre del lugar con mayúsculas y tildes correctas, por ejemplo "Soyapango", "Santa Tecla", "San Miguel"} o {"municipio": null} si no menciona un lugar.`,
  empleados: `Pregunta: "¿Alguien trabaja con vos y le pagás?". Devolvé {"tiene_empleados": true} si alguien trabaja y recibe pago, {"tiene_empleados": false} si trabaja solo o nadie recibe pago, o {"tiene_empleados": null} si no está claro.`,
  regulado: `Pregunta: "¿Vendés comida o algo de salud?". Devolvé {"rubro_regulado": true} si vende o prepara comida, bebidas, medicinas, productos naturales, cosméticos o da servicios de salud; {"rubro_regulado": false} si no; o null si no está claro.`,
};

const sinTildes = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
const SI = /^(si|sip|simon|claro|asi es|correcto|exacto|aja|tengo|ya|por supuesto)\b|\bsi\b/;
const NO = /^(no|nop|nel|nadie|ninguno|nada)\b|solo yo|yo solo|yo sola|sin empleados/;

function capitalizar(s: string) {
  return s.replace(/\S+/g, (w, i) => (i > 0 && /^(de|del|la|las|los|el)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()));
}

/** Respaldo sin IA: reglas simples por palabra clave. */
function reglas(campo: Campo, r: string): Record<string, unknown> | null {
  const t = sinTildes(r);
  if (!t) return null;
  switch (campo) {
    case "giro":
      return t.length > 2 ? { giro: r.trim().toLowerCase(), nombre: null } : null;
    case "tipo":
      if (/(no tengo|sin|ningun) socio/.test(t) || /\bsol[oa]\b|yo mism|nadie|unic/.test(t)) return { tipo: "natural" };
      if (/socio|empresa|sociedad|con mi (herman|prim|amig|espos)/.test(t)) return { tipo: "sociedad" };
      return null;
    case "municipio":
      return t.length > 2 ? { municipio: capitalizar(r.trim().replace(/^(en|de)\s+/i, "")) } : null;
    case "empleados":
      if (NO.test(t)) return { tiene_empleados: false };
      if (SI.test(t) || /trabajador|empleado|ayudante|le pago/.test(t)) return { tiene_empleados: true };
      return null;
    case "regulado":
      if (/comida|pupus|tortill|pan\b|panader|bebida|refresco|jugo|medicin|farmac|salud|clinica|cosmet|natural/.test(t))
        return { rubro_regulado: true };
      if (NO.test(t)) return { rubro_regulado: false };
      if (SI.test(t)) return { rubro_regulado: true };
      return null;
  }
}

/** Valida lo que devuelve el modelo: tipos correctos o null. */
function validar(campo: Campo, d: Record<string, unknown>): Record<string, unknown> | null {
  switch (campo) {
    case "giro":
      return typeof d.giro === "string" && d.giro.trim()
        ? { giro: d.giro.trim(), nombre: typeof d.nombre === "string" && d.nombre.trim() ? d.nombre.trim() : null }
        : null;
    case "tipo":
      return d.tipo === "natural" || d.tipo === "sociedad" ? { tipo: d.tipo } : null;
    case "municipio":
      return typeof d.municipio === "string" && d.municipio.trim() ? { municipio: d.municipio.trim() } : null;
    case "empleados":
      return typeof d.tiene_empleados === "boolean" ? { tiene_empleados: d.tiene_empleados } : null;
    case "regulado":
      return typeof d.rubro_regulado === "boolean" ? { rubro_regulado: d.rubro_regulado } : null;
  }
}

export async function POST(req: Request) {
  const { campo, respuesta } = (await req.json()) as { campo: Campo; respuesta: string };
  if (!(campo in INSTRUCCIONES) || typeof respuesta !== "string") {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const key = process.env.OPENAI_API_KEY;
  if (key && respuesta.trim()) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: "gpt-4o-mini", // rápido: en una llamada importa la latencia
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Extraés datos de respuestas habladas de emprendedores salvadoreños. La transcripción puede tener errores de reconocimiento de voz: interpretá la intención. Respondé solo con JSON. " +
                INSTRUCCIONES[campo],
            },
            { role: "user", content: respuesta },
          ],
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error?.message ?? "Error de OpenAI");
      const datos = validar(campo, JSON.parse(data.choices[0].message.content));
      return Response.json({ datos, fuente: "ia" });
    } catch (e) {
      console.error("[extraer] IA falló, uso reglas:", e instanceof Error ? e.message : e);
    }
  }
  return Response.json({ datos: reglas(campo, respuesta), fuente: "reglas" });
}
