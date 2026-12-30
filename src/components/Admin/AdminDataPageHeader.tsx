import { ReactNode } from "react"
import Block from "../Block/Block"

export default function AdminDataPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block>
      <h1>Extraction des données</h1>
      {children}
    </Block>
  )
}
