import { ReactNode } from "react"
import { Suspense } from "react"

export default function Loader({
  header,
  children,
}: {
  header: (children: ReactNode) => ReactNode
  children: ReactNode
}) {
  return <Suspense fallback={header(<p>Chargement</p>)}>{header(children)}</Suspense>
}
