import { getHtmlAttributes, DsfrHead } from "../dsfr-bootstrap/server-only-index"
import { DsfrProvider } from "../dsfr-bootstrap"
import Header from "../components/Header/Header"
import SiretMismatchAlert from "../components/Header/SiretMismatchAlert"
import { AuthProvider } from "../components/Provider/AuthProvider"
import { Metadata } from "next"
import Footer from "../components/Footer/Footer"
import { auth } from "../services/auth/auth"
import "../css/reset.css"
import "../css/dsfr.css"
import Matomo from "../components/Matomo/Matomo"
import { ReactNode } from "react"
import TestBanner from "../components/Test/TestBanner"
import { isTestEnvironment } from "../utils/test"
import { getUser } from "../db/user"

export const metadata: Metadata = {
  title: "Affichage environnemental",
  description:
    "Ce portail a pour objectif de répondre aux articles R 541-246 et R 541-250 du Décret relatif aux modalités de calcul et de communication du coût environnemental des produits textiles, et de permettre ainsi aux marques de déclarer le coût environnemental de leurs produits, afin de rendre ce résultat accessible au grand public.",
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = "fr"

  const session = await auth()
  const user = session ? await getUser(session.user.id) : null
  const displayName = user && user.nom && user.prenom ? `${user.prenom} ${user.nom}` : user?.email
  const mismatchSiret =
    session && session.user.siret && user?.organization?.siret && user.organization.siret !== session.user.siret

  return (
    <html lang={lang} {...getHtmlAttributes({ lang })}>
      <head>
        <DsfrHead preloadFonts={["Marianne-Regular", "Marianne-Regular_Italic", "Marianne-Medium", "Marianne-Bold"]} />
      </head>
      <body>
        <Matomo />
        <DsfrProvider lang={lang}>
          <AuthProvider session={session}>
            <Header session={session} userType={user?.type} displayName={displayName} />
            {mismatchSiret && <SiretMismatchAlert organization={user?.organization?.name || ""} />}
            <main id='contenu' role='main' tabIndex={-1}>
              {isTestEnvironment() && <TestBanner />}
              {children}
            </main>
            <Footer />
          </AuthProvider>
        </DsfrProvider>
      </body>
    </html>
  )
}
