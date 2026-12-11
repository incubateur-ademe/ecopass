import { useEffect, useMemo, useRef, useState } from "react"
import SimpleValue, { EtiquetteSlug } from "./SimpleValue"
import Disclaimer from "./Disclaimer"
import Progress from "./Progress"
import styles from "./Equivalent.module.css"
import EqualIcon from "../../Icons/equal"
import Image from "next/image"

const Equivalent = ({
  className,
  baseValue,
  comparisons,
  animated,
  url,
}: {
  className?: string
  baseValue: string | number
  comparisons: EtiquetteSlug[]
  animated?: boolean
  url?: string
}) => {
  const ref = useRef<HTMLLIElement>(null)
  const isAnimated = useMemo(() => animated && comparisons.length > 1, [animated, comparisons])

  const [toDisplay, setToDisplay] = useState(0)
  const [isRandomized, setIsRandomize] = useState(false)
  const [fadeIn, setFadeIn] = useState(false)

  useEffect(() => {
    if (isAnimated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setToDisplay(0)
      setFadeIn(false)
    }
  }, [isAnimated, comparisons])

  useEffect(() => {
    if (isRandomized && ref.current) {
      ref.current.focus()
      setIsRandomize(false)
    }
  }, [ref, isRandomized])

  const intValue = Number(baseValue)
  const preciseValue = Number.isNaN(intValue) ? 100000 : intValue

  return (
    <div className={className}>
      <div className={styles.container}>
        <div className={styles.left}>
          <Image src='/images/logo-white.svg' alt='' width={76} height={76} />
          <div className={styles.leftContent}>
            <p className={styles.value}>{Math.round(preciseValue).toLocaleString("fr-FR")}</p>
            <p className={styles.points}>points d'impact</p>
          </div>
        </div>
        <div className={styles.right}>
          <div className={isAnimated ? styles.animatedEqual : styles.equal}>
            <EqualIcon />
          </div>
          <div className={styles.rightContent}>
            {isAnimated && (
              <Progress
                className={styles.progressBar}
                comparisons={comparisons}
                setFadeIn={setFadeIn}
                setToDisplay={setToDisplay}
              />
            )}
            <Disclaimer comparisons={comparisons} baseValue={preciseValue} id={animated ? "animated" : "static"} />
            <ul className={isAnimated ? styles.animatedComparisons : styles.comparisons}>
              {comparisons.map((comparison, index) => (
                <li
                  tabIndex={-1}
                  ref={index === 0 ? ref : undefined}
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
    </div>
  )
}

export default Equivalent
