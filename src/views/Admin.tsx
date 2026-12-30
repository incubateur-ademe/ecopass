import Block from "../components/Block/Block"
import { AdminStats } from "../services/stats/stats"
import StatsTable from "../components/Admin/StatsTable"
import Metabase from "../components/Stats/Metabase"
import styles from "./Admin.module.css"
import AdminStatsPageHeader from "../components/Admin/AdminStatsPageHeader"

const Admin = ({ stats, token }: { stats: AdminStats | null; token?: string }) => {
  return (
    <>
      <AdminStatsPageHeader>
        <div className={styles.metabase}>
          <Metabase token={token} type='dashboard' />
        </div>
      </AdminStatsPageHeader>
      {stats && (
        <Block>
          <h2>Explorer les données produits</h2>
          <StatsTable stats={stats} />
        </Block>
      )}
    </>
  )
}

export default Admin
