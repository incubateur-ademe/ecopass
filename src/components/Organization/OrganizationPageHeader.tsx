import { ReactNode } from "react"
import Block from "../Block/Block"

export default function OrganizationPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block>
      <h1>Mon organisation</h1>
      {children}
    </Block>
  )
}
