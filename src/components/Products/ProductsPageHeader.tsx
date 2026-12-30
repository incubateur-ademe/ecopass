import { ReactNode } from "react"
import Block from "../Block/Block"

export default function ProductsPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block type='yellow'>
      <h1>Mes produits déclarés</h1>
      {children}
    </Block>
  )
}
