"use client"

import classNames from "classnames"
import { useState } from "react"
import styles from "./Disclaimer.module.css"
import CloseIcon from "../../Icons/close"
import InformationIcon from "../../Icons/information"

const Disclaimer = ({ id, column }: { id: string; column?: boolean }) => {
  const [display, setDisplay] = useState(false)

  return (
    <>
      {display && (
        <div
          className={classNames(styles.disclaimer, { [styles.disclaimerColumn]: column })}
          id={`etiquette-${id}-disclaimer`}>
          Ces équivalents sont fournis par Ecobalyse et respectent la méthode du « coût environnemental », ils ont été
          calculés le 15/12/2026.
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
