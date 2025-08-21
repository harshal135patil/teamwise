import { useLocation } from 'react-router-dom'
import ToolSidebar from './tools-sidebar'
import UserChannelSidebar from './user-channel-sidebar'
import UserProfile from './user-channel-sidebar/user-profile'
import { queries } from '../../../api'
import Reminders from './reminders'

const ChatSidebar = () => {
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const currentTab = searchParams.get('tab') || 'home'
  const { data: userData } = queries.useGetUserDetails()

  const renderActiveComponent = () => {
    switch (currentTab) {
      case 'home':
        return <UserChannelSidebar />
      case 'reminder':
        return <Reminders />
      // Add other cases as needed
      default:
        return <UserChannelSidebar />
    }
  }
  return (
    <>
      <ToolSidebar />
      <aside className="messenger-left-sidebar">
        <div className="recent-default dynemic-sidebar custom-scrollbar">
          <UserProfile userData={userData} />
          {renderActiveComponent()}
        </div>
      </aside>
    </>
  )
}

export default ChatSidebar
