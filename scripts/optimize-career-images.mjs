#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const CAREERS_DIR = path.join(ROOT_DIR, "src", "assets", "careers");

const DRY_RUN = process.argv.includes("--dry-run");
const KEEP_LIFE_ORIGINALS = process.argv.includes("--keep-originals");
const SKIP_EXISTING_LIFE = process.argv.includes("--skip-existing-life");

const LIFE_VARIANT_RE = /^life-(\d+)-(320|640)\.avif$/i;
const LIFE_SOURCE_RE = /^life-(\d+)\.(jpe?g|png|webp|avif)$/i;
const NUMBERED_IMAGE_RE = /^(perfil|study)-(\d+)\.(jpe?g|png|webp|avif)$/i;
const UPPERCASE_OR_JPEG_RE = /\.(JPEG|JPG|PNG|WEBP|AVIF|jpeg)$/;

const MAX_STATIC_DIMENSION = 1600;
const MAX_STATIC_BYTES = 450 * 1024; // 450 KB

function detectMagickCommand() {
  for (const cmd of ["magick", "convert"]) {
    try {
      execFileSync(cmd, ["-version"], { stdio: "ignore" });
      return cmd;
    } catch {
      // Try next binary
    }
  }
  console.error(
    "Error: ImageMagick (`magick` o `convert`) no está instalado en el sistema.\n" +
      "Instálalo para generar las variantes AVIF y optimizar las imágenes.",
  );
  process.exit(1);
}

function runMagick(cmd, args) {
  if (DRY_RUN) {
    console.log(`  [dry-run] ${cmd} ${args.join(" ")}`);
    return;
  }
  execFileSync(cmd, args, { stdio: "pipe" });
}

function getDimensions(cmd, filePath) {
  const args =
    cmd === "magick"
      ? ["identify", "-format", "%w %h", filePath]
      : ["-format", "%w %h", filePath];
  const binary = cmd === "magick" ? "magick" : "identify";
  const output = execFileSync(binary, args, { encoding: "utf8" }).trim();
  const [width, height] = output.split(/\s+/).map(Number);
  return { width: width || 0, height: height || 0 };
}

function normalizeExtension(ext) {
  const lower = ext.toLowerCase();
  return lower === "jpeg" ? "jpg" : lower;
}

