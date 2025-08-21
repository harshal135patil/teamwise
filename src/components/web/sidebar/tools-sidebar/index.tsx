import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import AppLogo from './AppLogo'

const ToolSidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const menuItems = [
    { icon: 'home', label: 'Home', key: 'home' },
    { icon: 'notification-bing', label: 'Activity', key: 'activity' },
    { icon: 'folder-open', label: 'Folder', key: 'folders' },
    { icon: 'reminder', label: 'Reminder', key: 'reminder' },
    { icon: 'Notes', label: 'Notes', key: 'notes' },
    { icon: 'magic-star', label: 'Fav', key: 'favorite' },
    { icon: 'todo', label: 'To-do', key: 'todo' },
    { icon: 'directory', label: 'Directory', key: 'directory' },
  ]

  const searchParams = new URLSearchParams(location.search)
  const currentTab = searchParams.get('tab') || 'home'
  const handleItemClick = (key: string) => {
    // Update URL without page reload
    navigate(`?tab=${key}`, { replace: true })
  }

  return (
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
                  handleItemClick(item.key)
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
  )
}

export default ToolSidebar
