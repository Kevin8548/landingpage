import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const RATE_LIMIT_WINDOW_SEC = 900; 
const MAX_ATTEMPTS_PER_MATRICULA = 8;
const MAX_ATTEMPTS_PER_IP = 30;

const invalidCredentials = () =>
  Response.json({ error: "Matrícula o contraseña incorrectas." }, { status: 401, headers: corsHeaders });

const rateLimited = () =>
  Response.json(
    { error: "Se alcanzó el límite de intentos de inicio de sesión. Espera 15 minutos e inténtalo de nuevo." },
    { status: 429, headers: corsHeaders },
  );

function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") {
    return Response.json({ error: "Método no permitido." }, { status: 405, headers: corsHeaders });
  }

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      return Response.json(
        { error: "El servicio de acceso no está configurado correctamente." },
        { status: 500, headers: corsHeaders },
      );
    }

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const clientIp = getClientIp(request);

    // 1. Verificar límite por IP antes de procesar cualquier consulta
    const { data: ipAllowed, error: ipRateError } = await admin.rpc("consume_edge_rate_limit", {
      p_bucket: `student-login:ip:${clientIp}`,
      p_limit: MAX_ATTEMPTS_PER_IP,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    });
    if (ipRateError) {
      console.error("Error validando rate limit por IP en student-login:", ipRateError.message);
    } else if (ipAllowed !== true) {
      return rateLimited();
    }

    const body = await request.json();
    const matricula = String(body?.matricula ?? "").trim().toUpperCase();
    const password = body?.password;
    if (!/^[A-Z0-9-]{4,24}$/.test(matricula) || typeof password !== "string" || password.length === 0 || password.length > 128) {
      return invalidCredentials();
    }

    // 2. Verificar límite por matrícula específica
    const matriculaBucket = `student-login:mat:${matricula}`;
    const { data: matAllowed, error: matRateError } = await admin.rpc("consume_edge_rate_limit", {
      p_bucket: matriculaBucket,
      p_limit: MAX_ATTEMPTS_PER_MATRICULA,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
    });
    if (matRateError) {
      console.error("Error validando rate limit por matrícula en student-login:", matRateError.message);
    } else if (matAllowed !== true) {
      return rateLimited();
    }

    // 3. Validar perfil y padrón
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, role")
      .ilike("matricula", matricula)
      .maybeSingle();
    if (profileError) {
      console.error("Error buscando el perfil por matrícula:", profileError);
      return Response.json(
        { error: "No se pudo consultar el padrón. Inténtalo de nuevo en unos minutos." },
        { status: 500, headers: corsHeaders },
      );
    }
    if (profile?.role !== "student") return invalidCredentials();

    const { data: rosterEntry, error: rosterError } = await admin
      .from("padron_alumnos")
      .select("id")
      .ilike("matricula", matricula)
      .eq("registrado", true)
      .maybeSingle();
    if (rosterError) {
      console.error("Error verificando que la matrícula siga en el padrón:", rosterError);
      return Response.json(
        { error: "No se pudo verificar el padrón. Inténtalo de nuevo en unos minutos." },
        { status: 500, headers: corsHeaders },
      );
    }
    if (!rosterEntry) return invalidCredentials();

    const { data: userResult, error: userError } = await admin.auth.admin.getUserById(profile.id);
    const email = userResult.user?.email;
    if (userError || !email) {
      console.error("No se pudo recuperar la cuenta asociada al alumno:", userError);
      return invalidCredentials();
    }

    // 4. Validar contraseña en Supabase Auth
    const client = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.status === 400 || error.code === "invalid_credentials") return invalidCredentials();
      console.error("No se pudo verificar la contraseña del alumno:", error);
      return Response.json(
        { error: "El servicio de autenticación no está disponible ahora. Inténtalo de nuevo." },
        { status: 503, headers: corsHeaders },
      );
    }
    if (!data.session || data.user.id !== profile.id) return invalidCredentials();

    // 5. Login exitoso: limpiar contador de intentos de esta matrícula
    await admin.rpc("reset_edge_rate_limit", { p_bucket: matriculaBucket });

    return Response.json({ session: data.session }, { headers: corsHeaders });
  } catch (error) {
    console.error("Error al autenticar alumno por matrícula:", error);
    return Response.json(
      { error: "No se pudo iniciar sesión. Inténtalo de nuevo en unos minutos." },
      { status: 500, headers: corsHeaders },
    );
  }
});