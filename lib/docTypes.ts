import type { LucideIcon } from "lucide-react";
import {
  GitBranch,
  Network,
  FileText,
  Calendar,
  Columns,
  ListChecks,
  GitMerge,
} from "lucide-react";

export type DocTypeId =
  | "flujo_explicativo"
  | "mapa_conceptual"
  | "doc_tecnico"
  | "cronograma"
  | "comparativa"
  | "sop"
  | "arbol_decision";

export interface DocType {
  id: DocTypeId;
  nombre: string;
  descripcion: string;
  icono: LucideIcon;
  ejemploUso: string;
  color: string;
}

export const DOC_TYPES: DocType[] = [
  {
    id: "flujo_explicativo",
    nombre: "Flujo explicativo",
    descripcion:
      "Diagrama visual con tarjetas, flechas, fases y colores. Ideal para procesos secuenciales o ciclos.",
    icono: GitBranch,
    ejemploUso: "Cómo funciona mi sistema de testeo de creativos",
    color: "bg-blue-50 border-blue-200 hover:border-blue-400 hover:bg-blue-100",
  },
  {
    id: "mapa_conceptual",
    nombre: "Mapa conceptual",
    descripcion:
      "Nodos conectados que muestran relaciones entre ideas. Ideal para explicar conceptos abstractos.",
    icono: Network,
    ejemploUso: "Cómo se relacionan los pilares de mi marca",
    color:
      "bg-violet-50 border-violet-200 hover:border-violet-400 hover:bg-violet-100",
  },
  {
    id: "doc_tecnico",
    nombre: "Documento técnico",
    descripcion:
      "Multi-sección con sidebar de navegación, callouts, tablas y KPIs. Estilo documentación interna.",
    icono: FileText,
    ejemploUso: "Manual operativo de mi sistema de ads",
    color:
      "bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-slate-100",
  },
  {
    id: "cronograma",
    nombre: "Cronograma / Timeline",
    descripcion:
      "Línea de tiempo con hitos, fechas, responsables. Ideal para planificar lanzamientos o sprints.",
    icono: Calendar,
    ejemploUso: "Plan de lanzamiento de mi producto en 8 semanas",
    color:
      "bg-amber-50 border-amber-200 hover:border-amber-400 hover:bg-amber-100",
  },
  {
    id: "comparativa",
    nombre: "Comparativa",
    descripcion:
      "Tabla side-by-side con criterios, opciones y recomendación final. Ideal para tomar decisiones.",
    icono: Columns,
    ejemploUso: "Comparar 3 proveedores de envío",
    color:
      "bg-emerald-50 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100",
  },
  {
    id: "sop",
    nombre: "SOP / Procedimiento",
    descripcion:
      "Paso a paso numerado con responsables, herramientas y criterios de éxito. Ideal para delegar.",
    icono: ListChecks,
    ejemploUso: "Cómo procesar un pedido devuelto",
    color: "bg-rose-50 border-rose-200 hover:border-rose-400 hover:bg-rose-100",
  },
  {
    id: "arbol_decision",
    nombre: "Árbol de decisión",
    descripcion:
      "Diagrama if-then con ramas y resultados. Ideal para flujos con múltiples caminos.",
    icono: GitMerge,
    ejemploUso: "Cuándo escalar un ad y cuándo apagarlo",
    color:
      "bg-orange-50 border-orange-200 hover:border-orange-400 hover:bg-orange-100",
  },
];

export function getDocTypeById(id: string): DocType | undefined {
  return DOC_TYPES.find((dt) => dt.id === id);
}
