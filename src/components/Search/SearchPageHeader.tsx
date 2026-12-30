import { ReactNode } from "react"
import Block from "../Block/Block"

export default function SearchPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block type='yellow'>
      <h1>Recherchez un produit par marque, code-barres ou catégorie</h1>
      {children}
    </Block>
  )
}
