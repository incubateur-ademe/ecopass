import { ReactNode } from "react"
import Block from "../Block/Block"

export default function BrandPageHeader({ children }: { children: ReactNode }) {
  return (
    <Block type='yellow'>
      <h1>Marque</h1>
      {children}
    </Block>
  )
}
