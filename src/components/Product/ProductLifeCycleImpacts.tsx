import styles from "./ProductLifeCycleImpacts.module.css"
import { MeanScores } from "../../db/score"
import MoreInfo from "./MoreInfo"
import { Badge } from "@codegouvfr/react-dsfr/Badge"
import Image from "next/image"

const circumference = 2 * Math.PI * 25

const ProductLifeCycleImpacts = ({ score }: { score: MeanScores }) => {
  const stages = [
    {
      label: "Matières premières",
      descripton: "la production des matières premières",
      rawValue: score.materials,
      icon: "materials",
      x: 325,
      y: 105,
      labelX: 325,
      labelY: 45,
      alignment: "centerTop",
    },
    {
      label: "Transformation",
      descripton: "la transformation",
      rawValue: score.spinning + score.fabric + score.dyeing + score.making,
      icon: "transformation",
      x: 450,
      y: 177,
      labelX: 490,
      labelY: 177,
      alignment: "right",
    },
    {
      label: "Accessoires",
      descripton: "les accessoires comme les boutons et les zips",
      rawValue: score.trims,
      icon: "trims",
      x: 450,
      y: 323,
      labelX: 490,
      labelY: 323,
      alignment: "right",
    },
    {
      label: "Transport",
      descripton: "les étapes de transport",
      rawValue: score.transport,
      icon: "transport",
      x: 325,
      y: 395,
      labelX: 325,
      labelY: 455,
      alignment: "center",
    },
    {
      label: "Utilisation",
      descripton: "la phase d’utilisation",
      rawValue: score.usage,
      icon: "use",
      x: 200,
      y: 323,
      labelX: 160,
      labelY: 323,
      alignment: "left",
    },
    {
      label: "Fin de vie",
      descripton: "la fin de vie",
      rawValue: score.endOfLife,
      icon: "endoflife",
      x: 200,
      y: 177,
      labelX: 160,
      labelY: 177,
      alignment: "left",
    },
  ].map((stage) => {
    const value = score.durability > 0 ? Math.abs(stage.rawValue / score.durability) : 0
    const percent = score.score > 0 ? Math.max((value / score.score) * 100, 0) : 0

    return { ...stage, value, percent }
  })

  const maxStage = stages.reduce((max, stage) => (stage.value > max.value ? stage : max))
  return (
    <>
      <div className={styles.info}>
        <MoreInfo>
          L’étape du cycle de vie du produit la plus impactante pour l’environnement est <b>{maxStage.descripton}</b>{" "}
          avec {Math.round(maxStage.value).toLocaleString("fr-FR")} points, ce qui représente{" "}
          {maxStage.percent.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}% de l’impact total de ce produit.
        </MoreInfo>
      </div>
      <ul className={styles.table}>
        {stages.map((stage) => (
          <li className={styles.line} key={stage.icon}>
            <div className={styles.category}>
              <Image
                className={styles.categoryIcon}
                src={`/images/scores/${stage.icon}.svg`}
                alt=''
                width={32}
                height={32}
              />
              <span>
                <b>{stage.label}</b>
              </span>
            </div>
            <div>
              <Badge small severity='info' noIcon>
                {Math.round(stage.value).toLocaleString("fr-FR")} PTS
              </Badge>
              <span>
                <b className={styles.percentage}>
                  {stage.percent.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}%
                </b>
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className={styles.chart}>
        <div className={styles.diagram}>
          <svg className={styles.ring} viewBox='0 0 650 500' aria-hidden='true'>
            <path d='M 325 105 A 145 145 0 1 1 200 177' className={styles.track} />
            <defs>
              <marker
                id='lifecycle-arrow-head'
                viewBox='0 0 10 10'
                refX='8'
                refY='5'
                markerWidth='7'
                markerHeight='7'
                markerUnits='userSpaceOnUse'
                orient='auto'>
                <path d='M 0 0 L 10 5 L 0 10 z' fill='#c6c6c6' />
              </marker>
            </defs>
            <path d='M 311 171 A 80 80 0 0 1 400 222' className={styles.arrow} markerEnd='url(#lifecycle-arrow-head)' />
            <path d='M 340 329 A 80 80 0 0 1 255 290' className={styles.arrow} markerEnd='url(#lifecycle-arrow-head)' />
          </svg>
          {stages.map((stage) => {
            const progress = Math.min(stage.percent, 100)
            const style = {
              left: `${(stage.x / 650) * 100}%`,
              top: `${(stage.y / 500) * 100}%`,
            }
            const labelStyle = {
              left: `${(stage.labelX / 650) * 100}%`,
              top: `${(stage.labelY / 500) * 100}%`,
            }

            return (
              <div key={stage.label}>
                <div className={styles.node} style={style} aria-hidden='true'>
                  <svg className={styles.progress} viewBox='0 0 56 56'>
                    <circle
                      cx='28'
                      cy='28'
                      r='25'
                      strokeDasharray={`${(progress / 100) * circumference} ${circumference}`}
                    />
                  </svg>
                  <Image
                    className={styles.icon}
                    src={`/images/scores/${stage.icon}.svg`}
                    alt=''
                    width={32}
                    height={32}
                  />
                </div>
                <div className={`${styles.stageLabel} ${styles[stage.alignment]}`} style={labelStyle}>
                  <strong>{stage.label}</strong>
                  <span>
                    <Badge small severity='info' noIcon>
                      {Math.round(stage.value).toLocaleString("fr-FR")} PTS
                    </Badge>
                    {" soit "}
                    {stage.percent.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}%
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}

export default ProductLifeCycleImpacts
