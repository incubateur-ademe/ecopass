"use client"

import { Button } from "@codegouvfr/react-dsfr/Button"
import Block from "../components/Block/Block"
import Label from "../components/Label/Label"
import styles from "./helper.module.css"

export default function Error() {
  return (
    <Block>
      <p className='fr-text--lead'>Erreur 500</p>
      <h1>Une erreur est survenue</h1>
      <p className='fr-mb-4w'>Un problème technique empêche l’affichage de cette page. Veuillez réessayer.</p>
      <div aria-hidden='true'>
        <Label product={{ score: 500, standardized: 500 }} className={styles.label} />
      </div>
      <Button linkProps={{ href: "/" }} className='fr-mt-4w'>
        Retour à l’accueil
      </Button>
    </Block>
  )
}
