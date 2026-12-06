import type { CareerDetail } from "../careerDetails";

import redesBack from "../../assets/careers/redes/redesII.jpg";
import redesFront from "../../assets/careers/redes/redes.jpg";
import studyPlan1 from "../../assets/careers/redes/study-1.jpg";
import studyPlan2 from "../../assets/careers/redes/study-2.jpg";
import studyPlan3 from "../../assets/careers/redes/study-3.jpg";
import perfil1 from "../../assets/careers/redes/perfil-1.jpg";
import perfil2 from "../../assets/careers/redes/perfil-2.jpg";
import perfil3 from "../../assets/careers/redes/perfil-3.avif";
import life1 from "../../assets/careers/redes/life-1-640.avif";
import life1Small from "../../assets/careers/redes/life-1-320.avif";
import life2 from "../../assets/careers/redes/life-2-640.avif";
import life2Small from "../../assets/careers/redes/life-2-320.avif";
import life3 from "../../assets/careers/redes/life-3-640.avif";
import life3Small from "../../assets/careers/redes/life-3-320.avif";
import life4 from "../../assets/careers/redes/life-4-640.avif";
import life4Small from "../../assets/careers/redes/life-4-320.avif";
import life5 from "../../assets/careers/redes/life-5-640.avif";
import life5Small from "../../assets/careers/redes/life-5-320.avif";
import life6 from "../../assets/careers/redes/life-6-640.avif";
import life6Small from "../../assets/careers/redes/life-6-320.avif";
import life7 from "../../assets/careers/redes/life-7-640.avif";
import life7Small from "../../assets/careers/redes/life-7-320.avif";
import life8 from "../../assets/careers/redes/life-8-640.avif";
import life8Small from "../../assets/careers/redes/life-8-320.avif";
import life9 from "../../assets/careers/redes/life-9-640.avif";
import life9Small from "../../assets/careers/redes/life-9-320.avif";
import life10 from "../../assets/careers/redes/life-10-640.avif";
import life10Small from "../../assets/careers/redes/life-10-320.avif";
import life11 from "../../assets/careers/redes/life-11-640.avif";
import life11Small from "../../assets/careers/redes/life-11-320.avif";
import life12 from "../../assets/careers/redes/life-12-640.avif";
import life12Small from "../../assets/careers/redes/life-12-320.avif";
import life13 from "../../assets/careers/redes/life-13-640.avif";
import life13Small from "../../assets/careers/redes/life-13-320.avif";
import life14 from "../../assets/careers/redes/life-14-640.avif";
import life14Small from "../../assets/careers/redes/life-14-320.avif";
import life15 from "../../assets/careers/redes/life-15-640.avif";
import life15Small from "../../assets/careers/redes/life-15-320.avif";
import life16 from "../../assets/careers/redes/life-16-640.avif";
import life16Small from "../../assets/careers/redes/life-16-320.avif";

