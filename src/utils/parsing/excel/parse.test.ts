import { FileUpload } from "../../../db/upload"
import { v4 as uuid } from "uuid"
import { parseExcel } from "./parse"
import { Status, UserType } from "@prisma/enums"
import { AccessoryType, Business, Country, Impression, MaterialType, ProductCategory } from "../../../types/Product"
import { decryptProductFields } from "../../encryption/encryption"
import * as XLSX from "xlsx"
import { defaultProductRow, defaultHeaders } from "../parsingTest"

describe("parseExcel", () => {
  const defaultProducts = defaultProductRow.map((cell) =>
    cell.toString().includes("%") ? parseFloat(cell.toString().replace("%", "")) / 100 : cell,
  )
  const upload = {
    id: uuid(),
    name: "test.xlsx",
    createdAt: new Date(),
    products: [],
    createdBy: {
      id: "user-1",
      email: "test@test.fr",
      type: UserType.PROFESSIONNEL,
      organization: {
        id: "orga-1",
        name: "TestOrg",
        authorizedBy: [
          {
            from: {
              name: "OtherOrg",
              brands: [{ name: "otherBrand", id: "e9ce5247-4d31-4cba-a32b-4288a645e90a", active: true }],
            },
          },
        ],
        brands: [{ name: "TestBrand", id: "781c0fcd-372e-4032-8088-d83e103726f2", active: true }],
      },
    },
    reUploadProducts: [],
  } satisfies FileUpload

  const createExcelBuffer = (data: (string | number | boolean)[][], sheetName?: string) => {
    const ws = XLSX.utils.aoa_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, sheetName || "Sheet1")
    return Buffer.from(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }))
  }

  const createMultiSheetExcelBuffer = (sheets: { name: string; data: (string | number | boolean)[][] }[]) => {
    const wb = XLSX.utils.book_new()
    sheets.forEach((sheet) => {
      const ws = XLSX.utils.aoa_to_sheet(sheet.data)
      XLSX.utils.book_append_sheet(wb, ws, sheet.name)
    })
    return Buffer.from(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }))
  }

  it("parses a valid Excel file", async () => {
    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(false)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(1)

    expect(products[0].status).toBe(Status.Pending)
    expect(products[0].gtins).toEqual(["2234567891001", "3234567891000"])
    expect(products[0].internalReference).toBe("REF-123")
    expect(products[0].brandName).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
    expect(products[0].brandId).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
    expect(products[0].declaredScore).toBe(2222.63)

    const fullProducts = informations.map((information) => {
      return {
        ...information,
        materials: materials.filter((material) => material.productId === information.id),
        accessories: accessories.filter((accessory) => accessory.productId === information.id),
        upload: {
          createdBy: { organization: { name: "TestOrg", authorizedBy: [], brands: [] } },
        },
      }
    })
    const parsedProduct = decryptProductFields(fullProducts[0])
    expect(parsedProduct.category).toBe(ProductCategory.Pull)
    expect(parsedProduct.airTransportRatio).toBe(0.75)
    expect(parsedProduct.business).toBe(Business.WithoutServices)
    expect(parsedProduct.fading).toBe(false)
    expect(parsedProduct.mass).toBe(0.55)
    expect(parsedProduct.numberOfReferences).toBe(9000)
    expect(parsedProduct.price).toBe(100)
    expect(parsedProduct.countryDyeing).toBe(Country.Chine)
    expect(parsedProduct.countryFabric).toBe(Country.Chine)
    expect(parsedProduct.countryMaking).toBe(Country.Chine)
    expect(parsedProduct.countrySpinning).toBe(Country.Chine)
    expect(parsedProduct.impression).toBe(Impression.Pigmentaire)
    expect(parsedProduct.impressionPercentage).toBe(0.2)
    expect(parsedProduct.upcycled).toBe(false)
    expect(parsedProduct.materials).toHaveLength(2)
    expect(parsedProduct.materials[0].slug).toBe(MaterialType.Viscose)
    expect(parsedProduct.materials[0].country).toBe(Country.Chine)
    expect(parsedProduct.materials[0].share).toBe(0.9)
    expect(parsedProduct.materials[1].slug).toBe(MaterialType.Jute)
    expect(parsedProduct.materials[1].country).toBeUndefined()
    expect(parsedProduct.materials[1].share).toBe(0.1)
    expect(parsedProduct.accessories).toHaveLength(1)
    expect(parsedProduct.accessories[0].slug).toBe(AccessoryType.BoutonEnMétal)
    expect(parsedProduct.accessories[0].quantity).toBe(1)
  })

  it("parses a valid Excel with Accessoires", async () => {
    const excelBuffer = createExcelBuffer([
      [
        ...defaultHeaders.slice(0, -4),
        "Accessoire 1",
        "Accessoire 1 quantité",
        "Accessoire 2",
        "Accessoire 2 quantité",
        "Accessoire 3",
        "Accessoire 3 quantité",
        "Accessoire 4",
        "Accessoire 4 quantité",
      ],
      [...defaultProducts.slice(0, -4), "Bouton en métal", 1, "", "", "", "", "", ""],
    ])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(false)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(1)

    const fullProducts = informations.map((information) => {
      return {
        ...information,
        materials: materials.filter((material) => material.productId === information.id),
        accessories: accessories.filter((accessory) => accessory.productId === information.id),
        upload: {
          createdBy: { organization: { name: "TestOrg", authorizedBy: [], brands: [] } },
        },
      }
    })
    const parsedProduct = decryptProductFields(fullProducts[0])
    expect(parsedProduct.accessories[0].slug).toBe(AccessoryType.BoutonEnMétal)
    expect(parsedProduct.accessories[0].quantity).toBe(1)
  })

  it("parses a valid CSV with empty trims", async () => {
    const excelBuffer = createExcelBuffer([defaultHeaders, [...defaultProducts.slice(0, -4), "0", "", "", ""]])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(false)
    expect(informations).toHaveLength(1)
    expect(informations[0].emptyTrims).toBe(false)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(1)
  })

  it("parses a valid CSV with empty number trims", async () => {
    const excelBuffer = createExcelBuffer([defaultHeaders, [...defaultProducts.slice(0, -4), 0, 0, 0, 0]])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(false)
    expect(informations).toHaveLength(1)
    expect(informations[0].emptyTrims).toBe(false)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(4)
  })

  it("parses a valid CSV with default trims", async () => {
    const excelBuffer = createExcelBuffer([defaultHeaders, [...defaultProducts.slice(0, -4), "", "", "", ""]])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(false)
    expect(informations).toHaveLength(1)
    expect(informations[0].emptyTrims).toBe(true)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(0)
  })

  it("parses a valid CSV with extra trims", async () => {
    const excelBuffer = createExcelBuffer([
      [...defaultHeaders, "Quantité d'attache", "Quantité de velcro"],
      [...defaultProducts.slice(0, -4), "", "", "", "", "1", "2"],
    ])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(true)
    expect(informations).toHaveLength(1)
    expect(informations[0].emptyTrims).toBe(false)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(2)

    const fullProducts = informations.map((information) => {
      return {
        ...information,
        materials: materials.filter((material) => material.productId === information.id),
        accessories: accessories.filter((accessory) => accessory.productId === information.id),
        upload: {
          createdBy: { organization: { name: "TestOrg", authorizedBy: [], brands: [] } },
        },
      }
    })
    const parsedProduct = decryptProductFields(fullProducts[0])
    expect(parsedProduct.accessories[0].slug).toBe(AccessoryType.Attache)
    expect(parsedProduct.accessories[0].quantity).toBe(1)
    expect(parsedProduct.accessories[1].slug).toBe(AccessoryType.Velcro)
    expect(parsedProduct.accessories[1].quantity).toBe(2)
  })

  it("parses a valid CSV with not regulatory category", async () => {
    const excelBuffer = createExcelBuffer([
      defaultHeaders,
      defaultProducts.map((cell) => (cell === "Pull" ? "Bandeau" : "")),
    ])
    const { products } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].notRegulatory).toBe(true)
  })

  it("parses all invalid values", async () => {
    const invalidRow = defaultHeaders.map(() => "Test")

    const excelBuffer = createExcelBuffer([defaultHeaders, invalidRow])
    const { products, informations, materials, accessories } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(materials).toHaveLength(16)
    expect(accessories).toHaveLength(4)

    expect(products[0].status).toBe(Status.Pending)
    expect(products[0].gtins).toEqual(["Test"])
    expect(products[0].internalReference).toBe("Test")
    expect(products[0].brandName).toBe("Test")
    expect(products[0].brandId).toBe("Test")
    expect(products[0].declaredScore).toBe(-1)

    const fullProducts = informations.map((information) => {
      return {
        ...information,
        materials: materials.filter((material) => material.productId === information.id),
        accessories: accessories.filter((accessory) => accessory.productId === information.id),
        upload: {
          createdBy: { organization: { name: "TestOrg", authorizedBy: [], brands: [] } },
        },
      }
    })
    const parsedProduct = decryptProductFields(fullProducts[0])
    expect(parsedProduct.category).toBe("Test")
    expect(parsedProduct.airTransportRatio).toBe("Test")
    expect(parsedProduct.business).toBe("Test")
    expect(parsedProduct.fading).toBe("Test")
    expect(parsedProduct.mass).toBe("Test")
    expect(parsedProduct.numberOfReferences).toBe("Test")
    expect(parsedProduct.price).toBe("Test")
    expect(parsedProduct.countryDyeing).toBe("Test")
    expect(parsedProduct.countryFabric).toBe("Test")
    expect(parsedProduct.countryMaking).toBe("Test")
    expect(parsedProduct.countrySpinning).toBe("Test")
    expect(parsedProduct.impression).toBe("Test")
    expect(parsedProduct.impressionPercentage).toBe("Test")
    expect(parsedProduct.upcycled).toBe("Test")
    expect(parsedProduct.materials).toHaveLength(16)
    expect(parsedProduct.materials[0].slug).toBe("Test")
    expect(parsedProduct.materials[0].country).toBe("Test")
    expect(parsedProduct.materials[0].share).toBe("Test")
    expect(parsedProduct.accessories).toHaveLength(4)
    expect(parsedProduct.accessories[0].quantity).toBe("Test")
  })

  it("handles empty Excel file", async () => {
    const emptyBuffer = createExcelBuffer([])

    await expect(parseExcel(emptyBuffer, upload)).rejects.toThrow("Le fichier Excel est vide")
  })

  it("handles missing headers", async () => {
    const incompleteHeaders = ["Header1", "Header2"]
    const incompleteRow = ["2234567891001", "REF-123"]
    const excelBuffer = createExcelBuffer([incompleteHeaders, incompleteRow])

    await expect(parseExcel(excelBuffer, upload)).rejects.toThrow(
      "Colonne(s) manquante(s): GTINs/EANs, Référence interne, Catégorie, Masse (en kg), Remanufacturé, Nombre de références, Prix (en euros, TTC), Taille de l'entreprise, Matière 1, Matière 1 pourcentage, Matière 1 origine, Origine de filature, Origine de tissage/tricotage, Origine de l'ennoblissement/impression, Type d'impression, Pourcentage d'impression, Origine de confection, Délavage, Part du transport aérien, Quantité de bouton en métal, Quantité de bouton en plastique, Quantité de zip long, Quantité de zip court",
    )
  })

  it("defaults declared score to -1 for invalid values", async () => {
    const row = [...defaultProducts]
    row[3] = "nimps"
    const excelBuffer = createExcelBuffer([defaultHeaders, row])
    const { products } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(products[0].declaredScore).toBe(-1)
  })

  it("prioritizes 'Produits' sheet over other sheets", async () => {
    const validProductsSheetData = [defaultHeaders, defaultProducts]

    const invalidOtherSheetData = [
      ["Invalid", "Header"],
      ["Invalid", "Data"],
    ]

    const excelBuffer = createMultiSheetExcelBuffer([
      { name: "OtherSheet", data: invalidOtherSheetData },
      { name: "Produits", data: validProductsSheetData },
      { name: "AnotherSheet", data: invalidOtherSheetData },
    ])

    const { products, materials, accessories } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(1)
    expect(products[0].gtins).toEqual(["2234567891001", "3234567891000"])
    expect(products[0].brandName).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
    expect(products[0].brandId).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
  })

  it("uses first sheet when 'Produits' sheet does not exist", async () => {
    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts], "DataSheet")

    const { products, materials, accessories } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(materials).toHaveLength(2)
    expect(accessories).toHaveLength(1)
    expect(products[0].gtins).toEqual(["2234567891001", "3234567891000"])
    expect(products[0].brandName).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
    expect(products[0].brandId).toBe("781c0fcd-372e-4032-8088-d83e103726f2")
  })

  it("ignores materials with empty or whitespace-only values", async () => {
    const row = [...defaultProducts]
    const matiere3Index = defaultHeaders.indexOf("Matière 3")
    row[matiere3Index] = " "
    row[matiere3Index + 1] = "0.5"

    const excelBuffer = createExcelBuffer([defaultHeaders, row])
    const { products, materials } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(materials).toHaveLength(2)
  })

  it("should regroup products with same gtins", async () => {
    const initialExcelBuffer = createExcelBuffer([defaultHeaders, defaultProducts])
    const { products: initialProducts } = await parseExcel(initialExcelBuffer, upload)
    expect(initialProducts).toHaveLength(1)

    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])

    const { products, informations } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(informations[0].productId).toBe(products[0].id)
    expect(informations[1].productId).toBe(products[0].id)

    expect(initialProducts[0].hash).not.toBe(products[0].hash)
  })

  it("should regroup products with same internal ref if no gtins", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const row = [...defaultProducts]
    row[gtinsIndex] = ""

    const initialExcelBuffer = createExcelBuffer([defaultHeaders, row])
    const { products: initialProducts } = await parseExcel(initialExcelBuffer, upload)
    expect(initialProducts).toHaveLength(1)

    const excelBuffer = createExcelBuffer([defaultHeaders, row, row])

    const { products, informations } = await parseExcel(excelBuffer, upload)
    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(informations[0].productId).toBe(products[0].id)
    expect(informations[1].productId).toBe(products[0].id)

    expect(initialProducts[0].hash).not.toBe(products[0].hash)
  })

  it("should fail product with same gtins but different internal reference", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const internalReferenceIndex = defaultHeaders.indexOf("Référence interne")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[internalReferenceIndex] = "REF-456"

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("La référence interne doit être identique pour toutes les composantes du produit")
  })

  it("should fail product with same gtins but different declared score", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const declaredScoreIndex = defaultHeaders.indexOf("Score")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[declaredScoreIndex] = 3333.64

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Le score déclaré doit être identique pour toutes les composantes du produit")
  })

  it("should fail product with same gtins but different brand name", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const brandIndex = defaultHeaders.indexOf("Marque ID")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[brandIndex] = "Other Brand"

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("La marque doit être identique pour toutes les composantes du produit")
  })

  it("should fail product with same gtins but different price", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const priceIndex = defaultHeaders.indexOf("Prix (en euros, TTC)")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[priceIndex] = 200

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Le prix doit être identique pour toutes les composantes du produit")
  })

  it("should fail product with same gtins but different number of references", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const numberOfReferencesIndex = defaultHeaders.indexOf("Nombre de références")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[numberOfReferencesIndex] = 9999

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Le nombre de références doit être identique pour toutes les composantes du produit")
  })

  it("should fail product with combined error when same gtins but different values", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const internalReferenceIndex = defaultHeaders.indexOf("Référence interne")
    const declaredScoreIndex = defaultHeaders.indexOf("Score")
    const brandIndex = defaultHeaders.indexOf("Marque ID")
    const priceIndex = defaultHeaders.indexOf("Prix (en euros, TTC)")
    const numberOfReferencesIndex = defaultHeaders.indexOf("Nombre de références")

    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[internalReferenceIndex] = "REF-456"
    secondRow[declaredScoreIndex] = 3333.64
    secondRow[brandIndex] = "Other Brand"
    secondRow[priceIndex] = 200
    secondRow[numberOfReferencesIndex] = 9999

    const excelBuffer = createExcelBuffer([defaultHeaders, defaultProducts, secondRow])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe(
      "La référence interne doit être identique pour toutes les composantes du produit, Le score déclaré doit être identique pour toutes les composantes du produit, La marque doit être identique pour toutes les composantes du produit, Le prix doit être identique pour toutes les composantes du produit, Le nombre de références doit être identique pour toutes les composantes du produit",
    )
  })

  it("should regroup multicomponent products", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const headersWithMainComponent = [...defaultHeaders, "Composant principal"]
    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"

    const excelBuffer = createExcelBuffer([
      headersWithMainComponent,
      [...defaultProducts, "oui"],
      [...secondRow, "non"],
    ])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(informations[0].mainComponent).toBe(true)
    expect(informations[1].mainComponent).toBe(false)
  })

  it("should fail if multiple categories in multicomponent products", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const categoryIndex = defaultHeaders.indexOf("Catégorie")
    const headersWithMainComponent = [...defaultHeaders, "Composant principal"]
    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"
    secondRow[categoryIndex] = "jeans"

    const excelBuffer = createExcelBuffer([
      headersWithMainComponent,
      [...defaultProducts, "oui"],
      [...secondRow, "non"],
    ])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Tous les composants du produit doivent avoir la même catégorie")
  })

  it("should fail if multiple main components in multicomponent products", async () => {
    const gtinsIndex = defaultHeaders.indexOf("GTINs/EANs")
    const headersWithMainComponent = [...defaultHeaders, "Composant principal"]
    const secondRow = [...defaultProducts]
    secondRow[gtinsIndex] = "3234567891000;2234567891001"

    const excelBuffer = createExcelBuffer([
      headersWithMainComponent,
      [...defaultProducts, "oui"],
      [...secondRow, "oui"],
    ])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(2)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Il ne peut y avoir qu'un seul composant principal par produit")
  })

  it("should fail if main component value is wrong", async () => {
    const headersWithMainComponent = [...defaultHeaders, "Composant principal"]
    const excelBuffer = createExcelBuffer([headersWithMainComponent, [...defaultProducts, "nimps"]])
    const { products, informations } = await parseExcel(excelBuffer, upload)

    expect(products).toHaveLength(1)
    expect(informations).toHaveLength(1)

    expect(products[0].status).toBe(Status.Error)
    expect(products[0].error).toBe("Composant principal doit valoir 'Oui' ou 'Non'")
    expect(informations[0].mainComponent).toBe(null)
  })
})
