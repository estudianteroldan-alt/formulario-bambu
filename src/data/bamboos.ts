export interface BambooSpeciesSlide {
  id: string;
  commonName: string;
  scientificName: string;
  region: string;
  culmDiameter: string;
  maxHeight: string;
  ecologicalRole: string;
  description: string;
  image: string;
  badge: string;
}

export const BAMBOO_SLIDES: BambooSpeciesSlide[] = [
  {
    id: "guadua-angustifolia",
    commonName: "Guadua / Bambú Gigante Neotropical",
    scientificName: "Guadua angustifolia Kunth",
    region: "Piedemonte Andino, Llanos Occidentales y Cuencas Hídricas",
    culmDiameter: "9 – 18 cm",
    maxHeight: "18 – 28 m",
    ecologicalRole: "Protección de cuencas, control de erosión y captura de carbono",
    description:
      "Especie nativa de gran porte fundamental para la estabilización de taludes y riberas fluviales. Sus densos rizomas paquimorfos retienen el suelo y regulan el ciclo hídrico comunitario.",
    image: "/images/guadua-angustifolia.jpg",
    badge: "Especie Nativa Prioritaria",
  },
  {
    id: "bambusa-vulgaris",
    commonName: "Bambú Común / Bambú Amarillo",
    scientificName: "Bambusa vulgaris Schrad. ex J.C. Wendl.",
    region: "Valles Centrales, Zona Costera y Riberas Tropicales",
    culmDiameter: "6 – 11 cm",
    maxHeight: "10 – 18 m",
    ecologicalRole: "Barreras rompevientos, agroforestería y bioconstrucción comunitaria",
    description:
      "Ampliamente presente en comunidades rurales y periurbanas de Venezuela. Se reconoce por sus matas vigorosas, culmos verde intenso o dorados con franjas verdes y rápido rebrote.",
    image: "/images/bambusa-vulgaris.jpg",
    badge: "Uso Comunitario Frecuente",
  },
  {
    id: "chusquea-andina",
    commonName: "Carrizo Andino / Bambú de Neblina",
    scientificName: "Chusquea spp.",
    region: "Cordillera de los Andes y Cordillera de la Costa (> 1.600 m s.n.m.)",
    culmDiameter: "1.5 – 4.5 cm",
    maxHeight: "3 – 9 m",
    ecologicalRole: "Refugio de fauna silvestre y regulación hídrica en bosques nublados",
    description:
      "Bambúes leñosos de montaña propios de ecosistemas altoandinos y bosques húmedos protegidos (ABRAE). Forman sotobosques vitales para la recarga de nacientes y quebradas.",
    image: "/images/chusquea-andina.jpg",
    badge: "Ecosistema de Montaña",
  },
  {
    id: "identificacion-culmo",
    commonName: "Morfología del Culmo y Nudos",
    scientificName: "Registro Botánico Comunitario",
    region: "Colección Institucional Fundambiente",
    culmDiameter: "Medición menor y mayor (cm)",
    maxHeight: "Documentación en 9 vistas",
    ecologicalRole: "Estandarización taxonómica y georreferenciada en campo",
    description:
      "Cada ficha comunitaria registra el diámetro menor y mayor del culmo, cercanía a cuerpos de agua y evidencia fotográfica estructurada para fortalecer el inventario nacional de bambú.",
    image: "/images/bamboo-culm-closeup.jpg",
    badge: "Protocolo de Campo",
  },
];

export const PROTECTED_AREA_OPTIONS = [
  "Monumento Natural",
  "Parque nacional",
  "Parque recreacional",
  "Refugio fauna silvestre",
  "Santuario Fauna Silvestre",
  "Reserva Biosfera",
  "Área protectora Recuperación Ambiental",
  "Área para protección pública",
  "Reserva fauna silvestre",
  "Zona reserva construcción presa embalses",
  "Reserva nacional hidráulica",
  "Costa Marina de aguas profundas",
  "Reserva Forestal",
  "Área boscosa bajo protección",
  "Sitio de Patrimonio Histórico cultural",
  "Área crítica Prioridad Tratamiento",
  "Zona interés turístico",
  "Zona protectora",
  "Zona Seguridad Fronteriza",
  "Área rural desarrollo integral",
  "Zona aprovechamiento agrícola",
  "Sector rural fuera de ABRAE",
  "Sector urbano fuera de ABRAE",
  "Institución educativa urbana/rural fuera de ABRAE",
  "Otro",
] as const;

