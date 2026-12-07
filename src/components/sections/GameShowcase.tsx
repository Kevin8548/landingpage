import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronRight,
  Download,
  ExternalLink,
  Gamepad2,
  Monitor,
  Pause,
  Play,
  QrCode,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import pmissionQr from "../../assets/pmission-qr.svg";

const ITCH_URL = "https://kevinarroyolopez.itch.io/p-mission";
const TRAILER_SRC = `${import.meta.env.BASE_URL}videos/videojuego-utt.mp4`;

const LEVELS = [
  {
    id: "planta-baja",
    badge: "Nivel 1 / Planta baja",
    title: "P: Mission Ground",
    summary:
      "Recorre la entrada y pasillos del Edificio P, conoce a los docentes y supera los retos iniciales para ganar insignias.",
    minigames: [
      {
        name: "English Memory Match",
        area: "Inglés técnico",
        desc: "Encuentra las 6 parejas entre palabras técnicas en inglés y sus imágenes antes de que termine el tiempo.",
      },
      {
        name: "FastTyper",
        area: "Precisión y velocidad",
        desc: "Escribe correctamente el mayor número de palabras sin equivocarte; cada error te cuesta una vida.",
      },
      {
        name: "Git Catch: En Modo Producción",
        area: "Desarrollo de software",
        desc: "Atrapa las herramientas del proyecto y esquiva los elementos rojos (bugs, virus y errores).",
      },
      {
        name: "FlappyVR",
        area: "Entornos virtuales",
        desc: "Pilota un cubito con visor VR esquivando torres de 3D, código y multimedia conforme sube la dificultad.",
      },
    ],
  },
  {
    id: "planta-alta",
    badge: "Nivel 2 / Planta alta",
    title: "P: Mission Upper",
    summary:
      "Explora salones (P8–P13), Telepresencia y laboratorios especializados junto a las docentes de TIID para asegurar la base de datos.",
    minigames: [
      {
        name: "El laberinto del robot",
        area: "Programación / Salón P13 (Profe Gaby)",
        desc: "Guía al robot usando secuencias de direcciones lógicas hasta llegar a la estrella.",
      },
      {
        name: "Clasifica la información",
        area: "Bases de datos / Lab. Oracle (Profe Eli)",
        desc: "Organiza datos desordenados en sus categorías correctas como nombres, edades y carreras.",
      },
      {
        name: "Rompecabezas de la universidad",
        area: "Lab. Redes II (Profe Mago)",
        desc: "Reconstruye la imagen institucional acomodando las piezas desordenadas.",
      },
      {
        name: "Conecta los dispositivos",
        area: "Redes / Lab. IoT (Profe Mari Gress)",
        desc: "Une los puntos de conexión por colores evitando obstáculos para restablecer la comunicación.",
      },
    ],
  },
];

const INSTALL_STEPS = [
  "Abre el enlace de itch.io o escanea el código QR.",
  "Descarga el archivo P-MISSION.zip (73 MB) para Windows.",
  "Extrae el contenido del archivo .zip en una carpeta de tu PC.",
  "Abre la carpeta extraída y ejecuta el archivo .exe con doble clic.",
];

