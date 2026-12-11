"use client";
import { useSyncExternalStore } from "react";

const nada = () => () => {};

/** Renderiza children solo en el navegador (el avance vive en localStorage). */
export function SoloCliente({ children, mientras = null }: { children: React.ReactNode; mientras?: React.ReactNode }) {
  const enCliente = useSyncExternalStore(nada, () => true, () => false);
  return enCliente ? children : mientras;
}
