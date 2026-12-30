import { EcobalyseCode, EcobalyseId, EcobalyseResponse } from "../../types/Ecobalyse"
import {
  accessoryMapping,
  businessesMapping,
  countryMapping,
  impressionMapping,
  materialMapping,
  productMapping,
} from "./mappings"
import { createProductScore, failProducts } from "../../db/product"
import { prismaClient } from "../../db/prismaClient"
import { Status } from "@prisma/enums"
import { ProductInformationAPI } from "../../services/validation/api"
import { runElmFunction } from "./elm"
import { scoreIsValid } from "../validation/score"
import { ParsedProductInformationValidation, ParsedProductValidation } from "../../services/validation/product"

const removeUndefined = <T>(obj: T): T => {
  if (obj === null || obj === undefined) {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => removeUndefined(item)) as T
  }

  if (typeof obj === "object") {
    const cleaned: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        cleaned[key] = removeUndefined(value)
      }
    }

    return cleaned as T
  }

  return obj
}

const convertProductToEcobalyse = (
  product: ParsedProductInformationValidation & {
    price?: number
    numberOfReferences?: number
    emptyTrims?: boolean
  },
) => {
  const result = {
    airTransportRatio: product.airTransportRatio,
    business: product.business ? businessesMapping[product.business] : undefined,
    countryDyeing: product.countryDyeing ? countryMapping[product.countryDyeing] : undefined,
    countryFabric: product.countryFabric ? countryMapping[product.countryFabric] : undefined,
    countryMaking: countryMapping[product.countryMaking],
    countrySpinning: product.countrySpinning ? countryMapping[product.countrySpinning] : undefined,
    printing:
      product.impression && product.impressionPercentage
        ? { kind: impressionMapping[product.impression], ratio: product.impressionPercentage }
        : undefined,
    fading: product.fading,
    mass: product.mass,
    materials: product.materials.map((material) => ({
      ...material,
      country: material.country ? countryMapping[material.country] : undefined,
      id: materialMapping[material.slug],
    })),
    numberOfReferences: product.numberOfReferences,
    price: product.price,
    trims:
      product.mainComponent === false
        ? []
        : product.emptyTrims
          ? undefined
          : product.accessories
              .filter((accessory) => accessory.quantity > 0)
              .map((accessory) => ({
                id: accessoryMapping[accessory.slug],
                quantity: accessory.quantity,
              })),
    upcycled: product.upcycled,
    product: productMapping[product.category],
    mainComponent: product.mainComponent,
  }

  return removeUndefined(result)
}

export const getEcobalyseCodes = async (type: "countries") => {
  const result = await runElmFunction<EcobalyseCode[]>({
    method: "GET",
    url: `/textile/${type}`,
  })
  return result
}

export const getEcobalyseIds = async (type: "materials" | "products" | "trims") => {
  const result = await runElmFunction<EcobalyseId[]>({
    method: "GET",
    url: `/textile/${type}`,
  })

  return result
}

const lifeCycles = {
  materials: "Matières premières",
  spinning: "Filature",
  fabric: "Tissage & Tricotage",
  dyeing: "Ennoblissement",
  making: "Confection",
  usage: "Utilisation",
  endOfLife: "Fin de vie",
}

