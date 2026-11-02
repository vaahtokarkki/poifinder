/**
 * The Spanish deck: app chrome plus nouns.
 *
 * Spanish carries both trees at once, which none of the other new languages
 * does. "punto limpio" completes to Madrid, Sevilla, Zaragoza and Valladolid
 * — a home market, city after city — while "baños públicos mapa" completes to
 * Paris, Nueva York and Roma alongside Madrid and Barcelona. So the nine home
 * cities and the tier-1 traveller set both have demand behind them.
 *
 * The autocomplete behind this deck was pulled without a region parameter, so
 * it leans to Spain rather than to Mexico. That is the right bias for a
 * European rollout and the wrong one the day Mexico City, Buenos Aires and
 * Santiago become the point — they are in the catalogue and they are not what
 * these nouns were chosen against. "Aparcamiento" is the clearest case: Latin
 * America says "estacionamiento".
 *
 * The page prose stays English underneath, the same field-by-field fallback
 * the other decks use.
 *
 * Spanish does not inflect place names — "en Berlín", "en Roma" — so `{city}`
 * is the bare form and the relation is the preposition.
 *
 * NOT YET REVIEWED BY A NATIVE SPEAKER.
 */
import { esCategories } from "./es.categories";
import type { LocaleDeck } from "./types";

