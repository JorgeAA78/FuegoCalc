import type {
  ConditionCode,
  ProtectionUseId,
  RiskLevel,
} from "@/shared/types/normativa";

export interface ConditionDefinition {
  code: ConditionCode;
  type: "SITUACION" | "CONSTRUCCION" | "EXTINCION";
  title: string;
  text: string;
}

/**
 * Textos reglamentarios oficiales de las Condiciones Específicas
 * Secciones 5.2 (Situación), 6.2 (Construcción) y 7.2 (Extinción) - Dec. 351/79 Anexo VII Cap. 18
 */
export const CONDITION_DEFINITIONS: Record<ConditionCode, ConditionDefinition> = {
  // SITUACIÓN
  S1: {
    code: "S1",
    type: "SITUACION",
    title: "Condición S 1 — Edificio aislado",
    text: "El edificio se situará aislado de los predios colindantes y de las vías de tránsito y en general, de todo local de vivienda o de trabajo. La separación tendrá la medida que fije la Reglamentación vigente y será proporcional en cada caso a la peligrosidad.",
  },
  S2: {
    code: "S2",
    type: "SITUACION",
    title: "Condición S 2 — Cerco perimetral",
    text: "Cualquiera sea la ubicación del edificio, estando éste en zona urbana o densamente poblada, el predio deberá cercarse preferentemente (salvo las aberturas exteriores de comunicación), con un muro de 3,00 m de altura mínima y 0,30 m de espesor de albañilería de ladrillos macizos o 0,08 m de hormigón.",
  },

  // CONSTRUCCIÓN
  C1: {
    code: "C1",
    type: "CONSTRUCCION",
    title: "Condición C 1 — Cajas de ascensores y montacargas",
    text: "Las cajas de ascensores y montacargas estarán limitadas por muros de resistencia al fuego del mismo rango que el exigido para los muros, y sus puertas serán de doble contacto y provistas de cierre automático.",
  },
  C2: {
    code: "C2",
    type: "CONSTRUCCION",
    title: "Condición C 2 — Locales con circulación interna >= 3 m",
    text: "Las ventanas y las puertas de acceso a los distintos locales, a los que se acceda desde un medio interno de circulación de ancho no menor de 3,00 m, podrán no cumplir con ningún requisito de resistencia al fuego en particular.",
  },
  C3: {
    code: "C3",
    type: "CONSTRUCCION",
    title: "Condición C 3 — Sectorización máx. 1.000 m²",
    text: "Los sectores de incendio deberán tener una superficie de piso no mayor de 1.000 m². Si la superficie es superior a 1.000 m², deben efectuarse subdivisiones con muros cortafuego. En lugar de muros cortafuego, podrá protegerse toda el área con rociadores automáticos para superficies cubiertas que no superen los 2.000 m².",
  },
  C4: {
    code: "C4",
    type: "CONSTRUCCION",
    title: "Condición C 4 — Sectorización máx. 1.500 m²",
    text: "Los sectores de incendio deberán tener una superficie cubierta no mayor de 1.500 m². En caso contrario se colocará muro cortafuego. En lugar de muros cortafuego, podrá protegerse toda el área con rociadores automáticos para superficie cubierta que no supere los 3.000 m².",
  },
  C5: {
    code: "C5",
    type: "CONSTRUCCION",
    title: "Condición C 5 — Cabina de proyección",
    text: "La cabina de proyección será construida con material incombustible, aislada del público, dimensiones mínimas 2,50 m por lado, ventilación al aire libre, puerta hacia afuera y resistencia al fuego mínima F 60 (al igual que la puerta).",
  },
  C6: {
    code: "C6",
    type: "CONSTRUCCION",
    title: "Condición C 6 — Películas inflamables",
    text: "Locales de una sola planta sin edificación superior (salvo equipos blindados), dos puertas al exterior resistentes al fuego, compartimientos de depósito máx. 30 m³ con estanterías incombustibles e iluminación protegida/blindada con interruptores exteriores.",
  },
  C7: {
    code: "C7",
    type: "CONSTRUCCION",
    title: "Condición C 7 — Estanqueidad de depósitos de líquidos (> 3.000 L)",
    text: "En los depósitos de materiales en estado líquido, con capacidad superior a 3.000 litros, se deberán adoptar medidas que aseguren la estanqueidad del lugar que los contiene (batea o recinto de contención antiderrame).",
  },
  C8: {
    code: "C8",
    type: "CONSTRUCCION",
    title: "Condición C 8 — Restricción de pisos altos y subsuelos",
    text: "Solamente puede existir un piso alto destinado para oficina o trabajo, como dependencia del piso inferior, constituyendo una misma unidad de trabajo siempre que posea salida independiente. Se exceptúan estaciones de servicio donde se podrá construir pisos elevados destinados a garaje. En ningún caso se permitirá la construcción de subsuelos.",
  },
  C9: {
    code: "C9",
    type: "CONSTRUCCION",
    title: "Condición C 9 — Grupo electrógeno automático",
    text: "Se colocará un grupo electrógeno de arranque automático, con capacidad adecuada para cubrir las necesidades de quirófanos y artefactos de vital funcionamiento.",
  },
  C10: {
    code: "C10",
    type: "CONSTRUCCION",
    title: "Condición C 10 — Separación de secciones y escenario (Teatros)",
    text: "Muros separadores de 0,30 m de ladrillo macizo o 0,07 m de hormigón armado con puertas metálicas; muro proscenio rebasando 1 m el techo de la sala; telón de seguridad levadizo; claraboya bascular (1 m² c/500 m³) y oficina de seguridad con puerta F 60.",
  },
  C11: {
    code: "C11",
    type: "CONSTRUCCION",
    title: "Condición C 11 — Señalización iluminada de medios de escape",
    text: "Los medios de escape del edificio con sus cambios de dirección (corredores, escaleras y rampas) serán señalizados en cada piso mediante flechas indicadoras colocadas a 2 m sobre el solado e iluminadas permanentemente durante el funcionamiento con alimentación independiente o de emergencia.",
  },

  // EXTINCIÓN
  E1: {
    code: "E1",
    type: "EXTINCION",
    title: "Condición E 1 — Servicio de agua contra incendios",
    text: "Se instalará un servicio de agua contra incendios, cuya fuente de alimentación será determinada por la autoridad de bomberos de la jurisdicción correspondiente (o medio sustituto aprobado cuando el agua resulte inconveniente).",
  },
  E2: {
    code: "E2",
    type: "EXTINCION",
    title: "Condición E 2 — Sistema de lluvia sobre escenario",
    text: "Se colocará sobre el escenario, cubriendo toda su superficie, un sistema de lluvia de accionamiento automático y manual mediante palanca de apertura rápida.",
  },
  E3: {
    code: "E3",
    type: "EXTINCION",
    title: "Condición E 3 — Servicio de agua (> 600 m² o > 300 m² en subsuelo)",
    text: "Cada sector de incendio con superficie de piso mayor que 600 m² deberá cumplir la Condición E 1; la superficie citada se reducirá a 300 m² en subsuelos.",
  },
  E4: {
    code: "E4",
    type: "EXTINCION",
    title: "Condición E 4 — Servicio de agua (> 1.000 m² o > 500 m² en subsuelo)",
    text: "Cada sector de incendio con superficie de piso mayor que 1.000 m² deberá cumplir la Condición E 1. La superficie citada se reducirá a 500 m² en subsuelos.",
  },
  E5: {
    code: "E5",
    type: "EXTINCION",
    title: "Condición E 5 — Estadios > 10.000 localidades",
    text: "En los estadios abiertos o cerrados con más de 10.000 localidades se colocará un servicio de agua a presión, satisfaciendo la Condición E 1.",
  },
  E6: {
    code: "E6",
    type: "EXTINCION",
    title: "Condición E 6 — Cañería seca/vertical Ø 63,5 mm con boca de impulsión",
    text: "Contará con una cañería vertical de diámetro no inferior a 63,5 mm con boca de incendio en cada piso de 45 mm de diámetro, rematando en la línea municipal en una válvula esclusa para boca de impulsión.",
  },
  E7: {
    code: "E7",
    type: "EXTINCION",
    title: "Condición E 7 — Servicio de agua (> 500 m² PB o > 150 m² pisos altos/sótanos)",
    text: "Cumplirá la Condición E 1 si el local tiene más de 500 m² de superficie de piso en planta baja o más de 150 m² si está en pisos altos o sótanos.",
  },
  E8: {
    code: "E8",
    type: "EXTINCION",
    title: "Condición E 8 — Servicio de agua (> 1.500 m² o > 800 m² subsuelo + boca impulsión)",
    text: "Si el local tiene más de 1.500 m² de superficie de piso, cumplirá con la Condición E 1. En subsuelos la superficie se reduce a 800 m². Habrá una boca de impulsión.",
  },
  E9: {
    code: "E9",
    type: "EXTINCION",
    title: "Condición E 9 — Depósitos e industrias al aire libre",
    text: "Los depósitos e industrias de riesgo 2, 3 y 4 que se desarrollen al aire libre cumplirán la Condición E 1 cuando posean más de 600, 1.000 y 1.500 m² de superficie de predios, respectivamente.",
  },
  E10: {
    code: "E10",
    type: "EXTINCION",
    title: "Condición E 10 — Rociadores en garajes bajo nivel (desde 2º subsuelo)",
    text: "Un garaje o parte de él que se desarrolle bajo nivel contará, a partir del 2do. subsuelo inclusive, con un sistema de rociadores automáticos.",
  },
  E11: {
    code: "E11",
    type: "EXTINCION",
    title: "Condición E 11 — Avisadores / detectores automáticos de incendio",
    text: "Cuando el edificio conste de piso bajo y más de 2 pisos altos y además tenga una superficie de piso que sumada exceda los 900 m², contará con avisadores automáticos y/o detectores de incendio.",
  },
  E12: {
    code: "E12",
    type: "EXTINCION",
    title: "Condición E 12 — Rociadores automáticos (> 2 pisos altos y > 900 m²)",
    text: "Cuando el edificio conste de piso bajo y más de dos pisos altos y además tenga una superficie de piso que acumulada exceda los 900 m², contará con rociadores automáticos.",
  },
  E13: {
    code: "E13",
    type: "EXTINCION",
    title: "Condición E 13 — Reglas de estiba y camino de ronda",
    text: "En locales con superficie mayor de 100 m², la estiba distará 1 m de ejes divisorios. Si excede 250 m², habrá camino de ronda a lo largo de todos los muros y entre estibas. Ninguna estiba ocupará más de 200 m² y guardará separación mínima de 0,25 m respecto a luminarias.",
  },
};

