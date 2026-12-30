import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import ProductsView from "../../views/Products"
import { PageProps } from "../../types/Next"
import { OrganizationType } from "@prisma/enums"
import { Metadata } from "next"
import { getOrganizationProductsPageData } from "../../db/product"
import { tryAndGetSession } from "../../services/auth/redirect"
import HelpBanner from "../../components/Help/HelpBanner"
import { getUserOrganizationType } from "../../db/user"
import { getExportsByUserId } from "../../db/export"
import ProductsPageHeader from "../../components/Products/ProductsPageHeader"

export const metadata: Metadata = {
  title: "Mes produits - Affichage environnemental",
}

async function ProductsContent({
  userId,
  page,
  filters,
  organizationType,
}: {
  userId: string
  page: number
  filters: {
    brandId?: string
    category?: string
    declarant?: string
    dateFrom?: Date
    dateTo?: Date
    search?: string
  }
  organizationType?: OrganizationType
}) {
  const [{ brands, productsCount, categories, declarants }, exports] = await Promise.all([
    getOrganizationProductsPageData(userId),
    getExportsByUserId(userId),
  ])

  return (
    <ProductsView
      page={page}
      productsCount={productsCount}
      brands={brands}
      filters={filters}
      organizationType={organizationType}
      categories={categories}
      declarants={declarants}
      exports={exports}
    />
  )
}

const ProductsPage = async ({ searchParams }: PageProps) => {
  const session = await tryAndGetSession(true, false)
  const organizationType = (await getUserOrganizationType(session.user.id)) || undefined

  const params = await searchParams
  const page = params.page ? parseInt(params.page as string, 10) : 1
  const search = params.search ? (params.search as string) : undefined
  const brand = params.brand ? (params.brand as string) : undefined
  const category = params.category ? (params.category as string) : undefined
  const declarant = params.declarant ? (params.declarant as string) : undefined
  const dateFrom = params.dateFrom ? new Date(params.dateFrom as string) : undefined
  const dateTo = params.dateTo ? new Date(params.dateTo as string) : undefined

  const filters = {
    brandId: brand,
    category,
    declarant,
    dateFrom,
    dateTo,
    search,
  }

  return (
    <>
      <Suspense
        fallback={
          <ProductsPageHeader>
            <div>Chargement...</div>
          </ProductsPageHeader>
        }>
        <StartDsfrOnHydration />
        <ProductsContent userId={session.user.id} page={page} filters={filters} organizationType={organizationType} />
      </Suspense>
      <HelpBanner organizationType={organizationType} />
    </>
  )
}

export default ProductsPage
