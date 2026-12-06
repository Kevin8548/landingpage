import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const response = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: corsHeaders });

function createTemporaryPassword() {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@$%";
  const all = upper + lower + digits + symbols;
  const random = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max;
  const characters = [upper[random(upper.length)], lower[random(lower.length)], digits[random(digits.length)], symbols[random(symbols.length)]];
  for (let index = 0; index < 20; index += 1) characters.push(all[random(all.length)]);
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const other = random(index + 1);
    [characters[index], characters[other]] = [characters[other], characters[index]];
  }
  return characters.join("");
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return response({ error: "Método no permitido." }, 405);

  try {
    const authorization = request.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) return response({ error: "Inicia sesión con tu cuenta administradora." }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const caller = createClient(url, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false },
    });
    const { data: { user }, error: authError } = await caller.auth.getUser();
    if (authError || !user) return response({ error: "Tu sesión administrativa expiró. Inicia sesión otra vez." }, 401);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: actor, error: actorError } = await admin.from("profiles")
      .select("role").eq("id", user.id).maybeSingle();
    if (actorError || actor?.role !== "admin") return response({ error: "Solo un administrador puede restablecer esta cuenta." }, 403);

    const body = await request.json();
    const rosterId = String(body?.rosterId ?? "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(rosterId)) {
      return response({ error: "Selecciona un registro válido del padrón." }, 400);
    }

    const { data: roster, error: rosterError } = await admin.from("padron_alumnos")
      .select("id,matricula,admin_id,profile_id,registrado")
      .eq("id", rosterId).eq("admin_id", user.id).maybeSingle();
    if (rosterError) throw rosterError;
    if (!roster) return response({ error: "Ese alumno no pertenece a tu padrón." }, 403);
    if (roster.registrado !== true || !roster.profile_id) {
      return response({ error: "El alumno todavía no ha activado su cuenta." }, 409);
    }

    const { data: student, error: studentError } = await admin.from("profiles")
      .select("id,role,matricula").eq("id", roster.profile_id).maybeSingle();
    if (studentError) throw studentError;
    if (!student || student.role !== "student" || student.matricula?.trim().toUpperCase() !== roster.matricula.trim().toUpperCase()) {
      return response({ error: "No se pudo verificar la cuenta de este alumno." }, 409);
    }

    const temporaryPassword = createTemporaryPassword();
    const { data: authUser, error: authUserError } = await admin.auth.admin.getUserById(student.id);
    if (authUserError || !authUser.user) throw authUserError ?? new Error("No se encontró la cuenta del alumno.");
    const { error: updateError } = await admin.auth.admin.updateUserById(student.id, {
      password: temporaryPassword,
      user_metadata: { ...(authUser.user.user_metadata ?? {}), must_change_password: true },
    });
    if (updateError) throw updateError;

    return response({ success: true, matricula: roster.matricula, temporaryPassword });
  } catch (error) {
    console.error("No se pudo restablecer la contraseña del alumno:", error);
    return response({ error: "No se pudo restablecer la contraseña. Inténtalo de nuevo." }, 500);
  }
});
