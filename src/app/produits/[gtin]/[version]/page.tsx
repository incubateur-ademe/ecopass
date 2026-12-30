import { getOldProductWithScore, getProductWithScore, getProductByGtin } from "../../../../db/product"
import Product from "../../../../views/Product"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import EmptyProduct from "../../../../views/EmptyProduct"
import { Metadata } from "next"
import { tryAndGetSession } from "../../../../services/auth/redirect"
import ProductPageHeader from "../../../../components/Products/ProductPageHeader"

type Props = {
  params: Promise<{ gtin: string; version: string }>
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
    title: `${product.internalReference || gtin} - Affichage environnemental`,
  }
}

async function OldProductContent({
  gtin,
  version,
  userId,
  isPro,
}: {
  gtin: string
  version: string
  userId?: string
  isPro: boolean
}) {
  const [product, oldProduct] = await Promise.all([getProductWithScore(gtin), getOldProductWithScore(gtin, version)])

  return oldProduct ? (
    <Product
      userId={userId}
      product={oldProduct}
      gtin={gtin}
      isOld={!!product && product.id !== oldProduct.id}
      isPro={isPro}
      breadCrumbs={{
        currentPageLabel: oldProduct.internalReference,
        segments: [
          { linkProps: { href: "/" }, label: "Accueil" },
          { linkProps: { href: "/recherche" }, label: "Recherche" },
        ],
      }}
    />
  ) : (
    <EmptyProduct />
  )
}

const OldProductPage = async (props: Props) => {
  const session = await tryAndGetSession(false, false)
  const params = await props.params

  return (
    <Suspense
      fallback={
        <ProductPageHeader>
          <div>Chargement...</div>
        </ProductPageHeader>
      }>
      <StartDsfrOnHydration />
      <OldProductContent gtin={params.gtin} version={params.version} userId={session?.user?.id} isPro={!!session} />
    </Suspense>
  )
}

export default OldProductPage
