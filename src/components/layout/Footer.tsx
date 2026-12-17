import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaGlobe,
  FaYoutube,
  FaWhatsapp,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
} from "react-icons/fa";
import { SocialLinks } from "../ui/SocialLinks";
import uttFooterBg from "../../assets/utt_footer.jpeg";
import logo from "../../assets/letrasDark.svg";

const Footer = () => {
  const footerSocials = [
    {
      icon: <FaFacebookF />,
      href: "https://www.facebook.com/UniversidadTecnologicadeTlaxcala/?ref=embed_page#",
      label: "Facebook",
    },
    {
      icon: <FaInstagram />,
      href: "https://www.instagram.com/ut_tlaxcala/?igsh=OXRubmtnenp4d2Rx",
      label: "Instagram",
    },
    {
      icon: <FaYoutube />,
      href: "https://www.youtube.com/@uttoficial",
      label: "YouTube",
    },
    {
      icon: <FaWhatsapp />,
      href: "https://chat.whatsapp.com/IuDjMt9CBicDloHkIPTy5F",
      label: "WhatsApp",
    },
    {
      icon: <FaGlobe />,
      href: "https://www.uttlaxcala.edu.mx/",
      label: "Sitio oficial",
    },
  ];

  const careers = [
    {
      name: "Ingeniería en Desarrollo y Gestión de Software Multiplataforma",
      to: "/carreras/desarrollo-software",
    },
    {
      name: "Ingeniería en Entornos Virtuales y Negocios Digitales",
      to: "/carreras/entornos-virtuales",
    },
    {
      name: "Ingeniería en Infraestructura de Redes Digitales y Ciberseguridad",
      to: "/carreras/redes",
    },
  ];

  const quickLinks = [
    { name: "Inicio", href: "#inicio" },
    { name: "Oferta Educativa", href: "#carreras" },
    { name: "Admisiones", href: "https://chat.whatsapp.com/IuDjMt9CBicDloHkIPTy5F" },
  ];

  const schedule = [
    { days: "Lunes – Viernes", hours: "9:00 – 17:00" },
    { days: "Sábado – Domingo", hours: "Cerrado" },
  ];

  const linkClasses =
    "group flex items-start gap-2 text-sm leading-snug text-light-text-muted dark:text-dark-text-muted transition-colors hover:text-amber";

  return (
    <footer className="relative overflow-hidden border-t border-light-border bg-light-bg text-light-text dark:border-dark-border dark:bg-dark-bg dark:text-dark-text">
      {/* Imagen de fondo del campus UTT (backgroundPosition: más % = menos cielo / sube más la imagen) */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage: `url(${uttFooterBg})`,
          backgroundPosition: "center 65%",
        }}
        className="pointer-events-none absolute inset-0 bg-cover bg-no-repeat opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-light-bg/85 via-light-bg/55 to-light-bg/90 dark:from-dark-bg/85 dark:via-dark-bg/50 dark:to-dark-bg/90"
      />

      <div className="relative z-10 h-[3px] w-full bg-gradient-to-r from-light-green-primary via-amber to-light-green-primary dark:from-dark-green-primary dark:via-amber dark:to-dark-green-secondary" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-10 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-14 flex-shrink-0 items-center justify-center rounded-xl border border-light-border bg-dark-bg/90 p-1.5 shadow-[0_0_16px_rgba(61,220,132,0.2)] dark:border-dark-border dark:bg-white/[0.04]">
              <img
                src={logo}
                alt="Logo TIID"
                className="w-full object-contain"
              />
            </div>

            <div>
              <p className="text-sm font-bold leading-tight text-light-text dark:text-dark-text [font-family:'Unbounded']">
                División de Tecnologías
              </p>
              <p className="text-xs leading-snug text-light-green-primary dark:text-dark-green-primary">
                de la Información y Comunicación
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-light-text-muted dark:text-dark-text-muted">
            Formando ingenieros y profesionistas en tecnología con visión
            crítica, ética y competencias para el mundo digital.
          </p>

          <SocialLinks links={footerSocials} />
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="border-b border-light-border pb-2 text-xs font-bold uppercase tracking-[0.15em] text-light-green-primary dark:border-dark-border dark:text-dark-green-primary [font-family:'JetBrains_Mono']">
            Carreras TIC
          </h3>

          <ul className="flex flex-col gap-2">
            {careers.map((career) => (
              <li key={career.name}>
                <Link to={career.to} className={linkClasses}>
                  <span className="mt-0.5 flex-shrink-0 text-[10px] text-amber [font-family:'JetBrains_Mono']">
                    ▸
                  </span>
                  {career.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="border-b border-light-border pb-2 text-xs font-bold uppercase tracking-[0.15em] text-light-green-primary dark:border-dark-border dark:text-dark-green-primary [font-family:'JetBrains_Mono']">
            Navegación
          </h3>

          <ul className="flex flex-col gap-2">
            {quickLinks.map((link) => (
              <li key={link.name}>
                <a href={link.href} className={linkClasses}>
                  <span className="mt-0.5 flex-shrink-0 text-[10px] text-amber [font-family:'JetBrains_Mono']">
                    ▸
                  </span>
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <h3 className="mb-4 border-b border-light-border pb-2 text-xs font-bold uppercase tracking-[0.15em] text-light-green-primary dark:border-dark-border dark:text-dark-green-primary [font-family:'JetBrains_Mono']">
              Contacto
            </h3>

            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-0.5 flex-shrink-0 text-sm text-amber" />
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-light-text-muted/70 dark:text-dark-text-muted/60 [font-family:'JetBrains_Mono']">
                    Ubicación
                  </p>
                  <a
                    href="https://maps.app.goo.gl/BfakwLm6X1L5A27a9"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm leading-relaxed text-light-text-muted transition-colors hover:text-amber dark:text-dark-text-muted"
                  >
                    El Carmen Xalpatlahuaya s/n
                    <br />
                    90513 Huamantla, Tlax.
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <FaPhone className="mt-0.5 flex-shrink-0 text-sm text-amber" />
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-light-text-muted/70 dark:text-dark-text-muted/60 [font-family:'JetBrains_Mono']">
                    Teléfono
                  </p>
                  <a
                    href="tel:+522474725300"
                    className="text-sm text-light-text-muted transition-colors hover:text-amber dark:text-dark-text-muted"
                  >
                    247 472 5300
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <FaEnvelope className="mt-0.5 flex-shrink-0 text-sm text-amber" />
                <div>
                  <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-widest text-light-text-muted/70 dark:text-dark-text-muted/60 [font-family:'JetBrains_Mono']">
                    Correo
                  </p>
                  <a
                    href="mailto:contacto@uttlaxcala.edu.mx"
                    className="text-sm text-light-text-muted transition-colors hover:text-amber dark:text-dark-text-muted"
                  >
                    contacto@uttlaxcala.edu.mx
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
        </div>

        {/* Franja inferior compacta: Horario a la izquierda + Admisiones y Acceso a la derecha */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-light-border/60 pt-6 dark:border-dark-border/60 md:flex-row md:items-center">
          <div className="w-full rounded-xl border border-amber/25 bg-light-green-primary/5 px-4 py-3 backdrop-blur-xs dark:bg-dark-green-primary/10 md:w-auto md:min-w-[300px]">
            <div className="mb-1.5 flex items-center gap-2">
              <FaClock className="text-xs text-amber" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber [font-family:'JetBrains_Mono']">
                Horario de atención
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs sm:text-sm">
              {schedule.map(({ days, hours }) => (
                <div key={days} className="flex items-center gap-2">
                  <span className="font-medium text-light-text-muted dark:text-dark-text-muted">
                    {days}:
                  </span>
                  <span
                    className={
                      hours === "Cerrado"
                        ? "italic text-light-text-muted/60 dark:text-dark-text-muted/60"
                        : "font-semibold text-light-text dark:text-dark-text"
                    }
                  >
                    {hours}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <div className="flex w-fit items-center gap-2 rounded-full border border-light-green-primary/40 bg-light-green-primary/10 px-3 py-1.5 text-[11px] uppercase tracking-wider text-light-green-primary dark:border-dark-green-primary/40 dark:bg-dark-green-primary/15 dark:text-dark-green-primary [font-family:'JetBrains_Mono']">
              <span className="relative flex h-2 w-2">
                <span className="node-halo absolute inline-flex h-full w-full rounded-full bg-light-green-primary dark:bg-dark-green-primary" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-light-green-primary dark:bg-dark-green-primary" />
              </span>
              Periodo de admisiones abierto
            </div>

            <Link
              to="/acceso"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-amber/50 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-light-text-muted transition-colors hover:border-amber hover:text-amber dark:text-dark-text-muted [font-family:'JetBrains_Mono']"
            >
              Ingresar
            </Link>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-light-border px-6 py-5 dark:border-dark-border sm:px-8">
        <p className="text-xs text-light-text-muted/70 dark:text-dark-text-muted/60">
          © {new Date().getFullYear()} División TIC — Institución Educativa.
          Todos los derechos reservados.
        </p>

        <div className="flex items-center gap-2 text-xs text-light-text-muted/70 dark:text-dark-text-muted/60">
          <a href="#aviso" className="transition-colors hover:text-amber">
            Aviso de Privacidad
          </a>
          <span className="text-light-border dark:text-dark-border">·</span>
          <a href="#terminos" className="transition-colors hover:text-amber">
            Términos de Uso
          </a>
          <span className="text-light-border dark:text-dark-border">·</span>
          <a href="#accesibilidad" className="transition-colors hover:text-amber">
            Accesibilidad
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
