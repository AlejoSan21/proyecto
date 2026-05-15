import Sidebar from '@/components/dashboard/Sidebar'
import { requireSession } from '@/lib/auth'
import styles from './dashboard.module.css'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireSession()

  return (
    <div className={styles.wrapper}>
      <Sidebar userName={session.name} role={session.role} />
      <main className={styles.main}>{children}</main>
    </div>
  )
}
