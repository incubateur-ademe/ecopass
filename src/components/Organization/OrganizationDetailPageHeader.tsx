import { ReactNode } from "react"
import Block from "../Block/Block"

type BlockProps = React.ComponentProps<typeof Block>

export default function OrganizationDetailPageHeader({
  children,
  breadCrumbs,
}: {
  children: ReactNode
  breadCrumbs?: BlockProps["breadCrumbs"]
}) {
  return (
    <Block type='yellow' breadCrumbs={breadCrumbs}>
      {children}
    </Block>
  )
}
