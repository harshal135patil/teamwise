import { useEffect } from 'react'
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setCurrentTab } from '../../../../store/slices/screenSlice'
import { setSearchModal } from '../../../../store/slices/shortCutKeySlice'
import SearchModal from '../search-modal'
import AppLogo from './AppLogo'
import { setSidebarToggle, setToolSidebarToggle } from '../../../../store/slices/admin/layoutSlice'
import { useHotkeys } from 'react-hotkeys-hook'

const ToolSidebar = () => {
  const { currentTab } = useAppSelector((state) => state.screen)
  const { searchModal } = useAppSelector((state) => state.shortCutKey)
  const { toolSidebarToggle } = useAppSelector((store) => store.admin_layout)

  const dispatch = useAppDispatch()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const menuItems = [
    { icon: 'home', label: 'Home', key: 'home' },
    { icon: 'search-sidebar', label: 'Search', key: 'Search', actions: () => dispatch(setSearchModal()) },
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

  useHotkeys(
    'ctrl+d',
    (event) => {
      event.preventDefault()
      dispatch(setCurrentTab('directory'))
      navigate(`?tab=directory`, { replace: true })
    },
    {
      enableOnFormTags: true,
      preventDefault: true, 
    },
  )

  const handleTabClick = (item: any, e: React.MouseEvent) => {
    e.preventDefault()
    if (item?.actions) {
      item.actions()
    } else {
      navigate(`?tab=${item.key}`, { replace: true })
      dispatch(setCurrentTab(item.key))
      const width = window.innerWidth
      if (width <= 767) {
        dispatch(setToolSidebarToggle(false))
        dispatch(setSidebarToggle(true))
      }
    }
  }

  return (
    <>
      <nav
        className={`main-navigation custom-scrollbar on ${!toolSidebarToggle ? 'close-nav-toggle' : 'open-nav-toggle'}`}
      >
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
      <SearchModal searchModal={searchModal} />
    </>
  )
}

export default ToolSidebar
