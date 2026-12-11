import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import AuthInit from "@/components/AuthInit";
import { Encabezado } from "@/components/forma/Encabezado";

export const metadata: Metadata = {
  title: "Forma — Formalice su negocio con un asesor IA",
  description:
    "Asesor con inteligencia artificial que guía a emprendedores y MYPES de El Salvador a formalizar su negocio paso a paso: qué trámites hacer en Hacienda, CNR, alcaldía, ISSS, AFP, Ministerio de Trabajo y MINSAL, en qué orden y qué documentos llevar. Gratis y en lenguaje sencillo.",
};

export const viewport: Viewport = { themeColor: "#2458bd", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Tema claro fijo: las páginas del asesor y del panel tienen superficies blancas.
    <html lang="es-SV" data-theme="light" className="h-full">
      <body className="forma min-h-full">
        <AuthInit />
        <a className="forma-skip-link" href="#contenido">
          Ir al contenido
        </a>
        <div className="fs-root">
          <div className="fs-app" aria-label="Forma: ayuda para su negocio">
            <Encabezado />
            <main className="fs-body" id="contenido">
              {children}
            </main>
          </div>
          <footer className="fs-pie">
            <nav className="fs-row" aria-label="Más opciones">
              <Link href="/asesor">Preguntarle a Forma</Link>
              <Link href="/gobierno">Panel para instituciones</Link>
            </nav>
            <p className="fs-small">
              Forma orienta; no sustituye asesoría legal ni contable. Los requisitos, costos y plazos se confirman en
              el sitio oficial de cada institución.
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
