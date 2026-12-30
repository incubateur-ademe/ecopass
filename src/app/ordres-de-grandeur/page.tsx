import { Metadata } from "next"
import { redirect } from "next/navigation"
import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { tryAndGetSession } from "../../services/auth/redirect"
import DGCCRFStats from "../../views/DGCCRFStats"
import { getMetabaseToken } from "../../serverFunctions/metabase"
import { canViewAsDgccrf } from "../../utils/authorization/authorizations"
import Block from "../../components/Block/Block"

export const metadata: Metadata = {
  title: "Ordres de grandeur - Affichage environnemental",
}

async function DGCCRFStatsContent() {
  const token = getMetabaseToken("question", 53)
  return <DGCCRFStats token={token} />
}

const DGCCRFStatsPage = async () => {
  const session = await tryAndGetSession(true, false)
  if (!canViewAsDgccrf(session.user.role)) {
    redirect("/")
  }

  return (
    <Suspense
      fallback={
        <Block type='yellow'>
          <h1>Les ordres de grandeur</h1>
          <div>Chargement...</div>
        </Block>
      }>
      <StartDsfrOnHydration />
      <DGCCRFStatsContent />
    </Suspense>
  )
}

export default DGCCRFStatsPage
