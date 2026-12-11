"use client"

import styles from "./SimpleValue.module.css"
import Image from "next/image"

const slugs = ["train", "skyjo", "aspirateur", "burger", "chocapic"] as const
export type EtiquetteSlug = (typeof slugs)[number]

const values: Record<EtiquetteSlug, { label: string; value: number }> = {
  train: {
    label: "Petit[s] train[s] électrique[s] en bois",
    value: 78.98,
  },
  skyjo: {
    label: "Jeu[x] de société (type Skyjo)",
    value: 37.85,
  },
  aspirateur: {
    label: "Aspirateur[s] traineau[x]",
    value: 3609,
  },
  burger: {
    label: "Burger[s] frites",
    value: 421,
  },
  chocapic: {
    label: "Boîte[s] de 350g de Chocapic",
    value: 113,
  },
}

const formatName = (value: number, name: string) => {
  return name.replace(/\[s\]/g, value >= 2 ? "s" : "").replace(/\[x\]/g, value >= 2 ? "x" : "")
}

const SimpleValue = ({ slug, value }: { value: number; slug: EtiquetteSlug }) => {
  const equivalent = values[slug]
  const comparisonValue = Math.round((100 * value) / equivalent.value) / 100

  return (
    <div className={styles.container}>
      <div className={styles.emoji}>
        <Image src={`/icons/${slug}.svg`} alt='' width={48} height={48} />
      </div>
      <p className={styles.text}>
        <span className={styles.equivalentValue}>{comparisonValue.toLocaleString("fr-FR")}</span>
        <span className={styles.label}>{formatName(comparisonValue, equivalent.label)}</span>
      </p>
    </div>
  )
}

export default SimpleValue
