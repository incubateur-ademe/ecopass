import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { getBrandById, getBrandWithProducts } from "../../../db/brands"
import { Metadata } from "next"
import { tryAndGetSession } from "../../../services/auth/redirect"
import { canAccessAdminSpace, canViewAsDgccrf } from "../../../utils/authorization/authorizations"
import { PageProps } from "../../../types/Next"
import { notFound } from "next/navigation"
import Block from "../../../components/Block/Block"
import BrandHeader from "../../../components/Brand/BrandHeader"
import BrandProductsTable from "../../../components/Brand/BrandProductsTable"
import DGCCRFBrandProductsTable from "../../../components/Brand/DGCCRFBrandProductsTable"
import {
  getOrganizationProductsByUserIdAndFilters,
  getOrganizationProductsCountByUserIdAndFilters,
  getOrganizationProductsPageData,
  getPublicProductsByBrandId,
} from "../../../db/product"
import { getExportsByUserId } from "../../../db/export"
import { getUser } from "../../../db/user"
import ExportsTable from "../../../components/Product/Export/ExportsTable"
import BrandPageHeader from "../../../components/Brand/BrandPageHeader"
import { UserRole } from "@prisma/enums"

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brandId } = await params
  const brandData = await getBrandById(brandId || "")

  if (!brandData) {
    return {
      title: "Marque - Affichage environnemental",
    }
  }

  return {
    title: `${brandData.name} - Affichage environnemental`,
  }
}

interface BrandContentProps {
  brandId: string
  userId?: string
  isDGCCRF: boolean
  role?: UserRole | null
  page: number
  filters: {
    brandId: string
    category?: string
    declarant?: string
    dateFrom?: Date
    dateTo?: Date
    search?: string
  }
}

async function BrandContent({ brandId, userId, isDGCCRF, role, page, filters }: BrandContentProps) {
  const brandData = await getBrandWithProducts(brandId || "")
  if (!brandData) {
    return notFound()
  }

  const Layout = (
    <Block
      type='yellow'
      breadCrumbs={{
        currentPageLabel: brandData.name,
        segments:
          isDGCCRF && brandData.organization
            ? [
                { linkProps: { href: "/" }, label: "Accueil" },
                {
                  linkProps: { href: `/organisations/${brandData.organization.id}` },
                  label: `Organisation - ${brandData.organization.displayName}`,
                },
              ]
            : [
                { linkProps: { href: "/" }, label: "Accueil" },
                { linkProps: { href: "/marques" }, label: "Marques" },
              ],
      }}>
      <BrandHeader brand={brandData} isAdmin={canAccessAdminSpace(role)} />
    </Block>
  )

  if (userId && isDGCCRF) {
    const user = await getUser(userId)
    const [{ brands, categories, declarants }, exports, products, productCount] = await Promise.all([
      getOrganizationProductsPageData(userId, { brandId }),
      getExportsByUserId(userId, true),
      getOrganizationProductsByUserIdAndFilters(user, page - 1, 10, filters),
      getOrganizationProductsCountByUserIdAndFilters(user, filters),
    ])
    return (
      <>
        {Layout}
        <Block>
          <DGCCRFBrandProductsTable
            userId={userId}
            products={products}
            currentPage={page}
            brandId={brandData.id}
            productCount={productCount.reduce((acc, { count }) => acc + count, 0)}
            brands={brands}
            categories={categories}
            declarants={declarants}
            exports={exports}
            filters={filters}
          />
        </Block>
        {exports.length > 0 && (
          <Block>
            <h2 id='exports'>Vos exports de données</h2>
            <ExportsTable exports={exports} admin />
          </Block>
        )}
      </>
    )
  }

  const products = await getPublicProductsByBrandId(brandData.id, page)
  return (
    <>
      {Layout}
      <Block>
        <BrandProductsTable
          products={products}
          currentPage={page}
          brandId={brandData.id}
          productCount={brandData.productsByCategory.reduce((acc, { count }) => acc + count, 0)}
        />
      </Block>
    </>
  )
}

const BrandPage = async ({ params, searchParams }: PageProps) => {
  const session = await tryAndGetSession(false, false)
  const role = (session?.user?.role as UserRole | undefined) || undefined
  const { brandId } = await params

  const searchParamsData = await searchParams
  const page = searchParamsData.page ? parseInt(searchParamsData.page as string, 10) : 1
  const search = searchParamsData.search ? (searchParamsData.search as string) : undefined
  const category = searchParamsData.category ? (searchParamsData.category as string) : undefined
  const declarant = searchParamsData.declarant ? (searchParamsData.declarant as string) : undefined
  const dateFrom = searchParamsData.dateFrom ? new Date(searchParamsData.dateFrom as string) : undefined
  const dateTo = searchParamsData.dateTo ? new Date(searchParamsData.dateTo as string) : undefined

  const filters = {
    brandId: brandId || "",
    category,
    declarant,
    dateFrom,
    dateTo,
    search,
  }

  const isDGCCRF = canViewAsDgccrf(role)

  return (
    <Suspense
      fallback={
        <BrandPageHeader>
          <div>Chargement...</div>
        </BrandPageHeader>
      }>
      <StartDsfrOnHydration />
      <BrandContent
        brandId={brandId || ""}
        userId={session?.user?.id}
        isDGCCRF={isDGCCRF}
        role={role}
        page={page}
        filters={filters}
      />
    </Suspense>
  )
}

export default BrandPage
