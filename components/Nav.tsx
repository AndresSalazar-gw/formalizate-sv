"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ListChecks, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/ruta", label: "Mi ruta", icon: ListChecks },
  { href: "/asesor", label: "Asesor", icon: MessageSquare },
  { href: "/gobierno", label: "Panel", icon: BarChart3 },
];

export function Marca() {
  return (
    <span className="flex items-center gap-2">
      <span className="grid size-7 place-items-center rounded-md bg-brand text-[13px] font-bold text-white">F</span>
      <span className="font-semibold tracking-tight text-foreground">
        Forma
      </span>
    </span>
  );
}

export default function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" aria-label="Inicio" className="flex h-11 items-center">
          <Marca />
        </Link>
        <nav className="flex gap-1 text-sm">
          {links.map(({ href, label, icon: Icon }) => {
            const activo = path === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2.5 text-muted-foreground transition-colors hover:text-foreground",
                  activo && "bg-brand-soft font-medium text-brand hover:text-brand"
                )}
              >
                <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
