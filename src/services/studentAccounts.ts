import { supabase } from "../lib/supabase";

async function readFunctionError(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "context" in error && error.context instanceof Response) {
    try {
      const body = await error.context.clone().json();
      if (typeof body?.error === "string") return body.error;
    } catch { /* Usa el mensaje alternativo. */ }
  }
  return error instanceof Error ? error.message : fallback;
}

export async function resetStudentPassword(rosterId: string) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error("Tu sesión expiró. Inicia sesión otra vez.");
  const { data, error } = await supabase.functions.invoke("reset-student-password", {
    body: { rosterId },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (error) {
    const detail = await readFunctionError(error, "");
    if (/failed to send a request|failed to fetch|cors|networkerror/i.test(detail)) {
      throw new Error("El servicio para restablecer contraseñas no está disponible. Contacta al responsable de la plataforma.");
    }
    throw new Error(data?.error ?? detail ?? "No se pudo restablecer la contraseña del alumno.");
  }
  if (data?.error || !data?.temporaryPassword) {
    throw new Error(data?.error ?? "El servicio no devolvió la contraseña temporal. Inténtalo de nuevo.");
  }
  return data as { success: true; matricula: string; temporaryPassword: string };
}