const ui: NonNullable<LocaleDeck["ui"]> = {
  categoryNames: {
    toilets: "Baños",
    "drinking-water": "Agua potable",
    playgrounds: "Parques infantiles",
    parking: "Aparcamiento",
    "charging-stations": "Puntos de recarga",
    "gas-stations": "Gasolineras",
    "ice-cream": "Heladerías",
    "dog-parks": "Parque para perros",
    "picnic-spots": "Picnic",
    viewpoints: "Miradores",
    beaches: "Playas y baño",
    atms: "Cajero",
    "post-boxes": "Buzones",
    recycling: "Reciclaje",
    "luggage-storage": "Consigna",
    libraries: "Bibliotecas",
    "outdoor-gyms": "Gimnasios al aire libre",
    "camp-sites": "Campings",
    shelters: "Refugios",
    "rest-areas": "Áreas de descanso",
    "dump-stations": "Áreas de vaciado",
    "post-offices": "Oficinas de correos",
    showers: "Duchas",
    fireplaces: "Barbacoa",
    "bicycle-repair": "Reparación de bicicletas",
    benches: "Bancos",
    "trash-bins": "Papeleras",
  },

  groups: {
    featured: "Destacados",
    essentials: "Lo esencial",
    car: "Coche",
    food: "Comida",
    nature: "Naturaleza",
  },

  presets: {
    family: "Familia",
    "road-trip": "Viaje por carretera",
    camping: "Camping",
    "van-life": "Furgoneta",
    outdoors: "Aire libre",
    "dog-walk": "Paseo con el perro",
    errands: "Recados",
  },

  sheet: {
    summary:
      "Wayside cartografía las cosas pequeñas que cuesta encontrar cuando estás fuera: baños, parques infantiles, agua potable, aparcamiento y más. Elige una selección ya hecha o tus propias categorías, y busca en cualquier punto del mapa.",
    howItWorksHeading: "Cómo funciona",
    steps: [
      {
        title: "Elige lo que necesitas",
        text: "Usa una selección ya hecha como Familia o Viaje por carretera, o elige tú las categorías.",
      },
      {
        title: "Mueve el mapa",
        text: "Arrastra o amplía donde quieras: los puntos del nuevo encuadre se cargan solos en cuanto el mapa se detiene.",
      },
      {
        title: "Abre un punto",
        text: "Toca un marcador para ver los detalles, el horario cuando se conoce y cómo llegar.",
      },
    ],
    presetsHeading: "Selecciones",
    presetsNote: "¿No hay ninguna que encaje? En el selector está cada categoría por separado.",
    goodToKnowHeading: "Conviene saber",
    tips: [
      "Busca una ciudad o una dirección con el botón de búsqueda.",
      "Sigue una ruta: indica origen y destino para ver los puntos por el camino.",
      "Comparte el encuadre actual y sus categorías con el botón de compartir.",
    ],
    aboutHeading: "Acerca de Wayside",
    aboutDataBefore: "Cada punto de este mapa procede de",
    aboutDataLink: "OpenStreetMap",
    aboutDataAfter:
      ", el mapa libre del mundo que construyen y mantienen al día personas voluntarias, algo así como Wikipedia. Wayside muestra los puntos tal como están mapeados allí, sin añadirles nada propio.",
    aboutFixBefore: "¿Falta algo o hay un error? La corrección se hace en OpenStreetMap, donde cualquiera puede",
    aboutFixLink: "añadir o corregir un lugar",
    aboutFixAfter: ". El cambio aparecerá aquí tras la próxima actualización.",
    aboutLayers:
      "La capa de ruido se modela a partir de las carreteras y vías de tren de OpenStreetMap. La capa de calidad del aire interpola las mediciones de estaciones oficiales, a través de OpenAQ, y de los sensores voluntarios de Sensor.Community.",
    aboutIndependent:
      "Wayside es un proyecto independiente de código abierto; no lo gestiona la Fundación OpenStreetMap ni está afiliado a ella. Es gratuito, sin anuncios, sin cuentas y sin cookies de seguimiento.",
    aboutContact: "Contacto:",
    creditsSourceBefore: "Datos del mapa ©",
    creditsSourceLink: "colaboradores de OpenStreetMap",
    creditsSourceAfter: ", disponibles bajo la Open Database License.",
    creditsCodeBefore: "Wayside es de código abierto:",
    creditsCodeLink: "el código está en GitHub",
    creditsCodeAfter: ".",
  },

  page: {
    homeTitle: "Encuentra las cosas pequeñas, en cualquier sitio",
    homeMetaTitle: "Wayside — baños públicos, agua potable y parques infantiles en un mapa",
    homeMetaDescription:
      "Encuentra los puntos de interés pequeños que cuesta buscar en otro sitio: baños " +
      "públicos, agua potable, parques infantiles, buzones y 16 categorías más, en todo el " +
      "mundo. Gratis, sin registro, construido sobre OpenStreetMap.",
    citiesMetaTitle: "Ciudades en {site} — {count} mapas de ciudades",
    citiesMetaDescription:
      "Cada ciudad con mapa propio en {site}: {count} {cityUnit} en {countries} " +
      "{countryUnit}, cada una con baños públicos, agua potable, parques infantiles y 17 " +
      "categorías más de OpenStreetMap. Gratis y sin registro.",
    browseCitiesBefore: "Explora",
    browseCitiesAfter: "que tienen página propia",
    citiesTitle: "Ciudades en Wayside",
    cityUnit: { one: "ciudad", other: "ciudades" },
    countryUnit: { one: "país", other: "países" },
    citiesSummaryIn: "en",
    citiesSummaryAfter:
      "tienen página propia, con lo que hay cartografiado allí: baños públicos, agua potable, parques infantiles y 17 categorías más. En el resto el mapa funciona igual, sencillamente todavía no hay página.",
    cityTitle: "Puntos de interés en {city}",
    cityCategoriesHeading: "Categorías en {city}",
    categoryUnit: { one: "categoría", other: "categorías" },
    citySummaryAfter:
      "Son las pequeñas instalaciones que cuesta buscar en cualquier otro sitio. Elige una para verla en el mapa.",
    mapped: "cartografiados",
    namedHeading: "Con nombre",
    individualHeading: "Individuales",
    showingSome: "{listed} de los {total} que los datos distinguen.",
    mapHasAll: "El mapa los tiene todos, los {count}",
    includingUnplaced:
      ", incluidos los {unlisted} que no llevan nombre ni un edificio o parque que los sitúe.",
    questionsHeading: "Preguntas",
    allPointsIn: "Todos los puntos de interés en {city}",
    allCities: "Todas las ciudades en Wayside",
    nearbyCities: "Ciudades cercanas",
    viewInThisLanguage: "Esta página en español",
    categoryTitle: "{noun} en {city} — {count} en el mapa | {site}",
    categoryDescription:
      "{count} {noun} en {city} en un solo mapa, con horarios, tarifas y accesibilidad donde OpenStreetMap los conoce. Gratis, sin registro, funciona en el móvil.",
    categoryHeading: "{noun} en {city}",
    summaryMapped: {
      one: "{city} tiene {count} {noun} en el mapa.",
      other: "{city} tiene {count} {noun} en el mapa.",
    },
    summaryFeeBoth: "Acceso gratuito: {free}; de pago: {paid}.",
    summaryFeeFree: "Acceso gratuito: {free}.",
    summaryStepFree: "Acceso sin escalones: {stepFree}.",
    summaryListed: {
      one: "La lista de abajo muestra {listed}: {examples}.",
      other: "La lista de abajo muestra {listed}, entre ellos {examples}.",
    },
    landmarksHeading: "{noun} cerca de los monumentos: {sights}",
    landmarkWithin: "{count} a menos de {radius} m",
    landmarkNoneWithin: "ninguno a menos de {radius} m",
    landmarkClosest: "el más cercano a {distance} m {direction}",
    landmarkDirections: {
      n: "al norte",
      ne: "al noreste",
      e: "al este",
      se: "al sureste",
      s: "al sur",
      sw: "al suroeste",
      w: "al oeste",
      nw: "al noroeste",
    },
    landmarksNote:
      "Distancias en línea recta desde el centro de cada monumento. La distancia abre el punto en el mapa.",
    categoryDescriptionNear:
      "{count} {noun} en {city} en un mapa, y los más cercanos a {sights}. Gratis, sin registro.",
    insights: {
      ofTotal: "{part} de {whole}",
      districtsHeading: "{noun} por barrio en {city}",
      districtCount: { one: "{count} punto", other: "{count} puntos" },
      districtsCovered: "Uno a menos de {radius} m del centro",
      districtsFarthest: "Los más alejados",
      districtsNote: "Repartidos por el centro de barrio más cercano, según Wikidata.",
      hoursHeading: "Horarios en {city}",
      hoursTagged: "Con horario",
      hoursAllDay: "Abiertos 24 horas",
      hoursMedianClose: "La mitad cierra a las",
      hoursSunday: "Abiertos en domingo",
      detailsHeading: "{noun} en {city}: conviene saber",
      detailsOperators: "Gestiona",
      detailsPrice: "Precio",
      detailsChangingTable: "Cambiador para bebés",
      detailsCustomersOnly: "Solo clientes",
      detailsBottle: "Rellenar botella",
      detailsSeasonal: "Solo de temporada",
      detailsDisused: "Fuera de servicio",
      freshnessHeading: "Actualidad del mapa en {city}",
      freshnessRecent: "Editados o comprobados desde {since}",
      freshnessChecked: "Comprobados in situ desde {since}",
      freshnessMedian: "Última edición mediana",
      freshnessOldest: "Sin cambios desde",
    },
    countryTitle:
      "{noun} en {countryIn} en un mapa — {count} en {cities} {cityUnit} | {site}",
    countryDescription:
      "{count} {noun} en {countryIn}, cartografiados en {cities} {cityUnit} y reunidos en un solo mapa. A partir de OpenStreetMap. Gratis, sin registro, funciona en el móvil.",
    countryHeading: "{noun} en {countryIn}",
    countrySummary: "{count} puntos cartografiados en {cities} {cityUnit} en {countryIn}.",
    countryCitiesHeading: "Ciudades en {countryIn}",
    allInCountry: "{noun} en {countryIn}",
    moreInCity: "Más en {city}",
    nearbyHeading: "{noun} cerca",
    cityDisclosure: "Categorías y ciudades cercanas a {city}",
    categoryDisclosure: "Lista de {noun} en {city}",
    listHeading: "{qualifier} {noun} en {city}",
    citySummary: "{count} puntos cartografiados en {categories} {unit} en {city}, {country}.",
    cityFallbackTitle: "Puntos de interés en {city} | {site}",
    cityDescription:
      "{count} puntos cartografiados en {city}: {named}{more}, en un mapa construido a partir de OpenStreetMap. Las cosas pequeñas que cuesta buscar en otro sitio.",
    cityDescriptionMore: " y {rest} categorías más",
    sheetFreshnessBefore: "Las cifras y los nombres de arriba son del extracto del",
    sheetFreshnessAfter: ". El mapa en sí está en vivo.",
    pageFreshnessBefore: "Los puntos vienen de",
    pageFreshnessLink: "OpenStreetMap",
    pageFreshnessMiddle: "y de quienes colaboran, actualizados el",
    pageFreshnessAfter:
      ". ¿Falta algo? Añádelo allí y aparecerá aquí tras la próxima actualización.",
  },

  poi: {
    stepFree: "Sin escalones",
    partlyStepFree: "Parcialmente sin escalones",
    free: "Gratis",
    fee: "De pago",
    unnamedPlace: "Lugar sin nombre",
    inPlace: "{noun}, {place}",
    onStreet: "{noun}, {street}",
    noExtraDetails: "{name} — sin más detalles",
    address: "Dirección",
    fromBuilding: "De este edificio",
    distanceMetres: "a {distance} m",
    distanceKm: "a {distance} km",
    lastChecked: "Última comprobación",
    lastEdited: "Última modificación",
    lastCheckedAndEdited: "Última comprobación y modificación",
    editInOsm: "Editar este punto en OpenStreetMap",
    noDetailsYet: "Todavía no se han mapeado detalles de este lugar.",
    photo: "Foto",
    photoNumbered: "Foto {number}",
    noise: {
      label: "Ruido del tráfico",
      quiet: "Tranquilo",
      moderate: "Moderado",
      noisy: "Ruidoso",
      modelled: "Modelado a partir de las carreteras de OpenStreetMap, no medido",
      about: "Cómo funciona",
      aboutTitle: "Ruido de tráfico modelado",
      aboutIntro:
        "Es una estimación, no una medición. Se calcula a partir de las carreteras y las vías férreas alrededor del punto en OpenStreetMap: qué tipo de vía es, a qué velocidad se circula, cuántos carriles tiene y a qué distancia está. Las carreteras en túnel quedan fuera.",
      aboutBandsHeading: "Tres niveles",
      aboutQuiet: "Tranquilo — por debajo de 55 dB. Calle residencial: se conversa sin esfuerzo.",
      aboutModerate:
        "Moderado — entre 55 y 65 dB. Calle transitada cerca: el tráfico se oye con claridad.",
      aboutNoisy: "Ruidoso — más de 65 dB. Junto a una vía principal: hay que alzar la voz.",
      aboutLimit:
        "OpenStreetMap no recoge cuánto tráfico pasa realmente por una vía. Por eso se muestran solo tres niveles aproximados y ningún número. La estimación trata además cada vía por separado, así que donde se cruzan varias transitadas tiende a quedarse corta: un sitio marcado como tranquilo puede ser más ruidoso de lo que parece.",
      aboutSource: "Carreteras y vías férreas de quienes colaboran en OpenStreetMap.",
      aboutClose: "Cerrar",
    },
    air: {
      label: "Calidad del aire",
      good: "Buena",
      fair: "Razonable",
      moderate: "Moderada",
      poor: "Mala",
      veryPoor: "Muy mala",
      extremelyPoor: "Extremadamente mala",
      unit: "µg/m³",
      nearestStation:
        "Partículas finas. La estación de medición más cercana, a {distance} km, midió {value} µg/m³ {age}.",
      nearestSensor:
        "Partículas finas. El sensor más cercano, a {distance} km, midió {value} µg/m³ {age}.",
      estimated:
        "Partículas finas, estimación para esta zona a partir de sensores cercanos.",
      ageMinutes: { one: "hace 1 min", other: "hace {count} min" },
      ageHours: { one: "hace 1 h", other: "hace {count} h" },
      about: "Cómo funciona",
      aboutTitle: "Calidad del aire cerca",
      aboutIntro:
        "La palabra de arriba es una estimación para esta zona, no una medición tomada aquí. Se calcula con los datos más recientes de partículas finas (PM2.5) de todos los sensores de la región, interpolados entre ellos: es la misma estimación con la que se colorea el mapa, de modo que la ventana y el color de debajo siempre dicen lo mismo. La línea de arriba dice a qué distancia está el sensor más cercano: cuanto más lejos, más tiene el color de suposición.",
      aboutBandsHeading: "Los seis niveles",
      aboutGood: "Buena — por debajo de 10 µg/m³.",
      aboutFair: "Razonable — de 10 a 20 µg/m³.",
      aboutModerate: "Moderada — de 20 a 25 µg/m³. Las personas sensibles pueden notarla.",
      aboutPoor: "Mala — de 25 a 50 µg/m³. Conviene acortar el ejercicio intenso al aire libre.",
      aboutVeryPoor: "Muy mala — de 50 a 75 µg/m³.",
      aboutExtremelyPoor: "Extremadamente mala — por encima de 75 µg/m³.",
      aboutLimit:
        "Las partículas finas viajan cientos de kilómetros, y por eso merece la pena mostrar el dato de la ciudad vecina. Lo que no capta es nada local: una carretera con tráfico, una estufa de leña, una tarde sin viento en un valle. Cuanto más lejos esté la estación, más se pierde de eso — y nada de ello hace que el aire de aquí sea más limpio de lo que dice la cifra.",
      aboutSource:
        "El mapa y la estimación se generan con estaciones de referencia a través de OpenAQ y con la red ciudadana Sensor.Community. La línea de arriba dice a cuál de las dos pertenece el sensor más cercano. Los niveles siguen el Índice de Calidad del Aire Europeo.",
      aboutClose: "Cerrar",
    },
    hours: {
      Mo: "lun", Tu: "mar", We: "mié", Th: "jue", Fr: "vie", Sa: "sáb", Su: "dom",
      PH: "festivos", SH: "vacaciones escolares", closed: "cerrado",
    },
    age: {
      withinMonth: "en el último mes",
      months: { one: "hace un mes", other: "hace {count} meses" },
      years: { one: "hace un año", other: "hace {count} años" },
    },
    keyLabels: {
      changing_table: "Cambiador",
      "toilets:disposal": "Tipo de baño",
      "ramp:wheelchair": "Rampa para silla de ruedas",
      building_levels: "Plantas",
      "building:levels": "Plantas",
      collection_times: "Horas de recogida",
      "socket:type2": "Tomas Type 2",
      "socket:type2_combo": "Tomas CCS",
      "socket:chademo": "Tomas CHAdeMO",
      "socket:schuko": "Tomas Schuko",
      backrest: "Respaldo",
      wikipedia: "Wikipedia",
      wikidata: "Wikidata",
    },
    values: {
      yes: "Sí",
      no: "No",
      limited: "Limitado",
      designated: "Reservado a este uso",
      customers: "Solo clientes",
      permissive: "Abierto al público",
      private: "Privado",
      unknown: "Se desconoce",
      public: "Público",
      only: "Solo",
      seasonal: "De temporada",
      permanent: "Todo el año",
      free: "Gratis",
      none: "Ninguno",
    },
    inThisBuilding: "En este edificio",
    inBuilding: "En el edificio {building}",
    buildingLastChecked: "Edificio comprobado el",
    buildingLastEdited: "Edificio modificado el",
    buildingLastCheckedAndEdited: "Edificio comprobado y modificado el",
    editBuildingInOsm: "Editar el edificio en OpenStreetMap",
  },

  translate: {
    action: "Traducir",
    pending: "Traduciendo…",
    showOriginal: "Ver el original",
    showTranslation: "Ver la traducción",
    sameLanguage: "Ya está en español",
    quota: "Límite de traducción del día alcanzado",
    failed: "La traducción no funcionó",
  },

  controls: {
    about: "Acerca de la aplicación",
    closeSearch: "Cerrar la búsqueda",
    selectCategories: "Elige las categorías que se muestran en el mapa",
    zoomInHint: "Amplía para cargar puntos nuevos",
    routeHint: "Mostrando puntos a lo largo de la ruta",
    closeRoute: "Cerrar la ruta",
    routeStart: "Tu ubicación",
    routeEnd: "Destino",
    chooseCategories: "Elegir categorías",
    clearAll: "Borrar todo",
    presetTitle: "Mostrar en el mapa: {preset}",
    showMapTools: "Mostrar las herramientas del mapa",
    hideMapTools: "Ocultar las herramientas del mapa",
    layers: {
      open: "Capas del mapa",
      title: "Capas del mapa",
      close: "Cerrar",
      mapType: "Tipo de mapa",
      basemapDefault: "Predeterminado",
      mapDetails: "Detalles del mapa",
      trafficNoise: "Ruido del tráfico",
      airQuality: "Calidad del aire",
      noCoverage: "Sin cobertura en esta zona",
    },
    myLocation: "Centrar el mapa en tu ubicación",
    share: "Compartir esta vista",
    sharePoi: "Compartir este punto",
    toggleSearch: "Mostrar u ocultar la barra de búsqueda",
    directions: "Cómo llegar",
    language: "Idioma",
    searchPlaceholder: "Buscar un lugar",
    routeHeading: "Buscar puntos a lo largo de una ruta",
    routeSubmit: "Calcular la ruta",
    routeRadius: "Radio de búsqueda",
    routeReset: "Borrar la ruta",
    routeActive: "Puntos mostrados entre {start} y {end}",
    routeYourLocation: "tu ubicación",
    typeLocation: "Escribe un lugar",
    dragDownToClose: "Arrastra hacia abajo para cerrar",
    dragUpForMore: "Arrastra hacia arriba para ver más",
    loading: "Cargando…",
    loadingServer: "{server}/{total}",
    loadingFallback:
      "Nuestro servidor no responde, así que la búsqueda pasa por los servidores públicos",
    gpsWaiting: "Esperando al GPS…",
    gpsWaitingHint:
      "Buscando la señal de los satélites. El punto se vuelve azul en cuanto el dispositivo sabe dónde está",
  },

  notices: {
    locationDenied:
      "La ubicación está bloqueada para este sitio. Actívala en los ajustes del navegador y vuelve a tocar el botón.",
    locationUnavailable: "No se pudo encontrar tu ubicación. Inténtalo de nuevo al aire libre.",
    fetchFailed: "No se pudieron cargar los puntos desde Overpass. Inténtalo de nuevo.",
    linkCopied:
      "Enlace a esta vista del mapa copiado al portapapeles",
    poiLinkCopied:
      "Enlace a este punto copiado al portapapeles",
    poiNotFound: "Ese punto ya no está en el mapa.",
    copyFailed: "No se pudo copiar el enlace al portapapeles.",
    shareRouteMissing: "No se encontraron las coordenadas de origen o de destino.",
    routeFailed: "No se pudo calcular la ruta: ",
    fallbackTitle: "Puntos de interés",
    fallbackSubtitle: "Encuentra los lugares útiles a tu alrededor",
  },
};

export const es: LocaleDeck = { categories: esCategories, ui };
