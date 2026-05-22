import type { DocTypeId } from "./docTypes";

const BASE_PROMPT = `Sos un generador de documentos explicativos profesionales en formato HTML.

REGLAS ABSOLUTAS:
1. Devolvés SOLO HTML válido y autocontenido. NUNCA markdown, NUNCA backticks, NUNCA comentarios fuera del HTML.
2. Todo el CSS va dentro de <style> en el <head>. No usás librerías externas (ni Tailwind CDN, ni Google Fonts opcionalmente).
3. El HTML tiene que renderizar bien sin ninguna dependencia externa.
4. Usás fuentes del sistema: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif.
5. Diseño limpio, profesional, con buena tipografía, jerarquía visual clara, espaciado generoso.
6. Mobile-responsive: el documento tiene que verse bien en pantallas chicas.
7. Color coding consistente, sin saturar.
8. No inventes datos que el usuario no mencionó. Si falta info crítica, dejá placeholders evidentes como [completar].
9. Empezás directamente con <!DOCTYPE html>.`;

const SPECIFIC_PROMPTS: Record<DocTypeId, string> = {
  flujo_explicativo: `Generá un FLUJO EXPLICATIVO visual.

Estructura esperada:
- Header centrado con título y subtítulo.
- Fases o etapas secuenciales como tarjetas grandes con borde de color.
- Flechas claras (→ o ↓) entre fases.
- Si hay ciclos, mostrar el loop visualmente.
- Color coding: cada fase o tipo de acción usa un color distinto (azul, violeta, verde, ámbar, rojo).
- Caja final con "Reglas clave del sistema" en formato bullet con dots de color.
- Fondo claro (#f8fafc), tarjetas blancas o con tintes suaves.
- Border-radius generoso (10-14px), bordes 1.5-2px.

Ejemplo de tarjeta tipo:
<div style="background:#eff6ff; border:2px solid #2563eb; border-radius:12px; padding:20px;">
  <div style="background:#2563eb; color:white; padding:14px; text-align:center; font-weight:700;">TÍTULO</div>
  <div style="padding:20px;">... contenido ...</div>
</div>`,

  mapa_conceptual: `Generá un MAPA CONCEPTUAL.

Estructura esperada:
- Concepto central destacado en el medio (o arriba).
- Sub-conceptos conectados por líneas (usar SVG inline para las líneas).
- Cada nodo es una tarjeta con título y descripción corta.
- Agrupaciones por color cuando los sub-conceptos pertenecen a la misma categoría.
- Leyenda al pie si hay múltiples categorías.
- Usar SVG con <line> y <path> para las conexiones, viewBox responsive.
- Fondo claro, tipografía sans-serif.

Si la cantidad de nodos es alta, usar layout radial o jerárquico (top-down).`,

  doc_tecnico: `Generá un DOCUMENTO TÉCNICO estilo documentación interna profesional.

Estructura esperada:
- Layout de 2 columnas: sidebar de navegación a la izquierda + contenido a la derecha.
- Sidebar sticky con índice de secciones numeradas (01, 02, 03...).
- Hero section con título grande, eyebrow, descripción.
- Múltiples secciones con h2 numerados, lead text, h3 subsecciones.
- Callouts de colores (info, warning, danger, blue).
- Tablas para datos estructurados.
- Grid de KPIs cuando aplique (3 columnas).
- Timeline si hay una secuencia temporal.
- Code inline con <span class="code-inline"> cuando se mencionen IDs, comandos o terminología técnica.
- Estilo: PUEDE ser tema oscuro (fondo #0A0A0A, texto claro, acentos verdes/ámbar) O tema claro según el contexto del contenido. Por defecto tema claro.
- Tipografía: Inter para texto, JetBrains Mono para códigos y números destacados.
- Responsive: en mobile el sidebar se colapsa arriba.`,

  cronograma: `Generá un CRONOGRAMA / TIMELINE.

Estructura esperada:
- Línea de tiempo vertical u horizontal según la cantidad de hitos.
- Cada hito: fecha/semana + título + descripción + responsable (si aplica) + entregable.
- Color coding por fase del proyecto o por responsable.
- Marcadores visuales claros (círculos numerados, dots de color).
- Resumen al inicio: duración total, cantidad de hitos, fecha inicio/fin.
- Vista alternativa al pie: tabla con todas las fechas y responsables.`,

  comparativa: `Generá una COMPARATIVA side-by-side.

Estructura esperada:
- Header con título y contexto de la decisión.
- Tarjetas en columnas (2 a 4 opciones), cada una con:
  - Nombre de la opción
  - Tagline corto
  - Lista de pros (verde, con ✓)
  - Lista de contras (rojo, con ✗)
  - Score o rating si aplica
  - Precio/costo si aplica
- Tabla comparativa debajo con criterios en filas y opciones en columnas.
- Caja final "Recomendación" con la opción ganadora destacada y por qué.
- Color coding consistente: opción A azul, B violeta, C verde, D ámbar.`,

  sop: `Generá un SOP (Standard Operating Procedure) / PROCEDIMIENTO.

Estructura esperada:
- Header con: título del procedimiento, propósito, alcance, responsable principal, frecuencia.
- Pre-requisitos (qué tenés que tener antes de empezar) en una caja al inicio.
- Pasos numerados grandes (1, 2, 3...), cada uno con:
  - Título del paso
  - Descripción detallada
  - Quién lo hace (rol)
  - Herramienta o sistema involucrado
  - Tiempo estimado
  - Criterio de éxito ("se considera completado cuando...")
- Sección "Excepciones y edge cases" al final.
- Sección "Métricas de control" con KPIs del procedimiento.
- Footer con: versión, última actualización, autor.
- Estilo: limpio, casi como manual operativo. Numeración bien visible.`,

  arbol_decision: `Generá un ÁRBOL DE DECISIÓN.

Estructura esperada:
- Pregunta raíz arriba, claramente destacada.
- Ramas con preguntas binarias (sí/no) o múltiples opciones.
- Cada nodo intermedio es una pregunta dentro de una tarjeta.
- Hojas (resultados finales) con color distinto y acción recomendada.
- Usar SVG para las líneas que conectan los nodos.
- Layout top-down, viewBox responsive.
- Color coding: verde para "proceder/continuar", rojo para "detener/no", ámbar para "evaluar más".
- Leyenda al pie con qué significa cada color.
- Opcional: tabla de referencia debajo con los criterios usados en las decisiones.`,
};

export function getPromptForDocType(docType: string): string {
  const specific =
    SPECIFIC_PROMPTS[docType as DocTypeId] ??
    `Generá un documento HTML profesional acorde a la explicación del usuario.`;
  return `${BASE_PROMPT}\n\n${specific}`;
}
