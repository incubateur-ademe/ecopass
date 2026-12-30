import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { Metadata } from "next"
import { redirect } from "next/navigation"
import { tryAndGetSession } from "../../../services/auth/redirect"
import AdminData from "../../../views/AdminData"
import {
  getOrganizationProductsByUserIdAndFilters,
  getOrganizationProductsCountByUserIdAndFilters,
  getOrganizationProductsPageData,
} from "../../../db/product"
import { canAccessFullData } from "../../../utils/authorization/authorizations"
import { getExportsByUserId } from "../../../db/export"
import { PageProps } from "../../../types/Next"
import { getUser } from "../../../db/user"
import Block from "../../../components/Block/Block"

export const metadata: Metadata = {
  title: "Extraction des données - Affichage environnemental",
}

async function AdminDataContent({
  userId,
  page,
  filters,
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
}) {
  const user = await getUser(userId)
  if (!user) {
    return null
  }

  const [{ brands, categories, declarants }, exports, products, productCount] = await Promise.all([
    getOrganizationProductsPageData(userId),
    getExportsByUserId(userId, true),
    getOrganizationProductsByUserIdAndFilters(user, page - 1, 10, filters),
    getOrganizationProductsCountByUserIdAndFilters(user, filters),
  ])

  return (
    <AdminData
      userId={userId}
      currentPage={page}
      products={products}
      productCount={productCount.reduce((acc, { count }) => acc + count, 0)}
      filters={filters}
      brands={brands}
      declarants={declarants}
      categories={categories}
      exports={exports}
    />
  )
}

const AdminDataPage = async ({ searchParams }: PageProps) => {
  const session = await tryAndGetSession(true, true)
  if (!canAccessFullData(session.user.role)) {
    return redirect("/")
  }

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
    <Suspense
      fallback={
        <Block>
          <h1>Extraction des données</h1>
          <div>Chargement...</div>
        </Block>
      }>
      <StartDsfrOnHydration />
      <AdminDataContent userId={session.user.id} page={page} filters={filters} />
    </Suspense>
  )
}

export default AdminDataPage
