import { StartDsfrOnHydration } from "@codegouvfr/react-dsfr/next-app-router"
import { Suspense } from "react"
import { Metadata } from "next"
import { getAllBrandsWithStats } from "../../db/brands"
import Brands from "../../views/Brands"
import { PageProps } from "../../types/Next"
import { tryAndGetSession } from "../../services/auth/redirect"
import { canViewAsDgccrf } from "../../utils/authorization/authorizations"
import BrandsPageHeader from "../../components/Brand/BrandsPageHeader"
import { UserRole } from "@prisma/enums"

export const metadata: Metadata = {
  title: "Marques - Affichage environnemental",
}

async function BrandsContent({ role, search, page }: { role: UserRole | undefined; search: string; page: number }) {
  const brands = await getAllBrandsWithStats()
  const isDGCCRF = canViewAsDgccrf(role)

  return <Brands brands={brands} defaultSearch={search} defaultPage={page} isDGCCRF={isDGCCRF} />
}

const BrandsPage = async ({ searchParams }: PageProps) => {
  const session = await tryAndGetSession(false, false)
  const role = (session?.user?.role as UserRole | undefined) || undefined
  const params = await searchParams
  const page = params.page ? parseInt(params.page as string, 10) : 1
  const search = params.search ? (params.search as string) : ""

  return (
    <Suspense
      fallback={
        <>
          <BrandsPageHeader>
            <div>Chargement...</div>
          </BrandsPageHeader>
        </>
      }>
      <StartDsfrOnHydration />
      <BrandsContent role={role} search={search} page={page} />
    </Suspense>
  )
}

export default BrandsPage
