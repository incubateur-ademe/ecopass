import { ReactNode } from "react"
import Block from "../Block/Block"

export default function BrandsPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block
      type='yellow'
      breadCrumbs={{
        currentPageLabel: "Marques",
        segments: [{ linkProps: { href: "/" }, label: "Accueil" }],
      }}>
      <h1>Liste des marques</h1>
      {children}
    </Block>
  )
}
