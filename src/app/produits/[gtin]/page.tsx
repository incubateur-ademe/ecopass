import { getProductByGtin, getProductWithScore } from "../../../db/product"
import Product from "../../../views/Product"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import EmptyProduct from "../../../views/EmptyProduct"
import { Metadata } from "next"
import { tryAndGetSession } from "../../../services/auth/redirect"
import ProductPageHeader from "../../../components/Products/ProductPageHeader"

type Props = {
  params: Promise<{ gtin: string }>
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
    title: `${product.internalReference || gtin} - Affichage environnemental`,
  }
}

async function ProductContent({ gtin, userId, isPro }: { gtin: string; userId?: string; isPro: boolean }) {
  const product = await getProductWithScore(gtin)
  return product ? (
    <Product
      userId={userId}
      product={product}
      gtin={gtin}
      isPro={isPro}
      breadCrumbs={{
        currentPageLabel: product.internalReference,
        segments: [
          { linkProps: { href: "/" }, label: "Accueil" },
          { linkProps: { href: "/recherche" }, label: "Recherche" },
        ],
      }}
    />
  ) : (
    <EmptyProduct gtin={gtin} />
  )
}

const ProductPage = async (props: Props) => {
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
      <ProductContent gtin={params.gtin} userId={session?.user?.id} isPro={!!session} />
    </Suspense>
  )
}

export default ProductPage
