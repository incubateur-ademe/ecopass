import { getUserOrganization } from "../../db/user"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import Organization from "../../views/MyOrganization"
import { Metadata } from "next"
import { tryAndGetSession } from "../../services/auth/redirect"
import { redirect } from "next/navigation"
import { getOrganizationMembers } from "../../db/organization"
import { OrganizationRole } from "@prisma/enums"
import { getAllAvailableBrands } from "../../db/brands"
import OrganizationPageHeader from "../../components/Organization/OrganizationPageHeader"

export const metadata: Metadata = {
  title: "Mon organisation - Affichage environnemental",
}

async function OrganizationContent({ userId }: { userId: string }) {
  const organization = await getUserOrganization(userId)

  if (!organization) {
    return redirect("/")
  }

  const [members, brands] = await Promise.all([getOrganizationMembers(organization.id), getAllAvailableBrands()])

  const isAdmin = members.find((user) => user.id === userId)?.organizationRole === OrganizationRole.ADMIN

  return <Organization organization={organization} isAdmin={isAdmin} members={members} brands={brands} />
}

const OrganizationPage = async () => {
  const session = await tryAndGetSession(true, true)

  return (
    <Suspense
      fallback={
        <OrganizationPageHeader>
          <div>Chargement...</div>
        </OrganizationPageHeader>
      }>
      <StartDsfrOnHydration />
      <OrganizationContent userId={session.user.id} />
    </Suspense>
  )
}

export default OrganizationPage
