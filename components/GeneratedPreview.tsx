"use client";

import { useState } from "react";
import { Monitor, Smartphone, Code2, Eye } from "lucide-react";

interface Props {
  html: string;
}

type Tab = "preview" | "code";
type Width = "desktop" | "mobile";

export function GeneratedPreview({ html }: Props) {
  const [tab, setTab] = useState<Tab>("preview");
  const [width, setWidth] = useState<Width>("desktop");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-50 border-b border-slate-200">
        <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-xs font-medium">
          <button
            onClick={() => setTab("preview")}
            className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 ${
              tab === "preview"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </button>
          <button
            onClick={() => setTab("code")}
            className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 ${
              tab === "code"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Código
          </button>
        </div>

        {tab === "preview" && (
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-xs font-medium">
            <button
              onClick={() => setWidth("desktop")}
              className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 ${
                width === "desktop"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Vista desktop"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              onClick={() => setWidth("mobile")}
              className={`px-2.5 py-1.5 rounded-md inline-flex items-center gap-1.5 ${
                width === "mobile"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Vista mobile"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>
        )}
      </div>

      {tab === "preview" ? (
        <div className="bg-slate-100 p-3 sm:p-5 flex justify-center">
          <iframe
            srcDoc={html}
            sandbox="allow-same-origin"
            title="Documento generado"
            className={`bg-white rounded-lg shadow-sm border border-slate-200 transition-all ${
              width === "mobile" ? "w-[380px]" : "w-full max-w-[1080px]"
            }`}
            style={{ height: "800px" }}
          />
        </div>
      ) : (
        <pre className="overflow-auto scroll-nice bg-slate-900 text-slate-100 text-xs leading-relaxed p-4 m-0 max-h-[800px]">
          <code>{html}</code>
        </pre>
      )}
    </div>
  );
}
