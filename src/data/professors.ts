export type CareerSlug =
  | "desarrollo-software"
  | "redes"
  | "entornos-virtuales"
  | "ingenieria-ti";

export interface Professor {
  id: string;
  name: string;
  role: string;
  bio: string;
  subjects: string[];
  careers: CareerSlug[];
  /** Posición horizontal en porcentaje (0 a 100) sobre profesores.jpeg */
  x: number;
  /** Posición vertical en porcentaje (0 a 100) sobre profesores.jpeg */
  y: number;
  /** Silueta interactiva en porcentajes: "x1,y1 x2,y2 x3,y3 ..." */
  polygon?: string;
}

export const PROFESSORS: Professor[] = [
  {
    id: "profe-1",
    name: "Elizabeth Cortes Ramos",
    role: "Docente · Programación y Desarrollo Web",
    bio: "Enfocada en la formación de bases sólidas de programación, estructuras de datos y creación de aplicaciones web modernas para las distintas áreas de Tecnologías de la Información.",
    subjects: ["Fundamentos de Programación", "Aplicaciones Web", "Estructura de Datos"],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 11,
    y: 28.5,
    polygon:
      "10.1,32.5 11.6,32.5 12.8,33.7 13.3,36.2 12.8,39.5 13.6,41.5 11.4,43.5 9.5,46.0 7.5,51.0 7.6,55.5 9.8,58.5 10.2,66.0 11.2,79.0 12.2,86.0 12.0,90.4 10.3,90.5 9.8,85.0 9.0,76.0 8.2,65.5 7.9,59.0 7.5,55.5 5.4,50.5 5.4,45.0 7.2,41.5 9.0,39.5 8.8,35.5 9.3,33.4",
  },
  {
    id: "profe-2",
    name: "Maricela Gress Roldán",
    role: "Docente · Seguridad Informática e Inteligencia Artificial",
    bio: "Especializada en el fortalecimiento de la seguridad informática y la introducción a los fundamentos de la inteligencia artificial aplicados a soluciones tecnológicas actuales.",
    subjects: ["Seguridad Informática", "Fundamentos de Inteligencia Artificial"],
    careers: ["redes","desarrollo-software","entornos-virtuales","ingenieria-ti"],
    x: 16.3,
    y: 31.7,
    polygon:
      "15.4,36.1 17.0,36.2 18.3,38.0 18.8,42.0 21.6,45.5 21.2,50.0 20.5,55.5 20.8,61.0 20.8,68.0 19.6,77.0 17.8,86.5 19.8,90.5 18.2,91.8 15.2,90.2 14.8,92.8 12.5,93.2 12.1,90.5 11.5,82.0 10.5,71.0 10.1,62.0 10.0,58.0 7.3,53.5 7.8,48.5 11.0,44.0 13.4,42.5 13.6,38.5 14.5,36.8",
  },
  {
    id: "profe-3",
    name: "Anabel García Fernández de Lara",
    role: "Docente · Formación Integral y Ética Profesional",
    bio: "Acompaña el crecimiento personal y profesional del estudiantado, impulsando valores, habilidades blandas y el ejercicio ético en el ámbito de las Tecnologías de la Información.",
    subjects: ["Desarrollo Humano y Valores", "Ética Profesional"],
    careers: ["entornos-virtuales", "desarrollo-software", "redes",  "ingenieria-ti"],
    x: 21.8,
    y: 28.1,
    polygon:
      "20.7,32.6 22.3,32.7 23.2,34.5 23.3,38.5 23.6,41.5 22.2,45.5 21.2,49.0 20.5,54.5 21.2,60.0 22.2,62.5 23.0,70.0 23.2,78.0 22.4,83.5 23.4,86.5 21.6,88.0 19.0,88.0 18.6,85.0 19.2,78.0 20.4,69.0 20.8,60.0 21.2,50.0 21.5,45.5 18.8,43.0 19.0,39.5 19.5,35.5 20.0,33.5",
  },
  {
    id: "profe-4",
    name: "Angelina Briones Cerezo",
    role: "Docente · Negocios Digitales, Diseño y Gestión de Proyectos",
    bio: "Integra tecnología, diseño digital, mercadotecnia e inteligencia de negocios para guiar a los estudiantes en la planeación y gestión efectiva de proyectos digitales.",
    subjects: [
      "Fundamentos de Programación",
      "Diseño Digital y Producción Audiovisual",
      "Mercadotecnia Digital",
      "Inteligencia de Negocios",
      "Gestión de Proyectos II",
    ],
    careers: ["entornos-virtuales", "desarrollo-software", "redes", "ingenieria-ti"],
    x: 26.2,
    y: 32.4,
    polygon:
      "25.2,36.2 27.0,36.4 28.5,38.5 29.2,43.0 31.6,46.0 32.4,55.5 32.0,59.5 31.4,65.0 30.5,75.0 29.6,84.0 30.6,91.8 26.0,92.0 22.5,91.6 23.5,83.0 23.2,73.0 22.0,64.0 22.0,60.5 20.5,55.5 20.8,49.0 22.5,45.2 23.4,41.0 24.2,37.2",
  },
  {
    id: "profe-5",
    name: "Juan Gabriel Valencia Muñoz",
    role: "Docente · Infraestructura y Escalabilidad de Redes",
    bio: "Especialista en el diseño, programación y administración de redes de datos, centros de datos y soluciones de infraestructura escalables para entornos empresariales.",
    subjects: [
      "Fundamentos de Redes",
      "Centros de Datos",
      "Escalabilidad de Redes",
      "Programación de Redes",
      "Infraestructura de Redes de Datos",
    ],
    careers: ["redes","ingenieria-ti"],
    x: 32.3,
    y: 29.5,
    polygon:
      "31.4,32.3 33.2,32.4 34.4,34.5 34.2,38.5 36.8,41.2 35.0,43.5 32.6,47.0 32.2,52.0 32.8,56.5 34.2,61.0 35.0,72.0 35.2,83.0 35.2,87.5 33.6,87.5 33.3,82.0 32.0,70.0 31.2,70.0 30.4,81.0 29.8,86.5 29.4,84.0 30.4,73.0 31.4,63.0 32.2,58.5 32.2,51.0 31.4,45.5 28.8,43.5 28.6,40.5 30.2,39.0 30.2,34.5",
  },
  {
    id: "profe-6",
    name: "Estefanía Escobar Pérez",
    role: "Docente · Ética Profesional y Formación Universitaria",
    bio: "Promueve el criterio ético, la responsabilidad social y la toma de decisiones íntegras en el desempeño profesional dentro de la industria tecnológica.",
    subjects: ["Ética Profesional"],
    careers: ["entornos-virtuales", "redes","desarrollo-software", "ingenieria-ti"],
    x: 46.4,
    y: 32.9,
    polygon:
      "45.7,36.8 47.4,36.9 48.4,38.8 48.2,42.5 47.5,45.5 47.2,53.0 48.4,59.5 49.0,69.0 49.2,81.0 48.5,85.0 47.5,72.0 46.5,72.0 45.8,84.0 46.0,88.0 44.0,88.0 43.8,82.0 43.6,71.0 43.8,62.0 44.0,58.0 45.8,54.0 46.2,49.0 44.2,44.0 44.6,41.5 44.7,38.5",
  },
  {
    id: "profe-7",
    name: "Sonia López Rodríguez",
    role: "Docente · Animación Digital, Efectos Visuales y Videojuegos",
    bio: "Guía a los estudiantes en el desarrollo de experiencias interactivas, combinando modelado y animación digital, efectos visuales y creación de videojuegos.",
    subjects: [
      "Modelado y Animación Digital",
      "Animación Avanzada y Efectos Visuales",
      "Creación de Videojuegos",
    ],
    careers: ["entornos-virtuales", "redes","desarrollo-software", "ingenieria-ti"],
    x: 51.6,
    y: 28.8,
    polygon:
      "51.0,32.2 53.0,32.3 54.8,35.5 55.6,40.5 58.2,44.0 59.6,51.0 58.0,56.5 57.2,63.0 56.6,77.0 56.2,89.8 52.5,90.2 51.8,92.4 50.0,92.4 49.6,89.5 49.2,75.0 48.6,61.5 47.2,54.0 47.3,46.0 48.2,42.0 49.5,38.5 49.8,34.2",
  },
  {
    id: "profe-8",
    name: "Francisco López Briones",
    role: "Docente · Aplicaciones Web y Servicios en la Nube",
    bio: "Enfocado en el desarrollo de aplicaciones web progresivas, arquitectura e infraestructura web y gestión de bases de datos en la nube con orientación práctica.",
    subjects: [
      "Aplicaciones Web",
      "Bases de Datos en la Nube",
      "Infraestructura de Aplicaciones Web",
      "Aplicaciones Web Progresivas",
      "Programación de Aplicaciones Web Progresivas",
    ],
    careers: ["desarrollo-software", "redes","entornos-virtuales", "ingenieria-ti"],
    x: 60.8,
    y: 28.8,
    polygon:
      "60.4,31.3 62.1,31.6 63.2,34.5 63.0,38.5 61.4,40.0 60.2,43.0 60.2,47.5 59.0,54.0 58.8,62.0 59.5,72.0 60.6,82.0 61.2,86.0 58.0,87.0 56.5,86.5 58.5,82.5 58.5,73.0 57.4,61.5 57.5,56.0 59.4,50.5 58.2,44.5 57.5,42.5 59.4,40.5 59.4,35.5 59.8,32.6",
  },
  {
    id: "profe-9",
    name: "Margarita Lima Esteban",
    role: "Docente · Integradora y Formulación de Proyectos",
    bio: "Orienta a los estudiantes en la formulación, estructuración y ejecución de proyectos tecnológicos integradores que conectan el aprendizaje académico con problemáticas reales.",
    subjects: ["Integradora", "Formulación de Proyectos de Tecnología"],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 63.3,
    y: 35.1,
    polygon:
      "62.2,38.7 64.2,38.9 65.6,41.2 65.8,45.5 68.5,49.0 69.8,56.5 69.0,62.5 67.2,68.0 66.8,77.0 67.2,88.2 65.6,91.8 60.5,92.4 60.4,90.2 60.8,84.0 59.8,74.0 59.4,68.0 58.8,61.5 58.8,53.0 60.0,47.5 60.8,44.0 60.8,40.5",
  },
  {
    id: "profe-10",
    name: "Plácido Hernández Martínez",
    role: "Docente · Ciencias Básicas y Fundamentos Matemáticos",
    bio: "Fortalece el razonamiento lógico y las bases matemáticas indispensables para el análisis de algoritmos, el modelado y la resolución de problemas en ingeniería.",
    subjects: ["Fundamentos Matemáticos"],
    careers: ["entornos-virtuales", "desarrollo-software", "ingenieria-ti"],
    x: 71.8,
    y: 29.8,
    polygon:
      "71.2,32.6 73.1,32.7 74.2,35.5 74.0,38.5 72.4,41.5 71.0,47.0 70.2,54.0 70.5,61.5 72.2,69.5 72.4,81.0 72.5,86.5 70.2,88.5 68.0,88.5 68.0,86.0 68.8,79.0 68.0,67.5 68.6,62.5 69.8,56.0 68.2,49.0 66.2,46.0 66.2,42.5 68.8,40.2 70.0,38.0 70.0,34.5",
  },
  {
    id: "profe-11",
    name: "Diana Lizeth Ahuatzi Reyes",
    role: "Docente · Legislación en TI y Gestión de Software",
    bio: "Combina el marco legal y ético de las tecnologías de la información con buenas prácticas para planear, dirigir y asegurar la calidad en el proceso de desarrollo de software.",
    subjects: [
      "Ética y Legislación en TI",
      "Gestión del Proceso de Desarrollo de Software",
    ],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 74.3,
    y: 35.4,
    polygon:
      "74.1,38.2 76.1,38.4 77.6,41.5 78.5,46.0 80.4,48.5 80.4,57.0 79.6,64.0 80.0,68.5 79.0,77.0 78.4,87.0 78.6,93.2 76.0,93.5 75.6,88.5 74.6,91.8 72.5,92.0 72.6,88.5 73.4,78.0 72.4,68.5 70.4,63.0 70.0,57.0 70.6,49.5 72.2,45.5 72.6,40.5",
  },
  {
    id: "profe-12",
    name: "Ruth Cervantes Gaspar",
    role: "Docente · Lengua Extranjera (Inglés)",
    bio: "Impulsa el dominio del idioma inglés orientado al ámbito académico y tecnológico, preparando al estudiantado para consultar documentación técnica y comunicarse en entornos globales.",
    subjects: ["Inglés"],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 82.6,
    y: 32.2,
    polygon:
      "82.0,34.8 83.7,34.8 84.8,37.0 85.0,41.0 83.8,44.5 82.8,51.5 82.5,61.0 84.8,64.0 86.4,75.0 85.6,84.0 85.8,88.2 83.4,88.2 83.5,83.5 83.8,73.0 83.2,73.0 82.8,84.0 83.0,88.0 80.8,88.0 81.0,83.5 80.5,73.0 79.8,63.0 80.2,57.5 80.4,49.0 78.8,46.0 79.5,43.5 81.2,41.5 81.0,37.2",
  },
  {
    id: "profe-13",
    name: "Julia Gabriela Nieva Paredes",
    role: "Docente · Desarrollo de Aplicaciones Móviles",
    bio: "Especializada en el diseño y construcción integral de aplicaciones móviles, acompañando a los estudiantes desde la arquitectura hasta la implementación de soluciones funcionales.",
    subjects: [
      "Desarrollo de Aplicaciones Móviles",
      "Desarrollo Móvil Integral",
    ],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 87.5,
    y: 31.5,
    polygon:
      "87.2,33.7 89.4,33.8 91.4,37.5 92.2,42.5 94.5,46.5 96.2,54.5 93.5,61.0 92.8,66.0 92.2,76.0 92.5,88.0 93.0,93.0 88.6,93.8 88.5,91.0 86.0,92.0 84.2,91.5 85.0,88.5 86.5,81.0 85.2,70.0 85.0,63.5 83.8,68.5 82.2,68.0 82.5,55.5 83.4,47.0 84.4,43.0 85.0,37.5 86.0,34.8",
  },
  {
    id: "profe-14",
    name: "Director de Carrera",
    role: "Director de Carrera TIID",
    bio: "Responsable de la coordinación académica y administrativa de la carrera, asegurando la calidad educativa, la vinculación con la industria y el cumplimiento de los objetivos del plan de estudios.",
    subjects: [""],
    careers: ["desarrollo-software", "redes", "entornos-virtuales", "ingenieria-ti"],
    x: 38.8,
    y: 34.8,
    polygon:
      "37.9,35.0 39.8,35.0 41.0,37.0 40.8,41.2 44.5,44.0 46.2,51.5 45.5,56.0 43.5,60.0 43.8,63.8 43.8,71.0 43.2,83.5 45.0,90.5 42.2,91.0 40.8,87.0 40.2,74.5 38.5,74.5 37.8,85.0 37.5,89.5 33.6,91.5 33.6,88.5 35.2,83.0 34.8,72.0 34.2,63.5 34.2,60.0 32.1,54.0 32.5,47.0 35.0,43.2 36.5,41.0 36.6,37.2",
  },
];