export function GameShowcase() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!showDetails) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowDetails(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDetails]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    if (!nextMuted && video.paused) {
      void video.play().catch(() => {});
      setIsPaused(false);
    }
    setIsMuted(nextMuted);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <section id="videojuego" className="relative bg-[#020504] lg:h-[165vh]">
      <div className="relative overflow-hidden border-t-2 border-amber/30 bg-[#020504] px-4 py-14 text-[var(--ink)] sm:px-6 sm:py-16 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:py-0 lg:pt-14">
        {/* Clusters pixel art 2D en las 4 esquinas sobre fondo oscuro sólido */}
        {/* Superior izquierda */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-16 grid grid-cols-5 gap-1.5 sm:left-6 sm:top-20"
        >
          <span className="h-3 w-3 bg-amber/80" />
          <span className="h-3 w-3 bg-amber/50" />
          <span className="h-3 w-3 bg-[var(--green)]/45" />
          <span className="h-3 w-3 bg-amber/25" />
          <span className="h-3 w-3 bg-transparent" />

          <span className="h-3 w-3 bg-[var(--green)]/65" />
          <span className="h-3 w-3 bg-amber/35" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-amber/40" />
          <span className="h-3 w-3 bg-transparent" />

          <span className="h-3 w-3 bg-amber/45" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-[var(--green)]/30" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />

          <span className="h-3 w-3 bg-[var(--green)]/25" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
        </div>

        {/* Inferior derecha */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 right-4 grid grid-cols-5 gap-1.5 sm:bottom-6 sm:right-6"
        >
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-amber/35" />

          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-amber/30" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-[var(--green)]/55" />

          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-[var(--green)]/35" />
          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-amber/55" />
          <span className="h-3 w-3 bg-[var(--green)]/70" />

          <span className="h-3 w-3 bg-transparent" />
          <span className="h-3 w-3 bg-amber/30" />
          <span className="h-3 w-3 bg-[var(--green)]/50" />
          <span className="h-3 w-3 bg-amber/70" />
          <span className="h-3 w-3 bg-amber/90" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl">
          {/* Encabezado compacto */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="mb-6 flex flex-col gap-3 lg:mb-7 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="max-w-2xl">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-sm border-2 border-[var(--green)]/60 bg-[#06120c] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--green)] [font-family:'JetBrains_Mono']">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Videojuego UTT
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-amber/60 bg-[#141005] px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-amber [font-family:'JetBrains_Mono']">
                  Pixel Art 2D / Top-Down
                </span>
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl lg:text-5xl lg:leading-none [font-family:'Unbounded']">
                P: <span className="text-amber">Mission</span>
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink)]/75 sm:text-base">
                Un hacker llamado <strong className="text-amber">Root</strong> comprometió la base de datos institucional. Recorre el{" "}
                <strong className="text-[var(--ink)]">Edificio P</strong> de la UTT, conoce a los docentes y supera los 8 retos de TIID para recuperar la seguridad.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink)]/75 [font-family:'JetBrains_Mono']">
              <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-white/15 bg-[#060c09] px-3 py-1.5">
                <Monitor className="h-3.5 w-3.5 text-[var(--green)]" />
                Windows (73 MB)
              </span>
              <span className="rounded-sm border-2 border-amber/35 bg-[#060c09] px-3 py-1.5 text-amber">
                2 Plantas / 8 Minijuegos
              </span>
            </div>
          </motion.div>

          {/* Grid principal: Tráiler (izq) + QR y Descarga (der) */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-7">
            {/* Lado izquierdo: Tráiler */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="relative flex flex-col overflow-hidden rounded-md border-2 border-[var(--green)]/55 bg-black shadow-[6px_6px_0_0_rgba(61,220,132,0.3)] lg:col-span-7"
            >
              <div className="relative aspect-video w-full flex-1 bg-black">
                <video
                  ref={videoRef}
                  src={TRAILER_SRC}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="metadata"
                  style={{ width: "100%", height: "100%" }}
                  className="h-full w-full object-cover"
                />

                {/* Controles flotantes: Pausa/Play + Activar sonido */}
                <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPaused ? "Reproducir tráiler" : "Pausar tráiler"}
                    className="inline-flex items-center gap-1.5 rounded-sm border-2 border-white/25 bg-[#020504]/90 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-amber hover:text-amber [font-family:'JetBrains_Mono']"
                  >
                    {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{isPaused ? "Reproducir" : "Pausar"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Activar sonido del tráiler" : "Silenciar tráiler"}
                    className="inline-flex items-center gap-1.5 rounded-sm border-2 border-amber bg-[#020504]/90 px-3.5 py-1.5 text-xs font-semibold text-amber transition-all hover:bg-amber hover:text-[#020504] [font-family:'JetBrains_Mono']"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5" />
                        Activar sonido
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        Sonido activo
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Lado derecho: QR + Botón de descarga */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-md border-2 border-[var(--green)]/45 bg-[#060d09] p-6 shadow-[6px_6px_0_0_rgba(61,220,132,0.28)] sm:p-7 lg:col-span-5"
            >
              <h3 className="text-2xl font-bold text-[var(--ink)] sm:text-[1.7rem] [font-family:'Unbounded']">
                ¿Aceptas el reto?
              </h3>

              {/* Bloque QR + datos */}
              <div className="flex flex-col items-center gap-5 rounded-sm border-2 border-amber/35 bg-[#020504] p-5 sm:flex-row sm:items-center">
                <div className="shrink-0 rounded-sm border-2 border-amber bg-white p-2.5 shadow-[4px_4px_0_0_rgba(255,183,3,0.4)]">
                  <img
                    src={pmissionQr}
                    alt="Código QR para descargar P: Mission en itch.io"
                    className="block w-36 sm:w-40"
                  />
                </div>

                <div className="text-center sm:text-left">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber [font-family:'JetBrains_Mono']">
                    <QrCode className="h-4 w-4" />
                    Escanea el QR
                  </span>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink)]/75">
                    Te lleva directo a{" "}
                    <span className="break-all font-medium text-[var(--ink)]">
                      kevinarroyolopez.itch.io/p-mission
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-[var(--ink)]/55 [font-family:'JetBrains_Mono']">
                    P-MISSION.zip (73 MB)
                  </p>
                </div>
              </div>

              {/* Botón principal de descarga estilo arcade */}
              <div className="space-y-2.5">
                <a
                  href={ITCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex w-full items-center justify-center gap-2.5 rounded-sm border-2 border-amber bg-amber px-6 py-4 text-base font-bold text-[#020504] shadow-[4px_4px_0_0_rgba(247,245,238,0.22)] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-[#ffca3a] hover:shadow-[2px_2px_0_0_rgba(247,245,238,0.3)]"
                >
                  <Download className="h-5 w-5 transition-transform group-hover:translate-y-0.5" />
                  Descargar P: Mission
                  <ExternalLink className="h-4 w-4 opacity-75" />
                </a>

                <p className="text-center text-xs text-[var(--ink)]/60">
                  Extrae el <span className="text-[var(--ink)]/85">.zip</span> y abre el ejecutable <span className="text-[var(--ink)]/85">.exe</span> en Windows.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Barra inferior para abrir el modal de niveles e instalación sin romper el viewport fijo */}
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setShowDetails(true)}
              className="group flex w-full items-center justify-between gap-3 rounded-sm border-2 border-amber/40 bg-[#060d09] px-5 py-3.5 text-left shadow-[4px_4px_0_0_rgba(255,183,3,0.22)] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:border-amber hover:shadow-[2px_2px_0_0_rgba(255,183,3,0.4)]"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber [font-family:'JetBrains_Mono']">
                  Explorar niveles, minijuegos e instalación
                </span>
                <span className="text-xs text-[var(--ink)]/55">
                  Planta baja, Planta alta y Guía para Windows
                </span>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-amber transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal con el detalle completo de niveles, minijuegos e instalación */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowDetails(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Niveles, minijuegos e instalación de P: Mission"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[85vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-amber/30 bg-[#07110c] p-5 text-[var(--ink)] shadow-2xl sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--green)] [font-family:'JetBrains_Mono']">
                    Guía completa / Edificio P
                  </span>
                  <h3 className="mt-1 text-xl font-bold text-[var(--ink)] sm:text-2xl [font-family:'Unbounded']">
                    P: <span className="text-amber">Mission</span> — Niveles y minijuegos
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowDetails(false)}
                  aria-label="Cerrar detalles"
                  className="rounded-lg border border-white/15 bg-white/5 p-2 text-[var(--ink)]/75 transition-colors hover:border-amber/50 hover:text-amber"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {LEVELS.map((level) => (
                  <div
                    key={level.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.025] p-5"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--green)] [font-family:'JetBrains_Mono']">
                      {level.badge}
                    </span>
                    <h4 className="mt-1 text-lg font-bold text-[var(--ink)] [font-family:'Unbounded']">
                      {level.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink)]/65 sm:text-sm">
                      {level.summary}
                    </p>

                    <ul className="mt-4 space-y-2.5">
                      {level.minigames.map((game) => (
                        <li
                          key={game.name}
                          className="rounded-xl border border-white/8 bg-[#050b08]/70 p-3.5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-amber">
                              {game.name}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[var(--green)]/90 [font-family:'JetBrains_Mono']">
                              {game.area}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink)]/70">
                            {game.desc}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-amber/25 bg-amber/[0.05] p-5">
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-amber [font-family:'JetBrains_Mono']">
                  Instalación rápida en Windows
                </h4>
                <ol className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {INSTALL_STEPS.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#050b08]/70 p-3 text-xs leading-relaxed text-[var(--ink)]/80"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber/20 text-[11px] font-bold text-amber [font-family:'JetBrains_Mono']">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default GameShowcase;