function safeRename(fromPath, toPath) {
  if (fromPath === toPath) return;
  if (DRY_RUN) {
    console.log(`  [dry-run] rename ${path.basename(fromPath)} -> ${path.basename(toPath)}`);
    return;
  }
  // Renombrar vía archivo temporal garantiza compatibilidad en sistemas case-insensitive.
  const tempPath = `${toPath}.tmp-${process.pid}-${Date.now()}`;
  fs.renameSync(fromPath, tempPath);
  fs.renameSync(tempPath, toPath);
}

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function main() {
  const magickCmd = detectMagickCommand();

  if (!fs.existsSync(CAREERS_DIR)) {
    console.error(`No se encontró el directorio: ${CAREERS_DIR}`);
    process.exit(1);
  }

  const careerFolders = fs
    .readdirSync(CAREERS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  let generatedLifeCount = 0;
  let cleanedLifeOriginals = 0;
  let normalizedNames = 0;
  let optimizedStatic = 0;

  for (const folder of careerFolders) {
    const folderPath = path.join(CAREERS_DIR, folder);
    const files = fs.readdirSync(folderPath).sort();
    console.log(`\nProcesando src/assets/careers/${folder}/`);

    // 1. Procesar imágenes `life-N.<ext>`
    for (const file of files) {
      if (LIFE_VARIANT_RE.test(file)) continue;

      const lifeMatch = LIFE_SOURCE_RE.exec(file);
      if (!lifeMatch) continue;

      const index = lifeMatch[1];
      const sourcePath = path.join(folderPath, file);
      const out640 = path.join(folderPath, `life-${index}-640.avif`);
      const out320 = path.join(folderPath, `life-${index}-320.avif`);

      const hadBothVariants = fs.existsSync(out640) && fs.existsSync(out320);

      if (SKIP_EXISTING_LIFE && hadBothVariants) {
        if (!KEEP_LIFE_ORIGINALS) {
          console.log(`  - Eliminando origen redundante ya convertido: ${file}`);
          if (!DRY_RUN) fs.unlinkSync(sourcePath);
          cleanedLifeOriginals += 1;
        }
        continue;
      }

      const sourceBytes = fs.statSync(sourcePath).size;
      console.log(`  - Convirtiendo ${file} (${formatKB(sourceBytes)}) -> life-${index}-{640,320}.avif`);

      runMagick(magickCmd, [
        sourcePath,
        "-auto-orient",
        "-strip",
        "-resize",
        "640x>",
        "-quality",
        "52",
        out640,
      ]);

      runMagick(magickCmd, [
        sourcePath,
        "-auto-orient",
        "-strip",
        "-resize",
        "320x>",
        "-quality",
        "48",
        out320,
      ]);

      generatedLifeCount += 1;

      if (!DRY_RUN && !KEEP_LIFE_ORIGINALS) {
        const size640 = fs.existsSync(out640) ? fs.statSync(out640).size : 0;
        const size320 = fs.existsSync(out320) ? fs.statSync(out320).size : 0;
        if (size640 > 0 && size320 > 0) {
          fs.unlinkSync(sourcePath);
          cleanedLifeOriginals += 1;
        } else {
          throw new Error(`Fallo al generar variantes AVIF válidas para ${sourcePath}`);
        }
      }
    }

    // 2. Normalizar extensiones (.JPEG / .JPG / .jpeg -> .jpg, etc.) y optimizar perfil/study pesados
    const updatedFiles = fs.readdirSync(folderPath).sort();
    for (const file of updatedFiles) {
      if (LIFE_VARIANT_RE.test(file) || LIFE_SOURCE_RE.test(file)) continue;

      let currentPath = path.join(folderPath, file);
      let currentName = file;

      if (UPPERCASE_OR_JPEG_RE.test(currentName)) {
        const parsed = path.parse(currentName);
        const normalizedExt = normalizeExtension(parsed.ext.slice(1));
        const targetName = `${parsed.name}.${normalizedExt}`;
        const targetPath = path.join(folderPath, targetName);

        console.log(`  - Normalizando extensión: ${currentName} -> ${targetName}`);
        safeRename(currentPath, targetPath);
        currentPath = targetPath;
        currentName = targetName;
        normalizedNames += 1;
      }

      const numberedMatch = NUMBERED_IMAGE_RE.exec(currentName);
      if (!numberedMatch) continue;

      const ext = numberedMatch[3].toLowerCase();
      if (ext !== "jpg") continue;
      if (DRY_RUN && !fs.existsSync(currentPath)) continue;

      const sizeBefore = fs.statSync(currentPath).size;
      const { width, height } = getDimensions(magickCmd, currentPath);

      if (
        width > MAX_STATIC_DIMENSION ||
        height > MAX_STATIC_DIMENSION ||
        sizeBefore > MAX_STATIC_BYTES
      ) {
        const tempOut = `${currentPath}.opt.jpg`;
        runMagick(magickCmd, [
          currentPath,
          "-auto-orient",
          "-strip",
          "-resize",
          `${MAX_STATIC_DIMENSION}x${MAX_STATIC_DIMENSION}>`,
          "-sampling-factor",
          "4:2:0",
          "-interlace",
          "Plane",
          "-quality",
          "82",
          tempOut,
        ]);

        if (!DRY_RUN) {
          const sizeAfter = fs.statSync(tempOut).size;
          if (sizeAfter > 0 && sizeAfter < sizeBefore) {
            fs.renameSync(tempOut, currentPath);
            console.log(
              `  - Optimizado ${currentName}: ${width}x${height} (${formatKB(sizeBefore)} -> ${formatKB(sizeAfter)})`,
            );
            optimizedStatic += 1;
          } else {
            fs.unlinkSync(tempOut);
          }
        }
      }
    }
  }

  console.log("\nResumen:");
  console.log(`  Variantes life AVIF generadas: ${generatedLifeCount} pares`);
  console.log(`  Orígenes life redundantes eliminados: ${cleanedLifeOriginals}`);
  console.log(`  Extensiones normalizadas: ${normalizedNames}`);
  console.log(`  Imágenes perfil/study optimizadas: ${optimizedStatic}`);
}

main();