export const WATER_BODY_OPTIONS = [
  "Ninguno",
  "Río",
  "Laguna",
  "Naciente",
] as const;

export interface BambooPhotoSpec {
  slotIndex: number;
  code: string;
  title: string;
  description: string;
  required: boolean;
  hasPersonHeightField?: boolean;
}

export const BAMBOO_PHOTO_SPECS: BambooPhotoSpec[] = [
  {
    slotIndex: 1,
    code: "1",
    title: "Foto 1 · Entorno del bambú",
    description:
      "Aléjate aproximadamente 10 metros de la planta y toma una fotografía panorámica. Aquí podremos apreciar en qué entorno está el bambú y si convive con otras plantas.",
    required: true,
  },
  {
    slotIndex: 2,
    code: "2",
    title: "Foto 2 · Persona como escala",
    description:
      "Una persona se coloca delante de la planta. En la fotografía debe aparecer la persona completa y la parte más alta de la planta. Aléjate lo más posible para que salga entera. Si lo deseas, mide y apunta abajo la estatura de la persona en la foto (opcional).",
    required: true,
    hasPersonHeightField: true,
  },
  {
    slotIndex: 3,
    code: "3a",
    title: "Foto 3a · Base, hojas y culmos (tallos)",
    description:
      "Toma una fotografía enfocada en la base de la mata donde se aprecien claramente el nacimiento de los culmos (tallos), la parte inferior de la planta y sus hojas.",
    required: true,
  },
  {
    slotIndex: 4,
    code: "3b",
    title: "Foto 3b · Brotes nuevos del bambú",
    description:
      "Solo si observas brotes nuevos emergiendo del suelo (turiones o renuevos jóvenes), toma una fotografía cercana donde se distinga su color, forma y hojas envolventes. Si la planta no tiene brotes visibles, puedes omitir esta foto.",
    required: false,
  },
  {
    slotIndex: 5,
    code: "4a",
    title: "Foto 4a · Hojas de follaje (vista completa)",
    description:
      "Toma una fotografía de las hojas que salen de las ramas del bambú, asegurando que se aprecie su tamaño completo, forma y disposición en la rama.",
    required: true,
  },
  {
    slotIndex: 6,
    code: "4b",
    title: "Foto 4b · Hojas de follaje con referencia de tamaño",
    description:
      "Coloca tu mano o antebrazo extendido junto a una rama con hojas del bambú y toma una fotografía nítida. Esta referencia corporal permite estimar con precisión la escala real del ancho y largo del follaje.",
    required: true,
  },
  {
    slotIndex: 7,
    code: "5",
    title: "Foto 5 · Hoja caulinar",
    description:
      "Toma una fotografía de la hoja caulinar que envuelve y protege al culmo (tallo).",
    required: true,
  },
  {
    slotIndex: 8,
    code: "6",
    title: "Foto 6 · Nudos y ramificaciones del culmo",
    description:
      "Acércate a un nudo del culmo (tallo) y fotografíalo mostrando las ramificaciones y, si está presente, la yema que las origina. Que se aprecie con claridad su forma y disposición.",
    required: true,
  },
  {
    slotIndex: 9,
    code: "7",
    title: "Foto 7 · Detalle de la lígula y aurículas",
    description:
      "Toma una foto de cerca del cuello de la hoja caulinar, donde se aprecia la lígula y, si las tiene, las aurículas. Usa una regla o tu dedo como referencia de tamaño.",
    required: true,
  },
];
