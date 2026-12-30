import Badge from "@codegouvfr/react-dsfr/Badge"
import type { UserOrganization } from "../../db/user"
import styles from "./Informations.module.css"
import Link from "next/link"
import OrganizationName from "./OrganizationName"
import { organizationTypes } from "../../utils/organization/types"
import { organizationTypeByNaf } from "../../utils/admin/nafs"

const Informations = ({ organization, isAdmin }: { organization: UserOrganization; isAdmin: boolean }) => {
  return (
    <div className={styles.container}>
      <h2>Organisation</h2>
      <div>
        <p data-testid='organization-name'>{organization.name}</p>
        <Badge className={styles.badge} severity='success'>
          En activité
        </Badge>
        {isAdmin ? (
          <OrganizationName organization={organization} />
        ) : (
          <div className='fr-mt-2w'>
            <b>Nom d'usage</b>
            <p>{organization.displayName}</p>
          </div>
        )}
      </div>
      {organization.type && (
        <div>
          <b>Type</b>
          <p data-testid='organization-type'>{organizationTypes[organization.type]}</p>
          {(!organization.naf || !organizationTypeByNaf[organization.naf]) && (
            <p className={styles.hint}>
              Ce n'est pas le bon type d'organisation ? Veuillez{" "}
              <Link
                className='fr-link'
                href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_MAIL}`}
                prefetch={false}
                target='_blank'
                rel='noopener noreferrer'>
                nous contacter
              </Link>
              .
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default Informations
