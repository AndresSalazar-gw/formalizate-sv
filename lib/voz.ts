"use client";
import { useSyncExternalStore } from "react";

/* ---------- Soporte ---------- */

interface ResultadoReconocimiento {
  isFinal: boolean;
  0: { transcript: string };
}
interface Reconocedor {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ResultadoReconocimiento> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}
type CtorReconocedor = new () => Reconocedor;

function ctorReconocedor(): CtorReconocedor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: CtorReconocedor; webkitSpeechRecognition?: CtorReconocedor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export const puedeHablar = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const puedeEscuchar = () => !!ctorReconocedor();

const sinSuscripcion = () => () => {};
/** true si el navegador puede leer en voz alta (false en el servidor). */
export const usePuedeHablar = () => useSyncExternalStore(sinSuscripcion, puedeHablar, () => false);
/** true si el navegador puede reconocer voz (false en el servidor). */
export const usePuedeEscuchar = () => useSyncExternalStore(sinSuscripcion, puedeEscuchar, () => false);

/* ---------- Hablar ---------- */

let turno = 0;

function cargarVoces(): Promise<SpeechSynthesisVoice[]> {
  const ya = speechSynthesis.getVoices();
  if (ya.length) return Promise.resolve(ya);
  return new Promise((res) => {
    const t = setTimeout(() => res(speechSynthesis.getVoices()), 1200);
    speechSynthesis.addEventListener(
      "voiceschanged",
      () => {
        clearTimeout(t);
        res(speechSynthesis.getVoices());
      },
      { once: true }
    );
  });
}

/** Solo voces locales en español (sistema de diseño de Forma: no se envía texto a servicios de voz). */
function elegirVoz(voces: SpeechSynthesisVoice[]) {
  const locales = voces.filter((v) => v.localService);
  return (
    locales.find((v) => /^es[-_](SV|MX|US|419)/i.test(v.lang)) ??
    locales.find((v) => /^es[-_]ES/i.test(v.lang)) ??
    locales.find((v) => /^es/i.test(v.lang)) ??
    null
  );
}

/** Prepara el texto para leerlo: quita markdown y explica siglas difíciles de pronunciar. */
export function limpiarParaVoz(t: string) {
  return t
    .replace(/\*\*|__|`|#+\s/g, "")
    .replace(/(^|\s)\*(\S[^*]*)\*/g, "$1$2")
    .replace(/^\s*[-•*]\s+/gm, "")
    .replace(/\s*\((ISSS|MINSAL)\)/g, "")
    .replace(/\bISSS\b/g, "Seguro Social")
    .replace(/\bMINSAL\b/g, "Ministerio de Salud")
    .replace(/\bNRC\b/g, "N R C")
    .replace(/\bCNR\b/g, "C N R")
    .replace(/\bAFP\b/g, "A F P")
    .replace(/\bDTE\b/g, "D T E")
    .replace(/F-(\d+)/g, "F $1")
    .replace(/\s\/\s|\//g, " o ")
    .replace(/\p{Extended_Pictographic}/gu, "");
}

function partir(t: string) {
  return t
    .split(/(?<=[.!?:;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Debe llamarse de forma síncrona dentro de un toque del usuario:
 * iOS Safari solo permite hablar después de un gesto.
 */
export function desbloquearVoz() {
  if (!puedeHablar()) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  speechSynthesis.speak(u);
}

export type ResultadoVoz = "ok" | "sin-voz" | "error" | "cancelado";

/**
 * Lee el texto en voz alta, frase por frase.
 * Se resuelve al terminar, si se cancela o si no hay voz local en español.
 */
export async function hablar(texto: string, opciones: { rate?: number; alEmpezar?: () => void } = {}): Promise<ResultadoVoz> {
  if (!puedeHablar()) return "sin-voz";
  callarse();
  const mio = turno;
  const voz = elegirVoz(await cargarVoces());
  if (mio !== turno) return "cancelado";
  if (!voz) return "sin-voz";
  let empezo = false;
  for (const frase of partir(limpiarParaVoz(texto))) {
    if (mio !== turno) return "cancelado";
    const r = await new Promise<"ok" | "error">((res) => {
      const u = new SpeechSynthesisUtterance(frase);
      u.voice = voz;
      u.lang = voz.lang;
      u.rate = opciones.rate ?? 0.9;
      const t = setTimeout(() => res("ok"), 3000 + frase.length * 160);
      u.onstart = () => {
        if (!empezo) {
          empezo = true;
          opciones.alEmpezar?.();
        }
      };
      u.onend = () => {
        clearTimeout(t);
        res("ok");
      };
      u.onerror = (e) => {
        clearTimeout(t);
        res(e.error === "interrupted" || e.error === "canceled" ? "ok" : "error");
      };
      speechSynthesis.speak(u);
    });
    if (r === "error") return mio === turno ? "error" : "cancelado";
  }
  return mio === turno ? "ok" : "cancelado";
}

/** Textos de estado del audio, en lenguaje sencillo (del prototipo). */
export function mensajeVoz(r: ResultadoVoz | "preparando" | "hablando") {
  switch (r) {
    case "preparando":
      return "Estamos preparando la voz.";
    case "hablando":
      return "Forma está hablando.";
    case "ok":
      return "Puede volver a escuchar.";
    case "sin-voz":
      return "No pudimos activar la voz en este equipo. Toque Escuchar para probar otra vez.";
    case "error":
      return "No se pudo reproducir. Toque Escuchar para probar otra vez.";
    case "cancelado":
      return "";
  }
}

export function callarse() {
  turno++;
  if (puedeHablar()) speechSynthesis.cancel();
}

/* ---------- Escuchar ---------- */

let actual: Reconocedor | null = null;
let idioma = "es-SV";

/**
 * Escucha una respuesta y devuelve el texto ("" si no se oyó nada).
 * Prueba es-SV y, si el navegador no lo tiene, es-US.
 * Rechaza con Error("permiso") si no hay permiso de micrófono.
 */
export function escuchar(onParcial?: (t: string) => void): Promise<string> {
  const C = ctorReconocedor();
  if (!C) return Promise.reject(new Error("sin-soporte"));
  cancelarEscucha();

  const intentar = (lang: string) =>
    new Promise<string>((res, rej) => {
      const r = new C();
      actual = r;
      r.lang = lang;
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 1;
      let texto = "";
      let error: string | null = null;
      r.onresult = (e) => {
        texto = Array.from(e.results)
          .map((x) => x[0].transcript)
          .join("");
        onParcial?.(texto);
      };
      r.onerror = (e) => {
        error = e.error;
      };
      r.onend = () => {
        if (actual === r) actual = null;
        if (error === "language-not-supported") rej(new Error(error));
        else if (error === "not-allowed" || error === "service-not-allowed") rej(new Error("permiso"));
        else if (error === "network") rej(new Error("red"));
        else res(texto.trim());
      };
      r.start();
    });

  return intentar(idioma).catch((e: Error) => {
    if (e.message === "language-not-supported" && idioma !== "es-US") {
      idioma = "es-US";
      return intentar(idioma);
    }
    throw e;
  });
}

/** Deja de escuchar y entrega lo que se oyó hasta ahora. */
export function terminarEscucha() {
  actual?.stop();
}

/** Deja de escuchar y descarta. */
export function cancelarEscucha() {
  const r = actual;
  actual = null;
  r?.abort();
}
