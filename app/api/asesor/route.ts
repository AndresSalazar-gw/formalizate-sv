import { SYSTEM_PROMPT, type Paso, type Perfil } from "@/lib/rutas";

type Msg = { rol: "user" | "assistant"; contenido: string };

function contexto(negocio: Perfil | null, pasos: Paso[]) {
  if (!negocio) return "El usuario aún no ha hecho el diagnóstico.";
  const lista = pasos
    .map(
      (p) =>
        `${p.orden}. [${p.estado}] ${p.institucion}: ${p.titulo} — Documentos: ${(p.documentos ?? []).join("; ")}`
    )
    .join("\n");
  return `Perfil del negocio:
- Nombre: ${negocio.nombre}
- Giro: ${negocio.giro}
- Tipo: ${negocio.tipo === "natural" ? "persona natural" : "sociedad"}
- Municipio: ${negocio.municipio}
- Tiene empleados: ${negocio.tiene_empleados ? "sí" : "no"}
- Rubro regulado (comida/salud): ${negocio.rubro_regulado ? "sí" : "no"}

Ruta de pasos:
${lista}`;
}

function demo(negocio: Perfil | null, pasos: Paso[]) {
  const pendientes = pasos.filter((p) => p.estado === "pendiente");
  const sig = pendientes[0];
  if (!negocio || !sig) {
    return negocio
      ? "Ya marcaste todos tus trámites como hechos.\n\n- Guardá copias de todos tus registros y solvencias.\n- Recordá declarar IVA y renta en las fechas que indique Hacienda.\n\n**Siguiente paso:** validá con un contador tus obligaciones mensuales."
      : "Para orientarte mejor, primero hacé el diagnóstico de tu negocio.\n\n**Siguiente paso:** andá a “Empezar mi ruta” y respondé las 5 preguntas.";
  }
  return `*(Modo demo: respuesta basada en tu ruta)*

Para **${negocio.nombre}** te quedan **${pendientes.length}** trámite(s). El que sigue es:

- **${sig.titulo}** — se hace en **${sig.institucion}**.
- Llevá:
${(sig.documentos ?? []).map((d) => `  - ${d}`).join("\n")}
- Sacá copias y llevá originales para confrontar.
- Costos y plazos pueden variar: confirmalos en el sitio oficial de ${sig.institucion}.

**Siguiente paso:** reuní los documentos de arriba y, cuando lo tengas, marcalo como hecho en tu ruta.`;
}

export async function POST(req: Request) {
  const { mensajes = [], negocio = null, pasos = [] } = (await req.json()) as {
    mensajes: Msg[];
    negocio: Perfil | null;
    pasos: Paso[];
  };

  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ respuesta: demo(negocio, pasos), demo: true });

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "system", content: contexto(negocio, pasos) },
    ...mensajes.slice(-12).map((m) => ({ role: m.rol, content: m.contenido })),
  ];

  // Primero gpt-5-mini (razonamiento: sin temperature); si falla, gpt-4o-mini.
  const intentos = [
    { model: "gpt-5-mini", reasoning_effort: "low" },
    { model: "gpt-4o-mini", temperature: 0.4 },
  ];

  for (const opciones of intentos) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ ...opciones, messages }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error?.message ?? "Error de OpenAI");
      const respuesta = data.choices?.[0]?.message?.content?.trim();
      if (!respuesta) throw new Error("Respuesta vacía");
      return Response.json({ respuesta, modelo: opciones.model });
    } catch (e) {
      console.error(`[asesor] ${opciones.model} falló:`, e instanceof Error ? e.message : e);
    }
  }
  return Response.json({ respuesta: demo(negocio, pasos), demo: true });
}
