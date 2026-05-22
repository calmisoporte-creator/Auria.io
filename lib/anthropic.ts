export interface GenerateArgs {
  docType: string;
  userInput: string;
  extraInstructions?: string;
}

export interface GenerateResult {
  html: string;
}

export async function generateDocument({
  docType,
  userInput,
  extraInstructions,
}: GenerateArgs): Promise<GenerateResult> {
  if (!userInput || userInput.trim().length < 20) {
    throw new Error("La transcripción es demasiado corta para generar.");
  }
  if (!docType) {
    throw new Error("Falta el tipo de documento.");
  }

  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ docType, userInput, extraInstructions }),
  });

  let data: { html?: string; error?: string } = {};
  try {
    data = await res.json();
  } catch {
    throw new Error(`Respuesta inválida del servidor (status ${res.status}).`);
  }

  if (!res.ok || !data.html) {
    throw new Error(
      data.error || `Falló la generación (status ${res.status}).`
    );
  }

  return { html: data.html };
}

export function friendlyError(err: unknown): string {
  if (!err) return "Error desconocido.";
  if (err instanceof Error) return err.message;
  return String(err);
}
