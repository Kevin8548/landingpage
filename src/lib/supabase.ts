import { createClient } from '@supabase/supabase-js';

// Usaremos las variables de entorno de Vite (.env) para configurar Supabase.
// La clave ANON es pública y segura de exponer en el frontend siempre y cuando
// las políticas RLS estén bien configuradas en la base de datos.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Capture invite links before Supabase consumes their URL fragment. The auth
// screen is lazy-loaded, so it may mount after the original `type=invite` is gone.
export const ADMIN_INVITE_FLOW_KEY = "utt-admin-invite-flow";
try {
  const callback = new URLSearchParams(window.location.hash.slice(1));
  const query = new URLSearchParams(window.location.search);
  if (callback.get("type") === "invite" || query.get("type") === "invite" || query.get("flujo") === "invitacion" || (query.get("tipo") === "admin" && callback.get("type") === "signup")) {
    window.sessionStorage.setItem(ADMIN_INVITE_FLOW_KEY, "1");
  }
} catch { /* Auth can still use the callback URL directly when storage is blocked. */ }
export function hasAdminInviteFlow() {
  try { return window.sessionStorage.getItem(ADMIN_INVITE_FLOW_KEY) === "1"; }
  catch { return false; }
}
export function clearAdminInviteFlow() {
  try { window.sessionStorage.removeItem(ADMIN_INVITE_FLOW_KEY); }
  catch { /* La sesión sigue funcionando aunque storage esté bloqueado. */ }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Capture recovery before the lazy-loaded Auth screen subscribes. Supabase may
// consume the callback URL while initializing its client, before that screen
// has mounted, and the recovery fragment is then removed from the address bar.
export const ADMIN_RECOVERY_FLOW_KEY = "utt-admin-recovery-flow";
export function hasAdminRecoveryFlow() {
  try { return window.sessionStorage.getItem(ADMIN_RECOVERY_FLOW_KEY) === "1"; }
  catch { return false; }
}
export function clearAdminRecoveryFlow() {
  try { window.sessionStorage.removeItem(ADMIN_RECOVERY_FLOW_KEY); }
  catch { /* El flujo de sesión sigue funcionando aunque storage esté bloqueado. */ }
}
supabase.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    try { window.sessionStorage.setItem(ADMIN_RECOVERY_FLOW_KEY, "1"); }
    catch { /* Auth.tsx también reconoce el tipo en la URL cuando sea posible. */ }
  } else if (event === "SIGNED_OUT") {
    clearAdminRecoveryFlow();
    clearAdminInviteFlow();
  }
});

// Las cuentas de alumno y administración comparten proyecto, pero no deben
// compartir la sesión del navegador. Al usar una clave propia, iniciar sesión
// como alumno en otra pestaña ya no reemplaza el token del administrador.
export const studentSupabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: "utt-student-auth-v1" },
});
