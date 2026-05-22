"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  FileText,
  Loader2,
  History,
  Trash2,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

import { DocTypeSelector } from "@/components/DocTypeSelector";
import { AudioRecorder } from "@/components/AudioRecorder";
import { TranscriptEditor } from "@/components/TranscriptEditor";
import { GeneratedPreview } from "@/components/GeneratedPreview";
import { DownloadActions } from "@/components/DownloadActions";
import { ToastStack, useToasts } from "@/components/Toast";

import { DOC_TYPES, type DocTypeId, getDocTypeById } from "@/lib/docTypes";
import {
  getLastDocType,
  setLastDocType,
  pushHistory,
  getHistory,
  clearHistory,
  type HistoryEntry,
} from "@/lib/storage";
import { generateDocument, friendlyError } from "@/lib/anthropic";

export default function Home() {
  const [docType, setDocType] = useState<DocTypeId | "">("");
  const [transcript, setTranscript] = useState("");
  const [extra, setExtra] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const { toasts, push, dismiss } = useToasts();

  useEffect(() => {
    const last = getLastDocType();
    if (last && DOC_TYPES.some((d) => d.id === last)) {
      setDocType(last as DocTypeId);
    }
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (docType) setLastDocType(docType);
  }, [docType]);

  const selectedDocType = useMemo(
    () => (docType ? getDocTypeById(docType) : undefined),
    [docType]
  );

  const canGenerate =
    !!docType && transcript.trim().length >= 20 && !generating;

  async function handleGenerate(opts?: { variation?: boolean }) {
    if (!docType) {
      push("error", "Elegí un tipo de documento.");
      return;
    }
    if (transcript.trim().length < 20) {
      push("error", "La transcripción es demasiado corta.");
      return;
    }
    if (generatedHtml && !opts?.variation) {
      const ok = window.confirm(
        "Ya hay un documento generado. ¿Querés reemplazarlo?"
      );
      if (!ok) return;
    }

    setGenerating(true);
    setError("");
    try {
      const extraInstructions = opts?.variation
        ? `Esta es una VARIACIÓN del documento anterior. Generá una versión distinta (otro layout, otra paleta, otro orden) manteniendo la información.`
        : extra.trim() || undefined;

      const { html } = await generateDocument({
        docType,
        userInput: transcript,
        extraInstructions,
      });
      setGeneratedHtml(html);
      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        docType,
        transcript,
        html,
        createdAt: Date.now(),
      };
      pushHistory(entry);
      setHistory(getHistory());
      push("success", "Documento generado ✓");
    } catch (err) {
      const msg = friendlyError(err);
      setError(msg);
      push("error", msg);
    } finally {
      setGenerating(false);
    }
  }

  function reopenFromHistory(entry: HistoryEntry) {
    setDocType(entry.docType as DocTypeId);
    setTranscript(entry.transcript);
    setGeneratedHtml(entry.html);
    setShowHistory(false);
    push("info", "Documento cargado desde el historial.");
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg leading-tight truncate">
                Auria<span className="text-violet-500">.io</span>
              </h1>
              <p className="text-[11px] text-slate-500 leading-tight">
                Hablá → elegí formato → recibí HTML profesional
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition"
              aria-label="Ver historial"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Historial</span>
              {history.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold leading-none">
                  {history.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {showHistory && (
          <div className="border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
              {history.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No hay documentos generados todavía.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-slate-700">
                      Últimos {history.length} documentos
                    </h3>
                    <button
                      onClick={() => {
                        if (window.confirm("¿Borrar el historial completo?")) {
                          clearHistory();
                          setHistory([]);
                          push("info", "Historial borrado.");
                        }
                      }}
                      className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Borrar todo
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {history.map((h) => {
                      const dt = getDocTypeById(h.docType);
                      return (
                        <button
                          key={h.id}
                          onClick={() => reopenFromHistory(h)}
                          className="text-left p-3 rounded-lg border border-slate-200 hover:border-slate-400 bg-white transition"
                        >
                          <div className="text-xs font-semibold text-slate-700">
                            {dt?.nombre ?? h.docType}
                          </div>
                          <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {h.transcript.slice(0, 120)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1.5">
                            {new Date(h.createdAt).toLocaleString("es-AR")}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* PASO 1 */}
        <section>
          <StepHeader
            number={1}
            title="¿Qué tipo de documento querés?"
            subtitle="Elegí el formato que mejor se adapta a lo que vas a explicar."
          />
          <DocTypeSelector value={docType} onChange={(v) => setDocType(v)} />
        </section>

        {/* PASO 2 */}
        <section>
          <StepHeader
            number={2}
            title="Contame qué querés documentar"
            subtitle="Apretá el botón y explicá la idea como si se la contaras a un compañero."
          />
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-6 sm:p-8">
            <AudioRecorder
              onTranscriptUpdate={setTranscript}
              pushToast={push}
            />
            <p className="text-center text-xs text-slate-500 mt-4">
              La transcripción ocurre 100% en tu navegador (Web Speech API), no
              se sube a ningún servidor.
            </p>
          </div>
        </section>

        {/* PASO 3 */}
        <section>
          <StepHeader
            number={3}
            title="Revisá y ajustá la transcripción"
            subtitle="Corregí errores de dictado, agregá detalles o reescribí lo que haga falta."
          />
          <TranscriptEditor
            value={transcript}
            onChange={setTranscript}
            disabled={generating}
          />
          <div className="mt-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Instrucciones adicionales (opcional)
            </label>
            <input
              type="text"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder='Ej: "hacelo más visual", "agregá KPIs", "tema oscuro"'
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 text-sm"
              disabled={generating}
            />
          </div>
        </section>

        {/* CTA */}
        <section className="sticky bottom-4 z-20">
          <div className="rounded-2xl bg-white border-2 border-slate-200 shadow-lg p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between">
            <div className="text-sm text-slate-600 min-w-0">
              {selectedDocType ? (
                <>
                  Vas a generar:{" "}
                  <strong className="text-slate-900">
                    {selectedDocType.nombre}
                  </strong>
                </>
              ) : (
                <span className="text-slate-400">
                  Elegí un tipo de documento para continuar
                </span>
              )}
            </div>
            <button
              onClick={() => handleGenerate()}
              disabled={!canGenerate}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white font-bold text-sm transition disabled:opacity-40 disabled:cursor-not-allowed disabled:from-slate-400 disabled:to-slate-400 shrink-0 shadow-sm"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generando... (puede tardar 30-60s)
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Generar documento
                </>
              )}
            </button>
          </div>
        </section>

        {error && !generating && (
          <div className="rounded-xl border-2 border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <div className="flex-1">
              <strong>Falló la generación:</strong> {error}
            </div>
          </div>
        )}

        {/* RESULTADO */}
        {generatedHtml && (
          <section className="animate-fade-in">
            <div className="flex items-center justify-between mb-3">
              <StepHeader
                number={4}
                title="Resultado"
                subtitle="Descargalo, copiá el código o abrilo en una pestaña nueva."
                compact
              />
              <button
                onClick={() => handleGenerate({ variation: true })}
                disabled={generating}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Generar variación
              </button>
            </div>
            <div className="space-y-3">
              <DownloadActions
                html={generatedHtml}
                docType={docType || "documento"}
                onToast={push}
              />
              <GeneratedPreview html={generatedHtml} />
            </div>
          </section>
        )}

        <footer className="pt-8 pb-4 text-center text-xs text-slate-400">
          Auria.io · Generador de documentos explicativos con IA · powered by
          Claude
        </footer>
      </div>
    </main>
  );
}

function StepHeader({
  number,
  title,
  subtitle,
  compact,
}: {
  number: number;
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "mb-2" : "mb-4"}>
      <div className="flex items-center gap-2.5 mb-1">
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white text-xs font-bold">
          {number}
        </span>
        <h2 className="font-bold text-lg sm:text-xl text-slate-900 leading-tight">
          {title}
        </h2>
      </div>
      {subtitle && <p className="text-sm text-slate-500 ml-9">{subtitle}</p>}
    </div>
  );
}
