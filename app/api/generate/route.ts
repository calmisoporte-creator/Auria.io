import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getPromptForDocType } from "@/lib/prompts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

interface GenerateBody {
  docType?: string;
  userInput?: string;
  extraInstructions?: string;
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta ANTHROPIC_API_KEY en el servidor." },
      { status: 500 }
    );
  }

  let body: GenerateBody;
  try {
    body = (await req.json()) as GenerateBody;
  } catch {
    return NextResponse.json(
      { error: "Body inválido. Esperado JSON." },
      { status: 400 }
    );
  }

  const docType = (body.docType ?? "").toString().trim();
  const userInput = (body.userInput ?? "").toString().trim();
  const extraInstructions = (body.extraInstructions ?? "").toString().trim();

  if (!docType) {
    return NextResponse.json(
      { error: "Falta docType." },
      { status: 400 }
    );
  }
  if (userInput.length < 20) {
    return NextResponse.json(
      { error: "La transcripción es demasiado corta (mínimo 20 caracteres)." },
      { status: 400 }
    );
  }

  const client = new Anthropic({ apiKey });
  const systemPrompt = getPromptForDocType(docType);

  const userContent =
    `El usuario explicó lo siguiente (transcripción del audio):\n\n${userInput}\n\n` +
    (extraInstructions
      ? `Instrucciones adicionales del usuario: ${extraInstructions}\n\n`
      : "") +
    `Generá el documento HTML completo basado en esta explicación, siguiendo todas las reglas del system prompt.`;

  try {
    const message = await client.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 16000,
      system: systemPrompt,
      messages: [{ role: "user", content: userContent }],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "No se recibió respuesta de texto del modelo." },
        { status: 502 }
      );
    }

    let html = textBlock.text.trim();
    html = html.replace(/^```html\s*\n?/i, "").replace(/\n?```\s*$/i, "");

    if (!/<!doctype html|<html/i.test(html)) {
      return NextResponse.json(
        {
          error:
            "El modelo no devolvió HTML válido. Probá de nuevo o ajustá la transcripción.",
          raw: html.slice(0, 600),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      html,
      usage: message.usage,
      model: message.model,
    });
  } catch (err) {
    let status = 500;
    let msg = "Error desconocido al generar el documento.";
    if (err instanceof Anthropic.APIError) {
      status = err.status ?? 500;
      if (status === 401) msg = "API key inválida en el servidor.";
      else if (status === 429)
        msg = "Rate limit alcanzado. Esperá unos segundos.";
      else if (status === 529 || status === 503)
        msg = "Anthropic está sobrecargado. Probá de nuevo en un rato.";
      else msg = `Error de Anthropic (${status}): ${err.message}`;
    } else if (err instanceof Error) {
      msg = err.message;
    }
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "auria",
    endpoint: "/api/generate",
    method: "POST",
  });
}