export const redes: CareerDetail = {
  id: "redes",
  nombre: "Área Infraestructura de Redes Digitales",
  quote: "Garantiza la conectividad global y asegura la infraestructura que sostiene la nube.",
  videoSrc: "videos/redes.mp4",
  imageBack: redesBack,
  imageFront: redesFront,
  studyPlanImages: [studyPlan1, studyPlan2, studyPlan3],
  perfilImages: [perfil1, perfil2, perfil3],
  stats: [
    { icon: "shield", label: "Tasa de Empleo", value: "94%", desc: "De egresados trabajando en administración de redes, soporte y ciberseguridad." },
    { icon: "server", label: "Certificaciones", value: "CCNA", desc: "Currículo alineado con estándares internacionales de la industria como Cisco." },
    { icon: "cloud", label: "Proyectos Reales", value: "4+", desc: "Prácticas de configuración de infraestructuras reales durante la carrera." },
    { icon: "briefcase", label: "Experiencia", value: "+1 año", desc: "Al realizar tus estadías, obtienes experiencia profesional documentada." }
  ],
  metodologia: {
    titulo: "Prácticas en Laboratorio",
    texto: "Configuración directa de racks de servidores físicos, switches, routers y despliegue híbrido en infraestructuras de nube."
  },
  cuatrimestres: [
    {
      numero: 1,
      nivel: "Nivel de Fundamentos",
      materias: [
        { nombre: "Inglés I", clave: false, docentes: ["Ruth Cervantes Gaspar"] },
        { nombre: "Desarrollo Humano y Valores", clave: false, docentes: ["Anabel García Fernández de Lara"] },
        { nombre: "Fundamentos Matemáticos", clave: false },
        { nombre: "Fundamentos de Redes", clave: true, descripcion: "Entiende el modelo OSI, TCP/IP, direccionamiento IP y cómo viajan los datos en el mundo digital.", docentes: ["Juan Gabriel Valencia Muñoz"] },
        { nombre: "Física", clave: false },
        { nombre: "Fundamentos de Programación", clave: true, descripcion: "Base lógica indispensable para automatizar tareas de red más adelante.", docentes: ["Elizabeth Cortes Ramos", "Angelina Briones Cerezo"] },
        { nombre: "Comunicación y Habilidades Digitales", clave: false }
      ]
    },
    {
      numero: 2,
      nivel: "Infraestructura Básica",
      materias: [
        { nombre: "Inglés II", clave: false, docentes: ["Ruth Cervantes Gaspar"] },
        { nombre: "Habilidades Socioemocionales y Manejo de Conflictos", clave: false },
        { nombre: "Cálculo Diferencial", clave: false },
        { nombre: "Conmutación y Enrutamiento de Redes", clave: true, descripcion: "Domina la configuración de routers y switches para optimizar el tráfico de datos local y externo." },
        { nombre: "Probabilidad y Estadística", clave: false },
        { nombre: "Programación Estructurada", clave: false },
        { nombre: "Sistemas Operativos", clave: true, descripcion: "Administra servidores Linux y Windows, base de cualquier infraestructura de red." }
      ]
    },
    {
      numero: 3,
      nivel: "Administración y Calidad",
      materias: [
        { nombre: "Inglés III", clave: false, docentes: ["Ruth Cervantes Gaspar"] },
        { nombre: "Desarrollo del Pensamiento y Toma de Decisiones", clave: false },
        { nombre: "Cálculo Integral", clave: false },
        { nombre: "Tópicos de Calidad para el Diseño de Software", clave: true, descripcion: "Aplica estándares de calidad al documentar y desplegar servicios de red." },
        { nombre: "Bases de Datos", clave: true, descripcion: "Aprende el diseño relacional y lenguaje SQL indispensable para la persistencia e infraestructura de datos." },
        { nombre: "Programación Orientada a Objetos", clave: false },
        { nombre: "Proyecto Integrador I", clave: false, docentes: ["Margarita Lima Esteban"] }
      ]
    },
    {
      numero: 4,
      nivel: "Escalabilidad y Programabilidad",
      materias: [
        { nombre: "Inglés IV", clave: false, docentes: ["Ruth Cervantes Gaspar"] },
        { nombre: "Ética Profesional", clave: false, docentes: ["Anabel García Fernández de Lara", "Estefanía Escobar Pérez"] },
        { nombre: "Cálculo de Varias Variables", clave: false },
        { nombre: "Escalabilidad de Redes", clave: false, docentes: ["Juan Gabriel Valencia Muñoz"] },
        { nombre: "Programación de Redes", clave: true, descripcion: "Automatiza tareas de administración utilizando scripts para una gestión de red más ágil y moderna.", docentes: ["Juan Gabriel Valencia Muñoz"] },
        { nombre: "Centro de Datos", clave: true, descripcion: "Diseña y opera la infraestructura física y virtual que sostiene los servicios críticos.", docentes: ["Juan Gabriel Valencia Muñoz"] },
        { nombre: "Infraestructura de Redes de Datos", clave: true, descripcion: "Planea topologías robustas y escalables para entornos empresariales.", docentes: ["Juan Gabriel Valencia Muñoz"] }
      ]
    },
    {
      numero: 5,
      nivel: "Nube y Ciberseguridad",
      materias: [
        { nombre: "Inglés V", clave: false, docentes: ["Ruth Cervantes Gaspar"] },
        { nombre: "Liderazgo de Equipos de Alto Desempeño", clave: false },
        { nombre: "Ecuaciones Diferenciales", clave: false },
        { nombre: "Conexiones de Redes WAN", clave: true, descripcion: "Conecta sedes remotas con soluciones seguras y de alta disponibilidad." },
        { nombre: "Cómputo en la Nube", clave: true, descripcion: "Despliega y administra recursos en plataformas como AWS o Azure." },
        { nombre: "Seguridad en Redes", clave: true, descripcion: "Implementa firewalls, políticas de cifrado y protocolos para proteger infraestructuras críticas contra ataques.", docentes: ["Maricela Gress Roldán"] },
        { nombre: "Proyecto Integrador II", clave: false, docentes: ["Margarita Lima Esteban"] }
      ]
    },
    {
      numero: 6,
      nivel: "Estadía Profesional",
      materias: [
        { nombre: "Estadía en el Sector Productivo", clave: true, descripcion: "Práctica en campo administrando la red, resolviendo problemas de infraestructura y conectividad corporativa." }
      ]
    }
  ],
  perfilIngreso: [
    "Interés por la infraestructura tecnológica y la conectividad digital",
    "Pensamiento lógico-matemático y capacidad de análisis",
    "Disposición para el trabajo metódico y la resolución de problemas técnicos",
    "Interés por la seguridad de la información y los entornos en la nube"
  ],
  perfilEgreso: [
    "Configuración, administración y mantenimiento de redes LAN, WAN y arquitecturas híbridas",
    "Automatización de infraestructuras de red mediante scripts de programación",
    "Diseño e implementación de soluciones en la nube de alta disponibilidad",
    "Auditoría y fortificación de redes frente a riesgos de seguridad digital"
  ],
  campoLaboral: [
    { icon: "server", titulo: "Administrador de Redes", desc: "Gestiona de extremo a extremo la conectividad y recursos físicos/lógicos de redes corporativas." },
    { icon: "cloud", titulo: "Ingeniero de Cloud / DevOps", desc: "Despliega servicios y orquesta cargas de trabajo complejas en la nube." },
    { icon: "shield", titulo: "Especialista en Seguridad Perimetral", desc: "Diseña defensas de TI y monitoriza accesos sospechosos para evitar brechas de seguridad." }
  ],
  studentLife: [
    { image: life1, imageSmall: life1Small, alt: "Vida estudiantil - Redes 1" },
    { image: life2, imageSmall: life2Small, alt: "Vida estudiantil - Redes 2" },
    { image: life3, imageSmall: life3Small, alt: "Vida estudiantil - Redes 3" },
    { image: life4, imageSmall: life4Small, alt: "Vida estudiantil - Redes 4" },
    { image: life5, imageSmall: life5Small, alt: "Vida estudiantil - Redes 5" },
    { image: life6, imageSmall: life6Small, alt: "Vida estudiantil - Redes 6" },
    { image: life7, imageSmall: life7Small, alt: "Vida estudiantil - Redes 7" },
    { image: life8, imageSmall: life8Small, alt: "Vida estudiantil - Redes 8" },
    { image: life9, imageSmall: life9Small, alt: "Vida estudiantil - Redes 9" },
    { image: life10, imageSmall: life10Small, alt: "Vida estudiantil - Redes 10" },
    { image: life11, imageSmall: life11Small, alt: "Vida estudiantil - Redes 11" },
    { image: life12, imageSmall: life12Small, alt: "Vida estudiantil - Redes 12" },
    { image: life13, imageSmall: life13Small, alt: "Vida estudiantil - Redes 13" },
    { image: life14, imageSmall: life14Small, alt: "Vida estudiantil - Redes 14" },
    { image: life15, imageSmall: life15Small, alt: "Vida estudiantil - Redes 15" },
    { image: life16, imageSmall: life16Small, alt: "Vida estudiantil - Redes 16" },
  ],
};