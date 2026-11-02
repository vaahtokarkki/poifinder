/**
 * The French deck: app chrome plus nouns.
 *
 * French is the first language added on the traveller finding rather than on a
 * home market. Ask Google for "toilettes publiques" and the first city it
 * offers is Berlin, ahead of any French one; "fontaine à eau potable"
 * completes to Paris, Rome and Toulouse in the same breath. So this deck
 * serves two trees — thirteen French-speaking cities in depth, and the tier-1
 * European cities in the three categories French searches for abroad.
 *
 * The page prose stays English underneath. `categoryCopy` falls back field by
 * field, so a French page reads French in every title, heading, link and chip
 * and English in the paragraphs behind the disclosure. That is the state
 * Finnish shipped in and it is a deliberate stop, not an unfinished one: the
 * nouns are what a query matches and what a reader scans.
 *
 * French does not inflect place names, so `{city}` takes the bare form and the
 * relation goes in the preposition — "à Berlin", "à Paris". Templates that
 * need it use `{city}` and never `{cityIn}`. The one trap is the contraction
 * before a vowel or a masculine country name, which is why no template here
 * puts a determiner in front of a slot.
 *
 * NOT YET REVIEWED BY A NATIVE SPEAKER, and it should not ship a prose deck
 * without one.
 */
import { frCategories } from "./fr.categories";
import type { LocaleDeck } from "./types";

