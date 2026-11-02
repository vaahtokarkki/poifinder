/**
 * The Finnish deck: app chrome only.
 *
 * The chrome. The category nouns are in fi.categories.ts and the prose in
 * fi.prose.ts, split because they were written at different times and are
 * reviewed as different jobs.
 *
 * Finnish has a URL tree now — /fi/helsinki/toilets and the other three
 * Finnish cities — which is why the prose had to exist: an indexed page that
 * declares lang="fi" and then reads English is a page whose markup contradicts
 * itself, and hreflang would be asserting it as the Finnish alternate.
 *
 * Finnish is here as much to stress the machinery as to serve Finnish readers.
 * It is the language in this project that breaks a naive `{city}` placeholder:
 * "in Helsinki" is "Helsingissä", an inflected form of the name rather than a
 * preposition in front of it. Nothing in `ui` interpolates a city today, and
 * `page.cityTitle` and `page.allPointsIn` are the two that would — they are
 * left in English here rather than written as something a Finnish speaker
 * would not say. When a Finnish `categories` deck is written, that is the
 * problem to solve first, and it will need case forms on the city rather than
 * a second copy of the sentence.
 */
import { fiCategories } from "./fi.categories";
import { fiCommonFaq } from "./fi.prose";
import type { LocaleDeck } from "./types";

