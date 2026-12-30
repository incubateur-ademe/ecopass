import Block from "../components/Block/Block"
import Informations from "../components/Dgccrf/Informations"
import Header from "../components/Organization/Header"
import Links from "../components/Organization/Links"
import { Organization } from "../db/organization"
import OrganizationDetailPageHeader from "../components/Organization/OrganizationDetailPageHeader"

const OrganizationDetail = ({ organization, isAdmin }: { organization: Organization; isAdmin: boolean }) => {
  return (
    <>
      <OrganizationDetailPageHeader
        breadCrumbs={{
          currentPageLabel: organization.displayName,
          segments: [{ linkProps: { href: "/" }, label: "Accueil" }],
        }}>
        <Header organization={organization} isAdmin={isAdmin} />
      </OrganizationDetailPageHeader>
      <Block>
        <Links organization={organization} />
      </Block>
      <Block type='yellow'>
        <Informations />
      </Block>
    </>
  )
}

export default OrganizationDetail
