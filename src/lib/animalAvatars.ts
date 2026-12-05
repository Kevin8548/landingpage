export type AnimalAvatarId =
  | "ajolote"
  | "capibara"
  | "zorro"
  | "panda"
  | "koala"
  | "buho"
  | "pinguino"
  | "gato"
  | "conejo"
  | "nutria"
  | "perro"
  | "oso"
  | "mapache"
  | "rana"
  | "tigre"
  | "ballena"
  | "abeja"
  | "pato"
  | "leon"
  | "dinosaurio"
  | "elefante"
  | "tortuga"
  | "pulpo";

export type AnimalAvatar = {
  id: AnimalAvatarId;
  label: string;
  bg: string;
  accent: string;
};

export const ANIMAL_AVATARS: readonly AnimalAvatar[] = [
  { id: "ajolote", label: "Ajolote", bg: "#ec4899", accent: "#fbcfe8" },
  { id: "capibara", label: "Capibara", bg: "#d97706", accent: "#fde68a" },
  { id: "zorro", label: "Zorro", bg: "#ea580c", accent: "#fed7aa" },
  { id: "panda", label: "Panda", bg: "#059669", accent: "#a7f3d0" },
  { id: "koala", label: "Koala", bg: "#2563eb", accent: "#bfdbfe" },
  { id: "buho", label: "Búho", bg: "#92400e", accent: "#fde68a" },
  { id: "pinguino", label: "Pingüino", bg: "#0891b2", accent: "#a5f3fc" },
  { id: "gato", label: "Gato", bg: "#4f46e5", accent: "#c7d2fe" },
  { id: "conejo", label: "Conejo", bg: "#db2777", accent: "#f9a8d4" },
  { id: "nutria", label: "Nutria", bg: "#0d9488", accent: "#99f6e4" },
  { id: "perro", label: "Perro", bg: "#7c3aed", accent: "#ddd6fe" },
  { id: "oso", label: "Oso", bg: "#92400e", accent: "#fde68a" },
  { id: "mapache", label: "Mapache", bg: "#475569", accent: "#cbd5e1" },
  { id: "rana", label: "Rana", bg: "#16a34a", accent: "#bbf7d0" },
  { id: "tigre", label: "Tigre", bg: "#c2410c", accent: "#fed7aa" },
  { id: "ballena", label: "Ballena", bg: "#0284c7", accent: "#bae6fd" },
  { id: "abeja", label: "Abeja", bg: "#eab308", accent: "#fef9c3" },
  { id: "pato", label: "Pato", bg: "#0f766e", accent: "#fde68a" },
  { id: "leon", label: "León", bg: "#b45309", accent: "#fcd34d" },
  { id: "dinosaurio", label: "Dinosaurio", bg: "#15803d", accent: "#86efac" },
  { id: "elefante", label: "Elefante", bg: "#6366f1", accent: "#c7d2fe" },
  { id: "tortuga", label: "Tortuga", bg: "#047857", accent: "#a7f3d0" },
  { id: "pulpo", label: "Pulpo", bg: "#9333ea", accent: "#e9d5ff" },
  
];

const ANIMAL_PREFIX = "avatar:";

/** Elige siempre el mismo animalito :3 por defecto según el id del usuario. */
export function getDefaultAnimalForUser(seed?: string | null): AnimalAvatar {
  if (!seed) return ANIMAL_AVATARS[0];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return ANIMAL_AVATARS[hash % ANIMAL_AVATARS.length];
}

export function formatAnimalAvatarValue(id: AnimalAvatarId): string {
  return `${ANIMAL_PREFIX}${id}`;
}

export function getAnimalFromAvatarUrl(
  avatarUrl?: string | null,
  fallbackSeed?: string | null
): AnimalAvatar {
  if (avatarUrl && avatarUrl.startsWith(ANIMAL_PREFIX)) {
    const id = avatarUrl.slice(ANIMAL_PREFIX.length);
    const found = ANIMAL_AVATARS.find((item) => item.id === id);
    if (found) return found;
  }
  return getDefaultAnimalForUser(fallbackSeed);
}

export function isCustomPhotoUrl(avatarUrl?: string | null): boolean {
  return Boolean(avatarUrl && /^https?:\/\//i.test(avatarUrl));
}

export function getRandomAnimalId(excludeId?: AnimalAvatarId): AnimalAvatarId {
  const pool = excludeId
    ? ANIMAL_AVATARS.filter((item) => item.id !== excludeId)
    : ANIMAL_AVATARS;
  return pool[Math.floor(Math.random() * pool.length)].id;
}