"use client"

import classNames from "classnames"
import { useState } from "react"
import styles from "./Disclaimer.module.css"
import CloseIcon from "../../Icons/close"
import InformationIcon from "../../Icons/information"

const Disclaimer = ({
  id,
  comparisons,
  baseValue,
  column,
}: {
  id: string
  comparisons: string[]
  baseValue: number
  column?: boolean
}) => {
  const [display, setDisplay] = useState(false)

  return (
    <>
      {display && (
        <div
          className={classNames(styles.disclaimer, { [styles.disclaimerColumn]: column })}
          id={`etiquette-${id}-disclaimer`}>
          TODO
        </div>
      )}
      <button
        aria-controls={`etiquette-${id}-disclaimer`}
        aria-expanded={display}
        title='Afficher les informations de contenus'
        className={classNames(styles.button, { [styles.opened]: display, [styles.buttonColumn]: column })}
        onClick={() => setDisplay(!display)}>
        {display ? <CloseIcon /> : <InformationIcon />}
      </button>
    </>
  )
}

export default Disclaimer
