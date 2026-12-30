import { ReactNode } from "react"
import Block from "../Block/Block"

export default function ProductPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block type='yellow'>
      <h1>Produit</h1>
      {children}
    </Block>
  )
}
