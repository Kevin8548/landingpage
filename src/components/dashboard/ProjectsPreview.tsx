import { useEffect, useState } from "react";
import { FiCode, FiExternalLink, FiX } from "react-icons/fi";
import { listManagedProjects, type ManagedProject } from "../../services/manageProjects";

export default function ProjectsPreview() {
  const [projects, setProjects] = useState<ManagedProject[]>([]);
  const [selected, setSelected] = useState<ManagedProject | null>(null);

  useEffect(() => {
    void listManagedProjects().then(setProjects).catch((error) => console.error("No fue posible cargar los proyectos:", error));
  }, []);

  return <div className="eventos-board relative min-h-screen bg-[var(--bg)]">
    <style>{`.font-display { font-family:"Unbounded",sans-serif; } .font-mono { font-family:"JetBrains Mono",monospace; } .event-card-glow { transition:box-shadow .35s ease,transform .35s ease; box-shadow:0 1px 0 0 var(--line); } .event-card-glow:hover { box-shadow:0 22px 48px -22px color-mix(in srgb,var(--green) 48%,transparent),0 12px 28px -16px color-mix(in srgb,var(--orange) 42%,transparent); transform:translateY(-4px); }`}</style>
    <section className="px-6 pb-10 pt-16 sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[.25em] text-[var(--muted)]">
          <span className="h-px w-6 bg-[var(--line)]" /> Portafolio estudiantil
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">Proyectos</h1>
          <p className="max-w-md text-sm leading-relaxed text-[var(--muted)] sm:text-right [text-wrap:balance]">
            Soluciones e ideas creadas por estudiantes de la UTT.
          </p>
        </div>
      </div>
    </section>
    <section className="px-6 pb-24 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {projects.length === 0 ? (
          <div className="mx-auto max-w-md rounded-2xl border border-dashed border-[var(--line)] bg-[var(--glass)] px-8 py-14 text-center">
            <FiCode className="mx-auto h-7 w-7 text-[var(--green)]" />
            <h2 className="mt-4 font-display text-lg font-bold text-[var(--ink)]">Aún no hay proyectos</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Vuelve pronto para conocer el trabajo de la comunidad UTT.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article key={project.id} className="event-card-glow group relative flex min-h-[320px] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--glass)]">
                <span className="absolute inset-x-0 top-0 z-20 h-[3px] bg-[linear-gradient(90deg,var(--green),var(--orange))]" />
                <button type="button" onClick={() => setSelected(project)} className="flex flex-1 flex-col text-left">
                  <div className="relative h-44 w-full overflow-hidden bg-[radial-gradient(circle_at_25%_20%,color-mix(in_srgb,var(--green)_30%,var(--bg))_0%,var(--bg)_75%)]">
                    <FiCode className="absolute inset-0 m-auto h-14 w-14 text-[var(--green)] opacity-20" />
                    {project.imagen_url && (
                      <img
                        src={project.imagen_url}
                        alt={`Imagen de ${project.titulo}`}
                        style={{ width: "100%", height: "100%" }}
                        className="relative z-10 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        onError={(event) => { event.currentTarget.style.display = "none"; }}
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="font-mono text-[11px] uppercase tracking-wide text-[var(--green)]">{project.categoria || "Proyecto estudiantil"}</span>
                    <h2 className="mt-2 font-display text-xl font-bold text-[var(--ink)]">{project.titulo}</h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">{project.descripcion}</p>
                    <span className="mt-auto border-t border-[var(--line)] pt-4 font-mono text-[11px] text-[var(--muted)]">{project.autores}</span>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
    {selected && (
      <div className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 backdrop-blur-xs" role="presentation" onMouseDown={() => setSelected(null)}>
        <article role="dialog" aria-modal="true" className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] shadow-2xl" onMouseDown={(event) => event.stopPropagation()}>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-4 top-4 z-30 grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--bg)]/90 text-[var(--ink)] shadow backdrop-blur-sm transition-colors hover:border-amber hover:text-amber"
            aria-label="Cerrar"
          >
            <FiX />
          </button>
          <div className="grid md:grid-cols-[1.05fr_1fr]">
            <div className="relative flex min-h-60 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_25%_20%,color-mix(in_srgb,var(--green)_25%,var(--bg))_0%,var(--bg)_80%)] p-5 md:min-h-[420px]">
              {!selected.imagen_url && <FiCode className="h-16 w-16 text-[var(--green)] opacity-25" />}
              {selected.imagen_url && (
                <>
                  <div
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${selected.imagen_url})` }}
                    className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-2xl"
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[var(--bg)]/45" />
                  <img
                    src={selected.imagen_url}
                    alt={`Imagen de ${selected.titulo}`}
                    className="relative z-10 max-h-[340px] w-full rounded-xl border border-white/10 object-contain shadow-2xl md:max-h-[400px]"
                    onError={(event) => { event.currentTarget.style.display = "none"; }}
                  />
                </>
              )}
            </div>
            <div className="max-h-[75dvh] overflow-y-auto p-6 pr-12 sm:p-8 sm:pr-14">
              <p className="font-mono text-[11px] uppercase tracking-[.2em] text-amber">{selected.categoria || "Proyecto estudiantil"}</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-[var(--ink)]">{selected.titulo}</h2>
              <p className="mt-2 text-sm font-medium text-[var(--green)]">{selected.autores}</p>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">{selected.descripcion}</p>
              <dl className="mt-6 grid gap-4 border-y border-[var(--line)] py-5 text-sm">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">Carrera</dt>
                  <dd className="mt-1 text-[var(--ink)]">{selected.carrera || "No especificada"}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)]">Tecnologías</dt>
                  <dd className="mt-1 text-[var(--ink)]">{selected.tecnologias.length ? selected.tecnologias.join(" · ") : "No especificadas"}</dd>
                </div>
              </dl>
              {selected.enlace && (
                <a href={selected.enlace} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2.5 font-mono text-xs uppercase tracking-wide text-[var(--bg)] hover:bg-[var(--green)]">
                  Ver proyecto <FiExternalLink />
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    )}
  </div>;
}
