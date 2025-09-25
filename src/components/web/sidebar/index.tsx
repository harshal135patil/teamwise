// import { useEffect } from 'react'
// import { useSelector } from 'react-redux'
// import { useSearchParams } from 'react-router-dom'
// import { queries } from '../../../api'
// import { SvgIcon } from '../../../shared/icons'
// import { useAppDispatch, useAppSelector } from '../../../store/hooks'
// import { setSidebarToggle } from '../../../store/slices/admin/layoutSlice'
// import { setCurrentTab } from '../../../store/slices/screenSlice'
// import { RootState } from '../../../store/store'
// import Directory from './directory'
// import Files from './files'
// import Reminders from './reminders'
// import ToolSidebar from './tools-sidebar'
// import UserChannelSidebar from './user-channel-sidebar'
// import UserProfile from './user-channel-sidebar/user-profile'
// import SettingIcon from './user-channel-sidebar/user-profile/setting-icon'
// import Pin from './pin'
// import Favorite from './favorite'

// const ChatSidebar = () => {
//   const { currentTab } = useAppSelector((state) => state.screen)
//   const { data: userData } = queries.useGetUserDetails()
//   const { sidebarToggle } = useSelector((state: RootState) => state.admin_layout)
//   const [searchParams] = useSearchParams()
//   const dispatch = useAppDispatch()

//   const tabConfig: { [key: string]: { label: string; icon: string } } = {
//     home: { label: 'Home', icon: 'home' },
//     reminder: { label: 'Reminder', icon: 'reminder' },
//     directory: { label: 'Directory', icon: 'directory' },
//     activity: { label: 'Activity', icon: 'notification-bing' },
//     folders: { label: 'Folder', icon: 'folder-open' },
//     notes: { label: 'Notes', icon: 'Notes' },
//     favorite: { label: 'Favorite', icon: 'magic-star' },
//     todo: { label: 'To-do', icon: 'todo' },
//     files: { label: 'Files', icon: 'folder-open' },
//     setting: { label: 'Setting', icon: 'sidebar-setting' },
//   }

//   // Sync Redux state with URL on component mount and URL changes
//   useEffect(() => {
//     const tabFromUrl = searchParams.get('tab') || 'home'
//     const validTabs = Object.keys(tabConfig)

//     if (validTabs.includes(tabFromUrl) && currentTab !== tabFromUrl) {
//       dispatch(setCurrentTab(tabFromUrl))
//     }
//   }, [searchParams, dispatch, currentTab])

//   const currentTabConfig = tabConfig[currentTab] || { label: 'Home', icon: 'home' }

//   const renderActiveComponent = () => {
//     switch (currentTab) {
//       case 'home':
//         return <UserChannelSidebar />
//       case 'reminder':
//         return <Reminders />
//       case 'directory':
//         return <Directory />
//       case 'files':
//         return <Files />
//       case 'pin':
//         return <Pin />
//       case 'favorite':
//         return <Favorite />
//       case 'setting':
//         return <SettingIcon />
//       default:
//         return <UserChannelSidebar />
//     }
//   }

//   const onToggle = () => {
//     dispatch(setSidebarToggle(!sidebarToggle))
//   }

//   return (
//     <>
//       <ToolSidebar />
//       <aside className={`messenger-left-sidebar`}>
//         <div className={`apps-toggle ${!sidebarToggle ? 'close-toggle' : 'open-toggle'}`}>
//           <div className="apps-toggle-icon" onClick={onToggle}>
//             <SvgIcon iconId="drop-down-menu" className="apps-menu-icon" />
//           </div>
//         </div>
//         <div
//           className={`recent-default dynemic-sidebar custom-scrollbar ${!sidebarToggle ? 'close-sidebar' : 'open-sidebar'}`}
//         >
//           <UserProfile userData={userData} />
//           {currentTabConfig.label !== 'Home' && (
//             <></>
//             // <div className="default-common-header">
//             //   <div className="common-flex gap-2">
//             //     <button className="back-button" aria-label="Back to home">
//             //       <SvgIcon iconId={currentTabConfig.icon} className="common-svg-hw" />
//             //     </button>
//             //     <h3 className="header-title">{currentTabConfig.label}</h3>
//             //   </div>
//             //   {/* <div className="header-right d-flex">
//             //     <button className="back-button" onClick={() => navigate(`?tab=${'home'}`, { replace: true })}>
//             //       <SvgIcon iconId="left-btn" className="common-svg-hw" />
//             //     </button>
//             //     <button className="close-button" onClick={() => navigate(`?tab=${'home'}`, { replace: true })}>
//             //       <SvgIcon iconId="close-icon" className="common-svg-hw" />
//             //     </button>
//             //   </div> */}
//             // </div>
//           )}
//           {renderActiveComponent()}
//         </div>
//       </aside>
//     </>
//   )
// }

