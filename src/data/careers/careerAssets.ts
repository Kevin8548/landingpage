import type { StudentLifeImage } from "../careerDetails";

const EXTENSION_PRIORITY: Record<string, number> = {
  avif: 0,
  webp: 1,
  jpg: 2,
  jpeg: 3,
  png: 4,
};

function getFilename(assetPath: string): string {
  const parts = assetPath.split("/");
  return parts[parts.length - 1] ?? assetPath;
}

function getExtPriority(ext: string): number {
  return EXTENSION_PRIORITY[ext.toLowerCase()] ?? 99;
}

/**
 * Resuelve y ordena numéricamente imágenes `<prefix>-<n>.<ext>` sin depender
 * de mayúsculas/minúsculas ni de la extensión (.jpg, .jpeg, .JPEG, .avif, etc.).
 */
export function resolveNumberedImages(
  modules: Record<string, string>,
  prefix: "study" | "perfil",
  limit?: number,
): string[] {
  const pattern = new RegExp(`^${prefix}-(\\d+)\\.([a-z0-9]+)$`, "i");
  const byIndex = new Map<number, { url: string; priority: number }>();

  for (const [filePath, url] of Object.entries(modules)) {
    const match = pattern.exec(getFilename(filePath));
    if (!match) continue;

    const index = Number(match[1]);
    const priority = getExtPriority(match[2]);
    const current = byIndex.get(index);

    if (!current || priority < current.priority) {
      byIndex.set(index, { url, priority });
    }
  }

  const ordered = [...byIndex.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, entry]) => entry.url);

  return typeof limit === "number" ? ordered.slice(0, limit) : ordered;
}

/**
 * Resuelve la galería `studentLife` soportando tanto pares responsivos
 * (`life-N-640.avif` + `life-N-320.avif`) como imágenes sueltas (`life-N.jpg`,
 * `life-N.JPEG`, `life-N.jpeg`, `life-N.png`, etc.).
 */
export function resolveStudentLifeImages(
  modules: Record<string, string>,
  careerLabel: string,
): StudentLifeImage[] {
  const pattern = /^life-(\d+)(?:-(320|640))?\.([a-z0-9]+)$/i;
  const groups = new Map<
    number,
    {
      large?: { url: string; priority: number };
      small?: { url: string; priority: number };
      fallback?: { url: string; priority: number };
    }
  >();

  for (const [filePath, url] of Object.entries(modules)) {
    const match = pattern.exec(getFilename(filePath));
    if (!match) continue;

    const index = Number(match[1]);
    const variant = match[2];
    const priority = getExtPriority(match[3]);
    const entry = groups.get(index) ?? {};

    if (variant === "640") {
      if (!entry.large || priority < entry.large.priority) {
        entry.large = { url, priority };
      }
    } else if (variant === "320") {
      if (!entry.small || priority < entry.small.priority) {
        entry.small = { url, priority };
      }
    } else if (!entry.fallback || priority < entry.fallback.priority) {
      entry.fallback = { url, priority };
    }

    groups.set(index, entry);
  }

  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .flatMap(([index, entry]) => {
      const image = entry.large?.url ?? entry.fallback?.url ?? entry.small?.url;
      if (!image) return [];

      const imageSmall = entry.small?.url;
      return [
        {
          image,
          ...(imageSmall && imageSmall !== image ? { imageSmall } : {}),
          alt: `Vida estudiantil - ${careerLabel} ${index}`,
        },
      ];
    });
}
