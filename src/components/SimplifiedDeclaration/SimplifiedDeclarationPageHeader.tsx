import { ReactNode } from "react"
import Block from "../Block/Block"

export default function SimplifiedDeclarationPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block>
      <h1>Nouvelle déclaration : via formulaire simplifié</h1>
      {children}
    </Block>
  )
}
