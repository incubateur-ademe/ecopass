import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Metadata } from "next"
import { getOrganizationById } from "../../../db/organization"
import OrganizationDetail from "../../../views/OrganizationDetail"
import { tryAndGetSession } from "../../../services/auth/redirect"
import { canAccessAdminSpace } from "../../../utils/authorization/authorizations"
import OrganizationDetailPageHeader from "../../../components/Organization/OrganizationDetailPageHeader"
import { UserRole } from "@prisma/enums"

type Props = {
  params: Promise<{ organizationId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { organizationId } = await params
  const organization = await getOrganizationById(organizationId)

  if (!organization) {
    return {
      title: "Organisation - Affichage environnemental",
    }
  }

  return {
    title: `${organization.displayName} - Affichage environnemental`,
  }
}

async function OrganizationContent({ organizationId, role }: { organizationId: string; role?: UserRole }) {
  const organization = await getOrganizationById(organizationId)
  if (!organization) {
    return notFound()
  }

  return <OrganizationDetail organization={organization} isAdmin={canAccessAdminSpace(role)} />
}

const OrganizationPage = async ({ params }: Props) => {
  const session = await tryAndGetSession(false, true)
  const role = (session?.user?.role as UserRole | undefined) || undefined
  const { organizationId } = await params

  return (
    <Suspense
      fallback={
        <OrganizationDetailPageHeader
          breadCrumbs={{
            currentPageLabel: "Organisation",
            segments: [{ linkProps: { href: "/" }, label: "Accueil" }],
          }}>
          <h1>Organisation</h1>
          <div>Chargement...</div>
        </OrganizationDetailPageHeader>
      }>
      <StartDsfrOnHydration />
      <OrganizationContent organizationId={organizationId} role={role} />
    </Suspense>
  )
}

export default OrganizationPage
