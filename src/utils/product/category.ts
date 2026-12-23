import { ProductCategory } from "../../types/Product"
import { productMapping } from "../ecobalyse/mappings"
import { AccessoryType } from "../../types/Product"
import { simplifyValue } from "../parsing/parsing"
import { productCategories } from "../types/productCategory"
import { accessories } from "../types/accessory"

export const BATCH_CATEGORY = "Lot de produits"

export const getProductCategory = (informations: { categorySlug: string | null; mainComponent: boolean | null }[]) => {
  if (informations.length === 1) {
    return informations[0].categorySlug
  }

  const mainComponent = informations.find((info) => info.mainComponent)
  if (mainComponent) {
    return mainComponent.categorySlug
  }
  return BATCH_CATEGORY
}

const regulatoryCategories = [
  ProductCategory.Chemise,
  ProductCategory.Jean,
  ProductCategory.JupeRobe,
  ProductCategory.ManteauVeste,
  ProductCategory.PantalonShort,
  ProductCategory.Pull,
  ProductCategory.TShirtPolo,
  ProductCategory.Chaussettes,
  ProductCategory.CaleçonTissé,
  ProductCategory.BoxerSlipTricoté,
  ProductCategory.MaillotDeBain,
] as string[]

const regulatoryTrims = [
  AccessoryType.ZipLong,
  AccessoryType.ZipCourt,
  AccessoryType.BoutonEnPlastique,
  AccessoryType.BoutonEnMétal,
] as string[]

export const isRegulatory = (category: string | null, trims: { id: string }[]) => {
  const categorySimplified = category ? simplifyValue(category) : ""
  const mappedCategory = productCategories[categorySimplified] || null

  return (
    mappedCategory !== null &&
    regulatoryCategories.includes(mappedCategory) &&
    trims.every((trim) => {
      const trimSimplified = trim.id ? simplifyValue(trim.id) : ""
      const mappedTrim = accessories[trimSimplified] || null
      return mappedTrim !== null && regulatoryTrims.includes(mappedTrim)
    })
  )
}

const availableIcons = [
  ProductCategory.Chemise,
  ProductCategory.Jean,
  ProductCategory.JupeRobe,
  ProductCategory.ManteauVeste,
  ProductCategory.PantalonShort,
  ProductCategory.Pull,
  ProductCategory.TShirtPolo,
  ProductCategory.Chaussettes,
  ProductCategory.CaleçonTissé,
  ProductCategory.BoxerSlipTricoté,
  ProductCategory.MaillotDeBain,
] as string[]

export const getProductIcon = (categorySlug: string | null) => {
  if (categorySlug === null) {
    return undefined
  }

  if (categorySlug === BATCH_CATEGORY) {
    return "batch"
  }

  return availableIcons.includes(categorySlug) ? productMapping[categorySlug as ProductCategory] : undefined
}

export const countProductsByCategory = (products: { category: string | null }[]) =>
  Object.values(
    products
      .filter((product) => product !== null)
      .reduce(
        (acc, product) => {
          const slug = product.category as ProductCategory | null
          if (slug === null) {
            return acc
          }

          if (!acc[slug]) {
            acc[slug] = {
              slug,
              count: 0,
            }
          }

          acc[slug].count += 1
          return acc
        },
        {} as Record<
          ProductCategory,
          {
            slug: ProductCategory
            count: number
          }
        >,
      ),
  ).sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug))
