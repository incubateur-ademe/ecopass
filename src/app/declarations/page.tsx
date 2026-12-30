import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import Declarations from "../../views/Declarations"
import { Metadata } from "next"
import { tryAndGetSession } from "../../services/auth/redirect"
import { PageProps } from "../../types/Next"
import { getUser } from "../../db/user"
import { OrganizationRole } from "@prisma/client"
import { redirect } from "next/navigation"
import { isTestEnvironment } from "../../utils/test"
import DeclarationsPageHeader from "../../components/Declarations/DeclarationsPageHeader"

export const metadata: Metadata = {
  title: "Mes déclarations - Affichage environnemental",
}

async function DeclarationsContent({ userId, page }: { userId: string; page: number }) {
  const user = await getUser(userId)
  if (!user) {
    redirect("/")
  }
  const isTest = isTestEnvironment()

  return (
    <Declarations
      page={page}
      canDeclare={user.organizationRole === OrganizationRole.ADMIN || isTest}
      organizationType={user.organization?.type || undefined}
    />
  )
}

const DeclarationsPage = async ({ searchParams }: PageProps) => {
  const session = await tryAndGetSession(true, true, "")
  const params = await searchParams
  const page = params.page ? parseInt(params.page as string, 10) : 1

  return (
    <Suspense
      fallback={
        <>
          <DeclarationsPageHeader>
            <div>Chargement...</div>
          </DeclarationsPageHeader>
        </>
      }>
      <StartDsfrOnHydration />
      <DeclarationsContent userId={session.user.id} page={page} />
    </Suspense>
  )
}

export default DeclarationsPage
