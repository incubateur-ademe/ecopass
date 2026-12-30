import { Product, ProductInformation } from "@prisma/client"
import { Accessory, Material, Prisma } from "@prisma/client"
import { ConfidenceLevel, Status, UserType } from "@prisma/enums"
import { ParsedProductValidation } from "../services/validation/product"
import { decryptProductFields } from "../utils/encryption/encryption"
import { productCategories } from "../utils/types/productCategory"
import { prismaClient } from "./prismaClient"
import { checkOldProduct, ProductDeclarationContext } from "../services/validation/oldProduct"
import { countProductsByCategory, getProductCategory } from "../utils/product/category"
import { BATCH_CATEGORY } from "../utils/product/category"
import { ProductCheckResult } from "../services/validation/productCheckResult"
import { simplifyValue } from "../utils/parsing/parsing"
import { getBrandById } from "./brands"
import { FullUser, getUser } from "./user"
import { canExportFullProducts } from "../utils/authorization/authorizations"
import { getMeanScores, MeanScores } from "./score"
import { displayOrganisationFullName } from "../utils/organization/name"
import { ProductCategory } from "../types/Product"

const batchSize = 25_000
export type ProductFilters = {
  brandId?: string
  category?: string
  declarant?: string
  dateFrom?: Date
  dateTo?: Date
  search?: string
}

export const createProducts = async (
  {
    products,
    materials,
    accessories,
    informations,
  }: {
    products: Product[]
    materials: Material[]
    accessories: Accessory[]
    informations: (ProductInformation & { materials: undefined; accessories: undefined })[]
  },
  currentUser: ProductDeclarationContext,
) => {
  return prismaClient.$transaction(
    async (transaction) => {
      const productsToCreate = []
      const ids = new Set<string>()

      for (const product of products) {
        const brand = product.brandId ? await getBrandById(product.brandId) : null
        if (!brand) {
          await transaction.product.create({
            data: {
              ...product,
              brandId: null,
              status: Status.Error,
              error: "La marque spécifiée n'existe pas",
            },
          })
          continue
        }

        const oldProductCheck = await checkOldProduct(product.gtins, product.hash, product.confidenceLevel, currentUser)

        if (oldProductCheck.result === ProductCheckResult.Unchanged && oldProductCheck.lastProduct) {
          await transaction.uploadProduct.create({
            data: {
              productId: oldProductCheck.lastProduct.id,
              uploadId: product.uploadId,
              uploadOrder: product.uploadOrder || 0,
            },
          })
          continue
        }
        if (oldProductCheck.result === ProductCheckResult.TooRecent && oldProductCheck.lastProduct) {
          await transaction.product.create({
            data: {
              ...product,
              status: Status.Error,
              error: "Un produit avec le même GTIN a été déclaré trop récemment",
            },
          })
          continue
        }
        if (oldProductCheck.result === ProductCheckResult.HigherConfidence && oldProductCheck.lastProduct) {
          await transaction.product.create({
            data: {
              ...product,
              status: Status.Error,
              error: "Un produit avec le même GTIN a été déclaré avec une confiance plus élevée",
            },
          })
          continue
        }
        const category = getProductCategory(informations.filter((i) => i.productId === product.id))
        productsToCreate.push({
          ...product,
          category,
        })
        ids.add(product.id)
      }

      if (productsToCreate.length > 0) {
        await transaction.product.createMany({
          data: productsToCreate,
        })

        const informationsToCreate = informations.filter((i) => i.productId && ids.has(i.productId))
        const informationsIds = new Set<string>(informationsToCreate.map((i) => i.id))

        const materialsToCreate = materials.filter((m) => m.productId && informationsIds.has(m.productId))
        const accessoriesToCreate = accessories.filter((a) => a.productId && informationsIds.has(a.productId))

        await transaction.productInformation.createMany({
          data: informationsToCreate,
        })

        await Promise.all([
          materialsToCreate.length > 0
            ? transaction.material.createMany({
                data: materialsToCreate,
              })
            : Promise.resolve(),
          accessoriesToCreate.length > 0
            ? transaction.accessory.createMany({
                data: accessoriesToCreate,
              })
            : Promise.resolve(),
        ])
      }
      return productsToCreate.length
    },
    { timeout: 180000 },
  )
}

