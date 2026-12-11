"use client";
import Link from "next/link";
import { useState } from "react";
import { Icono } from "@/components/forma/Icono";
import { desbloquearVoz, hablar } from "@/lib/voz";

/** Encabezado del prototipo: marca y "Escuchar" (lee la pantalla actual). */
export function Encabezado() {
  const [sonando, setSonando] = useState(false);

  async function escuchar() {
    desbloquearVoz();
    // Cada pantalla deja su texto hablado en data-voz; si no hay, se lee el título y el primer párrafo.
    const nodo = document.querySelector<HTMLElement>("#contenido [data-voz]");
    const texto =
      nodo?.dataset.voz ||
      [document.querySelector("#contenido h1, #contenido h2")?.textContent, document.querySelector("#contenido p")?.textContent]
        .filter(Boolean)
        .join(". ");
    if (!texto) return;
    setSonando(true);
    await hablar(texto);
    setSonando(false);
  }

  return (
    <header className="fs-header">
      <Link href="/" className="fs-brand" aria-label="Forma, inicio">
        <span className="fs-mark" aria-hidden="true">
          f
        </span>
        forma
      </Link>
      <button className="fs-listen" onClick={escuchar} aria-pressed={sonando}>
        <Icono nombre="volume-2" /> Escuchar
      </button>
    </header>
  );
}
