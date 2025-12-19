
import style from './SidebarNavItem.module.css'
import { useContext } from 'react'
import { SidebarOpenContext } from '../Dashboard'

type SidebarNavItemProps = {
  name: string
  icon?: React.ReactNode
  id?: string,
  onClick? : Function
  activeItemId?: string
}

export const SidebarNavItem = (props: SidebarNavItemProps) => {

  const sidebarOpenContext = useContext(SidebarOpenContext);

  const inner = (
    <div className="d-flex align-items-center gap-2 py-2 px-2">
      {props.icon && (
        <span className="" aria-hidden>
          {props.icon}
        </span>
      )}
      <span className={`ms-2 ${sidebarOpenContext.sidebarOpen ? '' : style['hide-nav-item-name']} truncate text-nowrap`} style={{fontWeight: '500'}}>{props.name}</span>
    </div>
  )

  return (
    <div title={props.name} onClick={()=>{props.onClick && props.onClick();}} className={`my-1 ${style['nav-item']} ${(props.activeItemId === props.id) ? style['nav-item-active'] : ''} p-0`} >{inner}</div>
  )
}
