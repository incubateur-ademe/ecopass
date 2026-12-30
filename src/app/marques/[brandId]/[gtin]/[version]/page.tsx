import { getOldProductWithScore, getProductWithScore, getProductByGtin } from "../../../../../db/product"
import Product from "../../../../../views/Product"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import EmptyProduct from "../../../../../views/EmptyProduct"
import type { Metadata } from "next"
import { tryAndGetSession } from "../../../../../services/auth/redirect"
import { canViewAsDgccrf } from "../../../../../utils/authorization/authorizations"
import ProductPageHeader from "../../../../../components/Products/ProductPageHeader"

type Props = {
  params: Promise<{ gtin: string; version: string; brandId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gtin, version } = await params
  const product = await getProductByGtin(gtin, version)

  if (!product) {
    return {
      title: "Produit - Affichage environnemental",
    }
  }

  return {
    title: `${product.internalReference} - Affichage environnemental`,
  }
}

async function OldBrandProductContent({
  gtin,
  version,
  brandId,
  userId,
  isPro,
  isDGCCRF,
}: {
  gtin: string
  version: string
  brandId: string
  userId?: string
  isPro: boolean
  isDGCCRF: boolean
}) {
  const [product, oldProduct] = await Promise.all([getProductWithScore(gtin), getOldProductWithScore(gtin, version)])

  return oldProduct ? (
    <Product
      userId={userId}
      product={oldProduct}
      gtin={gtin}
      isOld={!!product && product.id !== oldProduct.id}
      isPro={isPro}
      brandId={brandId}
      breadCrumbs={{
        currentPageLabel: oldProduct.internalReference,
        segments:
          isDGCCRF && oldProduct.brand?.organization
            ? [
                { linkProps: { href: "/" }, label: "Accueil" },
                {
                  linkProps: { href: `/organisations/${oldProduct.brand.organization.id}` },
                  label: `Organisation - ${oldProduct.brand.organization.displayName}`,
                },
                {
                  linkProps: { href: `/marques/${oldProduct.brand.id}` },
                  label: `Marque - ${oldProduct.brand.name}`,
                },
              ]
            : [
                { linkProps: { href: "/" }, label: "Accueil" },
                { linkProps: { href: "/marques" }, label: "Marques" },
                {
                  linkProps: { href: `/marques/${oldProduct.brand?.id}` },
                  label: `Marque - ${oldProduct.brand?.name}`,
                },
              ],
      }}
    />
  ) : (
    <EmptyProduct />
  )
}

const OldProductPage = async (props: Props) => {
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
      <OldBrandProductContent
        gtin={params.gtin}
        version={params.version}
        brandId={params.brandId}
        userId={session?.user?.id}
        isPro={!!session}
        isDGCCRF={canViewAsDgccrf(role)}
      />
    </Suspense>
  )
}

export default OldProductPage
