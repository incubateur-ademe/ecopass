import { ProductCategory } from "../../types/Product"
import { productMapping } from "../../utils/ecobalyse/mappings"
import { DropdownItem } from "./Dropdown"

const subtitles: Record<string, string> = {
  [ProductCategory.BoxerSlipTricoté]: "Boxer, culotte, slip, string, tanga, shorty",
  [ProductCategory.CaleçonTissé]: "Caleçon",
  [ProductCategory.Chaussettes]: "Bas, chaussettes, collants, guêtre, jambière, mi-bas",
  [ProductCategory.Chemise]: "Tunique, blouse, chemise, chemise de nuit, chemisier",
  [ProductCategory.Jean]: "Tout en jean - pantalon, pantacourt, corsaire, knickers, jodhpurs, treillis, chino, sarouel",
  Jupe: "Jupe, jupe culotte, jupe short",
  Robe: "Robe, combinaison, nuisette",
  [ProductCategory.MaillotDeBain]:
    "Maillot de bain 1 pièce, 2 pièces, short de bain, slip de bain, t-shirt de bain, combinaison de bain",
  Imperméable: "Coupe-vent, imperméable",
  Manteau: "Blouson, parka, manteau",
  Veste:
    "Boléro, blazer, gilet de costume, kimono, veste de costume, veste de sport, surchemise, veste tailleur, pilote (bébé)",
  Pantalon: "Bas de pyjama, pantalon, salopette, sarouel, chino, legging",
  Short: "Short, bermuda, pantacourt",
  [ProductCategory.Pull]: "Gilet, pull, cardigan, sweatshirt",
  [ProductCategory.TShirtPolo]:
    "T-shirt quelle que soit sa forme : manches courtes ou manches longues, sous-pull, polo, débardeur, haut de pyjama, maillot de corps, top bretelles, body, barboteuse, dors bien (bébé)",
  [ProductCategory.TaieOreiller]: "Taie d'oreiller",
  [ProductCategory.HousseProtection]: "Housse de protection",
  [ProductCategory.Drap]: "Drap",
  [ProductCategory.HousseCouette]: "Housse de couette",
  [ProductCategory.Couverture]: "Couverture",
  [ProductCategory.Serviette]: "Serviette",
  [ProductCategory.Peignoir]: "Peignoir",
  [ProductCategory.Tapis]: "Tapis",
  [ProductCategory.GantToilette]: "Gant de toilette",
  [ProductCategory.Nappe]: "Nappe",
  [ProductCategory.ServietteTable]: "Serviette de table",
  [ProductCategory.Torchon]: "Torchon",
  [ProductCategory.Serpillere]: "Serpillère",
  [ProductCategory.Tablier]: "Tablier",
  [ProductCategory.GantCuisine]: "Gant de cuisine",
  [ProductCategory.GigoteuseNonRembourree]: "Gigoteuse non rembourrée",
  [ProductCategory.Bonnet]: "Bonnet",
  [ProductCategory.Casquette]: "Casquette",
  [ProductCategory.Voile]: "Voile",
  [ProductCategory.Bandeau]: "Bandeau",
  [ProductCategory.Echarpe]: "Écharpe",
  [ProductCategory.CravateEtAccessoiresFormels]: "Cravate et accessoires formels",
  [ProductCategory.GantsEtMoufles]: "Gants et moufles",
  [ProductCategory.Ceinture]: "Ceinture",
  [ProductCategory.ToteBag]: "Tote bag",
}

export const mappedCategories: Record<string, ProductCategory> = {
  Jupe: ProductCategory.JupeRobe,
  Robe: ProductCategory.JupeRobe,
  Imperméable: ProductCategory.ManteauVeste,
  Manteau: ProductCategory.ManteauVeste,
  Veste: ProductCategory.ManteauVeste,
  Pantalon: ProductCategory.PantalonShort,
  Short: ProductCategory.PantalonShort,
}

export const categories: DropdownItem[] = Object.entries(subtitles).map(([key, subtitle]) => ({
  value: productMapping[key as ProductCategory] || key,
  title: key,
  subtitle: subtitle,
}))
