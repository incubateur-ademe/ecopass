import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import type { Metadata } from "next"
import type { PageProps } from "../../types/Next"
import SearchProducts from "../../views/SearchProducts"
import { getAllBrands, searchProducts } from "../../db/product"
import SearchPageHeader from "../../components/Search/SearchPageHeader"

export const metadata: Metadata = {
  title: "Recherche de produits - Affichage environnemental",
}

interface SearchContentProps {
  page: number
  brandId?: string
  search?: string
  category?: string
}

async function SearchContent({ page, brandId, search, category }: SearchContentProps) {
  const size = 20
  const [brands, { products, total }] = await Promise.all([
    getAllBrands(),
    searchProducts({ page, size, brandId, search, category }),
  ])

  return (
    <SearchProducts
      page={page}
      size={size}
      total={total}
      products={products}
      brands={brands}
      selectedBrandId={brandId}
      searchQuery={search}
      selectedCategory={category}
    />
  )
}

const SearchProductsPage = async ({ searchParams }: PageProps) => {
  const params = await searchParams
  const page = params.page ? parseInt(params.page as string, 10) : 1
  const brandId = params.brandId ? (params.brandId as string) : undefined
  const search = params.search ? (params.search as string) : undefined
  const category = params.category ? (params.category as string) : undefined

  return (
    <Suspense
      fallback={
        <SearchPageHeader>
          <div>Chargement...</div>
        </SearchPageHeader>
      }>
      <StartDsfrOnHydration />
      <SearchContent page={page} brandId={brandId} search={search} category={category} />
    </Suspense>
  )
}

export default SearchProductsPage
