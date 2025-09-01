import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import AppLogo from './AppLogo'
import { useState } from 'react'
import SearchModal from '../search-modal'

const ToolSidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const searchParams = new URLSearchParams(location.search)
  const currentTab = searchParams.get('tab') || 'home'
  const [searchModal, setSearchModal] = useState(false)
  const menuItems = [
    { icon: 'home', label: 'Home', key: 'home' },
    { icon: 'notification-bing', label: 'Activity', key: 'activity', actions:()=>setSearchModal(!searchModal) },
    { icon: 'folder-open', label: 'Folder', key: 'folders' },
    { icon: 'reminder', label: 'Reminder', key: 'reminder' },
    { icon: 'Notes', label: 'Notes', key: 'notes' },
    { icon: 'magic-star', label: 'Fav', key: 'favorite' },
    { icon: 'todo', label: 'To-do', key: 'todo' },
    { icon: 'directory', label: 'Directory', key: 'directory' },
  ]

  const handleItemClick = (key: string) => {
    navigate(`?tab=${key}`, { replace: true })
    // onItemClick(key)
  }

  return (
    <>
      <nav className="main-navigation custom-scrollbar on">
        <AppLogo />
        <div className="main-sidebar">
          <ul className="top-sidebar">
            {menuItems.map((item) => (
              <li key={item.key}>
                <NavLink
                  to={`?tab=${item.key}`}
                  className={({ isActive }) =>
                    `header-action-icon ${isActive && currentTab == item.key ? 'active' : ''}`
                  }
                  onClick={(e) => {
                    e.preventDefault()
                    item?.actions? item.actions(): handleItemClick(item.key)
                  }}
                >
                  <div className="header-symbol btn-effect">
                    <SvgIcon iconId={item.icon} />
                  </div>
                  <span className="text-title">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <SearchModal searchModal={searchModal} setSearchModal={setSearchModal} />
    </>
  )
}

export default ToolSidebar
