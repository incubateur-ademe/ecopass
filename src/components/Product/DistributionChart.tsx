import classNames from "classnames"
import styles from "./DistributionChart.module.css"
import MoreInfo from "./MoreInfo"
import { Badge } from "@codegouvfr/react-dsfr/Badge"
import { valuesByCategory } from "../../utils/label/config"
import { productMapping } from "../../utils/ecobalyse/mappings"
import { ProductCategory } from "../../types/Product"

const DistributionChart = ({
  standardized,
  score,
  category,
}: {
  standardized: number
  score: number
  category: string
}) => {
  const distribution = valuesByCategory[category] || valuesByCategory[productMapping[category as ProductCategory]]
  if (!distribution) {
    return null
  }
  const { min, max, average, quantiles } = distribution

  const intervals = Array.from({ length: quantiles.length }).map(
    (_, i) => min + (i / (quantiles.length - 1)) * (max - min),
  )

  const averageQuantileIndex = intervals.findLastIndex((value) => value < average)
  const valuePercentileIndex = intervals.findLastIndex((value) => value < standardized)

  const maxValue = Math.max(...quantiles)
  const normalizedValues = quantiles.map((value) => (maxValue > 0 ? (value / maxValue) * 100 : 0))

  const difference = distribution?.average
    ? Math.round(Math.abs((standardized - distribution.average) / distribution.average) * 100)
    : 0
  return (
    <>
      <MoreInfo>
        Avec un coût environnemental de <b>{Math.round(score).toLocaleString("fr-FR")} points d'impact</b>, soit{" "}
        <b>{Math.round(standardized).toLocaleString("fr-FR")} points pour 100 grammes</b>, cette référence a un coût
        environnemental{" "}
        {difference === 0 ? (
          <Badge as='span' severity='warning' noIcon>
            équivalent
          </Badge>
        ) : standardized > average ? (
          <Badge as='span' severity='error' noIcon>
            {difference}% supérieur
          </Badge>
        ) : (
          <Badge as='span' severity='info' noIcon>
            {difference}% inférieur
          </Badge>
        )}{" "}
        à la moyenne de sa catégorie.
      </MoreInfo>
      <div className={styles.chart}>
        <div className={styles.bars}>
          <div className={styles.border} />
          {normalizedValues.map((normalizedValue, index) => (
            <div key={index} className={styles.barContainer}>
              <div
                className={classNames(styles.bar, {
                  [styles.averageBar]: index === valuePercentileIndex,
                  [styles.meanBar]: index === averageQuantileIndex,
                })}
                style={{ height: `${normalizedValue}%` }}>
                {index === averageQuantileIndex && (
                  <div className={styles.meanLabelContainer}>
                    <p className={styles.meanLabel}>Moyenne {Math.round(average).toLocaleString("fr-FR")} pts/100g</p>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className={styles.border} />
        </div>

        <div className={styles.labels}>
          <p>
            <span className={styles.labelText}>Coût minimal</span>
            <span className={classNames(styles.labelValue, styles.left)}>
              {Math.round(min).toLocaleString("fr-FR")} pts/100g
            </span>
          </p>

          <div className={styles.label}>
            <span className={styles.labelText}>Coût maximal</span>
            <span className={classNames(styles.labelValue, styles.right)}>
              {Math.round(max).toLocaleString("fr-FR")} pts/100g
            </span>
          </div>
        </div>

        <div className={styles.legends}>
          <p className={styles.legend}>
            <span className={styles.blackDot} />
            Positionnement
            <br />
            du produit
          </p>
          <p className={styles.legend}>
            <span className={styles.blueDot} />
            Moyenne
            <br />
            de la catégorie {category}
          </p>
        </div>
      </div>
    </>
  )
}

export default DistributionChart
