import type { EventItem } from "../data/eventos";
import { supabase } from "../lib/supabase";

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

// Consulta segura a través de la Edge Function "chat-ai" en Supabase
export async function askSmartAI(
  userPrompt: string,
  eventsList: EventItem[] = [],
  history: ChatHistoryItem[] = []
): Promise<string> {
  // Los eventos ahora se consultan directo en el servidor para evitar manipulación del prompt.
  void eventsList;

  try {
    const { data, error } = await supabase.functions.invoke("chat-ai", {
      body: {
        userPrompt,
        history: history.slice(-3),
      },
    });

    if (error) {
      if ("context" in error && error.context instanceof Response) {
        if (error.context.status === 429) {
          const payload = await error.context.clone().json().catch(() => null);
          return (
            payload?.error ||
            "Has enviado demasiadas consultas en poco tiempo. Espera unos minutos e inténtalo de nuevo."
          );
        }
        const bodyText = await error.context.clone().text().catch(() => "");
        throw new Error(`HTTP ${error.context.status} ${bodyText || error.message}`);
      }
      throw new Error(error.message || "Sin respuesta del servidor.");
    }

    if (!data?.reply) {
      throw new Error(data?.error || "Sin respuesta del servidor.");
    }

    return String(data.reply);
  } catch (err) {
    console.error("Error al consultar chat-ai:", err);
    return "Tuve un pequeño inconveniente consultando los servidores inteligentes. Por favor intenta de nuevo en unos momentos o consulta nuestras secciones directas.";
  }
}