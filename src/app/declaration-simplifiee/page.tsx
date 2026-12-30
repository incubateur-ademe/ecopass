import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { Metadata } from "next"
import { tryAndGetSession } from "../../services/auth/redirect"
import SimplifiedDeclarationView from "../../views/SimplifiedDeclaration"
import { UserType } from "@prisma/enums"
import { redirect } from "next/navigation"
import { PageProps } from "../../types/Next"
import SimplifiedDeclarationPageHeader from "../../components/SimplifiedDeclaration/SimplifiedDeclarationPageHeader"

export const metadata: Metadata = {
  title: "Déclaration simplifiée - Affichage environnemental",
}

async function SimplifiedDeclarationContent({ gtin }: { gtin?: string }) {
  return <SimplifiedDeclarationView gtin={gtin} />
}

const SimplifiedDeclarationPage = async ({ searchParams }: PageProps) => {
  const params = await searchParams
  const gtin = typeof params.gtin === "string" ? params.gtin : undefined
  const session = await tryAndGetSession(
    true,
    false,
    `/login?next=/declaration-simplifiee${gtin ? `?gtin=${gtin}` : ""}`,
  )

  if (session.user.type !== UserType.CITOYEN) {
    redirect("/declarations")
  }

  return (
    <Suspense
      fallback={
        <SimplifiedDeclarationPageHeader>
          <div>Chargement...</div>
        </SimplifiedDeclarationPageHeader>
      }>
      <StartDsfrOnHydration />
      <SimplifiedDeclarationContent gtin={gtin} />
    </Suspense>
  )
}

export default SimplifiedDeclarationPage
