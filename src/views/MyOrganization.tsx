import MyOrganization from "../components/Organization/MyOrganization"
import type { UserOrganization } from "../db/user"
import { OrganizationMember } from "../db/organization"

const Organization = ({
  organization,
  isAdmin,
  members,
  brands,
}: {
  organization: UserOrganization
  isAdmin: boolean
  members: OrganizationMember[]
  brands: { id: string; name: string }[]
}) => {
  return <MyOrganization organization={organization} isAdmin={isAdmin} members={members} brands={brands} />
}

export default Organization
