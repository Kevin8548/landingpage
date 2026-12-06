import { useEffect, useState, type MouseEvent } from "react";
import {
  BookOpen,
  Check,
  Copy,
  GraduationCap,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import profesoresImg from "../../../assets/profesores.jpeg";
import {
  PROFESSORS,
  type CareerSlug,
  type Professor,
} from "../../../data/professors";

type ProfessorsSectionProps = {
  careerSlug: string;
  careerTitle: string;
};

/** Si un profe aún no tiene silueta trazada, crea un óvalo aproximado usando su (x, y). */
function getProfessorPolygon(prof: Professor): string {
  if (prof.polygon && prof.polygon.trim().length > 0) return prof.polygon.trim();
  const points: string[] = [];
  const rx = 3.2;
  const ry = 13;
  const cy = Math.min(82, prof.y + 11);
  for (let i = 0; i < 12; i += 1) {
    const angle = (Math.PI * 2 * i) / 12;
    const px = Math.max(0, Math.min(100, prof.x + Math.cos(angle) * rx));
    const py = Math.max(0, Math.min(100, cy + Math.sin(angle) * ry));
    points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return points.join(" ");
}

export default function ProfessorsSection({
  careerSlug,
  careerTitle,
}: ProfessorsSectionProps) {
  const careerProfessors = PROFESSORS.filter((prof) =>
    prof.careers.includes(careerSlug as CareerSlug)
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Permite seleccionar un docente automáticamente al darle clic desde el Plan de Estudios
  useEffect(() => {
    const handleSelectFromStudyPlan = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      if (!name) return;
      const match = PROFESSORS.find(
        (prof) =>
          prof.careers.includes(careerSlug as CareerSlug) &&
          prof.name.toLowerCase() === name.toLowerCase(),
      );
      if (match) setSelectedId(match.id);
    };

    window.addEventListener("utt:select-professor", handleSelectFromStudyPlan);
    return () => {
      window.removeEventListener("utt:select-professor", handleSelectFromStudyPlan);
    };
  }, [careerSlug]);

  // Trazador de siluetas solo para modo desarrollo (pnpm dev)
  const [tracePoints, setTracePoints] = useState<Array<{ x: number; y: number }>>([]);
  const [copiedTrace, setCopiedTrace] = useState(false);

  if (careerProfessors.length === 0) return null;

  const selectedProfessor =
    careerProfessors.find((prof) => prof.id === selectedId) ?? null;

  const selectedPolygon = selectedProfessor
    ? getProfessorPolygon(selectedProfessor)
    : null;
  const traceString = tracePoints.map((p) => `${p.x},${p.y}`).join(" ");

  const handleImageClick = (event: MouseEvent<HTMLDivElement>) => {
    if (import.meta.env.DEV && event.shiftKey) {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = Number((((event.clientX - rect.left) / rect.width) * 100).toFixed(1));
      const y = Number((((event.clientY - rect.top) / rect.height) * 100).toFixed(1));
      setTracePoints((prev) => [...prev, { x, y }]);
      setCopiedTrace(false);
      return;
    }
    // Clic fuera de una silueta limpia la selección para volver a ver la foto completa
    setSelectedId(null);
  };

  const handleCopyTrace = async () => {
    if (!traceString) return;
    await navigator.clipboard.writeText(`polygon: "${traceString}",`);
    setCopiedTrace(true);
    setTimeout(() => setCopiedTrace(false), 1800);
  };

  return (
    <section
      id="detalle-profesores"
      className="relative bg-[#080a09] px-5 py-20 text-[#f4f5f3] sm:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            Claustro docente · División TI
          </p>
          <h2 className="mt-3 font-['Unbounded',sans-serif] text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            Conoce a tus profesores
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
            Toca a cualquier docente en la fotografía para resaltar su silueta y
            ver su perfil y materias en{" "}
            <strong className="text-white">{careerTitle}</strong>.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.45fr_1fr]">
          {/* Foto grupal con resaltado de siluetas en SVG */}
          <div>
            <div
              onClick={handleImageClick}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 shadow-2xl"
            >
              <img
                src={profesoresImg}
                alt="Claustro docente de la División de Tecnologías de la Información UTT"
                className="block h-auto w-full select-none object-cover"
                draggable={false}
              />

              {/* Capa SVG interactiva de siluetas */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                {selectedPolygon && (
                  <>
                    <defs>
                      {/* Máscara Spotlight: atenúa el fondo y deja al profe seleccionado 100% nítido */}
                      <mask id={`prof-spotlight-${careerSlug}`}>
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        <polygon points={selectedPolygon} fill="black" />
                      </mask>
                    </defs>

                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="100"
                      fill="rgba(5, 10, 8, 0.48)"
                      mask={`url(#prof-spotlight-${careerSlug})`}
                      className="pointer-events-none transition-opacity duration-300"
                    />
                  </>
                )}

                {/* Áreas clicables y siluetas (el seleccionado o en hover se dibuja arriba) */}
                {[...careerProfessors]
                  .sort((a, b) => {
                    const rank = (id: string) =>
                      id === selectedProfessor?.id ? 2 : id === hoveredId ? 1 : 0;
                    return rank(a.id) - rank(b.id);
                  })
                  .map((prof) => {
                    const isSelected = prof.id === selectedProfessor?.id;
                    const isHovered = prof.id === hoveredId;
                    const points = getProfessorPolygon(prof);

                    return (
                      <polygon
                        key={prof.id}
                        points={points}
                        onClick={(event) => {
                          if (import.meta.env.DEV && event.shiftKey) return;
                          event.stopPropagation();
                          setSelectedId((curr) =>
                            curr === prof.id ? null : prof.id
                          );
                        }}
                        onMouseEnter={() => setHoveredId(prof.id)}
                        onMouseLeave={() =>
                          setHoveredId((curr) => (curr === prof.id ? null : curr))
                        }
                        role="button"
                        tabIndex={0}
                        aria-label={`Ver información de ${prof.name}`}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedId((curr) =>
                              curr === prof.id ? null : prof.id
                            );
                          }
                        }}
                        fill={
                          isSelected
                            ? "rgba(251, 191, 36, 0.08)"
                            : isHovered
                            ? "rgba(52, 211, 153, 0.16)"
                            : "rgba(52, 211, 153, 0.02)"
                        }
                        stroke={
                          isSelected
                            ? "rgba(251, 191, 36, 0.9)"
                            : isHovered
                            ? "rgba(52, 211, 153, 0.8)"
                            : "rgba(52, 211, 153, 0.32)"
                        }
                        strokeWidth={isSelected ? 1.6 : isHovered ? 1.25 : 0.75}
                        vectorEffect="non-scaling-stroke"
                        strokeLinejoin="round"
                        className="cursor-pointer transition-all duration-200 focus:outline-none"
                      >
                        <title>{prof.name}</title>
                      </polygon>
                    );
                  })}

                {/* Vista previa del trazador en vivo (solo en pnpm dev) */}
                {import.meta.env.DEV && tracePoints.length > 0 && (
                  <g className="pointer-events-none">
                    <polygon
                      points={traceString}
                      fill="rgba(244, 63, 94, 0.28)"
                      stroke="#fb7185"
                      strokeWidth="0.45"
                      strokeLinejoin="round"
                    />
                    {tracePoints.map((pt, idx) => (
                      <circle
                        key={`${pt.x}-${pt.y}-${idx}`}
                        cx={pt.x}
                        cy={pt.y}
                        r="0.7"
                        fill="#ffffff"
                        stroke="#f43f5e"
                        strokeWidth="0.3"
                      />
                    ))}
                  </g>
                )}
              </svg>

              {/* Barra flotante del trazador (solo en modo desarrollo) */}
              {import.meta.env.DEV && tracePoints.length > 0 && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/40 bg-black/85 px-3 py-2 text-xs text-white backdrop-blur-md"
                >
                  <span className="font-mono text-[11px] text-rose-200">
                    Silueta ({tracePoints.length} pts)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyTrace()}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      {copiedTrace ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedTrace ? "¡Copiado!" : "Copiar polygon"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTracePoints((prev) => prev.slice(0, -1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] hover:bg-white/10 cursor-pointer"
                      title="Deshacer último punto"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTracePoints([])}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      title="Limpiar trazo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tarjeta con la info del profesor seleccionado */}
          {selectedProfessor ? (
            <aside
              key={selectedProfessor.id}
              className="rounded-2xl border border-amber-400/30 bg-white/[0.04] p-6 shadow-xl backdrop-blur-sm animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Docente seleccionado
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Quitar selección"
                  title="Ver foto completa"
                  className="rounded-lg p-1.5 text-white/55 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="mt-4 font-['Unbounded',sans-serif] text-xl font-semibold text-white">
                {selectedProfessor.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-amber-300/90">
                {selectedProfessor.role}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-white/75">
                {selectedProfessor.bio}
              </p>

              {selectedProfessor.subjects.length > 0 && (
                <div className="mt-6 border-t border-white/10 pt-5">
                  <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                    Materias que imparte
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProfessor.subjects.map((subject) => (
                      <span
                        key={subject}
                        className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-white/85"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          ) : (
            <aside className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-400">
                <MousePointerClick className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-['Unbounded',sans-serif] text-base font-semibold text-white">
                Selecciona un docente
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/60">
                Haz clic sobre cualquier profesor en la fotografía para resaltar
                su silueta y consultar su información.
              </p>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
