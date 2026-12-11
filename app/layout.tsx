import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./forma-tokens.css";
import "./globals.css";
import AuthInit from "@/components/AuthInit";
import Nav from "@/components/Nav";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Forma — Formalice su negocio con un asesor IA",
  description:
    "Asesor con inteligencia artificial que guía a emprendedores y MYPES de El Salvador a formalizar su negocio paso a paso: qué trámites hacer en Hacienda, CNR, alcaldía, ISSS, AFP, Ministerio de Trabajo y MINSAL, en qué orden y qué documentos llevar. Gratis y en lenguaje sencillo.",
};

export const viewport: Viewport = { themeColor: "#2458bd", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-SV" data-theme="light" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="forma flex min-h-full flex-col bg-background font-sans text-foreground">
        <AuthInit />
        <Nav />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">{children}</main>
        <footer className="border-t border-border">
          <div className="mx-auto max-w-5xl px-4 py-6 text-xs leading-relaxed text-muted-foreground">
            Forma orienta; no sustituye asesoría legal ni contable. Verifique requisitos, costos y plazos en el
            sitio oficial de cada institución.
          </div>
        </footer>
      </body>
    </html>
  );
}
