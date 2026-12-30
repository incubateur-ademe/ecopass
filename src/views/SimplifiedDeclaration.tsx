import SimplifiedDeclarationPageHeader from "../components/SimplifiedDeclaration/SimplifiedDeclarationPageHeader"
import SimplifiedDeclaration from "../components/Declaration/SimplifiedDeclaration"
import { getAllAvailableBrands } from "../db/brands"
import HelpBanner from "../components/Help/HelpBanner"

const SimplifiedDeclarationView = async ({ gtin }: { gtin?: string }) => {
  const brands = await getAllAvailableBrands()

  return (
    <>
      <SimplifiedDeclarationPageHeader>
        <SimplifiedDeclaration brands={brands} gtin={gtin} />
      </SimplifiedDeclarationPageHeader>
      <HelpBanner />
    </>
  )
}

export default SimplifiedDeclarationView
