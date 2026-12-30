import { ReactNode } from "react"
import Block from "../Block/Block"

export default function OrdersOfMagnitudePageHeader({ children }: { children: ReactNode }) {
  return (
    <Block type='yellow'>
      <h1>Les ordres de grandeur</h1>
      {children}
    </Block>
  )
}
