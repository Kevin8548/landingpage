// src/components/sections/detail/ProfileAndFieldSection.tsx
import { memo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Check, Briefcase } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { iconMap } from "../../../lib/iconMap";

interface ProfileAndFieldSectionProps {
  title: string;
  icon?: LucideIcon;
  titleImage?: string;
  perfilIngreso?: string[];
  perfilEgreso: string[];
  perfilImages?: string[];
  campoLaboral: { icon: string; titulo: string; desc: string }[];
}

function ChecklistItem({
  item,
  color,
}: {
  item: string;
  color: "orange" | "green";
}) {
  const borderColor =
    color === "orange" ? "border-amber" : "border-dark-green-primary";
  const textColor =
    color === "orange" ? "text-amber" : "text-dark-green-primary";

  return (
    <li className="flex items-start gap-3">
      <span
        className={`w-5 h-5 rounded-full border ${borderColor} flex items-center justify-center shrink-0 mt-0.5`}
      >
        <Check size={12} className={textColor} />
      </span>
      <span className="md:text-lg text-neutral-200">{item}</span>
    </li>
  );
}

/* ---------------- Sticky Profiles (cortina clip-path en GPU) ---------------- */

function StickyProfilesShowcase({
  title,
  icon: CareerIcon,
  perfilIngreso,
  perfilEgreso,
  imagenIngreso,
  imagenEgreso,
}: {
  title: string;
  icon?: LucideIcon;
  perfilIngreso?: string[];
  perfilEgreso: string[];
  imagenIngreso?: string;
  imagenEgreso?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const hasIngreso = Boolean(perfilIngreso && perfilIngreso.length > 0);
  const [phase, setPhase] = useState<"ingreso" | "egreso">("ingreso");
  const phaseRef = useRef<"ingreso" | "egreso">("ingreso");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const nextPhase: "ingreso" | "egreso" = value >= 0.5 ? "egreso" : "ingreso";
    if (nextPhase !== phaseRef.current) {
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
    }
  });

  const isEgreso = phase === "egreso";
  const activeItems = isEgreso ? perfilEgreso : (perfilIngreso ?? []);
  const activeImage = isEgreso
    ? (imagenEgreso ?? imagenIngreso)
    : (imagenIngreso ?? imagenEgreso);

  if (!hasIngreso) {
    return (
      <div className="relative bg-dark-bg px-16 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber">
              {CareerIcon && <CareerIcon className="h-4 w-4" />}
              {title}
            </p>
            <h2 className="mt-3 font-serif text-5xl text-white">
              Perfil de Egreso
            </h2>
            <ul className="mt-8 flex flex-col gap-4">
              {perfilEgreso.map((item) => (
                <ChecklistItem key={item} item={item} color="orange" />
              ))}
            </ul>
          </div>
          {imagenEgreso && (
            <div className="relative h-[520px] overflow-hidden rounded-3xl border border-amber/30 bg-dark-bg-alt">
              <img
                src={imagenEgreso}
                alt="Perfil de Egreso"
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[220vh] bg-dark-bg">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden px-12 xl:px-16">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_1.15fr_0.95fr] items-center gap-10 xl:gap-14">
          {/* Riel lateral: verde en Ingreso y cambia a ámbar al llegar a Egreso */}
          <div className="flex flex-col items-center gap-4 select-none">
            <span
              className={`font-mono text-xs font-bold tracking-widest transition-opacity duration-300 ${
                isEgreso ? "text-emerald-400/35" : "text-emerald-400"
              }`}
            >
              01
            </span>
            <div className="relative h-44 w-[3px] overflow-hidden rounded-full bg-white/15">
              <motion.div
                style={{ scaleY: scrollYProgress, transformOrigin: "top" }}
                className={`h-full w-full rounded-full transition-colors duration-300 ${
                  isEgreso ? "bg-amber" : "bg-emerald-400"
                }`}
              />
            </div>
            <span
              className={`font-mono text-xs font-bold tracking-widest transition-opacity duration-300 ${
                isEgreso ? "text-amber" : "text-amber/35"
              }`}
            >
              02
            </span>
          </div>

          {/* Columna de contenido con transición exclusiva (jamás se enciman) */}
          <div className="flex min-h-[430px] flex-col justify-center">
            <p className="mb-4 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              {CareerIcon && <CareerIcon className="h-4 w-4 text-amber" />}
              {title}
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: isEgreso ? 20 : -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: isEgreso ? -20 : 20 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <span
                  className={`font-mono text-xs font-semibold uppercase tracking-[0.2em] ${
                    isEgreso ? "text-amber" : "text-emerald-400"
                  }`}
                >
                  {isEgreso ? "Al concluir tu formación" : "Al iniciar la carrera"}
                </span>
                <h2 className="mt-2 font-serif text-4xl text-white xl:text-5xl">
                  {isEgreso ? "Perfil de Egreso" : "Perfil de Ingreso"}
                </h2>
                <ul className="mt-7 flex flex-col gap-4">
                  {activeItems.map((item) => (
                    <ChecklistItem
                      key={item}
                      item={item}
                      color={isEgreso ? "orange" : "green"}
                    />
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Columna de imagen sincronizada con revelación tipo cortina (clip-path) */}
          <div
            className={`relative h-[min(70vh,540px)] w-full overflow-hidden rounded-3xl border bg-dark-bg-alt shadow-2xl transition-colors duration-300 ${
              isEgreso ? "border-amber/35" : "border-emerald-400/30"
            }`}
          >
            <AnimatePresence mode="wait">
              {activeImage && (
                <motion.div
                  key={phase}
                  initial={{
                    clipPath: isEgreso
                      ? "inset(100% 0% 0% 0%)"
                      : "inset(0% 0% 100% 0%)",
                    scale: 1.06,
                  }}
                  animate={{
                    clipPath: "inset(0% 0% 0% 0%)",
                    scale: 1,
                  }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 will-change-[clip-path,transform]"
                >
                  <img
                    src={activeImage}
                    alt={isEgreso ? "Perfil de Egreso" : "Perfil de Ingreso"}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <span
                    className={`absolute bottom-5 left-5 rounded-full border px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                      isEgreso
                        ? "border-amber/40 bg-amber/20 text-amber"
                        : "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                    }`}
                  >
                    {isEgreso ? "02 · Perfil de Egreso" : "01 · Perfil de Ingreso"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Campo Laboral (versión original restaurada) ---------------- */

function CampoLaboralBlock({
  campoLaboral,
}: {
  campoLaboral: ProfileAndFieldSectionProps["campoLaboral"];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const titleY = useTransform(scrollYProgress, [0, 0.15], [40, 0]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.1], [0, 1]);
  const count = campoLaboral.length;

  return (
    <div ref={ref} className="relative h-[200vh]">
      <div className="sticky top-0 h-screen bg-dark-bg overflow-hidden flex flex-col items-center justify-center px-6 md:px-16">
        <motion.h2
          style={{ y: titleY, opacity: titleOpacity }}
          className="font-serif text-4xl mb-16 md:mb-24 tracking-[0.1em] text-center text-amber uppercase"
        >
          Campo Laboral
        </motion.h2>

        <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-6 w-full max-w-6xl">
          {campoLaboral.map((job, i) => {
            const start = 0.1 + (i / count) * 0.6;
            const end = start + 0.3;
            return (
              <div key={job.titulo} className="flex items-center">
                <CampoLaboralCircle
                  job={job}
                  scrollYProgress={scrollYProgress}
                  start={start}
                  end={end}
                />
                {i < count - 1 && (
                  <span className="hidden md:block w-10 h-px bg-[var(--line)] mx-2" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CampoLaboralCircle({
  job,
  scrollYProgress,
  start,
  end,
}: {
  job: ProfileAndFieldSectionProps["campoLaboral"][number];
  scrollYProgress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const scale = useTransform(scrollYProgress, [start, end], [0.85, 1]);
  const Icon = iconMap[job.icon] ?? Briefcase;

  return (
    <motion.div
      style={{ opacity, scale }}
      className="relative w-[260px] h-[260px] md:w-[300px] md:h-[300px] rounded-full border border-amber-500/30 bg-[var(--glass)] flex flex-col items-center justify-center text-center px-8 shrink-0"
    >
      <div className="w-11 h-11 rounded-md bg-dark-orange-primary/10 border border-amber flex items-center justify-center mb-4">
        <Icon size={20} className="text-amber" />
      </div>
      <span className="font-serif text-xl md:text-2xl leading-tight mb-3">{job.titulo}</span>
      <span className="text-[11px] tracking-widest uppercase text-neutral-400 leading-relaxed">
        {job.desc}
      </span>
    </motion.div>
  );
}

/* ---------------- Mobile (sin cambios) ---------------- */

function MobileProfileBlock({
  title,
  items,
  image,
  color,
  quote,
}: {
  title: string;
  items: string[];
  image?: string;
  color: "orange" | "green";
  quote?: string;
}) {
  return (
    <article className="rounded-2xl border border-[var(--line)] bg-[var(--glass)] p-5 sm:p-7">
      {image && (
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className="mb-6 aspect-[4/3] w-full rounded-xl object-cover"
        />
      )}
      <h2 className="font-serif text-3xl sm:text-4xl">{title}</h2>
      <ul className="mt-6 flex flex-col gap-4">
        {items.map((item) => (
          <ChecklistItem key={item} item={item} color={color} />
        ))}
      </ul>
      {quote && (
        <p className="mt-7 border-l-2 border-amber pl-4 text-sm italic text-neutral-400">
          {quote}
        </p>
      )}
    </article>
  );
}

function MobileProfileAndField({
  perfilIngreso,
  perfilEgreso,
  imagenIngreso,
  imagenEgreso,
  campoLaboral,
}: {
  perfilIngreso?: string[];
  perfilEgreso: string[];
  imagenIngreso?: string;
  imagenEgreso?: string;
  campoLaboral: ProfileAndFieldSectionProps["campoLaboral"];
}) {
  return (
    <section className="relative overflow-hidden bg-dark-bg px-4 py-16 sm:px-6 lg:hidden">
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-dark-orange-primary/15 blur-[80px] pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-dark-green-primary/15 blur-[80px] pointer-events-none" />
      <div className="relative mx-auto max-w-3xl space-y-8">
        <h2 className="text-center font-serif text-3xl sm:text-4xl">
          Perfil de Ingreso <span className="text-neutral-500">·</span> Perfil de Egreso
        </h2>

        {perfilIngreso && (
          <MobileProfileBlock
            title="Perfil de Ingreso"
            items={perfilIngreso}
            image={imagenIngreso}
            color="orange"
          />
        )}
        <MobileProfileBlock
          title="Perfil de Egreso"
          items={perfilEgreso}
          image={imagenEgreso}
          color="green"
          quote="Nuestros graduados no solo dominan lenguajes de programación; dominan el arte de resolver problemas mediante arquitectura lógica y diseño eficiente."
        />

        <div className="pt-4">
          <h2 className="mb-7 text-center font-serif text-3xl sm:text-4xl text-amber">Campo Laboral</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {campoLaboral.map((job) => {
              const Icon = iconMap[job.icon] ?? Briefcase;
              return (
                <article
                  key={job.titulo}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--glass)] p-6 text-center"
                >
                  <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-amber bg-amber/10">
                    <Icon size={20} className="text-amber" />
                  </div>
                  <h3 className="font-serif text-xl leading-tight">{job.titulo}</h3>
                  <p className="mt-3 text-[11px] uppercase tracking-widest leading-relaxed text-neutral-400">
                    {job.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Main ---------------- */

const ProfileAndFieldSection = memo(function ProfileAndFieldSection({
  title,
  icon,
  titleImage,
  perfilIngreso,
  perfilEgreso,
  perfilImages,
  campoLaboral,
}: ProfileAndFieldSectionProps) {
  const imagenIngreso = perfilImages?.[0] ?? titleImage;
  const imagenEgreso = perfilImages?.[1] ?? titleImage;

  return (
    <section>
      <MobileProfileAndField
        perfilIngreso={perfilIngreso}
        perfilEgreso={perfilEgreso}
        imagenIngreso={imagenIngreso}
        imagenEgreso={imagenEgreso}
        campoLaboral={campoLaboral}
      />
      <div className="hidden lg:block">
        <StickyProfilesShowcase
          title={title}
          icon={icon}
          perfilIngreso={perfilIngreso}
          perfilEgreso={perfilEgreso}
          imagenIngreso={imagenIngreso}
          imagenEgreso={imagenEgreso}
        />
        <CampoLaboralBlock campoLaboral={campoLaboral} />
      </div>
    </section>
  );
});

export default ProfileAndFieldSection;
