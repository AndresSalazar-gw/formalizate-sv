import Link from "next/link";
import { ArrowRight, Check, Clock3, FileText, MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { IconoInstitucion } from "@/components/institucion";
import { cn } from "@/lib/utils";

const EJEMPLO = [
  { inst: "Hacienda", titulo: "NIT y NRC", hecho: true },
  { inst: "CNR", titulo: "Matrícula de empresa", hecho: true },
  { inst: "Alcaldía", titulo: "Registro en la alcaldía", hecho: false },
  { inst: "Hacienda", titulo: "Facturación electrónica", hecho: false },
  { inst: "ISSS", titulo: "Inscripción patronal", hecho: false },
  { inst: "AFP", titulo: "Registro de empleador", hecho: false },
  { inst: "Ministerio de Trabajo", titulo: "Registro de establecimiento", hecho: false },
  { inst: "MINSAL", titulo: "Permiso sanitario", hecho: false },
];

const INSTITUCIONES = ["Hacienda", "CNR", "Alcaldía", "ISSS", "AFP", "Ministerio de Trabajo", "MINSAL", "Notario"];

const COMO = [
  { icon: FileText, titulo: "Respondé 5 preguntas", texto: "Tipo de negocio, municipio, si tenés empleados y si vendés comida o productos de salud." },
  { icon: MapPin, titulo: "Recibí tu ruta", texto: "Los trámites que te tocan, en orden, con la institución y los documentos de cada uno." },
  { icon: Clock3, titulo: "Avanzá a tu ritmo", texto: "Marcá lo que ya hiciste y consultá al asesor cuando tengás dudas." },
];

export default function Home() {
  return (
    <div className="space-y-20">
      <section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-sm font-medium text-brand">Para emprendedores y MYPES de El Salvador</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Formalizá tu negocio, trámite por trámite.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Te decimos qué trámites te tocan, en qué orden, dónde se hacen y qué papeles llevar. Una pupusería con
            empleados, por ejemplo, completa su ruta en 8 pasos.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/diagnostico" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-[15px]")}>
              Empezar mi ruta
              <ArrowRight className="size-4" strokeWidth={1.75} />
            </Link>
            <span className="text-sm text-muted-foreground">Gratis · 2 minutos · sin crear cuenta</span>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <p className="text-sm font-medium">Ruta de ejemplo · Pupusería con empleados</p>
            <p className="text-xs tabular-nums text-muted-foreground">2 de 8</p>
          </div>
          <ol className="divide-y divide-border">
            {EJEMPLO.map((p, i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border text-[11px] tabular-nums",
                    p.hecho ? "border-brand bg-brand text-white" : "border-input text-muted-foreground"
                  )}
                >
                  {p.hecho ? <Check className="size-3" strokeWidth={2.5} /> : i + 1}
                </span>
                <span className={cn("flex-1", p.hecho && "text-muted-foreground line-through")}>{p.titulo}</span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <IconoInstitucion nombre={p.inst} className="size-3.5" />
                  <span className="hidden sm:inline">{p.inst}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
        <div className="bg-white p-6">
          <p className="text-4xl font-semibold tabular-nums tracking-tight text-brand">~80 %</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            de los emprendimientos en El Salvador opera en la informalidad: sin acceso a crédito formal, contratos con
            empresas grandes ni compras públicas.
          </p>
        </div>
        <div className="bg-white p-6">
          <p className="text-4xl font-semibold tabular-nums tracking-tight text-brand">8</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            instituciones distintas pueden intervenir en el proceso, cada una con su propia ventanilla y requisitos. Nadie
            te dice en qué orden ir.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Cómo funciona</h2>
        <div className="mt-6 grid gap-8 sm:grid-cols-3">
          {COMO.map(({ icon: Icon, titulo, texto }, i) => (
            <div key={titulo}>
              <div className="flex items-center gap-2 text-brand">
                <Icon className="size-5" strokeWidth={1.5} />
                <span className="text-xs font-medium tabular-nums">0{i + 1}</span>
              </div>
              <h3 className="mt-3 font-medium">{titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border pt-10">
        <h2 className="text-sm font-medium text-muted-foreground">Trámites que cubre la ruta</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          {INSTITUCIONES.map((i) => (
            <li key={i} className="flex items-center gap-2 text-sm">
              <IconoInstitucion nombre={i} className="text-brand" />
              {i}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