const ui: NonNullable<LocaleDeck["ui"]> = {
  categoryNames: {
    toilets: "Toilettes",
    "drinking-water": "Eau potable",
    playgrounds: "Aires de jeux",
    parking: "Parking",
    "charging-stations": "Bornes de recharge",
    "gas-stations": "Stations-service",
    "ice-cream": "Glaces",
    "dog-parks": "Parc à chiens",
    "picnic-spots": "Pique-nique",
    viewpoints: "Points de vue",
    beaches: "Plages et baignade",
    atms: "Distributeur",
    "post-boxes": "Boîtes aux lettres",
    recycling: "Déchetteries",
    "luggage-storage": "Consigne à bagages",
    libraries: "Bibliothèques",
    "outdoor-gyms": "Fitness en plein air",
    "camp-sites": "Campings",
    shelters: "Abris",
    "rest-areas": "Aires de repos",
    "dump-stations": "Aires de vidange",
    "post-offices": "Bureaux de poste",
    showers: "Douches",
    fireplaces: "Barbecue",
    "bicycle-repair": "Réparation de vélos",
    benches: "Bancs",
    "trash-bins": "Poubelles",
  },

  groups: {
    featured: "En vedette",
    essentials: "L'essentiel",
    car: "Voiture",
    food: "Manger",
    nature: "Nature",
  },

  presets: {
    family: "Famille",
    "road-trip": "Road trip",
    camping: "Camping",
    "van-life": "Van",
    outdoors: "Plein air",
    "dog-walk": "Promenade du chien",
    errands: "Courses",
  },

  sheet: {
    summary:
      "Wayside cartographie les petites choses difficiles à trouver quand on est dehors : toilettes, aires de jeux, eau potable, parkings et bien d'autres. Choisis une sélection toute faite ou tes propres catégories, et cherche n'importe où sur la carte.",
    howItWorksHeading: "Comment ça marche",
    steps: [
      {
        title: "Choisis ce qu'il te faut",
        text: "Prends une sélection toute faite comme Famille ou Road trip, ou choisis les catégories toi-même.",
      },
      {
        title: "Déplace la carte",
        text: "Fais glisser ou zoome où tu veux : les points du nouveau cadrage se chargent d'eux-mêmes dès que la carte s'arrête.",
      },
      {
        title: "Ouvre un point",
        text: "Touche un marqueur pour les détails, les horaires quand ils sont connus, et l'itinéraire.",
      },
    ],
    presetsHeading: "Sélections",
    presetsNote: "Rien qui convienne ? Le sélecteur propose chaque catégorie séparément.",
    goodToKnowHeading: "Bon à savoir",
    tips: [
      "Cherche une ville ou une adresse avec le bouton de recherche.",
      "Suis un itinéraire : indique un départ et une arrivée pour voir les points le long du trajet.",
      "Partage le cadrage actuel et ses catégories avec le bouton de partage.",
    ],
    aboutHeading: "À propos de Wayside",
    aboutDataBefore: "Chaque point de cette carte vient du projet",
    aboutDataLink: "OpenStreetMap",
    aboutDataAfter:
      ", la carte libre du monde que des bénévoles construisent et tiennent à jour, un peu comme Wikipédia. Wayside affiche les points tels qu'ils y sont cartographiés, sans rien y ajouter.",
    aboutFixBefore:
      "Il manque quelque chose ou une info est fausse ? La correction se fait dans OpenStreetMap, où tout le monde peut",
    aboutFixLink: "ajouter ou corriger un lieu",
    aboutFixAfter: ". Elle apparaîtra ici après la prochaine mise à jour.",
    aboutLayers:
      "La couche bruit est modélisée à partir des routes et voies ferrées d'OpenStreetMap. La couche qualité de l'air interpole les mesures des stations officielles, via OpenAQ, et celles des capteurs bénévoles de Sensor.Community.",
    aboutIndependent:
      "Wayside est un projet open source indépendant, qui n'est ni géré par la Fondation OpenStreetMap ni affilié à celle-ci. Il est gratuit, sans publicité, sans compte et sans cookies de suivi.",
    aboutContact: "Contact :",
    creditsSourceBefore: "Données cartographiques ©",
    creditsSourceLink: "les contributeurs d'OpenStreetMap",
    creditsSourceAfter: ", disponibles sous licence Open Database License.",
    creditsCodeBefore: "Wayside est open source :",
    creditsCodeLink: "le code est sur GitHub",
    creditsCodeAfter: ".",
  },

  page: {
    homeTitle: "Trouve les petites choses, partout",
    homeMetaTitle: "Wayside — toilettes publiques, eau potable et aires de jeux sur une carte",
    homeMetaDescription:
      "Trouve les petits points d'intérêt difficiles à chercher ailleurs : toilettes " +
      "publiques, eau potable, aires de jeux, boîtes aux lettres et 16 autres catégories, " +
      "partout dans le monde. Gratuit, sans inscription, basé sur OpenStreetMap.",
    citiesMetaTitle: "Villes sur {site} — {count} cartes de villes",
    citiesMetaDescription:
      "Chaque ville qui a sa propre carte sur {site} : {count} {cityUnit} dans {countries} " +
      "{countryUnit}, chacune avec toilettes publiques, eau potable, aires de jeux et 17 " +
      "autres catégories issues d'OpenStreetMap. Gratuit et sans inscription.",
    browseCitiesBefore: "Parcourir",
    browseCitiesAfter: "qui ont leur propre page",
    citiesTitle: "Villes sur Wayside",
    cityUnit: { one: "ville", other: "villes" },
    countryUnit: { one: "pays", other: "pays" },
    citiesSummaryIn: "dans",
    citiesSummaryAfter:
      "ont leur propre page, qui liste ce qui y est cartographié : toilettes publiques, eau potable, aires de jeux et 17 autres catégories. Ailleurs la carte fonctionne pareil, il n'y a simplement pas encore de page.",
    cityTitle: "Points d'intérêt à {city}",
    cityCategoriesHeading: "Catégories à {city}",
    categoryUnit: { one: "catégorie", other: "catégories" },
    citySummaryAfter:
      "Ce sont les petits équipements qu'on ne trouve nulle part ailleurs. Choisis-en un pour le voir sur la carte.",
    mapped: "cartographiés",
    namedHeading: "Nommés",
    individualHeading: "Individuels",
    showingSome: "{listed} sur {total} que les données distinguent.",
    mapHasAll: "La carte les a tous les {count}",
    includingUnplaced:
      ", y compris les {unlisted} qui ne portent ni un nom ni un bâtiment ou un parc pour les situer.",
    questionsHeading: "Questions",
    allPointsIn: "Tous les points d'intérêt à {city}",
    allCities: "Toutes les villes sur Wayside",
    nearbyCities: "Villes à proximité",
    viewInThisLanguage: "Cette page en français",
    categoryTitle: "{noun} à {city} — {count} sur la carte | {site}",
    categoryDescription:
      "{count} {noun} à {city} sur une seule carte, avec horaires, tarifs et accessibilité quand OpenStreetMap les connaît. Gratuit, sans inscription, fonctionne sur téléphone.",
    categoryHeading: "{noun} à {city}",
    summaryMapped: {
      one: "{city} compte {count} {noun} sur la carte.",
      other: "{city} compte {count} {noun} sur la carte.",
    },
    summaryFeeBoth: "Accès gratuit pour {free}, payant pour {paid}.",
    summaryFeeFree: "Accès gratuit pour {free}.",
    summaryStepFree: "Accès de plain-pied pour {stepFree}.",
    summaryListed: {
      one: "La liste ci-dessous en présente {listed} : {examples}.",
      other: "La liste ci-dessous en présente {listed}, dont {examples}.",
    },
    landmarksHeading: "{noun} près des sites : {sights}",
    landmarkWithin: "{count} à moins de {radius} m",
    landmarkNoneWithin: "rien à moins de {radius} m",
    landmarkClosest: "le plus proche à {distance} m {direction}",
    landmarkDirections: {
      n: "au nord",
      ne: "au nord-est",
      e: "à l'est",
      se: "au sud-est",
      s: "au sud",
      sw: "au sud-ouest",
      w: "à l'ouest",
      nw: "au nord-ouest",
    },
    landmarksNote:
      "Distances à vol d'oiseau depuis le centre de chaque site. La distance ouvre le point sur la carte.",
    categoryDescriptionNear:
      "{count} {noun} à {city} sur une carte, et les plus proches de {sights}. Gratuit, sans inscription.",
    insights: {
      ofTotal: "{part} sur {whole}",
      districtsHeading: "{noun} par quartier à {city}",
      districtCount: { one: "{count} point", other: "{count} points" },
      districtsCovered: "Un à moins de {radius} m du centre",
      districtsFarthest: "Les plus éloignés",
      districtsNote: "Réparti selon le centre de quartier le plus proche, d'après Wikidata.",
      hoursHeading: "Horaires à {city}",
      hoursTagged: "Horaires indiqués",
      hoursAllDay: "Ouverts 24 h/24",
      hoursMedianClose: "Moitié fermée à",
      hoursSunday: "Ouverts le dimanche",
      detailsHeading: "{noun} à {city} : bon à savoir",
      detailsOperators: "Gestionnaire",
      detailsPrice: "Prix",
      detailsChangingTable: "Table à langer",
      detailsCustomersOnly: "Réservés aux clients",
      detailsBottle: "Remplir une gourde",
      detailsSeasonal: "Saisonniers",
      detailsDisused: "Hors service",
      freshnessHeading: "Fraîcheur de la carte à {city}",
      freshnessRecent: "Modifiés ou vérifiés depuis {since}",
      freshnessChecked: "Vérifiés sur place depuis {since}",
      freshnessMedian: "Dernière modification médiane",
      freshnessOldest: "Inchangé depuis",
    },
    countryTitle:
      "{noun} {countryIn} sur une carte — {count} dans {cities} {cityUnit} | {site}",
    countryDescription:
      "{count} {noun} {countryIn}, cartographiés dans {cities} {cityUnit} et réunis sur une seule carte. À partir d'OpenStreetMap. Gratuit, sans inscription, fonctionne sur téléphone.",
    countryHeading: "{noun} {countryIn}",
    countrySummary: "{count} points cartographiés dans {cities} {cityUnit} {countryIn}.",
    countryCitiesHeading: "Villes {countryIn}",
    allInCountry: "{noun} {countryIn}",
    moreInCity: "Plus à {city}",
    nearbyHeading: "{noun} à proximité",
    cityDisclosure: "Catégories et villes proches de {city}",
    categoryDisclosure: "Liste des {noun} à {city}",
    listHeading: "{qualifier} {noun} à {city}",
    citySummary: "{count} points cartographiés dans {categories} {unit} à {city}, {country}.",
    cityFallbackTitle: "Points d'intérêt à {city} | {site}",
    cityDescription:
      "{count} points cartographiés à {city} : {named}{more}, sur une carte construite à partir d'OpenStreetMap. Les petites choses difficiles à chercher ailleurs.",
    cityDescriptionMore: " et {rest} autres catégories",
    sheetFreshnessBefore: "Les nombres et les noms ci-dessus viennent de l'extrait du",
    sheetFreshnessAfter: ". La carte elle-même est en direct.",
    pageFreshnessBefore: "Les points viennent d'",
    pageFreshnessLink: "OpenStreetMap",
    pageFreshnessMiddle: "et de ses contributeurs, mis à jour le",
    pageFreshnessAfter:
      ". Il manque quelque chose ? Ajoute-le là-bas et il apparaîtra ici après la prochaine mise à jour.",
  },

  poi: {
    stepFree: "Accessible de plain-pied",
    partlyStepFree: "Partiellement accessible",
    free: "Gratuit",
    fee: "Payant",
    unnamedPlace: "Lieu sans nom",
    inPlace: "{noun}, {place}",
    onStreet: "{noun}, {street}",
    noExtraDetails: "{name} — pas d'autres détails",
    address: "Adresse",
    fromBuilding: "De ce bâtiment",
    distanceMetres: "à {distance} m",
    distanceKm: "à {distance} km",
    lastChecked: "Dernière vérification",
    lastEdited: "Dernière modification",
    lastCheckedAndEdited: "Dernière vérification et modification",
    editInOsm: "Modifier ce point sur OpenStreetMap",
    noDetailsYet: "Aucun détail n'a encore été cartographié pour ce lieu.",
    photo: "Photo",
    photoNumbered: "Photo {number}",
    noise: {
      label: "Bruit de la circulation",
      quiet: "Calme",
      moderate: "Modéré",
      noisy: "Bruyant",
      modelled: "Modélisé à partir des routes d'OpenStreetMap, pas mesuré",
      about: "Comment ça marche",
      aboutTitle: "Bruit routier modélisé",
      aboutIntro:
        "C'est une estimation, pas une mesure. Elle se calcule à partir des routes et des voies ferrées autour du point dans OpenStreetMap : le type de route, la vitesse pratiquée, le nombre de voies et la distance. Les routes en tunnel sont exclues.",
      aboutBandsHeading: "Trois niveaux",
      aboutQuiet: "Calme — moins de 55 dB. Rue résidentielle : on converse sans effort.",
      aboutModerate:
        "Modéré — 55 à 65 dB. Rue passante à proximité : la circulation s'entend nettement.",
      aboutNoisy: "Bruyant — plus de 65 dB. Le long d'un grand axe : il faut hausser la voix.",
      aboutLimit:
        "OpenStreetMap ne dit pas quel trafic passe réellement sur une route. C'est pourquoi on n'affiche que trois niveaux approximatifs et aucun chiffre. L'estimation traite en plus chaque route séparément : là où plusieurs axes se croisent elle sous-estime plutôt, et un endroit marqué calme peut être plus bruyant qu'il n'y paraît.",
      aboutSource: "Routes et voies ferrées par les contributeurs d'OpenStreetMap.",
      aboutClose: "Fermer",
    },
    air: {
      label: "Qualité de l'air",
      good: "Bonne",
      fair: "Moyenne",
      moderate: "Dégradée",
      poor: "Mauvaise",
      veryPoor: "Très mauvaise",
      extremelyPoor: "Extrêmement mauvaise",
      unit: "µg/m³",
      nearestStation:
        "Particules fines. La station de mesure la plus proche, à {distance} km, a relevé {value} µg/m³ {age}.",
      nearestSensor:
        "Particules fines. Le capteur le plus proche, à {distance} km, a relevé {value} µg/m³ {age}.",
      estimated:
        "Particules fines, estimation pour cette zone à partir des capteurs proches.",
      ageMinutes: { one: "il y a 1 min", other: "il y a {count} min" },
      ageHours: { one: "il y a 1 h", other: "il y a {count} h" },
      about: "Comment ça marche",
      aboutTitle: "Qualité de l'air à proximité",
      aboutIntro:
        "Le mot ci-dessus est une estimation pour cette zone, pas une mesure prise ici. Elle est calculée à partir des relevés de particules fines (PM2.5) les plus récents de tous les capteurs de la région, interpolés entre eux : c'est l'estimation qui colore la carte, si bien que la fenêtre et la couleur en dessous disent toujours la même chose. La ligne ci-dessus indique la distance du capteur le plus proche : plus il est loin, plus la couleur relève de la supposition.",
      aboutBandsHeading: "Les six niveaux",
      aboutGood: "Bonne — moins de 10 µg/m³.",
      aboutFair: "Moyenne — de 10 à 20 µg/m³.",
      aboutModerate: "Dégradée — de 20 à 25 µg/m³. Les personnes sensibles peuvent la ressentir.",
      aboutPoor: "Mauvaise — de 25 à 50 µg/m³. Mieux vaut écourter le sport intense en plein air.",
      aboutVeryPoor: "Très mauvaise — de 50 à 75 µg/m³.",
      aboutExtremelyPoor: "Extrêmement mauvaise — au-dessus de 75 µg/m³.",
      aboutLimit:
        "Les particules fines se déplacent sur des centaines de kilomètres, et c'est précisément pour cela qu'un relevé de la ville voisine vaut la peine d'être montré. Ce qu'il ne capte pas, c'est tout ce qui est local : une route passante, un feu de bois, un soir sans vent dans une vallée. Plus la station est loin, plus il en manque — et rien de tout cela ne rend l'air d'ici plus propre que ce que dit le chiffre.",
      aboutSource:
        "La carte et l'estimation sont établies à partir de stations de référence via OpenAQ et du réseau citoyen Sensor.Community. La ligne ci-dessus indique auquel des deux appartient le capteur le plus proche. Les niveaux suivent l'indice européen de qualité de l'air.",
      aboutClose: "Fermer",
    },
    hours: {
      Mo: "lun", Tu: "mar", We: "mer", Th: "jeu", Fr: "ven", Sa: "sam", Su: "dim",
      PH: "jours fériés", SH: "vacances scolaires", closed: "fermé",
    },
    age: {
      withinMonth: "au cours du dernier mois",
      months: { one: "il y a un mois", other: "il y a {count} mois" },
      years: { one: "il y a un an", other: "il y a {count} ans" },
    },
    keyLabels: {
      changing_table: "Table à langer",
      "toilets:disposal": "Type de toilettes",
      "ramp:wheelchair": "Rampe pour fauteuil roulant",
      building_levels: "Étages",
      "building:levels": "Étages",
      collection_times: "Heures de levée",
      "socket:type2": "Prises Type 2",
      "socket:type2_combo": "Prises CCS",
      "socket:chademo": "Prises CHAdeMO",
      "socket:schuko": "Prises Schuko",
      backrest: "Dossier",
      wikipedia: "Wikipédia",
      wikidata: "Wikidata",
    },
    values: {
      yes: "Oui",
      no: "Non",
      limited: "Limité",
      designated: "Réservé à cet usage",
      customers: "Clients uniquement",
      permissive: "Ouvert au public",
      private: "Privé",
      unknown: "Inconnu",
      public: "Public",
      only: "Seulement",
      seasonal: "Saisonnier",
      permanent: "Toute l'année",
      free: "Gratuit",
      none: "Aucun",
    },
    inThisBuilding: "Dans ce bâtiment",
    inBuilding: "Dans le bâtiment {building}",
    buildingLastChecked: "Bâtiment vérifié le",
    buildingLastEdited: "Bâtiment modifié le",
    buildingLastCheckedAndEdited: "Bâtiment vérifié et modifié le",
    editBuildingInOsm: "Modifier le bâtiment sur OpenStreetMap",
  },

  translate: {
    action: "Traduire",
    pending: "Traduction…",
    showOriginal: "Voir l'original",
    showTranslation: "Voir la traduction",
    sameLanguage: "Déjà en français",
    quota: "Limite de traduction du jour atteinte",
    failed: "La traduction a échoué",
  },

  controls: {
    about: "À propos de l'application",
    closeSearch: "Fermer la recherche",
    selectCategories: "Choisir les catégories affichées sur la carte",
    zoomInHint: "Zoome pour charger de nouveaux points",
    routeHint: "Points le long de l'itinéraire",
    closeRoute: "Fermer l'itinéraire",
    routeStart: "Ta position",
    routeEnd: "Destination",
    chooseCategories: "Choisir les catégories",
    clearAll: "Tout effacer",
    presetTitle: "Afficher sur la carte : {preset}",
    showMapTools: "Afficher les outils de carte",
    hideMapTools: "Masquer les outils de carte",
    layers: {
      open: "Couches de la carte",
      title: "Couches de la carte",
      close: "Fermer",
      mapType: "Type de carte",
      basemapDefault: "Par défaut",
      mapDetails: "Détails de la carte",
      trafficNoise: "Bruit de la circulation",
      airQuality: "Qualité de l'air",
      noCoverage: "Pas de couverture dans cette zone",
    },
    myLocation: "Centrer la carte sur ta position",
    share: "Partager cette vue",
    sharePoi: "Partager ce point",
    toggleSearch: "Afficher ou masquer la barre de recherche",
    directions: "Itinéraire",
    language: "Langue",
    searchPlaceholder: "Chercher un lieu",
    routeHeading: "Chercher des points le long d'un itinéraire",
    routeSubmit: "Calculer l'itinéraire",
    routeRadius: "Rayon de recherche",
    routeReset: "Effacer l'itinéraire",
    routeActive: "Points affichés entre {start} et {end}",
    routeYourLocation: "ta position",
    typeLocation: "Saisis un lieu",
    dragDownToClose: "Fais glisser vers le bas pour fermer",
    dragUpForMore: "Fais glisser vers le haut pour en voir plus",
    loading: "Chargement…",
    loadingServer: "{server}/{total}",
    loadingFallback:
      "Notre serveur ne répond pas, la recherche passe donc par les serveurs publics",
    gpsWaiting: "En attente du GPS…",
    gpsWaitingHint:
      "Recherche du signal satellite. Le point devient bleu dès que l'appareil connaît sa position",
  },

  notices: {
    locationDenied:
      "La localisation est bloquée pour ce site. Active-la dans les réglages du navigateur, puis appuie de nouveau sur le bouton.",
    locationUnavailable: "Impossible de trouver ta position. Réessaie dehors, à ciel ouvert.",
    fetchFailed: "Le chargement des points depuis Overpass a échoué. Réessaie.",
    linkCopied:
      "Lien vers cette vue de la carte copié dans le presse-papiers",
    poiLinkCopied:
      "Lien vers ce point copié dans le presse-papiers",
    poiNotFound: "Ce point n'est plus sur la carte.",
    copyFailed: "Impossible de copier le lien dans le presse-papiers.",
    shareRouteMissing: "Coordonnées de départ ou d'arrivée introuvables.",
    routeFailed: "Le calcul de l'itinéraire a échoué : ",
    fallbackTitle: "Points d'intérêt",
    fallbackSubtitle: "Trouve les lieux utiles autour de toi",
  },
};

export const fr: LocaleDeck = { categories: frCategories, ui };
