"use client";

import { Eraser } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function TranscriptEditor({ value, onChange, disabled }: Props) {
  const chars = value.length;
  const tooShort = chars > 0 && chars < 20;

  return (
    <div className="space-y-2">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Acá aparece lo que vas dictando. Podés editarlo libremente antes de generar el documento..."
          rows={6}
          className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-slate-400 focus:outline-none resize-y text-sm leading-relaxed bg-white text-slate-900 placeholder:text-slate-400 disabled:bg-slate-50 disabled:cursor-not-allowed"
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            disabled={disabled}
            className="absolute top-2 right-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-100 disabled:opacity-50"
          >
            <Eraser className="w-3.5 h-3.5" /> Limpiar
          </button>
        )}
      </div>
      <div className="flex justify-between text-xs">
        <span
          className={
            tooShort
              ? "text-amber-600"
              : chars >= 20
                ? "text-emerald-600"
                : "text-slate-400"
          }
        >
          {tooShort
            ? "Necesitás al menos 20 caracteres"
            : chars >= 20
              ? "Listo para generar"
              : "Empezá a grabar o escribí directamente"}
        </span>
        <span className="text-slate-400 font-mono">{chars} chars</span>
      </div>
    </div>
  );
}
