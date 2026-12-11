import styles from "./MoreInfo.module.css"
import { ReactNode } from "react"

const MoreInfo = ({ children }: { children: ReactNode }) => {
  return (
    <div className={styles.text}>
      <p className={styles.title}>
        <span className='fr-icon-message-3-line' />
        Que faut-il comprendre ?
      </p>
      <p className={styles.description}>{children}</p>
    </div>
  )
}

export default MoreInfo
