import { HandCoins, HeartPulse, Receipt, ShieldCheck } from "lucide-react";
import { BotonEscuchar } from "@/components/BotonEscuchar";

const BENEFICIOS = [
  {
    icon: Receipt,
    titulo: "Venderle a empresas y al gobierno",
    texto: "Va a poder dar factura. Las empresas grandes y el gobierno solo le compran a quien da factura.",
  },
  {
    icon: HandCoins,
    titulo: "Pedir préstamos en el banco",
    texto: "Con su negocio en regla, es más fácil que el banco le preste dinero.",
  },
  {
    icon: HeartPulse,
    titulo: "Seguro Social para usted y sus trabajadores",
    texto: "Sus trabajadores pueden ir al médico del Seguro Social (ISSS). Pregunte cómo inscribirse usted también.",
  },
  {
    icon: ShieldCheck,
    titulo: "Trabajar tranquilo, sin multas",
    texto: "Con todo en regla, evitás multas y que le cierren el negocio.",
  },
];

const TEXTO_VOZ =
  "¿Para qué me sirve formalizarme? " + BENEFICIOS.map((b) => `${b.titulo}. ${b.texto}`).join(" ");

export function Beneficios({ titulo = "¿Para qué me sirve formalizarme?" }: { titulo?: string }) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{titulo}</h2>
        <BotonEscuchar texto={TEXTO_VOZ} />
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {BENEFICIOS.map(({ icon: Icon, titulo, texto }) => (
          <li key={titulo} className="flex gap-4 rounded-lg border border-border p-5">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
              <Icon className="size-7" strokeWidth={1.5} aria-hidden />
            </span>
            <div>
              <h3 className="font-semibold leading-snug">{titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{texto}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
