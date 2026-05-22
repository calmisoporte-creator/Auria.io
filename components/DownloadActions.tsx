"use client";

import { Download, ClipboardCopy, ExternalLink } from "lucide-react";

interface Props {
  html: string;
  docType: string;
  onToast?: (kind: "success" | "error" | "info", text: string) => void;
}

export function DownloadActions({ html, docType, onToast }: Props) {
  function download() {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${docType}_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onToast?.("success", "Descarga iniciada.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(html);
      onToast?.("success", "Código HTML copiado al portapapeles.");
    } catch {
      onToast?.("error", "No se pudo copiar al portapapeles.");
    }
  }

  function openInNewTab() {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={download}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
      >
        <Download className="w-4 h-4" /> Descargar HTML
      </button>
      <button
        onClick={copy}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition"
      >
        <ClipboardCopy className="w-4 h-4" /> Copiar código
      </button>
      <button
        onClick={openInNewTab}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition"
      >
        <ExternalLink className="w-4 h-4" /> Abrir en pestaña
      </button>
    </div>
  );
}
