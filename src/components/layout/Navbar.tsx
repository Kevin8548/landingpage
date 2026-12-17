import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import "./Navbar.css";
import logo from "../../assets/tiid-symbol.png";

const NAV_ITEMS = [
  { label: "¿Por qué TI?", href: "#por-que-ti" },
  { label: "Carreras", href: "#carreras" },
  { label: "Eventos", href: "#eventos" },
  { label: "Proyectos", href: "#proyectos" },
  { label: "Videojuego", href: "#videojuego" },
  { label: "Aspirantes", href: "#aspirantes" },
];

const SECTION_IDS = [
  "hero",
  "por-que-ti",
  "carreras",
  "eventos",
  "proyectos",
  "videojuego",
  "aspirantes",
];

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export default function Navbar() {
  const { pathname } = useLocation();
  const isPreview = ["/eventos", "/proyectos", "/aspirantes", "/dashboard/aspirantes"].includes(pathname);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sectionProgress, setSectionProgress] = useState(
    Array(SECTION_IDS.length).fill(0),
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateNavigation = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );

      const rawStarts = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return el ? el.offsetTop : null;
      });
      const sectionStarts = rawStarts.map((val, idx) => {
        if (val !== null) return val;
        const nextVal = rawStarts.slice(idx + 1).find((v): v is number => v !== null);
        return nextVal ?? maxScroll;
      });

      const progressBySection = sectionStarts.map((start, index) => {
        const end =
          index < sectionStarts.length - 1
            ? sectionStarts[index + 1]
            : maxScroll;

        return clamp(((scrollY - start) / Math.max(end - start, 1)) * 100);
      });

      let currentSection = 0;

      sectionStarts.forEach((start, index) => {
        if (scrollY >= start - 120) currentSection = index;
      });

      setActiveIndex(currentSection);
      setSectionProgress(progressBySection);
    };

    window.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);
    updateNavigation();

    return () => {
      window.removeEventListener("scroll", updateNavigation);
      window.removeEventListener("resize", updateNavigation);
    };
  }, []);

  const scrollToSection = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);

    document.querySelector(href)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <nav className="tid-nav tid-nav--main" aria-label="Navegación principal">
      <a
        className="tid-nav-brand"
        href="#hero"
        onClick={(event) => scrollToSection(event, "#hero")}
        aria-label="Ir al inicio"
      >
        <div className="tid-brand-wrapper">
          <img src={logo} alt="Símbolo TIID" className="tid-logo-img" />
          <span className="tid-brand-divider" aria-hidden="true" />
          <span className="tid-brand-text">TIID</span>
        </div>

        {!isPreview && <span className="tid-nav-line" aria-hidden="true"><span className="tid-nav-line-fill" style={{ width: `${sectionProgress[0]}%` }} /></span>}
      </a>

      <button
        type="button"
        className="tid-mobile-toggle"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {NAV_ITEMS.map((item, index) => {
        const sectionIndex = index + 1;
        const isActive = activeIndex === sectionIndex;

        return (
          <a
            key={item.href}
            className={`tid-nav-item ${isActive ? "active" : ""}`}
            href={item.href}
            onClick={(event) => scrollToSection(event, item.href)}
            aria-current={isActive ? "page" : undefined}
          >
            <span className="tid-dot" aria-hidden="true">
              <span
                className="tid-dot-fill"
                style={{ height: isPreview ? "0%" : `${sectionProgress[sectionIndex]}%` }}
              />
            </span>

            <span>{item.label}</span>

            {!isPreview && <span className="tid-nav-line" aria-hidden="true"><span className="tid-nav-line-fill" style={{ width: `${sectionProgress[sectionIndex]}%` }} /></span>}
          </a>
        );
      })}

      <div
        className={`tid-mobile-menu ${mobileMenuOpen ? "is-open" : ""}`}
        aria-hidden={!mobileMenuOpen}
      >
        {NAV_ITEMS.map((item, index) => {
          const sectionIndex = index + 1;
          const isActive = activeIndex === sectionIndex;

          return (
            <a
              key={item.href}
              className={`tid-mobile-nav-item ${isActive ? "active" : ""}`}
              href={item.href}
              onClick={(event) => scrollToSection(event, item.href)}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="tid-dot" aria-hidden="true">
                <span
                  className="tid-dot-fill"
                  style={{ height: isPreview ? "0%" : `${sectionProgress[sectionIndex]}%` }}
                />
              </span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
