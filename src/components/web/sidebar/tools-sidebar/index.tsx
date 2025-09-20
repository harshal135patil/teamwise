import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setCurrentTab } from '../../../../store/slices/screenSlice'
import SearchModal from '../search-modal'
import AppLogo from './AppLogo'

const ToolSidebar = () => {
  const { currentTab } = useAppSelector((state) => state.screen)
  const dispatch = useAppDispatch()
  const [searchModal, setSearchModal] = useState(false)
  const menuItems = [
    { icon: 'home', label: 'Home', key: 'home' },
    { icon: 'search-sidebar', label: 'Search', key: 'Search', actions: () => setSearchModal(!searchModal) },
    { icon: 'folder-open', label: 'Files', key: 'files' },
    { icon: 'reminder', label: 'Reminder', key: 'reminder' },
    // { icon: 'Notes', label: 'Notes', key: 'notes' },
    { icon: 'magic-star', label: 'Favorite', key: 'favorite' },
    { icon: 'pin', label: 'Pin', key: 'pin' },
    { icon: 'directory', label: 'Directory', key: 'directory' },
    // { icon: 'todo', label: 'To-do', key: 'todo' },
    { icon: 'sidebar-setting', label: 'setting', key: 'setting' },
  ]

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
                    item?.actions ? item.actions() : dispatch(setCurrentTab(item.key))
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
          {/* <Mode /> */}
        </div>
      </nav>
      <SearchModal searchModal={searchModal} setSearchModal={setSearchModal} />
    </>
  )
}

export default ToolSidebar
