import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { Metadata } from "next"
import Admin from "../../../views/Admin"
import { computeAdminStats } from "../../../services/stats/stats"
import { tryAndGetSession } from "../../../services/auth/redirect"
import { canAccessAdminSpace } from "../../../utils/authorization/authorizations"
import { redirect } from "next/navigation"
import { getMetabaseToken } from "../../../serverFunctions/metabase"
import Block from "../../../components/Block/Block"

export const metadata: Metadata = {
  title: "Admin - Affichage environnemental",
}

async function AdminContent() {
  const stats = await computeAdminStats()
  const token = getMetabaseToken("dashboard", 4)
  return <Admin stats={stats} token={token} />
}

const AdminPage = async () => {
  const session = await tryAndGetSession(true, true)
  if (!canAccessAdminSpace(session.user.role)) {
    return redirect("/")
  }

  return (
    <Suspense
      fallback={
        <Block>
          <h1>Statistiques admin</h1>
          <div>Chargement...</div>
        </Block>
      }>
      <StartDsfrOnHydration />
      <AdminContent />
    </Suspense>
  )
}

export default AdminPage
