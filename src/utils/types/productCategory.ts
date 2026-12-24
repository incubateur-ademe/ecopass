import { ProductCategory } from "../../types/Product"

export const productCategories: Record<string, ProductCategory> = {
  // Chemise
  chemise: ProductCategory.Chemise,
  shirt: ProductCategory.Chemise,

  // Jean
  jean: ProductCategory.Jean,
  jeans: ProductCategory.Jean,

  // Jupe / Robe
  juperobe: ProductCategory.JupeRobe,
  jupe: ProductCategory.JupeRobe,
  dressskirt: ProductCategory.JupeRobe,
  skirt: ProductCategory.JupeRobe,

  // Manteau / Veste
  manteauveste: ProductCategory.ManteauVeste,
  manteau: ProductCategory.ManteauVeste,
  coatjacket: ProductCategory.ManteauVeste,
  coat: ProductCategory.ManteauVeste,

  // Pantalon / Short
  pantalonshort: ProductCategory.PantalonShort,
  pantalon: ProductCategory.PantalonShort,
  pants: ProductCategory.PantalonShort,
  trousers: ProductCategory.PantalonShort,

  // Pull
  pull: ProductCategory.Pull,
  sweater: ProductCategory.Pull,

  // T-shirt / Polo
  tshirtpolo: ProductCategory.TShirtPolo,
  tshirt: ProductCategory.TShirtPolo,

  // Chaussettes
  chaussettes: ProductCategory.Chaussettes,
  socks: ProductCategory.Chaussettes,

  // Caleçon (tissé)
  calecontisse: ProductCategory.CaleçonTissé,
  calecon: ProductCategory.CaleçonTissé,
  wovenboxer: ProductCategory.CaleçonTissé,
  boxer: ProductCategory.CaleçonTissé,

  // Boxer / Slip (tricoté)
  boxersliptricote: ProductCategory.BoxerSlipTricoté,
  boxerslip: ProductCategory.BoxerSlipTricoté,
  slip: ProductCategory.BoxerSlipTricoté,
  knittedboxer: ProductCategory.BoxerSlipTricoté,

  // Maillot de bain
  maillotdebain: ProductCategory.MaillotDeBain,
  swimsuit: ProductCategory.MaillotDeBain,

  taieoreiller: ProductCategory.TaieOreiller,
  taiedoreiller: ProductCategory.TaieOreiller,
  pillowcase: ProductCategory.TaieOreiller,

  houssedeprotection: ProductCategory.HousseProtection,
  protectivecover: ProductCategory.HousseProtection,

  drap: ProductCategory.Drap,
  sheet: ProductCategory.Drap,

  houssedecouette: ProductCategory.HousseCouette,
  duvetcover: ProductCategory.HousseCouette,

  couverture: ProductCategory.Couverture,
  blanket: ProductCategory.Couverture,

  serviette: ProductCategory.Serviette,
  towel: ProductCategory.Serviette,

  peignoir: ProductCategory.Peignoir,
  bathrobe: ProductCategory.Peignoir,

  tapis: ProductCategory.Tapis,
  rug: ProductCategory.Tapis,

  gantdetoilette: ProductCategory.GantToilette,
  toiletglove: ProductCategory.GantToilette,

  nappe: ProductCategory.Nappe,
  tablecloth: ProductCategory.Nappe,

  serviettedetable: ProductCategory.ServietteTable,
  tablenapkin: ProductCategory.ServietteTable,

  torchon: ProductCategory.Torchon,
  dishtowel: ProductCategory.Torchon,

  serpillere: ProductCategory.Serpillere,
  mopcloth: ProductCategory.Serpillere,

  tablier: ProductCategory.Tablier,
  apron: ProductCategory.Tablier,

  gantdecuisine: ProductCategory.GantCuisine,
  kitchenglove: ProductCategory.GantCuisine,

  gigoteusenonrembourree: ProductCategory.GigoteuseNonRembourree,
  nonpaddedsleepingbag: ProductCategory.GigoteuseNonRembourree,

  bonnet: ProductCategory.Bonnet,
  beanie: ProductCategory.Bonnet,

  casquette: ProductCategory.Casquette,
  cap: ProductCategory.Casquette,

  voile: ProductCategory.Voile,
  veil: ProductCategory.Voile,

  bandeau: ProductCategory.Bandeau,
  headband: ProductCategory.Bandeau,

  echarpe: ProductCategory.Echarpe,
  scarf: ProductCategory.Echarpe,

  cravateetaccessoiresformels: ProductCategory.CravateEtAccessoiresFormels,
  cravateaccessoiresformels: ProductCategory.CravateEtAccessoiresFormels,
  tieandformalaccessories: ProductCategory.CravateEtAccessoiresFormels,
  tieformalaccessories: ProductCategory.CravateEtAccessoiresFormels,

  gantsetmoufles: ProductCategory.GantsEtMoufles,
  gantsmoufles: ProductCategory.GantsEtMoufles,
  glovesandmittens: ProductCategory.GantsEtMoufles,
  glovesmittens: ProductCategory.GantsEtMoufles,

  ceinture: ProductCategory.Ceinture,
  belt: ProductCategory.Ceinture,

  totebag: ProductCategory.ToteBag,
}
