import { ReactNode } from "react"
import Block from "../Block/Block"

export default function DeclarationsPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block>
      <h1>Mes déclarations</h1>
      {children}
    </Block>
  )
}
