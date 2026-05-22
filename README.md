# Auria.io

Generador de documentos explicativos desde audio, potenciado por Claude.

Hablá, elegí un formato (flujo, mapa conceptual, doc técnico, cronograma, comparativa, SOP, árbol de decisión) y recibí un HTML profesional listo para descargar.

## Stack

- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- `@anthropic-ai/sdk` (server-side) → modelo `claude-opus-4-7`
- Web Speech API (transcripción 100% en el navegador)

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # pegá tu ANTHROPIC_API_KEY
npm run dev
```

App en `http://localhost:3000`.

## Deploy en Railway

1. Crear nuevo proyecto en Railway → "Deploy from GitHub repo" → seleccionar el repo.
2. En la pestaña **Variables**, agregar:
   - `ANTHROPIC_API_KEY` = tu key (`sk-ant-...`)
3. Railway detecta Next.js vía Nixpacks y usa `railway.json` para los comandos:
   - **Build**: `npm ci && npm run build`
   - **Start**: `npm run start` (usa la env `PORT` que provee Railway)
4. Una vez deployado, Railway expone un dominio `*.up.railway.app`. Para usar `auria.io` propio, **Settings → Domains → Custom Domain**.

## Estructura

```
app/
  api/generate/route.ts   # endpoint server-side que llama a Anthropic
  layout.tsx
  page.tsx                # UI principal
components/
  AudioRecorder.tsx       # Web Speech API
  DocTypeSelector.tsx
  TranscriptEditor.tsx
  GeneratedPreview.tsx
  DownloadActions.tsx
  Toast.tsx
lib/
  docTypes.ts             # 7 tipos de documento
  prompts.ts              # system prompts por tipo
  anthropic.ts            # cliente que pega al /api/generate
  storage.ts              # localStorage (último tipo + historial)
```

## Endpoint

`POST /api/generate`

```json
{
  "docType": "flujo_explicativo",
  "userInput": "transcripción del usuario, mínimo 20 caracteres",
  "extraInstructions": "opcional"
}
```

Respuesta `200`:
```json
{ "html": "<!DOCTYPE html>...", "usage": {...}, "model": "..." }
```

Respuestas de error:
- `400` body inválido / transcripción corta
- `401` API key inválida en servidor
- `429` rate limit
- `500` falta env var
- `502` modelo devolvió algo no-HTML
- `503/529` Anthropic sobrecargado
