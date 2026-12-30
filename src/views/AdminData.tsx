import { Export } from "@prisma/client"
import Block from "../components/Block/Block"
import AdminDataPageHeader from "../components/Admin/AdminDataPageHeader"
import DGCCRFBrandProductsTable from "../components/Brand/DGCCRFBrandProductsTable"
import { ProductFilters, Products } from "../db/product"
import ExportsTable from "../components/Product/Export/ExportsTable"

const AdminData = ({
  userId,
  filters,
  currentPage,
  productCount,
  products,
  brands,
  categories,
  declarants,
  exports,
}: {
  userId: string
  products: Products
  productCount: number
  currentPage: number
  filters: ProductFilters
  brands: { name: string; id: string }[]
  categories: string[]
  declarants: string[]
  exports: Export[]
}) => {
  return (
    <>
      <AdminDataPageHeader>
        <DGCCRFBrandProductsTable
          userId={userId}
          products={products}
          currentPage={currentPage}
          productCount={productCount}
          filters={filters}
          brands={brands}
          categories={categories}
          declarants={declarants}
          exports={exports}
        />
      </AdminDataPageHeader>
      {exports.length > 0 && (
        <Block>
          <h2 id='exports'>Vos exports de données</h2>
          <ExportsTable exports={exports} admin />
        </Block>
      )}
    </>
  )
}

export default AdminData
