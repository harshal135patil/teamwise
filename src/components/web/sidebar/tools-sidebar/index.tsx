import { useState, useEffect } from 'react'
import { NavLink, useSearchParams, useNavigate } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setCurrentTab } from '../../../../store/slices/screenSlice'
import SearchModal from '../search-modal'
import AppLogo from './AppLogo'

const ToolSidebar = () => {
  const { currentTab } = useAppSelector((state) => state.screen)
  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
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
    { icon: 'sidebar-setting', label: 'settings', key: 'settings' },
  ]

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab')
    const validTabs = menuItems.map((item) => item.key)

    if (tabFromUrl && validTabs.includes(tabFromUrl)) {
      if (currentTab !== tabFromUrl) {
        dispatch(setCurrentTab(tabFromUrl))
      }
    } else {
      if (currentTab !== 'home') {
        dispatch(setCurrentTab('home'))
      }
    }
  }, [searchParams, dispatch, navigate, currentTab])

  const handleTabClick = (item: any, e: React.MouseEvent) => {
    e.preventDefault()
    if (item?.actions) {
      item.actions()
    } else {
      navigate(`?tab=${item.key}`, { replace: true })
      dispatch(setCurrentTab(item.key))
    }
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
                  className={() => {
                    const urlTab = searchParams.get('tab') || 'home'
                    return `header-action-icon ${urlTab === item.key ? 'active' : ''}`
                  }}
                  onClick={(e) => handleTabClick(item, e)}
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
