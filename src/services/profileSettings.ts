// (solo para Admin) sube o reemplaza su foto real en Storage.
import { studentSupabase, supabase } from "../lib/supabase";
import {
  formatAnimalAvatarValue,
  type AnimalAvatarId,
} from "../lib/animalAvatars";

export type SettingsAudience = "student" | "admin";

export type SettingsProfile = {
  id: string;
  email: string | null;
  role: "admin" | "student" | "viewer";
  is_primary_admin: boolean;
  matricula: string | null;
  nombre: string | null;
  apellido_paterno: string | null;
  apellido_materno: string | null;
  carrera: string | null;
  grado: string | null;
  grupo: string | null;
  avatar_url: string | null;
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function clientFor(audience: SettingsAudience) {
  return audience === "student" ? studentSupabase : supabase;
}

export async function getMySettingsProfile(
  audience: SettingsAudience
): Promise<SettingsProfile | null> {
  const client = clientFor(audience);
  const { data, error } = await client.rpc("get_my_settings_profile");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return (row as SettingsProfile | undefined) ?? null;
}

export async function saveAnimalAvatar(
  audience: SettingsAudience,
  animalId: AnimalAvatarId
): Promise<string> {
  const client = clientFor(audience);
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();
  if (userError || !user) {
    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
  }

  const nextValue = formatAnimalAvatarValue(animalId);
  const { error } = await client
    .from("profiles")
    .update({ avatar_url: nextValue })
    .eq("id", user.id);

  if (error) throw error;
  return nextValue;
}

export async function uploadAdminAvatarPhoto(file: File): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error("Solo se permiten imágenes JPG, PNG o WEBP.");
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("La imagen no puede pesar más de 2 MB.");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    throw new Error("Tu sesión expiró. Inicia sesión nuevamente.");
  }

  const filePath = `${user.id}/avatar.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      upsert: true,
      contentType: file.type,
      cacheControl: "3600",
    });

  if (uploadError) throw uploadError;

  // Limpia fotos anteriores con distinta extensión para no dejar duplicados
  const otherPaths = Object.values(ALLOWED_TYPES)
    .filter((otherExt) => otherExt !== ext)
    .map((otherExt) => `${user.id}/avatar.${otherExt}`);
  if (otherPaths.length > 0) {
    await supabase.storage.from("avatars").remove(otherPaths);
  }

  const { data: publicData } = supabase.storage
    .from("avatars")
    .getPublicUrl(filePath);

  const versionedUrl = `${publicData.publicUrl}?v=${Date.now()}`;
  const { error: profileError } = await supabase
    .from("profiles")
    .update({ avatar_url: versionedUrl })
    .eq("id", user.id);

  if (profileError) throw profileError;
  return versionedUrl;
}