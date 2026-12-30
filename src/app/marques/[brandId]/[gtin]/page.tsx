import { getProductByGtin, getProductWithScore } from "../../../../db/product"
import Product from "../../../../views/Product"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import EmptyProduct from "../../../../views/EmptyProduct"
import type { Metadata } from "next"
import { tryAndGetSession } from "../../../../services/auth/redirect"
import { canViewAsDgccrf } from "../../../../utils/authorization/authorizations"
import ProductPageHeader from "../../../../components/Products/ProductPageHeader"

type Props = {
  params: Promise<{ gtin: string; brandId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gtin } = await params
  const product = await getProductByGtin(gtin)

  if (!product) {
    return {
      title: "Produit - Affichage environnemental",
    }
  }

  return {
    title: `${product.internalReference} - Affichage environnemental`,
  }
}

async function BrandProductContent({
  gtin,
  brandId,
  userId,
  isPro,
  isDGCCRF,
}: {
  gtin: string
  brandId: string
  userId?: string
  isPro: boolean
  isDGCCRF: boolean
}) {
  const product = await getProductWithScore(gtin)
  return product ? (
    <Product
      userId={userId}
      product={product}
      gtin={gtin}
      isPro={isPro}
      brandId={brandId}
      breadCrumbs={{
        currentPageLabel: product.internalReference,
        segments:
          isDGCCRF && product.brand?.organization
            ? [
                { linkProps: { href: "/" }, label: "Accueil" },
                {
                  linkProps: { href: `/organisations/${product.brand.organization.id}` },
                  label: `Organisation - ${product.brand.organization.displayName}`,
                },
                { linkProps: { href: `/marques/${product.brand?.id}` }, label: `Marque - ${product.brand.name}` },
              ]
            : [
                { linkProps: { href: "/" }, label: "Accueil" },
                { linkProps: { href: `/marques/${product.brand?.id}` }, label: `Marque - ${product.brand?.name}` },
              ],
      }}
    />
  ) : (
    <EmptyProduct />
  )
}

const ProductPage = async (props: Props) => {
  const session = await tryAndGetSession(false, false)
  const role = session?.user?.role
  const params = await props.params

  return (
    <Suspense
      fallback={
        <ProductPageHeader>
          <div>Chargement...</div>
        </ProductPageHeader>
      }>
      <StartDsfrOnHydration />
      <BrandProductContent
        gtin={params.gtin}
        brandId={params.brandId}
        userId={session?.user?.id}
        isPro={!!session}
        isDGCCRF={canViewAsDgccrf(role)}
      />
    </Suspense>
  )
}

export default ProductPage
