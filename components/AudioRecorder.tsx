"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, AlertTriangle } from "lucide-react";

interface Props {
  onTranscriptUpdate: (text: string) => void;
  pushToast?: (kind: "success" | "error" | "info", text: string) => void;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AudioRecorder({ onTranscriptUpdate, pushToast }: Props) {
  const [isRecording, setIsRecording] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [interim, setInterim] = useState("");
  const [duration, setDuration] = useState(0);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalTranscriptRef = useRef("");
  const startTimeRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const Ctor =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }
    setSupported(true);
    const recognition: SpeechRecognitionLike = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language?.startsWith("es")
      ? navigator.language
      : "es-AR";

    recognition.onresult = (event: any) => {
      let interimTxt = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const r = event.results[i];
        if (r.isFinal) {
          finalTranscriptRef.current += r[0].transcript + " ";
        } else {
          interimTxt += r[0].transcript;
        }
      }
      setInterim(interimTxt);
      onTranscriptUpdate(finalTranscriptRef.current + interimTxt);
    };

    recognition.onerror = (event: any) => {
      const code = event?.error ?? "unknown";
      if (code === "not-allowed" || code === "service-not-allowed") {
        pushToast?.(
          "error",
          "No se pudo acceder al micrófono. Revisá los permisos del navegador."
        );
      } else if (code === "no-speech") {
        // silencioso, dejá que el usuario siga
      } else {
        pushToast?.("error", `Error de reconocimiento: ${code}`);
      }
      stopInternal();
    };

    recognition.onend = () => {
      // si terminó pero seguíamos "grabando", reintentar (algunos browsers cortan solos)
      if (isRecordingRef.current) {
        try {
          recognition.start();
        } catch {
          stopInternal();
        }
      } else {
        stopInternal();
      }
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // mirror para callbacks que viven en closures viejas
  const isRecordingRef = useRef(false);
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  function startInternal() {
    if (!recognitionRef.current) return;
    finalTranscriptRef.current = "";
    setInterim("");
    onTranscriptUpdate("");
    startTimeRef.current = Date.now();
    setDuration(0);
    tickRef.current = window.setInterval(() => {
      if (startTimeRef.current)
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 250);
    try {
      recognitionRef.current.start();
      setIsRecording(true);
    } catch (e) {
      pushToast?.("error", "No se pudo iniciar la grabación.");
    }
  }

  function stopInternal() {
    isRecordingRef.current = false;
    setIsRecording(false);
    setInterim("");
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    startTimeRef.current = null;
  }

  function toggleRecording() {
    if (!recognitionRef.current) return;
    if (isRecording) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      stopInternal();
    } else {
      startInternal();
    }
  }

  if (supported === false) {
    return (
      <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
        <div>
          <strong>Tu navegador no soporta Web Speech API.</strong>
          <br />
          Probá con Chrome o Edge. Mientras tanto, podés escribir la
          explicación directamente en el textarea de abajo.
        </div>
      </div>
    );
  }

  const mins = Math.floor(duration / 60)
    .toString()
    .padStart(2, "0");
  const secs = (duration % 60).toString().padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={toggleRecording}
        disabled={supported === null}
        className={`group relative inline-flex items-center gap-3 px-7 py-4 rounded-full font-bold text-base transition-all shadow-md ${
          isRecording
            ? "bg-rose-500 hover:bg-rose-600 text-white"
            : "bg-slate-900 hover:bg-slate-800 text-white"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isRecording ? (
          <>
            <Square className="w-5 h-5 fill-current" />
            Detener
            <span className="flex items-end h-5 gap-0.5 ml-1">
              <span className="wave-dot" />
              <span className="wave-dot" />
              <span className="wave-dot" />
              <span className="wave-dot" />
            </span>
          </>
        ) : (
          <>
            <Mic className="w-5 h-5" />
            Grabar audio
          </>
        )}
        {isRecording && (
          <span className="absolute -inset-2 rounded-full bg-rose-500/30 animate-ping pointer-events-none" />
        )}
      </button>
      {isRecording && (
        <div className="text-sm font-mono text-slate-600">
          {mins}:{secs}
        </div>
      )}
      {interim && (
        <div className="text-xs text-slate-500 italic max-w-xl text-center px-4">
          ...{interim}
        </div>
      )}
    </div>
  );
}
