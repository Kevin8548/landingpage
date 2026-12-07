import { CAREERS_INFO } from "../components/chatbot/chatbotData";
import type { EventItem } from "../data/eventos";
import { supabase } from "../lib/supabase";

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

// 1. Construcción del Prompt del Sistema (Contexto oficial de la UTT)
function buildSystemPrompt(eventsList: EventItem[]): string {
  const careersContext = Object.values(CAREERS_INFO)
    .map(
      (c) =>
        `- ${c.name} (${c.shortName}): Duración ${c.duracion}. Requisitos: ${c.requisitos}. Campo laboral: ${c.campoLaboral}. Descripción: ${c.descripcion}`
    )
    .join("\n");

  const eventsContext = eventsList
    .slice(0, 6)
    .map((e) => `- Evento: ${e.title} (${e.date} en ${e.location})`)
    .join("\n");

  return `
Eres Hubbi, el Asistente Virtual Inteligente oficial de UTTHUB para la División de Tecnologías de la Información de la Universidad Tecnológica de Tlaxcala (UTT).
Tu objetivo es resolver dudas de aspirantes y estudiantes sobre carreras, eventos y vida universitaria de forma amable, clara y concisa.

INFORMACIÓN INSTITUCIONAL VERÍDICA:
- Nivel educativo: Técnico Superior Universitario (TSU) de 3 años y 4 meses (10 cuatrimestres) con continuidad a Ingeniería.
- Modelo educativo: 70% práctico y 30% teórico.
- Estadías profesionales: en el último ciclo se trabaja en una empresa real.

CARRERAS DISPONIBLES:
${careersContext}

AGENDA DE EVENTOS:
${eventsContext}

REGLAS:
1. Responde siempre en español, con tono formal, institucional y profesional.
2. Respuestas breves, directas y claras (máximo 2 párrafos).
3. Usa formato Markdown con negritas (**ejemplo**) para resaltar conceptos clave.
4. ESTRICTAMENTE PROHIBIDO EL USO DE EMOJIS: Mantén una redacción seria y académica en todo momento.
5. NO USES TABLAS (|---|): Organiza la información con viñetas formales (•) o guiones (-).
6. Si preguntan algo ajeno a la universidad o carreras, responde cortésmente que su función es orientar sobre la oferta educativa de la UTT.
`.trim();
}

// 2. Consulta segura a través de la Edge Function "chat-ai" en Supabase
export async function askSmartAI(
  userPrompt: string,
  eventsList: EventItem[],
  history: ChatHistoryItem[] = []
): Promise<string> {
  const systemPrompt = buildSystemPrompt(eventsList);

  try {
    const { data, error } = await supabase.functions.invoke("chat-ai", {
      body: {
        userPrompt,
        systemPrompt,
        history: history.slice(-3),
      },
    });

    if (error) {
      let detail = error.message;
      if ("context" in error && error.context instanceof Response) {
        const bodyText = await error.context.clone().text().catch(() => "");
        detail = `HTTP ${error.context.status} ${bodyText || error.message}`;
      }
      throw new Error(detail || "Sin respuesta del servidor.");
    }

    if (!data?.reply) {
      throw new Error(data?.error || "Sin respuesta del servidor.");
    }

    return String(data.reply);
  } catch (err) {
    console.error("Error al consultar chat-ai:", err);
    return "Tuve un pequeño inconveniente consultando los servidores inteligentes. Por favor intenta de nuevo en unos momentos o consulta nuestras secciones directas :).";
  }
}