export enum Impression {
  Pigmentaire = "Pigmentaire",
  FixéLavé = "Fixé-lavé",
}

export enum Business {
  Small = "TPE/PME",
  WithServices = "Grande entreprise avec service de réparation",
  WithoutServices = "Grande entreprise sans service de réparation",
}

export enum MaterialType {
  ElasthaneLycra = "Elasthane (Lycra)",
  Acrylique = "Acrylique",
  Jute = "Jute",
  Polypropylène = "Polypropylène",
  Polyester = "Polyester",
  PolyesterRecyclé = "Polyester recyclé",
  Nylon = "Nylon",
  Lin = "Lin",
  LaineParDéfaut = "Laine par défaut",
  LaineNouvelleFilière = "Laine nouvelle filière",
  Coton = "Coton",
  CotonBiologique = "Coton biologique",
  Chanvre = "Chanvre",
  Viscose = "Viscose",
  CotonRecycléDéchetsPostConsommation = "Coton recyclé (déchets post-consommation)",
  CotonRecycléDéchetsDeProduction = "Coton recyclé (déchets de production)",
}

export enum ProductCategory {
  Chemise = "Chemise",
  Jean = "Jean",
  JupeRobe = "Jupe / Robe",
  ManteauVeste = "Manteau / Veste",
  PantalonShort = "Pantalon / Short",
  Pull = "Pull",
  TShirtPolo = "T-shirt / Polo",
  Chaussettes = "Chaussettes",
  CaleçonTissé = "Caleçon (tissé)",
  BoxerSlipTricoté = "Boxer / Slip (tricoté)",
  MaillotDeBain = "Maillot de bain",
  TaieOreiller = "Taie d'oreiller",
  HousseProtection = "Housse de protection",
  Drap = "Drap",
  HousseCouette = "Housse de couette",
  Couverture = "Couverture",
  Serviette = "Serviette",
  Peignoir = "Peignoir",
  Tapis = "Tapis",
  GantToilette = "Gant de toilette",
  Nappe = "Nappe",
  ServietteTable = "Serviette de table",
  Torchon = "Torchon",
  Serpillere = "Serpillère",
  Tablier = "Tablier",
  GantCuisine = "Gant de cuisine",
  GigoteuseNonRembourree = "Gigoteuse non rembourrée",
  Bonnet = "Bonnet",
  Casquette = "Casquette",
  Voile = "Voile",
  Bandeau = "Bandeau",
  Echarpe = "Écharpe",
  CravateEtAccessoiresFormels = "Cravate et accessoires formels",
  GantsEtMoufles = "Gants et moufles",
  Ceinture = "Ceinture",
  ToteBag = "Tote bag",
}

export enum AccessoryType {
  ZipLong = "Zip long",
  ZipCourt = "Zip court",
  BoutonEnPlastique = "Bouton en plastique",
  BoutonEnMétal = "Bouton en métal",
  Attache = "Attache",
  BoucleEtOeillets = "Boucle et oeillets",
  Velcro = "Velcro",
}

export enum Country {
  RégionEuropeDeLOuest = "Région - Europe de l'Ouest",
  RégionEuropeDeLEst = "Région - Europe de l'Est",
  RégionAsie = "Région - Asie",
  RégionAfrique = "Région - Afrique",
  RégionMoyenOrient = "Région - Moyen-Orient",
  RégionAmériqueLatine = "Région - Amérique Latine",
  RégionAmériqueDuNord = "Région - Amérique du nord",
  RégionOcéanie = "Région - Océanie",
  Myanmar = "Myanmar",
  Bangladesh = "Bangladesh",
  Chine = "Chine",
  France = "France",
  Inde = "Inde",
  Cambodge = "Cambodge",
  Maroc = "Maroc",
  Pakistan = "Pakistan",
  Tunisie = "Tunisie",
  Turquie = "Turquie",
  Vietnam = "Vietnam",
}

export type ParsedProduct = {
  product: ProductCategory
  airTransportRatio: string | number | undefined
  business: Business
  fading: string | boolean | undefined
  mass: string | number | undefined
  numberOfReferences: string | number | undefined
  price: string | number | undefined
  countryDyeing: Country
  countryFabric: Country
  countryMaking: Country
  countrySpinning: Country
  printing:
    | {
        kind: Impression
        ratio: string | number | undefined
      }
    | undefined
  upcycled: string | boolean | undefined
  materials: {
    id: string
    share: number | string | undefined
    country?: string
  }[]
  trims: {
    id: string
    quantity: string | number | undefined
  }[]
  mainComponent?: boolean
}