export interface ProtectionTableRow {
  useId: ProtectionUseId;
  group: string;
  label: string;
  risk: RiskLevel;
  situacion: ConditionCode[];
  construccion: ConditionCode[];
  extincion: ConditionCode[];
  flammableDepositRule?: boolean;
}

export const PROTECTION_USE_OPTIONS: {
  id: ProtectionUseId;
  group: string;
  label: string;
  supportedRisks: RiskLevel[];
}[] = [
  {
    id: "VIVIENDA_RESIDENCIA_COLECTIVA",
    group: "Vivienda",
    label: "Vivienda - Residencia Colectiva",
    supportedRisks: [3],
  },
  {
    id: "BANCO_HOTEL",
    group: "Comercio",
    label: "Banco / Hotel (cualquier denominación)",
    supportedRisks: [3],
  },
  {
    id: "ACTIVIDADES_ADMINISTRATIVAS",
    group: "Comercio",
    label: "Actividades Administrativas / Oficinas",
    supportedRisks: [3],
  },
  {
    id: "LOCALES_COMERCIALES",
    group: "Comercio",
    label: "Locales Comerciales",
    supportedRisks: [2, 3, 4],
  },
  {
    id: "GALERIA_COMERCIAL",
    group: "Comercio",
    label: "Galería Comercial",
    supportedRisks: [3],
  },
  {
    id: "SANIDAD_SALUBRIDAD",
    group: "Comercio / Salud",
    label: "Sanidad y Salubridad (Clínicas, Hospitales)",
    supportedRisks: [4],
  },
  {
    id: "INDUSTRIA",
    group: "Industria",
    label: "Industria (Establecimiento Industrial)",
    supportedRisks: [2, 3, 4],
  },
  {
    id: "DEPOSITO_GARRAFAS",
    group: "Depósitos",
    label: "Depósito de Garrafas",
    supportedRisks: [1],
  },
  {
    id: "DEPOSITOS",
    group: "Depósitos",
    label: "Depósitos Generales",
    supportedRisks: [2, 3, 4],
  },
  {
    id: "EDUCACION",
    group: "Educación",
    label: "Educación (Escuelas, Universidades)",
    supportedRisks: [4],
  },
  {
    id: "CINE_TEATRO",
    group: "Espectáculos y Diversiones",
    label: "Cine (y cinematógrafo) / Cine-Teatro / Teatro",
    supportedRisks: [3],
  },
  {
    id: "TELEVISION",
    group: "Espectáculos y Diversiones",
    label: "Estudios de Televisión",
    supportedRisks: [3],
  },
  {
    id: "ESTADIO",
    group: "Espectáculos y Diversiones",
    label: "Estadio",
    supportedRisks: [4],
  },
  {
    id: "ESPECTACULOS_OTROS",
    group: "Espectáculos y Diversiones",
    label: "Espectáculos y Diversiones — Otros rubros",
    supportedRisks: [4],
  },
  {
    id: "TEMPLOS",
    group: "Culto",
    label: "Templos",
    supportedRisks: [4],
  },
  {
    id: "ACTIVIDADES_CULTURALES",
    group: "Cultura",
    label: "Actividades Culturales (Museos, Bibliotecas)",
    supportedRisks: [4],
  },
  {
    id: "ESTACION_SERVICIO_GARAJE",
    group: "Automotores",
    label: "Estación de Servicio - Garaje",
    supportedRisks: [3],
  },
  {
    id: "AUTOMOTORES_TALLER",
    group: "Automotores",
    label: "Automotores — Industria / Taller Mecánico / Pintura",
    supportedRisks: [3],
  },
  {
    id: "AUTOMOTORES_COMERCIO_DEPOSITO",
    group: "Automotores",
    label: "Automotores — Comercio / Depósito",
    supportedRisks: [4],
  },
  {
    id: "GUARDA_MECANIZADA",
    group: "Automotores",
    label: "Automotores — Guarda Mecanizada",
    supportedRisks: [3],
  },
  {
    id: "AIRE_LIBRE_DEPOSITOS_INDUSTRIA",
    group: "Aire Libre",
    label: "Aire Libre (incluidas playas de estacionamiento) — Depósitos e Industria",
    supportedRisks: [2, 3, 4],
  },
];

