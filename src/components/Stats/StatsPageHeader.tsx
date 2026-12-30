import { ReactNode } from "react"
import Block from "../Block/Block"

export default function StatsPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block
      breadCrumbs={{
        currentPageLabel: "Statistiques",
        segments: [{ linkProps: { href: "/" }, label: "Accueil" }],
      }}>
      <h1>Statistiques du coût environnemental des produits textiles</h1>
      {children}
    </Block>
  )
}