export const computeEcobalyseScore = async (product: ProductInformationAPI) => {
  const productData = {
    ...product,
    price: product.price === undefined ? undefined : Math.max(Math.min(product.price, 1000), 1),
    brandId: undefined,
    gtins: undefined,
    internalReference: undefined,
    declaredScore: undefined,
    mainComponent: undefined,
  }

  const result = await runElmFunction<EcobalyseResponse>({
    method: "POST",
    url: "/textile/simulator/detailed",
    body: removeUndefined(productData),
  })
  const lifeCycleValues: Record<keyof typeof lifeCycles | "transport" | "trims", number> = {
    transport: result.transport.impacts.ecs,
    trims: result.trimsImpacts.ecs,
    materials: 0,
    spinning: 0,
    fabric: 0,
    dyeing: 0,
    making: 0,
    usage: 0,
    endOfLife: 0,
  }

  Object.entries(lifeCycles).forEach(([key, label]) => {
    lifeCycleValues[key as keyof typeof lifeCycles] =
      result.lifeCycle.find((stage) => stage.label === label)?.impacts.ecs || 0
  })

  if (product.mainComponent === false) {
    const confection = result.lifeCycle.find((stage) => stage.label === "Confection")
    if (confection) {
      lifeCycleValues.making = 0
      ;(Object.keys(result.impacts) as (keyof typeof result.impacts)[]).forEach((key) => {
        const confectionValue = confection.impacts[key]
        if (confectionValue) {
          result.impacts[key] = result.impacts[key] - confectionValue
        }
      })
    }
  }

  return {
    score: result.impacts.ecs,
    durability: result.durability,

    acd: result.impacts.acd,
    cch: result.impacts.cch,
    etf: result.impacts["etf-c"],
    fru: result.impacts.fru,
    fwe: result.impacts.fwe,
    htc: result.impacts["htc-c"],
    htn: result.impacts["htn-c"],
    ior: result.impacts.ior,
    ldu: result.impacts.ldu,
    mru: result.impacts.mru,
    ozd: result.impacts.ozd,
    pco: result.impacts.pco,
    pma: result.impacts.pma,
    swe: result.impacts.swe,
    tre: result.impacts.tre,
    wtu: result.impacts.wtu,
    microfibers: result.complementsImpacts.microfibers,
    outOfEuropeEOL: result.complementsImpacts.outOfEuropeEOL,
    ...lifeCycleValues,
  }
}

export const saveEcobalyseResults = async (products: ParsedProductValidation[]) =>
  Promise.all(
    products.map(async (product) => {
      try {
        const informations = computeBatchInformations(
          product.informations[0].price,
          product.informations[0].numberOfReferences,
          product.informations,
        )

        const scores = await Promise.all(
          informations.map((information) => computeEcobalyseScore(convertProductToEcobalyse(information))),
        )

        const totalScore = scores.reduce((acc, score) => acc + score.score, 0)
        if (product.declaredScore && !scoreIsValid(product.declaredScore, totalScore)) {
          return failProducts([
            {
              id: product.id,
              error: `Le score déclaré (${product.declaredScore}) ne correspond pas au score calculé (${totalScore})`,
            },
          ])
        }

        await createProductScore(scores, product)
        return scores.map((score, index) => ({ ...score, id: product.informations[index].id }))
      } catch (error) {
        console.error("Error fetching Ecobalyse result:", error)
        await prismaClient.product.update({
          where: { id: product.id },
          data: { status: Status.Error, error: error instanceof Error ? error.message : "Unknown Ecobalyse error" },
        })
      }
    }),
  )

const reparationCosts: Record<string, number> = {
  chemise: 15,
  jean: 20,
  jupe: 15,
  manteau: 40,
  pantalon: 20,
  pull: 20,
  tshirt: 10,
  chaussettes: 4,
  calecon: 4,
  slip: 4,
  "maillot-de-bain": 15,
  "taie-oreiller": 5,
  "housse-de-protection": 30,
  drap: 14,
  "housse-de-couette": 25,
  couverture: 30,
  serviette: 10,
  peignoir: 20,
  tapis: 8,
  "gant-de-toilette": 2,
  nappe: 18,
  "serviette-de-table": 6,
  torchon: 3,
  serpillere: 5,
  tablier: 10,
  "gant-de-cuisine": 7,
  "gigoteuse-non-rembourree": 20,
  bonnet: 10,
  casquette: 10,
  voile: 10,
  bandeau: 10,
  echarpe: 15,
  "cravate-accessoires-formels": 10,
  "gants-moufles": 5,
  ceinture: 10,
  "tote-bag": 5,
}

export const computeBatchInformations = <T extends ProductInformationAPI | ParsedProductInformationValidation>(
  price: number | undefined,
  numberOfReferences: number | undefined,
  products: T[],
) => {
  const allProducts = products.flatMap((product) =>
    product.numberOfItem === undefined ? [product] : Array.from({ length: product.numberOfItem }, () => product),
  )

  if (price === undefined) {
    return allProducts.map((product) => ({
      ...product,
      price: undefined,
      numberOfReferences,
    }))
  }

  const ratios = allProducts.map((p) => {
    const ratio = reparationCosts["product" in p ? p.product : productMapping[p.category]] ?? 1
    return ratio
  })

  const totalRatio = ratios.reduce((acc, value) => acc + value, 0)
  const productsPrice = ratios.map((ratio) => (ratio / totalRatio) * price)

  return allProducts.map((product, i) => ({ ...product, price: productsPrice[i], numberOfReferences }))
}
