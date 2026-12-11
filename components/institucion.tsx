import { Briefcase, Building2, Landmark, PiggyBank, ScrollText, ShieldPlus, Stamp, Stethoscope, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONOS: Record<string, LucideIcon> = {
  Notario: Stamp,
  CNR: ScrollText,
  Hacienda: Landmark,
  Alcaldía: Building2,
  ISSS: ShieldPlus,
  AFP: PiggyBank,
  "Ministerio de Trabajo": Briefcase,
  MINSAL: Stethoscope,
};

export function IconoInstitucion({ nombre, className }: { nombre: string; className?: string }) {
  const Icono = ICONOS[nombre] ?? Landmark;
  return <Icono className={cn("size-4", className)} strokeWidth={1.5} aria-hidden />;
}