/**
 * CUADRO DE PROTECCIÓN CONTRA INCENDIO (Condiciones Específicas)
 * Base oficial Decreto Nº 351/79 Anexo VII Capítulo 18 (pág. 19)
 */
export const PROTECTION_TABLE: ProtectionTableRow[] = [
  {
    useId: "VIVIENDA_RESIDENCIA_COLECTIVA",
    group: "Vivienda",
    label: "Vivienda - Residencia Colectiva",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1"],
    extincion: [],
  },
  {
    useId: "BANCO_HOTEL",
    group: "Comercio",
    label: "Banco - Hotel (cualquier denominación)",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1"],
    extincion: ["E8", "E11"],
  },
  {
    useId: "ACTIVIDADES_ADMINISTRATIVAS",
    group: "Comercio",
    label: "Actividades Administrativas",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1"],
    extincion: ["E8", "E11", "E13"],
  },
  {
    useId: "LOCALES_COMERCIALES",
    group: "Comercio",
    label: "Locales Comerciales",
    risk: 2,
    situacion: ["S2"],
    construccion: ["C1", "C8"],
    extincion: [],
    flammableDepositRule: true,
  },
  {
    useId: "LOCALES_COMERCIALES",
    group: "Comercio",
    label: "Locales Comerciales",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C3", "C7"],
    extincion: ["E4", "E11", "E12", "E13"],
  },
  {
    useId: "LOCALES_COMERCIALES",
    group: "Comercio",
    label: "Locales Comerciales",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C4", "C7"],
    extincion: ["E8", "E11", "E13"],
  },
  {
    useId: "GALERIA_COMERCIAL",
    group: "Comercio",
    label: "Galería Comercial",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C2", "C11"],
    extincion: ["E4", "E11", "E12"],
  },
  {
    useId: "SANIDAD_SALUBRIDAD",
    group: "Comercio",
    label: "Sanidad y Salubridad",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C9"],
    extincion: ["E8", "E11"],
  },
  {
    useId: "INDUSTRIA",
    group: "Industria",
    label: "Industria",
    risk: 2,
    situacion: ["S2"],
    construccion: ["C1", "C6", "C7", "C8"],
    extincion: [],
    flammableDepositRule: true,
  },
  {
    useId: "INDUSTRIA",
    group: "Industria",
    label: "Industria",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C3"],
    extincion: ["E3", "E11", "E12", "E13"],
  },
  {
    useId: "INDUSTRIA",
    group: "Industria",
    label: "Industria",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C4"],
    extincion: ["E4", "E11", "E13"],
  },
  {
    useId: "DEPOSITO_GARRAFAS",
    group: "Depósitos",
    label: "Depósito de Garrafas",
    risk: 1,
    situacion: ["S1", "S2"],
    construccion: [],
    extincion: ["E1", "E11", "E13"],
  },
  {
    useId: "DEPOSITOS",
    group: "Depósitos",
    label: "Depósitos",
    risk: 2,
    situacion: ["S1", "S2"],
    construccion: ["C8"],
    extincion: [],
    flammableDepositRule: true,
  },
  {
    useId: "DEPOSITOS",
    group: "Depósitos",
    label: "Depósitos",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C3", "C7"],
    extincion: ["E3", "E11", "E12", "E13"],
  },
  {
    useId: "DEPOSITOS",
    group: "Depósitos",
    label: "Depósitos",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C4", "C7"],
    extincion: ["E4", "E11", "E13"],
  },
  {
    useId: "EDUCACION",
    group: "Educación",
    label: "Educación",
    risk: 4,
    situacion: [],
    construccion: ["C1"],
    extincion: ["E8", "E11"],
  },
  {
    useId: "CINE_TEATRO",
    group: "Espectáculos y Diversiones",
    label: "Cine - Teatro",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C5", "C10", "C11"],
    extincion: ["E1", "E2"],
  },
  {
    useId: "TELEVISION",
    group: "Espectáculos y Diversiones",
    label: "Televisión",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C3", "C11"],
    extincion: ["E3", "E11", "E12", "E13"],
  },
  {
    useId: "ESTADIO",
    group: "Espectáculos y Diversiones",
    label: "Estadio",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C11"],
    extincion: ["E5"],
  },
  {
    useId: "ESPECTACULOS_OTROS",
    group: "Espectáculos y Diversiones",
    label: "Otros Rubros",
    risk: 4,
    situacion: [],
    construccion: ["C1", "C11"],
    extincion: ["E4"],
  },
  {
    useId: "TEMPLOS",
    group: "Culto",
    label: "Templos",
    risk: 4,
    situacion: [],
    construccion: ["C1"],
    extincion: [],
  },
  {
    useId: "ACTIVIDADES_CULTURALES",
    group: "Cultura",
    label: "Actividades Culturales",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C11"],
    extincion: ["E8", "E11"],
  },
  {
    useId: "ESTACION_SERVICIO_GARAJE",
    group: "Automotores",
    label: "Estación de Servicio - Garaje",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C8"],
    extincion: ["E7", "E10"],
  },
  {
    useId: "AUTOMOTORES_TALLER",
    group: "Automotores",
    label: "Industria - Taller Mecánico - Pintura",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1", "C3"],
    extincion: ["E7"],
  },
  {
    useId: "AUTOMOTORES_COMERCIO_DEPOSITO",
    group: "Automotores",
    label: "Comercio - Depósito",
    risk: 4,
    situacion: ["S2"],
    construccion: ["C1", "C4"],
    extincion: ["E4"],
  },
  {
    useId: "GUARDA_MECANIZADA",
    group: "Automotores",
    label: "Guarda Mecanizada",
    risk: 3,
    situacion: ["S2"],
    construccion: ["C1"],
    extincion: ["E6"],
  },
  {
    useId: "AIRE_LIBRE_DEPOSITOS_INDUSTRIA",
    group: "Aire Libre",
    label: "Aire Libre (incluidas playas de estacionamiento) — Depósitos e Industria",
    risk: 2,
    situacion: ["S2"],
    construccion: [],
    extincion: ["E1", "E9"],
  },
  {
    useId: "AIRE_LIBRE_DEPOSITOS_INDUSTRIA",
    group: "Aire Libre",
    label: "Aire Libre (incluidas playas de estacionamiento) — Depósitos e Industria",
    risk: 3,
    situacion: ["S2"],
    construccion: [],
    extincion: ["E1", "E9"],
  },
  {
    useId: "AIRE_LIBRE_DEPOSITOS_INDUSTRIA",
    group: "Aire Libre",
    label: "Aire Libre (incluidas playas de estacionamiento) — Depósitos e Industria",
    risk: 4,
    situacion: [],
    construccion: [],
    extincion: ["E1", "E9"],
  },
];
