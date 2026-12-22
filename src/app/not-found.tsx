import { Button } from "@codegouvfr/react-dsfr/Button"
import Block from "../components/Block/Block"
import Label from "../components/Label/Label"
import styles from "./helper.module.css"

export default function NotFound() {
  return (
    <Block>
      <p className='fr-text--lead'>Erreur 404</p>
      <h1>Page introuvable</h1>
      <p className='fr-mb-4w'>La page que vous recherchez n’existe pas ou a été déplacée.</p>
      <div aria-hidden='true'>
        <Label product={{ score: 404, standardized: 404 }} className={styles.label} />
      </div>
      <Button linkProps={{ href: "/" }} className='fr-mt-4w'>
        Retour à l’accueil
      </Button>
    </Block>
  )
}
