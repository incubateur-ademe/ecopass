import Block from "../components/Block/Block"
import type { UserOrganization } from "../db/user"
import OrganizationTypeBanner from "../components/Home/OrganizationTypeBanner"

const OrganizationType = ({ organization }: { organization: UserOrganization }) => {
  return (
    <>
      <Block large type='yellow'>
        <OrganizationTypeBanner organization={organization} />
      </Block>
    </>
  )
}

export default OrganizationType
