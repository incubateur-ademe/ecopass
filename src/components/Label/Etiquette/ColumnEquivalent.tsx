import classNames from "classnames"
import { useEffect, useMemo, useState } from "react"
import SimpleValue, { EtiquetteSlug } from "./SimpleValue"
import Disclaimer from "./Disclaimer"
import Progress from "./Progress"
import styles from "./ColumnEquivalent.module.css"
import baseStyles from "./Equivalent.module.css"
import EqualIcon from "../../Icons/equal"
import Image from "next/image"

const ColumnEquivalent = ({
  baseValue,
  comparisons,
  animated,
}: {
  baseValue: string | number
  comparisons: EtiquetteSlug[]
  animated?: boolean
}) => {
  const isAnimated = useMemo(() => animated && comparisons.length > 1, [animated, comparisons])
  const [toDisplay, setToDisplay] = useState(0)
  const [fadeIn, setFadeIn] = useState(false)

  useEffect(() => {
    if (isAnimated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setToDisplay(0)
      setFadeIn(false)
    }
  }, [isAnimated, comparisons])

  const intValue = Number(baseValue)
  const preciseValue = Number.isNaN(intValue) ? 100000 : intValue

  return (
    <div className={classNames(styles.container)}>
      <div className={baseStyles.top}>
        <Image src='/images/logo-white.svg' alt='' width={76} height={76} />
        <div className={styles.leftContent}>
          <p className={baseStyles.value}>{Math.round(preciseValue).toLocaleString("fr-FR")}</p>
          <p className={baseStyles.points}>points d'impact</p>
        </div>
      </div>
      <div className={baseStyles.rightColumn}>
        <div className={isAnimated ? baseStyles.animatedEqualColumn : baseStyles.equalColumn}>
          <EqualIcon />
        </div>
        <div className={styles.rightContent}>
          {isAnimated && (
            <Progress
              className={baseStyles.progressBarColumn}
              comparisons={comparisons}
              setFadeIn={setFadeIn}
              setToDisplay={setToDisplay}
            />
          )}
          <Disclaimer comparisons={comparisons} baseValue={preciseValue} column id={animated ? "animated" : "static"} />
          <ul className={isAnimated ? styles.animatedComparisonsColumn : baseStyles.comparisonsColumn}>
            {comparisons.map((comparison, index) => (
              <li
                key={comparison}
                className={
                  isAnimated
                    ? index === toDisplay && !fadeIn
                      ? styles.visibleAnimatedComparison
                      : styles.animatedComparison
                    : styles.comparison
                }>
                <SimpleValue value={preciseValue} slug={comparison} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ColumnEquivalent
