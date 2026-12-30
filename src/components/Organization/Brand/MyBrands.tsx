import Brands from "./Brands"
import type { UserOrganization } from "../../../db/user"
import NewBrand from "./NewBrand"

const MyBrands = ({ organization, isAdmin }: { organization: UserOrganization; isAdmin: boolean }) => {
  return (
    <>
      {isAdmin && (
        <div className='fr-mt-4w'>
          <NewBrand />
        </div>
      )}
      <div className='fr-mt-4w'>
        <Brands brands={organization.brands} />
      </div>
    </>
  )
}

export default MyBrands
