import { valuesByCategory } from "./config"
import { svgContent, svgStyle, svgTitle } from "./simple"

const getComparisonText = (deltaPercent: number, large: boolean) => {
  const value = Math.abs(Math.round(deltaPercent)).toLocaleString("fr-FR")

  if (large) {
    if (deltaPercent === 0) {
      return "équivalent"
    }

    if (deltaPercent > 0) {
      return `${value}% supérieur`
    }

    return `${value}% inférieur`
  } else {
    if (deltaPercent === 0) {
      return "="
    }

    if (deltaPercent > 0) {
      return `+ ${value}%`
    }

    return `- ${value}%`
  }
}

const getSize = (value: number, large: boolean) => {
  if (large) {
    if (value < -100) {
      return -20
    }

    if (value < -10) {
      return 2
    }

    if (value < 0) {
      return -9
    }

    if (value === 0) {
      return -20
    }

    if (value > 100) {
      return 20
    }

    if (value > 10) {
      return 10
    }
    return 0
  } else {
    if (value < -99) {
      return -60
    }

    if (value < -9) {
      return -70
    }

    if (value < 0) {
      return -80
    }

    if (value === 0) {
      return -112
    }

    if (value < 10) {
      return -75
    }

    if (value < 100) {
      return -65
    }

    return -55
  }
}

const getColors = (value: number) => {
  if (value <= -50) {
    return { cursor: "#197B3F", background: "#C9F8DC", text: "#197B3F" }
  }

  if (value <= -25) {
    return { cursor: "#6A6E21", background: "#E4F38E", text: "#6A6E21" }
  }

  if (value < 25) {
    return { cursor: "#ffcc4a", background: "#FFF3C1", text: "#8A6815" }
  }

  if (value < 100) {
    return { cursor: "#FF864A", background: "#FFE5DA", text: "#D8520F" }
  }

  return { cursor: "#CE0500", background: "#FBE0E1", text: "#CE0500" }
}

export const getComparisonLabelProperties = (
  score: number,
  standardizedScore: number,
  large: boolean,
  distribution: { min: number; max: number; average: number },
) => {
  const deltaPercent = Math.round(((standardizedScore - distribution.average) / distribution.average) * 100)

  const comparisonText = getComparisonText(deltaPercent, large)
  const size = getSize(deltaPercent, large)
  const colors = getColors(deltaPercent)

  const gaugeWidth = large ? 26 : 20
  const gaugeBaseX = large ? 249.75 : 247

  const yCenter = 60
  const maxSize = yCenter - 4 + 1 - 6
  const differenceFromMedian = standardizedScore - distribution.average
  const isAboveMedian = differenceFromMedian > 0
  const sideRange = isAboveMedian ? distribution.max - distribution.average : distribution.average - distribution.min
  const gaugePosition =
    differenceFromMedian === 0 ? 0 : sideRange > 0 ? Math.min(Math.abs(differenceFromMedian) / sideRange, 1) : 1
  const gaugeHeight = gaugePosition * maxSize
  const backgroundY = isAboveMedian ? yCenter - gaugeHeight : yCenter
  const cursorY =
    differenceFromMedian === 0 ? backgroundY - 4 : isAboveMedian ? backgroundY - 6 : backgroundY + gaugeHeight

  const title = `${svgTitle(score, standardizedScore)} ${comparisonText}`
  const viewBox = `0 0 ${large ? 376 : 213} 77`
  return {
    title,
    viewBox,
    comparisonText,
    size,
    colors,
    yCenter,
    gaugeHeight,
    gaugeWidth,
    gaugeBaseX,
    backgroundY,
    cursorY,
  }
}

export const getEtiquetteSVG = (score: number, standardizedScore: number, category: string, large: boolean) => {
  const {
    title,
    viewBox,
    comparisonText,
    size,
    colors,
    yCenter,
    gaugeHeight,
    gaugeWidth,
    gaugeBaseX,
    backgroundY,
    cursorY,
  } = getComparisonLabelProperties(score, standardizedScore, large, valuesByCategory[category])
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${title}" fill="none">
<title>${title}</title>
  <defs>
    <style>
      ${svgStyle}
    </style>
  </defs>

    ${svgContent(score, standardizedScore)}

  <g transform="translate(-1 0.75) scale(0.619)">
    <rect fill="#f6f6f6" x="${gaugeBaseX}" y="3.26" width="${gaugeWidth}" height="113.96" rx="4.88" ry="4.88"/>
    ${large && `<rect fill="none" stroke="#dbdbdb" stroke-width="1.3" x="250.35" y="4" width="356.86" height="112.66" rx="4.23" ry="4.23"/>`}
    <rect x="${gaugeBaseX}" y="${backgroundY}" width="${gaugeWidth}" height="${gaugeHeight}" fill="${colors.background}" />
    <rect x="${gaugeBaseX}" y="${cursorY}" width="${gaugeWidth}" height="6" fill="${colors.cursor}" />
    <rect x="${gaugeBaseX}" y="${yCenter - 1}" width="${gaugeWidth}" height="2" fill="black" />
    ${
      large
        ? `<text fill="#000" font-size="17.72px" font-family="Marianne-Bold, Marianne" font-weight="700" transform="translate(298.68 36.78)">Ce produit a un impact</text>
    <text fill="#000" font-size="17.72px" font-family="Marianne-Bold, Marianne" font-weight="700" transform="translate(${425 + size} 66)">au produit moyen</text>
    <text fill="#000" font-size="17.72px" font-family="Marianne-Bold, Marianne" font-weight="700" transform="translate(298.97 93.94)">de cette catégorie</text>
    <rect fill="${colors.background}" x="299.34" y="47.05" width="${122 + size}" height="25.41" rx="4.3" ry="4.3"/>
    <text fill="${colors.text}" font-size="17.72px" font-family="Marianne-Bold, Marianne" font-weight="700" transform="translate(305.27 66)">${comparisonText}</text>`
        : `<rect fill="${colors.background}" x="269" y="47.05" width="${132 + size}" height="25.41" rx="4.3" ry="4.3"/>
    <text fill="${colors.text}" font-size="20px" font-family="Marianne-Bold, Marianne" font-weight="700" transform="translate(273 66)">${comparisonText}</text>`
    }
  </g>
</svg>`
}
