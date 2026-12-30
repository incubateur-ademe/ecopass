"use client"

import { useRef } from "react"
import { useEffect, useState } from "react"
import ColumnEquivalent from "./ColumnEquivalent"
import Equivalent from "./Equivalent"
import { EtiquetteSlug } from "./SimpleValue"

export default function Etiquette({
  comparisons,
  baseValue,
  animated,
}: {
  comparisons: EtiquetteSlug[]
  baseValue: string | number
  animated?: boolean
}) {
  const [inline, setInline] = useState(true)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onResize = () => {
      if (typeof ref !== "function" && ref && ref.current && ref.current.parentElement) {
        const { width } = ref.current.parentElement.getBoundingClientRect()
        setInline(width > 200 + (animated ? 0 : comparisons?.length) * 185)
      }
    }
    onResize()
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("resize", onResize)
    }
  }, [comparisons, ref, animated])

  return (
    <div ref={ref}>
      {inline ? (
        <Equivalent baseValue={baseValue} comparisons={comparisons} animated={animated} />
      ) : (
        <ColumnEquivalent baseValue={baseValue} comparisons={comparisons} animated={animated} />
      )}
    </div>
  )
}
