"use client";

import { DOC_TYPES, type DocTypeId } from "@/lib/docTypes";

interface Props {
  value: DocTypeId | "";
  onChange: (value: DocTypeId) => void;
}

export function DocTypeSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {DOC_TYPES.map((dt) => {
        const Icon = dt.icono;
        const selected = value === dt.id;
        return (
          <button
            key={dt.id}
            onClick={() => onChange(dt.id)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              selected
                ? "border-slate-900 bg-slate-900 text-white shadow-md"
                : `${dt.color} text-slate-900`
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  selected ? "bg-white/10" : "bg-white/70"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    selected ? "text-white" : "text-slate-700"
                  }`}
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm leading-tight mb-1">
                  {dt.nombre}
                </h3>
                <p
                  className={`text-xs leading-snug ${
                    selected ? "text-white/80" : "text-slate-600"
                  }`}
                >
                  {dt.descripcion}
                </p>
                <p
                  className={`text-[11px] mt-2 italic ${
                    selected ? "text-white/70" : "text-slate-500"
                  }`}
                >
                  Ej: {dt.ejemploUso}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
