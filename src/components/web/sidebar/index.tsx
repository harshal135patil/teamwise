import { useLocation, useNavigate } from 'react-router-dom'
import ToolSidebar from './tools-sidebar'
import UserChannelSidebar from './user-channel-sidebar'
import UserProfile from './user-channel-sidebar/user-profile'
import { queries } from '../../../api'
import Reminders from './reminders'
import Directory from './directory'
import { SvgIcon } from '../../../shared/icons'

const ChatSidebar = () => {
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const currentTab = searchParams.get('tab') || 'home'
  const { data: userData } = queries.useGetUserDetails()

  const tabConfig: { [key: string]: { label: string; icon: string } } = {
    home: { label: 'Home', icon: 'home' },
    reminder: { label: 'Reminder', icon: 'reminder' },
    directory: { label: 'Directory', icon: 'directory' },
    activity: { label: 'Activity', icon: 'notification-bing' },
    folders: { label: 'Folder', icon: 'folder-open' },
    notes: { label: 'Notes', icon: 'Notes' },
    favorite: { label: 'Fav', icon: 'magic-star' },
    todo: { label: 'To-do', icon: 'todo' },
  }

  const currentTabConfig = tabConfig[currentTab] || { label: 'Home', icon: 'home' }

  const renderActiveComponent = () => {
    switch (currentTab) {
      case 'home':
        return <UserChannelSidebar />
      case 'reminder':
        return <Reminders />
      case 'directory':
        return <Directory />
      default:
        return <UserChannelSidebar />
    }
  }

  const navigate = useNavigate()

  return (
    <>
      <ToolSidebar />
      <aside className="messenger-left-sidebar">
        <div className="recent-default dynemic-sidebar custom-scrollbar">
          <UserProfile userData={userData} />
          {currentTabConfig.label !== 'Home' && (
            <div className="default-common-header">
              <div className="common-flex gap-2">
                <button className="back-button" aria-label="Back to home">
                  <SvgIcon iconId={currentTabConfig.icon} className="common-svg-hw" />
                </button>
                <h3 className="header-title">{currentTabConfig.label}</h3>
              </div>
              <div className="header-right d-flex">
                <button className="back-button" onClick={() => navigate(`?tab=${'home'}`, { replace: true })}>
                  <SvgIcon iconId="left-btn" className="common-svg-hw" />
                </button>
                <button className="close-button" onClick={() => navigate(`?tab=${'home'}`, { replace: true })}>
                  <SvgIcon iconId="close-icon" className="common-svg-hw" />
                </button>
              </div>
            </div>
          )}
          {renderActiveComponent()}
        </div>
      </aside>
    </>
  )
}

export default ChatSidebar
