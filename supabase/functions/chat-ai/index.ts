import { corsHeaders } from "../_shared/cors.ts";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";

type ChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

async function callGroq(
  userPrompt: string,
  systemPrompt: string,
  history: ChatHistoryItem[]
): Promise<string> {
  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) throw new Error("Falta GROQ_API_KEY en Supabase Secrets");

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: userPrompt },
      ],
      temperature: 0.5,
      max_tokens: 350,
    }),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => null);
    throw new Error(errorJson?.error?.message || `Groq HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "No pude generar una respuesta.";
}

async function callGemini(
  userPrompt: string,
  systemPrompt: string,
  history: ChatHistoryItem[]
): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) throw new Error("Falta GEMINI_API_KEY en Supabase Secrets");

  const contents = [
    ...history.map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    })),
    { role: "user", parts: [{ text: userPrompt }] },
  ];

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 350 },
    }),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => null);
    throw new Error(errorJson?.error?.message || `Gemini HTTP ${response.status}`);
  }

  const data = await response.json();
  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text ||
    "No pude generar una respuesta con Gemini."
  );
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return Response.json(
      { error: "Método no permitido." },
      { status: 405, headers: corsHeaders }
    );
  }

  try {
    const body = await request.json();
    const userPrompt = String(body?.userPrompt ?? "").trim().slice(0, 1000);
    const systemPrompt = String(body?.systemPrompt ?? "").trim().slice(0, 4000);
    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const history: ChatHistoryItem[] = rawHistory
      .slice(-3)
      .filter(
        (item: unknown): item is ChatHistoryItem =>
            item !== null &&
          typeof item === "object" &&
          ("role" in item && (item.role === "user" || item.role === "assistant")) &&
          "content" in item &&
          typeof item.content === "string"
      )
      .map((item: ChatHistoryItem) => ({
        role: item.role,
        content: item.content.slice(0, 800),
      }));

    if (!userPrompt) {
      return Response.json(
        { error: "Mensaje vacío." },
        { status: 400, headers: corsHeaders }
      );
    }

    try {
      const reply = await callGroq(userPrompt, systemPrompt, history);
      return Response.json({ reply, provider: "groq" }, { headers: corsHeaders });
    } catch (groqError) {
      console.warn(
        "Groq falló, intentando con Gemini:",
        groqError instanceof Error ? groqError.message : groqError
      );
      const reply = await callGemini(userPrompt, systemPrompt, history);
      return Response.json({ reply, provider: "gemini" }, { headers: corsHeaders });
    }
  } catch (error) {
    console.error("Error en chat-ai:", error);
    return Response.json(
      { error: "No se pudo consultar el asistente inteligente." },
      { status: 500, headers: corsHeaders }
    );
  }
});