export const createProductScore = async (
  scores: Omit<Prisma.ScoreCreateInput, "standardized">[],
  product: ParsedProductValidation,
) => {
  const score = scores.reduce((acc, value) => acc + value.score, 0)
  const mass = product.informations.map((info) => info.mass).reduce((acc, value) => acc + value, 0)
  await prismaClient.$transaction(async (transaction) =>
    Promise.all([
      transaction.product.update({
        where: { id: product.id },
        data: {
          status: Status.Done,
          score: score,
          standardized: (score / mass) * 0.1,
        },
      }),
      transaction.score.createMany({
        data: scores.map((score, index) => ({
          ...score,
          productId: product.informations[index].id,
          standardized: (score.score / product.informations[index].mass) * 0.1,
        })),
      }),
    ]),
  )

  return applyMeanScoreToProduct(product.id)
}

export const getProductsToProcess = async (take: number) => {
  const products = await prismaClient.product.findMany({
    where: {
      status: Status.Pending,
    },
    include: {
      informations: {
        include: {
          materials: true,
          accessories: true,
        },
      },
      upload: {
        include: {
          createdBy: {
            include: {
              organization: {
                select: {
                  name: true,
                  authorizedBy: {
                    select: {
                      from: { select: { name: true, brands: { select: { name: true, id: true, active: true } } } },
                    },
                    where: { active: true },
                  },
                  brands: { select: { name: true, id: true, active: true } },
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    take,
  })

  return products.map((product) => ({
    ...product,
    informations: product.informations.map((information) => decryptProductFields(information)),
  }))
}

export const productWithScoreSelect = {
  id: true,
  gtins: true,
  category: true,
  notRegulatory: true,
  internalReference: true,
  brand: { select: { id: true, name: true, organization: { select: { displayName: true, id: true } } } },
  createdAt: true,
  score: true,
  standardized: true,
  meanScore: true,
  meanStandardized: true,
  confidenceLevel: true,
  informations: {
    select: {
      categorySlug: true,
      mainComponent: true,
      score: {
        select: {
          score: true,
          standardized: true,
          durability: true,
          acd: true,
          cch: true,
          etf: true,
          fru: true,
          fwe: true,
          htc: true,
          htn: true,
          ior: true,
          ldu: true,
          mru: true,
          ozd: true,
          pco: true,
          pma: true,
          swe: true,
          tre: true,
          wtu: true,
          microfibers: true,
          outOfEuropeEOL: true,
          materials: true,
          spinning: true,
          fabric: true,
          dyeing: true,
          making: true,
          usage: true,
          endOfLife: true,
          transport: true,
          trims: true,
        },
      },
    },
  },
  upload: {
    select: {
      version: true,
      createdBy: {
        select: {
          id: true,
          type: true,
        },
      },
      organization: { select: { name: true, displayName: true, id: true } },
    },
  },
} satisfies Prisma.ProductSelect

export type ProductWithScoreBase = Prisma.ProductGetPayload<{ select: typeof productWithScoreSelect }>

export type ProductWithScore = ProductWithScoreBase & {
  meanScores: MeanScores
  score: number | null
  standardized: number | null
}

export const getProductWithScoreHistory = async (gtin: string, page: number, pageSize: number) => {
  const products = await prismaClient.product.findMany({
    select: productWithScoreSelect,
    where: {
      gtins: { has: decodeURIComponent(gtin) },
      status: Status.Done,
    },
    orderBy: { createdAt: "desc" },
    skip: page * pageSize,
    take: pageSize,
  })

  return (await Promise.all(products.map((product) => withMeanScores(product)))).filter((product) => product !== null)
}

export const getProductWithScoreHistoryCount = async (gtin: string) => {
  return prismaClient.product.count({
    where: {
      gtins: { has: decodeURIComponent(gtin) },
      status: Status.Done,
    },
  })
}

export const getProductWithScore = async (gtin: string) => {
  const product = await prismaClient.product.findFirst({
    select: productWithScoreSelect,
    where: {
      gtins: { has: decodeURIComponent(gtin) },
      status: Status.Done,
    },
    orderBy: { createdAt: "desc" },
  })

  return withMeanScores(product)
}

export const getProductByGtin = async (gtin: string, id?: string) =>
  prismaClient.product.findFirst({
    select: { internalReference: true },
    where: {
      gtins: { has: decodeURIComponent(gtin) },
      id,
      status: Status.Done,
    },
    orderBy: { createdAt: "desc" },
  })

export const getOldProductWithScore = async (gtin: string, version: string) => {
  const product = await prismaClient.product.findFirst({
    select: productWithScoreSelect,
    where: {
      gtins: { has: decodeURIComponent(gtin) },
      id: version,
      status: Status.Done,
    },
    orderBy: { createdAt: "desc" },
  })

  return withMeanScores(product)
}
export const getProducts = async (
  where: Pick<
    Prisma.ProductWhereInput,
    "upload" | "informations" | "uploadId" | "createdAt" | "brandId" | "status" | "AND"
  >,
  skip?: number,
  take?: number,
) => {
  const uniqueGtins = await prismaClient.product.findMany({
    where: {
      status: Status.Done,
      ...where,
    },
    select: { internalReference: true },
    distinct: ["internalReference"],
    orderBy: [{ createdAt: "desc" }, { internalReference: "asc" }],
    skip,
    take,
  })
  const allProducts = await prismaClient.product.findMany({
    where: {
      internalReference: { in: uniqueGtins.map(({ internalReference }) => internalReference) },
      ...where,
      status: Status.Done,
    },
    select: productWithScoreSelect,
    orderBy: { createdAt: "desc" },
  })

  const results = await Promise.all(
    allProducts
      .filter(
        (product, index, self) => self.findIndex((p) => p.internalReference === product.internalReference) === index,
      )
      .map((product) => withMeanScores(product)),
  )
  return results.filter((product) => product !== null)
}

export const countPublicProductsByBrandId = async (
  brandId: string | undefined,
  category: string | undefined,
  organization: string | undefined,
  from: Date | undefined,
  to: Date | undefined,
) => {
  const baseWhere = {
    status: Status.Done,
    brandId,
    upload: organization ? { organizationId: organization } : undefined,
    createdAt: {
      gte: from,
      lte: to,
    },
  } as Prisma.ProductWhereInput

  const where = await applyBatchCategoryFilter(baseWhere, category)

  const result = await prismaClient.product.groupBy({
    by: ["internalReference"],
    where: where,
  })
  return result.length
}

export const getPublicProductsByBrandId = async (brandId: string, page: number) => {
  return getProducts(
    {
      status: Status.Done,
      brandId,
    },
    (page - 1) * 10,
    10,
  )
}

export const getOrganizationProductsCountByUserIdAndFilters = async (
  user: FullUser | null,
  filters?: ProductFilters,
) => {
  if (!user) {
    return []
  }

  const where = await getProductsBaseWhere(user, filters)
  const uniqueGtins = await prismaClient.product.findMany({
    where,
    select: { id: true },
    distinct: ["internalReference"],
    orderBy: [{ createdAt: "desc" }, { internalReference: "asc" }],
  })

  const categoryCounts: Record<
    string,
    {
      slug: ProductCategory
      count: number
    }
  > = {}

  for (let index = 0; index < uniqueGtins.length; index += batchSize) {
    const batchIds = uniqueGtins.slice(index, index + batchSize).map((p) => p.id)
    const products = await prismaClient.product.findMany({
      where: { ...where, id: { in: batchIds } },
      select: { category: true },
      orderBy: { createdAt: "desc" },
    })

    const batchCounts = countProductsByCategory(products)
    for (const item of batchCounts) {
      if (!categoryCounts[item.slug]) {
        categoryCounts[item.slug] = {
          slug: item.slug,
          count: 0,
        }
      }
      categoryCounts[item.slug].count += item.count
    }
  }

  return Object.values(categoryCounts).sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug))
}

export const getOrganizationProductsByUserIdAndFilters = async (
  user: FullUser | null,
  page: number,
  size: number | undefined,
  filters?: ProductFilters,
) => {
  if (!user) {
    return []
  }

  const where = await getProductsBaseWhere(user, filters)
  return size ? getProducts(where, (page || 0) * size, size) : getProducts(where)
}
export const getProductsByUploadId = async (uploadId: string) => {
  const upload = await prismaClient.upload.findFirst({
    where: {
      id: uploadId,
    },
    select: {
      createdBy: {
        include: {
          organization: {
            select: {
              name: true,
              authorizedBy: {
                select: { from: { select: { name: true, brands: { select: { name: true } } } } },
                where: { active: true },
              },
              brands: { select: { name: true } },
            },
          },
        },
      },
      products: {
        include: {
          informations: {
            include: {
              materials: true,
              accessories: true,
              score: true,
            },
          },
        },
      },
      reUploadProducts: {
        include: {
          product: {
            include: {
              informations: {
                include: {
                  materials: true,
                  accessories: true,
                  score: true,
                },
              },
            },
          },
        },
      },
    },
  })

  if (!upload) {
    return []
  }
  return [
    ...upload.products,
    ...upload.reUploadProducts.map(({ product, uploadOrder }) => ({ ...product, uploadOrder })),
  ]
    .sort((a, b) => (a.uploadOrder || 0) - (b.uploadOrder || 0))
    .map((product) => ({
      ...product,
      upload: { createdBy: upload.createdBy },
      informations: product.informations.map((information) => ({
        score: information.score,
        ...decryptProductFields(information),
      })),
    }))
}

export const failProducts = async (products: { id: string; error: string }[]) => {
  await Promise.all(
    products.map((product) =>
      prismaClient.product.update({
        where: { id: product.id },
        data: {
          status: Status.Error,
          error: product.error,
        },
      }),
    ),
  )
}

export const getOrganizationAuthorizedBrands = async (organizationId: string) => {
  const organization = await prismaClient.organization.findUnique({
    where: { id: organizationId },
    select: {
      id: true,
      brands: { select: { id: true } },
      authorizedBy: {
        select: { from: { select: { brands: { select: { id: true } } } } },
        where: { active: true },
      },
    },
  })

  if (!organization) {
    return new Set<string>([])
  }

  return new Set([
    ...organization.brands.map((brand) => brand.id),
    ...organization.authorizedBy.flatMap((auth) => auth.from.brands.map((brand) => brand.id)),
  ])
}

export const getAllBrands = async () => {
  const products = await prismaClient.product.findMany({
    where: {
      status: Status.Done,
    },
    select: {
      brand: { select: { id: true, name: true } },
    },
    distinct: ["brandId"],
  })

  return products
    .map((product) => product.brand)
    .filter((brand) => brand !== null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

const applyBatchCategoryFilter = async (baseWhere: Prisma.ProductWhereInput, category: string | undefined) => {
  if (category === BATCH_CATEGORY) {
    const productsWithMultipleInfos = await prismaClient.productInformation.groupBy({
      by: ["productId"],
      where: {
        mainComponent: null,
      },
      _count: {
        id: true,
      },
      having: {
        id: {
          _count: {
            gt: 1,
          },
        },
      },
    })

    const productIds = productsWithMultipleInfos.map((p) => p.productId).filter((id) => id !== null)
    return {
      ...baseWhere,
      id: { in: productIds },
    }
  } else if (category) {
    return {
      ...baseWhere,
      informations: {
        some: {
          categorySlug: productCategories[simplifyValue(category)] || category,
        },
      },
    }
  }
  return baseWhere
}

export const searchProducts = async (options: {
  page: number
  size: number
  brandId?: string
  search?: string
  category?: string
}) => {
  const baseWhere: Prisma.ProductWhereInput = {
    status: Status.Done,
    ...(options.brandId && { brandId: options.brandId }),
  }

  const where = await applyBatchCategoryFilter(baseWhere, options.category)
  const searchTerm = options.search?.trim()
  if (searchTerm) {
    where.AND = [
      {
        OR: [
          {
            gtins: {
              hasSome: [searchTerm],
            },
          },
          {
            internalReference: {
              contains: searchTerm,
              mode: "insensitive",
            },
          },
        ],
      },
    ]
  }

  const [uniqueReferences, total] = await Promise.all([
    prismaClient.product.findMany({
      where: where,
      select: { internalReference: true, createdAt: true },
      distinct: ["internalReference"],
      orderBy: [{ createdAt: "desc" }, { internalReference: "asc" }],
      skip: (options.page - 1) * options.size,
      take: options.size,
    }),
    prismaClient.product
      .groupBy({
        by: ["internalReference"],
        where: where,
      })
      .then((res) => res.length),
  ])

  const allProducts = await prismaClient.product.findMany({
    where: {
      internalReference: { in: uniqueReferences.map((r) => r.internalReference) },
      ...where,
    },
    select: productWithScoreSelect,
    orderBy: { createdAt: "desc" },
  })

  const productsMap = new Map<string, (typeof allProducts)[0]>()
  for (const product of allProducts) {
    const existing = productsMap.get(product.internalReference)
    if (!existing || product.createdAt > existing.createdAt) {
      productsMap.set(product.internalReference, product)
    }
  }

  const products = Array.from(productsMap.values())

  return {
    products,
    total,
  }
}

export type Products = Awaited<ReturnType<typeof searchProducts>>["products"]

export const getLastProductsByGtins = async (gtins: string[]) => {
  const products = await prismaClient.product.findMany({
    where: {
      gtins: { hasSome: gtins },
      status: Status.Done,
    },
    orderBy: { createdAt: "desc" },
    select: {
      hash: true,
      id: true,
      gtins: true,
      createdAt: true,
      confidenceLevel: true,
      upload: {
        select: {
          organizationId: true,
          createdBy: {
            select: {
              id: true,
              type: true,
              organizationId: true,
            },
          },
        },
      },
    },
  })

  return gtins
    .map((gtin) => products.find((product) => product.gtins.includes(gtin)))
    .filter((product) => product !== undefined)
}

export const getAllProducts = async () =>
  prismaClient.product.groupBy({
    by: ["internalReference"],
    where: {
      status: Status.Done,
    },
    _min: { createdAt: true },
  })

export const getProductCount = async () => {
  const distinctCount = await prismaClient.$queryRaw<[{ count: number }]>`
  SELECT COUNT(DISTINCT "internal_reference") as count 
  FROM "products" 
  WHERE status = ${Status.Done}
`

  return distinctCount[0].count
}

export const getProductCountByCategory = async () => {
  const allProducts = await prismaClient.product.findMany({
    where: {
      status: Status.Done,
    },
    select: {
      internalReference: true,
      category: true,
    },
    orderBy: [{ internalReference: "asc" }, { createdAt: "desc" }],
  })

  const uniqueProducts = []
  let lastInternalReference = null

  for (const product of allProducts) {
    if (product.internalReference !== lastInternalReference) {
      uniqueProducts.push(product)
      lastInternalReference = product.internalReference
    }
  }

  return uniqueProducts.reduce(
    (acc, product) => {
      const category = product.category
      if (!category) {
        return acc
      }
      acc[category] = acc[category] ? acc[category] + 1 : 1
      return acc
    },
    {} as Record<string, number>,
  )
}

export const getDistinctBrandCount = async () => {
  const brands = await prismaClient.product.findMany({
    where: {
      status: Status.Done,
      brandId: { not: null },
    },
    select: {
      brandId: true,
    },
    distinct: ["brandId"],
  })
  return brands.length
}

const getOrganizationProductsByUserId = async (user: FullUser | null, filters?: ProductFilters) => {
  if (!user) {
    return []
  }

  const where = await getProductsBaseWhere(user, filters)

  const products = await prismaClient.product.findMany({
    where,
    select: {
      brand: { select: { id: true, name: true } },
    },
    distinct: ["brandId"],
  })

  return products
    .map((product) => product.brand)
    .filter((brand) => brand !== null)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const getBrandsInformations = async () => {
  const products = await prismaClient.product.findMany({
    where: {
      status: Status.Done,
    },
    select: {
      internalReference: true,
      createdAt: true,
      brand: {
        select: { id: true, name: true, organization: { select: { id: true, name: true, displayName: true } } },
      },
      upload: {
        select: {
          organization: {
            select: {
              id: true,
              name: true,
              displayName: true,
            },
          },
        },
      },
    },
  })

  const aggregated = new Map<
    string,
    {
      brandId: string
      brandName: string
      declarant: string
      organizationId: string | null
      organizationName: string | null
      references: Set<string>
      firstDepositDate: Date
      lastDepositDate: Date
    }
  >()

  for (const product of products) {
    if (!product.brand) {
      continue
    }

    const declarant = product.upload.organization ? displayOrganisationFullName(product.upload.organization) : "Citoyen"

    const key = `${product.upload.organization?.id || "unknown"}::${product.brand.id}::${declarant}`
    const existing = aggregated.get(key)

    if (!existing) {
      aggregated.set(key, {
        brandId: product.brand.id,
        brandName: product.brand.name,
        declarant,
        organizationId: product.brand.organization ? product.brand.organization.id : null,
        organizationName: product.brand.organization ? displayOrganisationFullName(product.brand.organization) : null,
        references: new Set([product.internalReference]),
        firstDepositDate: product.createdAt,
        lastDepositDate: product.createdAt,
      })
    } else {
      existing.references.add(product.internalReference)
      if (product.createdAt < existing.firstDepositDate) {
        existing.firstDepositDate = product.createdAt
      }
      if (product.createdAt > existing.lastDepositDate) {
        existing.lastDepositDate = product.createdAt
      }
    }
  }

  return Array.from(aggregated.values()).map((info) => ({
    ...info,
    references: undefined,
    totalProducts: info.references.size,
  }))
}

export const getLastBrands = async () => {
  const brands = await prismaClient.product.groupBy({
    by: ["brandId"],
    where: {
      status: Status.Done,
      brandId: { not: null },
      confidenceLevel: ConfidenceLevel.High,
    },
    _max: { createdAt: true },
    orderBy: { _max: { createdAt: "desc" } },
    take: 5,
  })

  const brandsDetails = await prismaClient.brand.findMany({
    where: { id: { in: brands.map((b) => b.brandId).filter((brand) => brand !== null) } },
    select: { id: true, name: true },
  })

  return brands.map((brand) => brandsDetails.find((b) => b.id === brand.brandId)).filter((brand) => brand !== undefined)
}

const getPayload = {
  include: {
    brand: {
      select: {
        id: true,
        name: true,
        organization: {
          select: { name: true, displayName: true, siret: true },
        },
      },
    },
    upload: {
      select: {
        version: true,
        createdBy: {
          select: {
            id: true,
            type: true,
          },
        },
        organization: {
          select: { id: true, name: true, displayName: true, siret: true },
        },
      },
    },
    informations: {
      include: {
        materials: true,
        accessories: true,
        score: true,
      },
    },
  },
}

export const forEachLatestProductsByBrandIdForExport = async (
  onBatch: (products: Prisma.ProductGetPayload<typeof getPayload>[]) => Promise<void> | void,
  user: FullUser,
  filters: ProductFilters,
) => {
  const where = await getProductsBaseWhere(user, filters)
  const latest = await prismaClient.product.findMany({
    where,
    select: { id: true, internalReference: true, createdAt: true },
    distinct: ["internalReference"],
    orderBy: [{ internalReference: "asc" }, { createdAt: "desc" }],
  })

  if (latest.length === 0) {
    return 0
  }

  const latestIds = latest.map((row) => row.id)
  let processedProducts = 0

  for (let index = 0; index < latestIds.length; index += batchSize) {
    const batchIds = latestIds.slice(index, index + batchSize)

    const batchProducts = await prismaClient.product.findMany({
      where: {
        id: { in: batchIds },
      },
      ...getPayload,
      orderBy: [{ internalReference: "asc" }, { createdAt: "desc" }],
    })

    processedProducts += batchProducts.length
    await onBatch(batchProducts)
  }

  return processedProducts
}

export const applyMeanScoreToProduct = async (productId: string) => {
  const product = await prismaClient.product.findUnique({
    where: { id: productId },
    select: productWithScoreSelect,
  })

  if (!product) {
    return null
  }

  const meanScores = await getMeanScores(product)

  await prismaClient.product.update({
    where: { id: productId },
    data: {
      meanScore: meanScores.score,
      meanStandardized: meanScores.standardized,
    },
  })

  return meanScores
}

const withMeanScores = async (product: ProductWithScoreBase | null) => {
  if (!product) {
    return product
  }

  const meanScores = await getMeanScores(product)
  return {
    ...product,
    meanScores,
  }
}

const getOrganizationProductCategories = async (user: FullUser | null, filters?: ProductFilters) => {
  if (!user) {
    return []
  }

  const where = await getProductsBaseWhere(user, filters)
  const products = await prismaClient.product.findMany({
    where,
    select: {
      informations: {
        select: {
          categorySlug: true,
          mainComponent: true,
        },
      },
      internalReference: true,
    },
    distinct: ["internalReference"],
  })
  const categories = new Set<string>()

  for (const product of products) {
    const category = getProductCategory(product.informations)
    if (category) {
      categories.add(category)
    }
  }

  return Array.from(categories).sort()
}

const getOrganizationProductDeclarants = async (user: FullUser | null, filters?: ProductFilters) => {
  if (!user) {
    return []
  }

  const where = await getProductsBaseWhere(user, filters)
  const products = await prismaClient.product.findMany({
    where,
    select: {
      upload: {
        select: {
          createdBy: {
            select: {
              id: true,
              type: true,
              organization: {
                select: {
                  displayName: true,
                },
              },
            },
          },
        },
      },
    },
    distinct: ["uploadId"],
  })

  const declarants = new Set<string>()

  for (const product of products) {
    const declarant = product.upload.createdBy
    if (declarant.type === UserType.PROFESSIONNEL) {
      if (declarant.organization?.displayName) {
        declarants.add(declarant.organization.displayName)
      }
    } else if (declarant.id === user.id) {
      declarants.add("Moi")
    } else {
      declarants.add("Citoyen")
    }
  }

  return Array.from(declarants)
}

export const getProductsBaseWhere = async (user: FullUser, filters?: ProductFilters) => {
  const authorizedBrandIds = user.organization
    ? [
        ...user.organization.brands.map((brand) => brand.id),
        ...user.organization.authorizedBy.flatMap((auth) => auth.from.brands.map((brand) => brand.id)),
      ]
    : []

  const baseWhere: Prisma.ProductWhereInput = canExportFullProducts(user.role, filters?.brandId)
    ? { status: Status.Done }
    : user.type === UserType.CITOYEN || !user.organization
      ? { status: Status.Done, upload: { createdById: user.id } }
      : {
          OR: [
            {
              brandId: { in: authorizedBrandIds },
              status: Status.Done,
            },
            {
              upload: { organizationId: user.organization.id },
              status: Status.Done,
            },
          ],
        }

  if (!filters || Object.keys(filters).length === 0) {
    return baseWhere
  }

  const andConditions = [baseWhere]

  if (filters.brandId) {
    andConditions.push({ brandId: filters.brandId })
  }

  if (filters.declarant) {
    let createdByFilter: Prisma.UserWhereInput

    switch (filters.declarant) {
      case "Moi":
        createdByFilter = { id: user.id }
        break
      case "Citoyen":
        createdByFilter = { type: UserType.CITOYEN, organization: null }
        break
      default:
        createdByFilter = { organization: { displayName: filters.declarant } }
    }

    andConditions.push({
      upload: {
        createdBy: createdByFilter,
      },
    })
  }

  if (filters.dateFrom || filters.dateTo) {
    const createdAtFilter: Prisma.DateTimeFilter = {}
    if (filters.dateFrom) {
      createdAtFilter.gte = filters.dateFrom
    }
    if (filters.dateTo) {
      createdAtFilter.lte = filters.dateTo
    }
    andConditions.push({
      createdAt: createdAtFilter,
    })
  }

  if (filters.search) {
    andConditions.push({
      OR: [
        {
          gtins: {
            hasSome: [filters.search],
          },
        },
        {
          internalReference: {
            contains: filters.search,
            mode: "insensitive",
          },
        },
      ],
    })
  }

  return applyBatchCategoryFilter(
    andConditions.length > 1 ? { AND: andConditions } : andConditions[0],
    filters?.category,
  )
}

export const getOrganizationProductsPageData = async (userId: string, filters?: ProductFilters) => {
  const user = await getUser(userId)

  const [brands, productsCount, categories, declarants] = await Promise.all([
    getOrganizationProductsByUserId(user, filters),
    getOrganizationProductsCountByUserIdAndFilters(user, filters),
    getOrganizationProductCategories(user, filters),
    getOrganizationProductDeclarants(user, filters),
  ])

  return {
    brands,
    productsCount,
    categories,
    declarants,
  }
}

export type CostDistribution = {
  min: number
  max: number
  average: number
  values: number[]
}

export const getCostPer100gDistribution = async (
  category: string | null,
  standardized: number,
  numberOfQuantiles: number,
) => {
  if (category === BATCH_CATEGORY) {
    return null
  }

  const result = await prismaClient.$queryRaw<
    Array<{
      meanStandardized: number
    }>
  >(
    Prisma.sql`
      SELECT DISTINCT ON (p.internal_reference)
        p.mean_standardized as "meanStandardized"
      FROM "products" p
      WHERE p.status = 'Done'
        AND p.category = ${category} 
        AND p.mean_standardized IS NOT NULL
        AND p.confidence_level = 'High'
      ORDER BY p.internal_reference, p.created_at DESC
    `,
  )
  if (!result || result.length === 0) {
    return null
  }

  const costs = result.map((row) => row.meanStandardized).sort((a, b) => a - b)

  const min = Math.floor(costs[0])
  const max = Math.ceil(costs[costs.length - 1])
  const average = costs.reduce((a, b) => a + b, 0) / costs.length

  const quantiles = Array.from({ length: numberOfQuantiles }).map(
    (_, i) => min + (i / (numberOfQuantiles - 1)) * (max - min),
  )
  let averageQuantileIndex = 0
  let valuePercentileIndex = 0

  const counts = [] as number[]
  const mean = standardized

  for (let i = 0; i < quantiles.length - 1; i++) {
    const lowerBound = quantiles[i]
    const upperBound = quantiles[i + 1]
    counts.push(costs.filter((value) => value >= lowerBound && value < upperBound).length)
    if (lowerBound <= average && average < upperBound) {
      averageQuantileIndex = i
    }
    if (mean && lowerBound <= mean && mean < upperBound) {
      valuePercentileIndex = i
    }
  }

  const valuePercentile = mean !== null ? (costs.filter((c) => c < mean).length / costs.length) * 100 : 0

  return {
    category,
    min,
    max,
    averageQuantileIndex,
    average,
    counts,
    valuePercentile,
    valuePercentileIndex,
  }
}

export type Distribution = Awaited<ReturnType<typeof getCostPer100gDistribution>>