// export default ChatSidebar

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { queries } from '../../../api'
import { SvgIcon } from '../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { setSidebarToggle, setToolSidebarToggle } from '../../../store/slices/admin/layoutSlice'
import { setCurrentTab } from '../../../store/slices/screenSlice'
import Directory from './directory'
import Favorite from './favorite'
import Files from './files'
import Pin from './pin'
import Reminders from './reminders'
import Settings from './settings'
import ToolSidebar from './tools-sidebar'
import UserChannelSidebar from './user-channel-sidebar'
import UserProfile from './user-channel-sidebar/user-profile'

const ChatSidebar = () => {
  const { currentTab } = useAppSelector((state) => state.screen)
  const { data: userData } = queries.useGetUserDetails()
  const { sidebarToggle, toolSidebarToggle } = useAppSelector((store) => store.admin_layout)
  const [searchParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const [isTabChanging, setIsTabChanging] = useState(false)
  const [previousTab, setPreviousTab] = useState(currentTab)

  const tabConfig: { [key: string]: { label: string; icon: string } } = {
    home: { label: 'Home', icon: 'home' },
    reminder: { label: 'Reminder', icon: 'reminder' },
    directory: { label: 'Directory', icon: 'directory' },
    activity: { label: 'Activity', icon: 'notification-bing' },
    folders: { label: 'Folder', icon: 'folder-open' },
    notes: { label: 'Notes', icon: 'Notes' },
    favorite: { label: 'Favorite', icon: 'magic-star' },
    todo: { label: 'To-do', icon: 'todo' },
    files: { label: 'Files', icon: 'folder-open' },
    pin: { label: 'Pin', icon: 'pin' },
    setting: { label: 'Setting', icon: 'sidebar-setting' },
  }

  // Sync Redux state with URL on component mount and URL changes
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') || 'home'
    const validTabs = Object.keys(tabConfig)

    if (validTabs.includes(tabFromUrl) && currentTab !== tabFromUrl) {
      // Show loader when tab is changing
      setIsTabChanging(true)
      setPreviousTab(currentTab)

      dispatch(setCurrentTab(tabFromUrl))

      // Hide loader after a short delay to allow component to mount
      setTimeout(() => {
        setIsTabChanging(false)
      }, 300) // Adjust timing as needed
    }
  }, [searchParams, dispatch, currentTab])

  // Reset loading state when currentTab actually changes
  useEffect(() => {
    if (currentTab !== previousTab) {
      setPreviousTab(currentTab)
      // Give a bit more time for data-heavy components
      const timeout = ['pin', 'favorite', 'files', 'directory'].includes(currentTab) ? 500 : 300
      setTimeout(() => {
        setIsTabChanging(false)
      }, timeout)
    }
  }, [currentTab, previousTab])

  const currentTabConfig = tabConfig[currentTab] || { label: 'Home', icon: 'home' }

  const renderActiveComponent = () => {
    // Show loader during tab transition
    if (isTabChanging) {
      return (
        <div className="custom-loader-chat">
          <span className="loader-main-chat"></span>
        </div>
      )
    }

    switch (currentTab) {
      case 'home':
        return <UserChannelSidebar />
      case 'reminder':
        return <Reminders />
      case 'directory':
        return <Directory />
      case 'files':
        return <Files />
      case 'pin':
        return <Pin />
      case 'favorite':
        return <Favorite />
      case 'settings':
        return <Settings />
      default:
        return <UserChannelSidebar />
    }
  }

  const onToggle = () => {
    dispatch(setSidebarToggle(!sidebarToggle))
  }

  const onToolSidebarToggle = () => {
    dispatch(setToolSidebarToggle(!toolSidebarToggle))
  }

  return (
    <>
      <ToolSidebar />
      <aside className={`messenger-left-sidebar`}>
        <div className="apps-toggle-icon toolsidebar-toggle" onClick={onToolSidebarToggle}>
          <SvgIcon iconId="arrow-right" className="apps-menu-icon" />
        </div>
        <div className={`apps-toggle ${!sidebarToggle ? 'close-toggle' : 'open-toggle'}`}>
          <div className="apps-toggle-icon" onClick={onToggle}>
            <SvgIcon iconId="arrow-right" className="apps-menu-icon" />
          </div>
        </div>
        <div
          className={`recent-default dynemic-sidebar custom-scrollbar ${!sidebarToggle ? 'close-sidebar' : 'open-sidebar'}`}
        >
          <UserProfile userData={userData} />
          {currentTabConfig.label !== 'Home' && <></>}
          {renderActiveComponent()}
        </div>
      </aside>
    </>
  )
}

export default ChatSidebar
