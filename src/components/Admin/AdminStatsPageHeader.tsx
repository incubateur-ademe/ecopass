import { ReactNode } from "react"
import Block from "../Block/Block"

export default function AdminStatsPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block>
      <h1>Statistiques admin</h1>
      {children}
    </Block>
  )
}
