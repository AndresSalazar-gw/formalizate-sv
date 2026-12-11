# Formalízate SV

Asesor con IA que guía a emprendedores y MYPES de El Salvador a formalizar su negocio, paso a paso y en lenguaje sencillo.

**Demo:** https://formalizate-sv.vercel.app

## Qué hace

- **Diagnóstico** (`/diagnostico`): 5 preguntas sobre el negocio.
- **Ruta personalizada** (`/ruta`): los trámites en orden (Hacienda, CNR, alcaldía, ISSS, AFP, Ministerio de Trabajo, MINSAL), agrupados por institución, con los documentos de cada uno y avance guardado.
- **Asesor IA** (`/asesor`): chat que responde con el contexto del negocio y su ruta.
- **Llamada por voz** (`/llamada`, en desarrollo): el asesor hace las preguntas en voz alta y escucha las respuestas, para personas que leen poco.
- **Panel para gobierno** (`/gobierno`): trámites pendientes y completados, agregados y anónimos.

## Stack

Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase (auth anónima + Postgres) y OpenAI.

## Correr localmente

```bash
npm install
cp .env.example .env.local   # y completá los valores
npm run dev
```

Variables de entorno:

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Llave publicable de Supabase |
| `OPENAI_API_KEY` | Opcional. Sin ella, el asesor responde en modo demo |

> Formalízate SV orienta; no sustituye asesoría legal ni contable.
