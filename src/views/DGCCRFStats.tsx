import Block from "../components/Block/Block"
import Informations from "../components/Dgccrf/Informations"
import Metabase from "../components/Stats/Metabase"
import DGCCRFStatsPageHeader from "../components/Stats/DGCCRFStatsPageHeader"

const DGCCRFStats = ({ token }: { token: string }) => {
  return (
    <>
      <DGCCRFStatsPageHeader>
        <Metabase token={token} type='question' />
      </DGCCRFStatsPageHeader>
      <Block type='yellow'>
        <Informations />
      </Block>
    </>
  )
}

export default DGCCRFStats
