import styles from "./ProductScoreImpacts.module.css"
import Badge from "@codegouvfr/react-dsfr/Badge"
import { impactCategories, ponderations } from "../../utils/product/impacts"
import Image from "next/image"
import OtherTool from "./OtherTool"
import ImpactCo2Script from "./ImpactCo2Script"
import classNames from "classnames"
import { MeanScores } from "../../db/score"
import { Accordion } from "@codegouvfr/react-dsfr/Accordion"
import InfoTriScript from "./InfoTriScript"

const ProductScoreImpacts = ({ score, isPro }: { score: MeanScores; isPro?: boolean }) => {
  const calculateImpactValue = (key: string, base: number, ponderation: number) => {
    const baseValue = score[key as keyof typeof score] || 0
    return (baseValue / base) * ponderation * 1_000_000
  }

  return (
    <>
      <div className='fr-accordions-group fr-mb-8w'>
        {Object.entries(impactCategories).map(([categoryKey, category]) => {
          const impacts = category.impacts
            .map((impact) => {
              const impactData = ponderations[impact.key]
              return {
                key: impact.key,
                label: impactData.label,
                definition: impact.definition,
                base: impactData.base,
                ponderation: impactData.ponderation,
                value: calculateImpactValue(impact.key, impactData.base, impactData.ponderation),
                baseValue: score[impact.key as keyof typeof score] || 0,
              }
            })
            .filter((impact) => impact.baseValue > 0)
          const total = impacts.reduce((acc, impact) => acc + impact.value, 0)
          const percentage = (total / (score.score || 1)) * 100
          return (
            <Accordion
              key={categoryKey}
              label={
                <>
                  <div className={styles.category}>
                    <Image
                      className={styles.categoryIcon}
                      src={`/images/scores/${category.icon}.svg`}
                      alt=''
                      width={60}
                      height={60}
                    />
                    {category.label}
                  </div>
                  <div
                    className={styles.bar}
                    role='progressbar'
                    aria-label={`${category.label} : ${percentage.toFixed(2)}% du score total`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(Math.max(percentage, 0), 100)}>
                    <span className={styles.barFill} style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }} />
                  </div>
                  <div className={styles.badge}>
                    <Badge severity='info' noIcon>
                      {percentage.toFixed(2)}%
                    </Badge>
                  </div>
                </>
              }>
              <div className={styles.impacts}>
                {impacts.map((impact) => (
                  <div key={impact.key} className={styles.impact}>
                    <div className={styles.impactBadge}>
                      <Badge key={impact.label} severity='info' noIcon>
                        {Math.round(impact.value)} pts
                      </Badge>
                    </div>
                    <div>
                      <p className={styles.impactTitle}>{impact.label}</p>
                      <p>{impact.definition}</p>
                    </div>
                  </div>
                ))}
              </div>
              {categoryKey === "climat" && (
                <div className={classNames("fr-mt-4w", styles.otherTool)}>
                  {isPro ? (
                    <OtherTool
                      title='Ajouter les modules d’Impact CO2 sur vos pages produits'
                      subTitle='Aider les consommateurs à visualiser l’impact carbone de ce produit en CO₂e.'
                      buttonLabel='Intégrer'
                      buttonLink={`https://impactco2.fr/outils/comparateur?value=${score.cch}&comparisons=voiturethermique,random,random&mtm_campaign=Ecobalyse#etiquette-animee`}>
                      <ImpactCo2Script value={score.cch || 0} />
                    </OtherTool>
                  ) : (
                    <OtherTool
                      title={
                        <>
                          <Badge as='span' severity='info' noIcon className='fr-mr-1w'>
                            {Math.round(impacts[0].value)} pts
                          </Badge>
                          d'impact sur le climat ça représente quoi en impact carbone ?
                        </>
                      }
                      subTitle={`Ça représente ${(Math.round((score.cch || 0) * 100) / 100).toLocaleString("fr-FR")} kg de CO₂e.`}>
                      <ImpactCo2Script value={score.cch || 0} />
                    </OtherTool>
                  )}
                </div>
              )}
            </Accordion>
          )
        })}
      </div>
      <div className={styles.otherTool}>
        {isPro ? (
          <OtherTool
            title="Ajouter l'Info-tri sur vos pages produits en ligne"
            subTitle='Configurez le widget Info-tri et ajoutez-le à vos plateformes e‑commerce.'
            buttonLabel='Intégrer'
            buttonLink='https://quefairedemesdechets.ademe.fr/nos-outils/integrer-info-tri/?utm_source=Ecobalyse&utm_medium=site&utm_campaign=pro'>
            <InfoTriScript />
          </OtherTool>
        ) : (
          <OtherTool
            title='Que faire de ce produit en fin de cycle de vie ?'
            subTitle='Réparation, réemploi, recyclage : trouvez où lui donner une seconde vie près de chez vous.'
            linkLabel='En savoir + sur Info-tri'
            link='https://quefairedemesdechets.ademe.fr/?utm_source=Ecobalyse&utm_medium=site&utm_campaign=pro'>
            <InfoTriScript />
          </OtherTool>
        )}
      </div>
    </>
  )
}

export default ProductScoreImpacts
