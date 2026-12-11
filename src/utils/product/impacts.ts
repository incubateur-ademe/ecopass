export const ponderations = {
  acd: { label: "Acidification", base: 55.5695, ponderation: 0.049100000000000005 },
  cch: { label: "Changement climatique", base: 7553.08, ponderation: 0.2106 },
  etf: { label: "Écotoxicité de l'eau douce, corrigée", base: 98120, ponderation: 0.2106 },
  fru: { label: "Utilisation de ressources fossiles", base: 65004.3, ponderation: 0.0659 },
  fwe: { label: "Eutrophisation eaux douces", base: 1.60685, ponderation: 0.0222 },
  ior: { label: "Radiations ionisantes", base: 4220.16, ponderation: 0.0397 },
  ldu: { label: "Utilisation des sols", base: 819498, ponderation: 0.0629 },
  mru: {
    label: "Utilisation de ressources minérales et métalliques",
    base: 0.0636226,
    ponderation: 0.05979999999999999,
  },
  ozd: { label: "Appauvrissement de la couche d'ozone", base: 0.053648, ponderation: 0.05 },
  pco: { label: "Formation d'ozone photochimique", base: 40.8592, ponderation: 0.0379 },
  pma: { label: "Particules", base: 0.000595367, ponderation: 0.071 },
  swe: { label: "Eutrophisation marine", base: 19.5452, ponderation: 0.0235 },
  tre: { label: "Eutrophisation terrestre", base: 176.755, ponderation: 0.0294 },
  wtu: { label: "Utilisation de ressources en eau", base: 11468.7, ponderation: 0.0674 },
  microfibers: { label: "Complément microfibres", base: 1_000_000, ponderation: 1 },
  outOfEuropeEOL: { label: "Complément export hors-Europe", base: 1_000_000, ponderation: 1 },
}

export const lifeCycleStages = {
  trims: "Accessoires",
  materials: "Matières premières",
  spinning: "Filature",
  fabric: "Tissage & Tricotage",
  dyeing: "Ennoblissement",
  making: "Confection",
  transport: "Transport",
  usage: "Utilisation",
  endOfLife: "Fin de vie",
} as const

export const impactCategories = {
  climat: {
    icon: "climat",
    label: "Climat",
    impacts: [
      {
        key: "cch" as const,
        definition: "Cet indicateur se mesure en kg équivalent 'CO₂', le principal gaz à effet de serre.",
      },
    ],
  },
  ressources: {
    icon: "ressources",
    label: "Ressources",
    impacts: [
      {
        key: "ldu" as const,
        definition:
          "Occupation et transformation des surfaces terrestres par les activités humaines, pouvant entraîner la dégradation des écosystèmes et la perte de biodiversité.",
      },
      {
        key: "fru" as const,
        definition:
          "Consommation de ressources non renouvelables (pétrole, charbon, gaz naturel) pour produire de l’énergie ou des biens.",
      },
      {
        key: "mru" as const,
        definition:
          "Extraction et consommation de ressources minérales et de métaux, pouvant entraîner leur raréfaction et la dégradation des milieux naturels.",
      },
      {
        key: "wtu" as const,
        definition:
          "- Consommation d’eau douce pour les activités humaines, pouvant réduire sa disponibilité pour les écosystèmes et les populations.",
      },
    ],
  },
  biodiversite: {
    icon: "biodiversity",
    label: "Biodiversité",
    impacts: [
      {
        key: "etf" as const,
        definition:
          "Pollution des milieux aquatiques par des substances toxiques susceptibles de nuire aux organismes vivant en eau douce.",
      },
      {
        key: "ior" as const,
        definition:
          "Exposition des êtres vivants et de l’environnement à des rayonnements capables d’altérer les cellules et les organismes.",
      },
      {
        key: "acd" as const,
        definition:
          "Augmentation de l’acidité des sols et des milieux aquatiques, principalement due aux émissions de polluants atmosphériques.",
      },
      {
        key: "tre" as const,
        definition:
          "Accumulation excessive de nutriments dans les sols, notamment l’azote, pouvant perturber l’équilibre des écosystèmes.",
      },
      {
        key: "fwe" as const,
        definition:
          "Enrichissement excessif des eaux douces en nutriments, notamment en phosphore, provoquant une prolifération d’algues et une diminution de l’oxygène disponible.",
      },
      {
        key: "pco" as const,
        definition:
          "Formation d’ozone au niveau du sol sous l’effet du soleil et de réactions chimiques entre différents polluants atmosphériques, contribuant à la pollution de l’air.",
      },
      {
        key: "swe" as const,
        definition:
          "Enrichissement excessif des eaux marines en nutriments, favorisant la prolifération d'algues et pouvant entraîner un manque d'oxygène.",
      },
      {
        key: "ozd" as const,
        definition:
          "Diminution de la concentration d’ozone dans la stratosphère, réduisant la protection naturelle de la Terre contre les rayons ultraviolets du soleil.",
      },
    ],
  },
  qualiteAir: {
    icon: "quality",
    label: "Qualité de l'air",
    impacts: [
      {
        key: "pma" as const,
        definition:
          "Émission de fines particules en suspension dans l’air, pouvant pénétrer dans les voies respiratoires et nuire à la santé humaine.",
      },
    ],
  },
  autres: {
    icon: "other",
    label: "Autres",
    impacts: [
      {
        key: "microfibers" as const,
        definition:
          "Le complément émission de microfibres permet d’estimer l'impact du relargage des microfibres, durant le cycle de vie d’un vêtement. Durant sa fabrication, son utilisation et sa fin de vie, des fragments de fibres de moins de 5 mm (d‘origine synthétique et naturelle) se détachent sous l‘effet des frottements et sont libérés dans l‘air et dans l‘eau.",
      },
      {
        key: "outOfEuropeEOL" as const,
        definition:
          "Le complément hors Europe permet d’estimer l'impact des vêtements qui, exportés hors Europe, ne sont finalement pas réutilisés et terminent leur vie dans des conditions différentes de celles proposées en France ou en Europe.",
      },
    ],
  },
}
