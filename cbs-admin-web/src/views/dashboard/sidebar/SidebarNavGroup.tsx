import { useContext, type ReactNode } from 'react'
import { SidebarOpenContext } from '../Dashboard'

type SidebarNavGroupProps = {
  name?: string
  children?: ReactNode
}

export const SidebarNavGroup = ({ name, children }: SidebarNavGroupProps) => {

  const sidebarOpenContext = useContext(SidebarOpenContext)

  return (
    <div className="mb-3 w-100 px-4">
      {name && <div className={`text-uppercase small text-muted mb-2 transition text-nowrap ${sidebarOpenContext.sidebarOpen ? '' : 'transparent'}`} style={{fontWeight: '700'}}>{name}</div>}
      <div className="d-flex flex-column">{children}</div>
    </div>
  )
}