const ui: NonNullable<LocaleDeck["ui"]> = {
  categoryNames: {
    toilets: "Vessat",
    "drinking-water": "Juomavesi",
    playgrounds: "Leikkipuistot",
    parking: "Pysäköinti",
    "charging-stations": "Latauspisteet",
    "gas-stations": "Huoltoasemat",
    "ice-cream": "Jäätelö",
    "dog-parks": "Koirapuisto",
    "picnic-spots": "Eväspaikat",
    viewpoints: "Näköalapaikat",
    beaches: "Rannat ja uinti",
    atms: "Pankkiautomaatti",
    "post-boxes": "Postilaatikot",
    recycling: "Kierrätys",
    "luggage-storage": "Matkatavarasäilytys",
    libraries: "Kirjastot",
    "outdoor-gyms": "Ulkokuntosalit",
    "camp-sites": "Leirintäalueet",
    shelters: "Laavut ja majat",
    "rest-areas": "Levähdysalueet",
    "dump-stations": "Jätevesipisteet",
    "post-offices": "Postit",
    showers: "Suihkut",
    fireplaces: "Nuotiopaikat",
    "bicycle-repair": "Pyöränhuolto",
    benches: "Penkit",
    "trash-bins": "Roskikset",
  },

  groups: {
    featured: "Suosituimmat",
    essentials: "Perusasiat",
    car: "Auto",
    food: "Ruoka",
    nature: "Luonto",
  },

  presets: {
    family: "Perhe",
    "road-trip": "Automatka",
    camping: "Retkeily",
    "van-life": "Matkailuauto",
    outdoors: "Ulkoilu",
    "dog-walk": "Koiralenkki",
    errands: "Asiointi",
  },

  sheet: {
    summary:
      "Wayside kartoittaa ne pienet asiat, joita on vaikea löytää liikkeellä ollessa: vessat, leikkipuistot, vesipisteet, pysäköinti ja muut. Valitse valmis kokoelma tai omat kategoriasi, ja hae mistä tahansa kartan kohdasta.",
    howItWorksHeading: "Näin se toimii",
    steps: [
      {
        title: "Valitse mitä tarvitset",
        text: "Käytä valmista kokoelmaa kuten Perhe tai Automatka, tai valitse kategoriat itse.",
      },
      {
        title: "Liikuta karttaa",
        text: "Siirrä tai zoomaa minne tahansa, ja uuden näkymän pisteet latautuvat itsestään heti kun kartta pysähtyy.",
      },
      {
        title: "Avaa piste",
        text: "Napauta merkkiä nähdäksesi tiedot, aukioloajat kun ne tiedetään, ja reittiohjeet.",
      },
    ],
    presetsHeading: "Kokoelmat",
    presetsNote: "Eikö sopivaa löytynyt? Valitsimesta saa jokaisen kategorian erikseen.",
    goodToKnowHeading: "Hyvä tietää",
    tips: [
      "Hae kaupunkia tai osoitetta hakupainikkeella.",
      "Seuraa reittiä: aseta lähtö- ja määränpää nähdäksesi matkan varrella olevat pisteet.",
      "Jaa nykyinen näkymä kategorioineen jakopainikkeella.",
    ],
    aboutHeading: "Tietoa Waysidesta",
    aboutDataBefore: "Kaikki kartan pisteet ovat peräisin",
    aboutDataLink: "OpenStreetMapista",
    aboutDataAfter:
      ", vapaasta maailmankartasta, jota vapaaehtoiset rakentavat ja pitävät ajan tasalla vähän kuin Wikipediaa. Wayside näyttää pisteet sellaisina kuin ne on sinne kartoitettu eikä lisää niihin mitään omaa.",
    aboutFixBefore: "Puuttuuko jotain tai onko jokin väärin? Korjaus tehdään OpenStreetMapiin, jossa kuka tahansa voi",
    aboutFixLink: "lisätä tai korjata paikan",
    aboutFixAfter: ". Muutos näkyy täälläkin seuraavan päivityksen jälkeen.",
    aboutLayers:
      "Melutaso on mallinnettu OpenStreetMapin teistä ja rautateistä. Ilmanlaatutaso interpoloi virallisten mittausasemien lukemia OpenAQ:n kautta sekä Sensor.Communityn vapaaehtoisten antureiden lukemia.",
    aboutIndependent:
      "Wayside on itsenäinen avoimen lähdekoodin projekti. OpenStreetMap Foundation ei ylläpidä sitä, eikä se ole sidoksissa säätiöön. Käyttö on maksutonta, eikä siinä ole mainoksia, käyttäjätilejä tai seurantaevästeitä.",
    aboutContact: "Yhteystiedot:",
    creditsSourceBefore: "Karttatiedot ©",
    creditsSourceLink: "OpenStreetMapin tekijät",
    creditsSourceAfter: ", Open Database License -lisenssillä.",
    creditsCodeBefore: "Wayside on avointa lähdekoodia:",
    creditsCodeLink: "koodi on GitHubissa",
    creditsCodeAfter: ".",
  },

  /**
   * Finnish, now that City carries case forms.
   *
   * This section was English while `{city}` could only produce "Helsinki", and
   * Finnish does not say "in Helsinki" — it says "Helsingissä", putting the
   * relation on the noun rather than in a preposition. Templates that mean
   * "in this city" therefore ask for `{cityIn}` and the deck gets the
   * inflected form; templates that name a city on its own still ask for
   * `{city}`. See CityName in seo/cities.ts.
   *
   * The categories deck is still English, so a category page reads Finnish
   * around English paragraphs until that is written.
   */
  page: {
    homeTitle: "Löydä pienet asiat, missä tahansa",
    homeMetaTitle: "Wayside — vessat, vesipisteet ja leikkipuistot kartalla",
    homeMetaDescription:
      "Löydä ne pienet kohteet, joita on vaikea etsiä muualta: yleiset vessat, " +
      "vesipisteet, leikkipuistot, postilaatikot ja 16 muuta kategoriaa, missä päin " +
      "maailmaa tahansa. Ilmainen, ei rekisteröitymistä, pohjana OpenStreetMap.",
    citiesMetaTitle: "Kaupungit {site}ssa — {count} kaupunkikarttaa",
    citiesMetaDescription:
      "Jokainen kaupunki, jolla on oma karttansa {site}ssa: {count} {cityUnit} {countries} " +
      "{countryUnit}, kussakin yleiset vessat, vesipisteet, leikkipuistot ja 17 muuta " +
      "kategoriaa OpenStreetMapista. Ilmainen, ei rekisteröitymistä.",
    browseCitiesBefore: "Selaa",
    browseCitiesAfter: "joilla on oma sivunsa",
    citiesTitle: "Kaupungit Waysidessa",
    cityUnit: { one: "kaupunki", other: "kaupunkia" },
    countryUnit: { one: "maassa", other: "maassa" },
    citiesSummaryIn: "",
    citiesSummaryAfter:
      "on oma sivunsa, jolla näkyy mitä alueelta on kartoitettu: yleiset käymälät, vesipisteet, leikkipuistot ja 17 muuta kategoriaa. Muualla kartta toimii aivan samoin, sivua siitä ei vain vielä ole.",
    cityTitle: "Kohteet {cityIn}",
    cityCategoriesHeading: "Kategoriat {cityIn}",
    categoryUnit: { one: "kategoria", other: "kategoriaa" },
    citySummaryAfter:
      "Nämä ovat niitä pieniä asioita, joita on vaikea etsiä mistään muualta. Valitse yksi nähdäksesi sen kartalla.",
    mapped: "kartoitettu",
    namedHeading: "Nimetyt",
    individualHeading: "Yksittäiset",
    showingSome: "Näytetään {listed} / {total} erotettavissa olevasta.",
    mapHasAll: "Kartalla ovat kaikki {count}",
    includingUnplaced:
      ", mukaan lukien ne {unlisted}, joilla ei ole nimeä eikä rakennusta tai puistoa, joka sijoittaisi ne.",
    questionsHeading: "Kysymykset",
    allPointsIn: "Kaikki kohteet {cityIn}",
    allCities: "Kaikki kaupungit Waysidessa",
    nearbyCities: "Lähikaupungit",
    viewInThisLanguage: "Tämä sivu suomeksi",
    categoryTitle: "{noun} {cityIn} — {count} kartalla | {site}",
    categoryDescription:
      "{noun} {cityIn}: {count} kartalla, aukioloaikoineen, maksuineen ja esteettömyystietoineen sikäli kuin OpenStreetMap ne tuntee. Maksuton, ilman kirjautumista, toimii puhelimella.",
    categoryHeading: "{noun} {cityIn}",
    summaryMapped: {
      one: "{cityIn} on kartalla yksi kohde.",
      other: "{cityIn} on kartalla {count} kohdetta.",
    },
    // Label form for the tags: an adjective after a number would need its
    // case to follow the number ("1 maksuttomaksi", "12 maksuttomiksi")
    summaryFeeBoth: "Maksuttomia: {free}, maksullisia: {paid}.",
    summaryFeeFree: "Maksuttomia: {free}.",
    summaryStepFree: "Esteettömiä: {stepFree}.",
    summaryListed: {
      one: "Alla on listattu niistä yksi: {examples}.",
      other: "Alla on listattu niistä {listed}, muun muassa {examples}.",
    },
    landmarksHeading: "{noun} nähtävyyksien lähellä: {sights}",
    landmarkWithin: "{count} alle {radius} metrin päässä",
    landmarkNoneWithin: "ei yhtään alle {radius} metrin päässä",
    landmarkClosest: "lähin {distance} m {direction}",
    landmarkDirections: {
      n: "pohjoiseen",
      ne: "koilliseen",
      e: "itään",
      se: "kaakkoon",
      s: "etelään",
      sw: "lounaaseen",
      w: "länteen",
      nw: "luoteeseen",
    },
    landmarksNote:
      "Etäisyydet linnuntietä kunkin nähtävyyden keskeltä. Etäisyys avaa kohteen kartalla.",
    categoryDescriptionNear:
      "{noun} {cityIn}: {count} kartalla, myös nähtävyyksien lähellä: {sights}. Maksuton, ilman kirjautumista.",
    insights: {
      ofTotal: "{part} / {whole}",
      districtsHeading: "{noun} kaupunginosittain {cityIn}",
      districtCount: "{count} kpl",
      districtsCovered: "Lähin alle {radius} m keskeltä",
      districtsFarthest: "Pisin matka lähimpään",
      districtsNote: "Jaettu lähimmän kaupunginosan keskipisteen mukaan, Wikidatasta.",
      hoursHeading: "Aukioloajat {cityIn}",
      hoursTagged: "Aukioloaika merkitty",
      hoursAllDay: "Auki aina",
      hoursMedianClose: "Puolet kiinni kello",
      hoursSunday: "Auki sunnuntaisin",
      detailsHeading: "{noun} {cityIn}: hyvä tietää",
      detailsOperators: "Ylläpitäjä",
      detailsPrice: "Hinta",
      detailsChangingTable: "Hoitopöytä",
      detailsCustomersOnly: "Vain asiakkaille",
      detailsBottle: "Pullon täyttö",
      detailsSeasonal: "Vain osan vuotta",
      detailsDisused: "Pois käytöstä",
      freshnessHeading: "Kartan ajantasaisuus {cityIn}",
      freshnessRecent: "Muokattu tai tarkistettu {since} alkaen",
      freshnessChecked: "Paikan päällä tarkistettu {since} alkaen",
      freshnessMedian: "Viimeisen muokkauksen mediaani",
      freshnessOldest: "Ennallaan vuodesta",
    },
    countryTitle: "{noun} {countryIn} kartalla — {count} kohdetta {cities} kaupungissa | {site}",
    countryDescription:
      "{noun} {countryIn}: {count} kohdetta {cities} kaupungissa, kaikki yhdellä kartalla OpenStreetMapin pohjalta. Maksuton, ilman kirjautumista, toimii puhelimella.",
    countryHeading: "{noun} {countryIn}",
    countrySummary: "{countryIn} on kartoitettu {count} kohdetta {cities} kaupungissa.",
    countryCitiesHeading: "Kaupungit {countryIn}",
    allInCountry: "{noun} {countryIn}",
    moreInCity: "Lisää {cityIn}",
    nearbyHeading: "{noun} lähistöllä",
    cityDisclosure: "Kategoriat ja lähikaupungit {cityIn}",
    categoryDisclosure: "{noun} {cityIn} listana",
    listHeading: "{qualifier} {noun} {cityIn}",
    citySummary: "{cityIn} on kartoitettu {count} kohdetta {categories} kategoriassa.",
    cityFallbackTitle: "Kohteet {cityIn} | {site}",
    cityDescription: "{count} kartoitettua kohdetta {cityIn}: {named}{more}, yhdellä kartalla OpenStreetMapin pohjalta. Ne pienet asiat, joita on vaikea etsiä mistään muualta.",
    cityDescriptionMore: " ja {rest} muuta kategoriaa",
    sheetFreshnessBefore: "Yllä olevat määrät ja nimet ovat poiminnasta",
    sheetFreshnessAfter: ". Kartta itsessään on live.",
    pageFreshnessBefore: "Pisteet ovat",
    pageFreshnessLink: "OpenStreetMapin",
    pageFreshnessMiddle: "tekijöiltä, päivitetty viimeksi",
    pageFreshnessAfter:
      ". Puuttuuko jokin? Lisää se sinne, niin se näkyy täällä seuraavan päivityksen jälkeen.",
  },

  poi: {
    stepFree: "Esteetön",
    partlyStepFree: "Osittain esteetön",
    free: "Maksuton",
    fee: "Maksullinen",
    unnamedPlace: "Nimetön paikka",
    inPlace: "{noun}, {place}",
    // The same comma form as inPlace. Finnish would need the street name in the
    // adessive to say "on", and a comma places the point without inflecting it
    onStreet: "{noun}, {street}",
    noExtraDetails: "{name} — ei lisätietoja",
    address: "Osoite",
    fromBuilding: "Tästä rakennuksesta",
    distanceMetres: "{distance} m päässä",
    distanceKm: "{distance} km päässä",
    lastChecked: "Tarkistettu viimeksi",
    lastEdited: "Muokattu viimeksi",
    lastCheckedAndEdited: "Tarkistettu ja muokattu viimeksi",
    editInOsm: "Muokkaa pistettä OpenStreetMapissa",
    noDetailsYet: "Tälle paikalle ei ole vielä merkitty lisätietoja.",
    photo: "Kuva",
    photoNumbered: "Kuva {number}",
    noise: {
      label: "Liikennemelu",
      quiet: "Hiljainen",
      moderate: "Kohtalainen",
      noisy: "Meluisa",
      modelled: "Mallinnettu OpenStreetMapin tiestöstä, ei mitattu",
      about: "Miten tämä toimii",
      aboutTitle: "Mallinnettu liikennemelu",
      aboutIntro:
        "Tämä on arvio, ei mittaus. Se lasketaan pisteen ympärillä olevista teistä ja rautateistä OpenStreetMapissa: millainen tie on, kuinka kovaa siellä ajetaan, montako kaistaa siinä on ja kuinka kaukana se on. Tunneleissa kulkevat tiet jätetään pois.",
      aboutBandsHeading: "Kolme tasoa",
      aboutQuiet:
        "Hiljainen — alle 55 dB. Asuinkatu: keskustelu sujuu vaivatta.",
      aboutModerate:
        "Kohtalainen — 55–65 dB. Vilkas katu lähellä: liikenne kuuluu selvästi.",
      aboutNoisy:
        "Meluisa — yli 65 dB. Pääkadun varrella: ääntä pitää korottaa.",
      aboutLimit:
        "OpenStreetMapissa ei ole tietoa siitä, kuinka paljon liikennettä tiellä todella kulkee. Siksi näytetään vain kolme karkeaa tasoa eikä lukua. Arvio käsittelee lisäksi jokaisen tien erikseen, joten siellä missä useampi vilkas tie kohtaa, se jää ennemmin alakanttiin: hiljaiseksi merkitty paikka voi olla meluisampi kuin miltä näyttää.",
      aboutSource: "Tiet ja rautatiet OpenStreetMapin tekijöiltä.",
      aboutClose: "Sulje",
    },
    air: {
      label: "Ilmanlaatu",
      good: "Hyvä",
      fair: "Kohtalainen",
      moderate: "Välttävä",
      poor: "Huono",
      veryPoor: "Erittäin huono",
      extremelyPoor: "Erittäin huono ja terveydelle vaarallinen",
      unit: "µg/m³",
      nearestStation:
        "Pienhiukkaset. Lähin mittausasema {distance} km päässä mittasi {value} µg/m³ {age}.",
      nearestSensor:
        "Pienhiukkaset. Lähin anturi {distance} km päässä mittasi {value} µg/m³ {age}.",
      estimated: "Pienhiukkaset, arvio tälle alueelle lähistön antureista.",
      ageMinutes: { one: "1 min sitten", other: "{count} min sitten" },
      ageHours: { one: "1 h sitten", other: "{count} h sitten" },
      about: "Miten tämä toimii",
      aboutTitle: "Ilmanlaatu lähistöllä",
      aboutIntro:
        "Yllä oleva sana on arvio tälle alueelle, ei tässä tehty mittaus. Se lasketaan alueen kaikkien pienhiukkasantureiden (PM2.5) tuoreimmista lukemista niiden välille interpoloiden, ja se on sama arvio, jolla kartta on väritetty — niin että ponnahdusikkuna ja sen alla oleva väri kertovat aina saman. Yllä oleva rivi kertoo, kuinka kaukana lähin anturi on: mitä kauempana, sitä enemmän väri on arvaus.",
      aboutBandsHeading: "Kuusi tasoa",
      aboutGood: "Hyvä — alle 10 µg/m³.",
      aboutFair: "Kohtalainen — 10–20 µg/m³.",
      aboutModerate: "Välttävä — 20–25 µg/m³. Herkät voivat huomata sen.",
      aboutPoor: "Huono — 25–50 µg/m³. Rankkaa ulkoliikuntaa kannattaa lyhentää.",
      aboutVeryPoor: "Erittäin huono — 50–75 µg/m³.",
      aboutExtremelyPoor: "Vaarallinen — yli 75 µg/m³.",
      aboutLimit:
        "Pienhiukkaset kulkeutuvat satojen kilometrien päähän, ja juuri siksi naapurikaupungin lukema kannattaa ylipäätään näyttää. Se ei kerro mitään paikallisesta: vilkkaasta tiestä, puun poltosta tai tyynestä illasta laaksossa. Mitä kauempana asema on, sitä enemmän tätä jää puuttumaan — eikä mikään siitä tee ilmasta puhtaampaa kuin luku kertoo.",
      aboutSource:
        "Kartta ja arvio perustuvat OpenAQ:n välittämiin viranomaismittauksiin ja Sensor.Communityn kansalaisverkoston antureihin. Yllä oleva rivi kertoo, kummasta lähin anturi on. Tasot noudattavat Euroopan ilmanlaatuindeksiä.",
      aboutClose: "Sulje",
    },
    hours: {
      Mo: "ma", Tu: "ti", We: "ke", Th: "to", Fr: "pe", Sa: "la", Su: "su",
      PH: "pyhäpäivinä", SH: "koulujen lomilla", closed: "suljettu",
    },
    age: {
      withinMonth: "viimeisen kuukauden aikana",
      months: { one: "kuukausi sitten", other: "{count} kuukautta sitten" },
      years: { one: "vuosi sitten", other: "{count} vuotta sitten" },
    },
    keyLabels: {
      changing_table: "Hoitopöytä",
      "toilets:disposal": "Vessatyyppi",
      "ramp:wheelchair": "Pyörätuoliramppi",
      building_levels: "Kerroksia",
      "building:levels": "Kerroksia",
      collection_times: "Tyhjennys",
      "socket:type2": "Type 2 -liittimet",
      "socket:type2_combo": "CCS-liittimet",
      "socket:chademo": "CHAdeMO-liittimet",
      "socket:schuko": "Schuko-pistorasiat",
      backrest: "Selkänoja",
      wikipedia: "Wikipedia",
      wikidata: "Wikidata",
    },
    values: {
      yes: "Kyllä",
      no: "Ei",
      limited: "Rajoitettu",
      designated: "Varattu tähän",
      customers: "Vain asiakkaille",
      permissive: "Avoin yleisölle",
      private: "Yksityinen",
      unknown: "Ei tiedossa",
      public: "Julkinen",
      only: "Vain",
      seasonal: "Kausiluonteinen",
      permanent: "Ympärivuotinen",
      free: "Maksuton",
      none: "Ei mitään",
    },
    inThisBuilding: "Tässä rakennuksessa",
    inBuilding: "Rakennuksessa {building}",
    buildingLastChecked: "Rakennus tarkistettu viimeksi",
    buildingLastEdited: "Rakennusta muokattu viimeksi",
    buildingLastCheckedAndEdited: "Rakennus tarkistettu ja muokattu viimeksi",
    editBuildingInOsm: "Muokkaa rakennusta OpenStreetMapissa",
  },

  translate: {
    action: "Käännä",
    pending: "Käännetään…",
    showOriginal: "Näytä alkuperäinen",
    showTranslation: "Näytä käännös",
    sameLanguage: "Jo suomeksi",
    quota: "Päivän käännösraja täynnä",
    failed: "Käännös ei onnistunut",
  },

  controls: {
    about: "Tietoa sovelluksesta",
    closeSearch: "Sulje haku",
    selectCategories: "Valitse kartalla näytettävät kategoriat",
    zoomInHint: "Lähennä ladataksesi uusia pisteitä",
    routeHint: "Näytetään pisteet reitin varrelta",
    closeRoute: "Sulje reitti",
    routeStart: "Sijaintisi",
    routeEnd: "Määränpää",
    chooseCategories: "Valitse kategoriat",
    clearAll: "Tyhjennä valinnat",
    presetTitle: "Näytä kartalla: {preset}",
    showMapTools: "Näytä karttatyökalut",
    hideMapTools: "Piilota karttatyökalut",
    layers: {
      open: "Kartan tasot",
      title: "Kartan tasot",
      close: "Sulje",
      mapType: "Kartan tyyppi",
      basemapDefault: "Oletus",
      mapDetails: "Kartan tiedot",
      trafficNoise: "Liikennemelu",
      airQuality: "Ilmanlaatu",
      noCoverage: "Ei kattavuutta tällä alueella",
    },
    myLocation: "Keskitä kartta sijaintiisi",
    share: "Jaa tämä näkymä",
    sharePoi: "Jaa tämä piste",
    toggleSearch: "Näytä tai piilota hakupalkki",
    directions: "Reittiohjeet",
    language: "Kieli",
    searchPlaceholder: "Hae sijaintia",
    routeHeading: "Hae pisteitä reitin varrelta",
    routeSubmit: "Hae reitti",
    routeRadius: "Hakusäde",
    routeReset: "Tyhjennä reitti",
    routeActive: "Näytetään pisteet reitiltä {start} – {end}",
    routeYourLocation: "sijaintisi",
    typeLocation: "Kirjoita sijainti",
    dragDownToClose: "Vedä alas sulkeaksesi",
    dragUpForMore: "Vedä ylös nähdäksesi lisää",
    loading: "Ladataan…",
    loadingServer: "{server}/{total}",
    loadingFallback: "Oma palvelimemme ei vastaa, joten haku kiertää julkisten kautta",
    gpsWaiting: "Odotetaan GPS-paikannusta…",
    gpsWaitingHint: "Haetaan satelliittipaikannusta. Piste muuttuu siniseksi, kun laite tietää sijaintinsa",
  },

  notices: {
    locationDenied:
      "Sijainnin käyttö on estetty tältä sivustolta. Salli se selaimen asetuksista ja napauta painiketta uudelleen.",
    locationUnavailable: "Sijaintiasi ei löytynyt. Kokeile uudelleen ulkona, avoimen taivaan alla.",
    fetchFailed: "Pisteiden haku Overpass-rajapinnasta epäonnistui. Yritä uudelleen.",
    linkCopied:
      "Linkki tähän karttanäkymään kopioitu leikepöydälle",
    poiLinkCopied:
      "Linkki tähän pisteeseen kopioitu leikepöydälle",
    poiNotFound: "Tätä pistettä ei enää ole kartalla.",
    copyFailed: "Linkin kopiointi leikepöydälle ei onnistunut.",
    shareRouteMissing: "Lähtö- tai määränpään koordinaatteja ei saatu.",
    routeFailed: "Reitin haku epäonnistui: ",
    fallbackTitle: "Kohteet",
    fallbackSubtitle: "Löydä hyödylliset paikat ympäriltäsi",
  },
};

export const fi: LocaleDeck = { categories: fiCategories, commonFaq: fiCommonFaq, ui };

export default fi;
