import { ProductWithScore } from "../../db/product"
import { formatDate } from "../../services/format"
import Block from "../Block/Block"
import styles from "./Product.module.css"
import Image from "next/image"
import Label from "../Label/Label"
import Badge from "@codegouvfr/react-dsfr/Badge"
import ProductHistory from "./ProductHistory"
import InformationBanner from "../Home/InformationBanner"
import ProductScoreImpacts from "./ProductScoreImpacts"
import DurabilityBadge from "./DurabilityBadge"
import { BreadcrumbProps } from "@codegouvfr/react-dsfr/Breadcrumb"
import Link from "next/link"
import { BATCH_CATEGORY, getProductIcon } from "../../utils/product/category"
import ConfidenceLevelBadge from "./ConfidenceLevelBadge"
import { productMapping } from "../../utils/ecobalyse/mappings"
import { ProductCategory } from "../../types/Product"
import DistributionChart from "./DistributionChart"
import ProductLifeCycleImpacts from "./ProductLifeCycleImpacts"
import Etiquette from "../Label/Etiquette/Etiquette"

const Product = ({
  product,
  gtin,
  isPro,
  isOld,
  brandId,
  breadCrumbs,
  userId,
}: {
  product: ProductWithScore
  gtin: string
  isPro?: boolean
  isOld?: boolean
  brandId?: string
  breadCrumbs?: BreadcrumbProps
  userId?: string
}) => {
  const totalScore = {
    ...product.meanScores,
    score: product.meanScores.score ?? 0,
    standardized: product.meanScores.standardized ?? 0,
    durability: product.meanScores.durability ?? 0,
  }

  const icon = getProductIcon(product.category)
  return (
    <>
      <Block type='yellow' breadCrumbs={breadCrumbs}>
        {isPro && (
          <Badge severity={isOld ? "warning" : "success"} className='fr-mb-4w'>
            {isOld ? "Déclaration obsolète" : "Déclaration validée"}
          </Badge>
        )}
        <h1>Coût environnemental de ce produit</h1>
        <div className={styles.productBanner}>
          <div className={styles.productLine}>
            {icon && <Image className={styles.productIcon} src={`/icons/${icon}.svg`} alt='' width={64} height={64} />}
            <h2 className={styles.title}>
              {product.category} - {product.internalReference}
              <br />
              <Link href={`/marques/${product.brand?.id}`} className={styles.brandName}>
                {product.brand?.name}
              </Link>
            </h2>
          </div>
          <div className={styles.productLine} data-testid='product-score'>
            <div>
              <ConfidenceLevelBadge confidenceLevel={product.confidenceLevel} />
              <p>
                Déposé le : <b>{formatDate(product.createdAt)}</b>
              </p>
              <p>
                Par :{" "}
                {product.upload.organization ? (
                  <Link href={`/organisations/${product.upload.organization.id}`}>
                    <b>{product.upload.organization.displayName}</b>
                  </Link>
                ) : (
                  <b>Un citoyen</b>
                )}
              </p>
              <div className='fr-mt-1w'>
                <DurabilityBadge durability={totalScore.durability} />
              </div>
            </div>
            <div>
              <Label
                product={totalScore}
                className={styles.label}
                withComparison='simple'
                category={product.category ? productMapping[product.category as ProductCategory] : undefined}
              />
              <p className={styles.ecobalyse}>
                Calcul réglementaire
                <br />
                selon la méthode <b>ecobalyse</b>
              </p>
            </div>
          </div>
        </div>
        <div data-testid='product-details' className='fr-mt-5w'>
          <p>
            Code-barres : <b>{product.gtins.join(", ")}</b>
          </p>
          <p>
            Version Ecobalyse : <b>{product.upload.version}</b>
          </p>
        </div>
      </Block>
      {product.category !== BATCH_CATEGORY && (
        <Block>
          <h2>Comment se situe cette référence parmi sa catégorie ?</h2>
          <div className={styles.container}>
            <DistributionChart
              standardized={totalScore.standardized}
              score={totalScore.score}
              category={product.category || ""}
            />
          </div>
        </Block>
      )}
      <Block>
        <Etiquette baseValue={totalScore.score} comparisons={["aspirateur", "burger", "train"]} />
      </Block>
      <Block>
        <h2>Impact selon le cycle de vie du produit</h2>
        <div className={styles.container}>
          <ProductLifeCycleImpacts score={totalScore} />
        </div>
      </Block>
      <Block>
        <h2>Impact sur l’environnement</h2>
        <ProductScoreImpacts score={totalScore} isPro={isPro} />
      </Block>
      <Block>
        <ProductHistory gtin={gtin} brandId={brandId} userId={userId} />
      </Block>
      {!isPro && (
        <Block type='yellow'>
          <InformationBanner />
        </Block>
      )}
    </>
  )
}

export default Product
