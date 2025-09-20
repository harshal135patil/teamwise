import CallManager from '../../components/web/call/CallManager'
import ChatSection from '../../components/web/chat'
import { useAwayDetector } from '../../components/web/chat/hooks'
import ChatSidebar from '../../components/web/sidebar'
import { useAppSelector } from '../../store/hooks'
import NotificationProvider from './components/NotificationProvider'
import SocketProvider from './components/SocketProvider'
import { useSocketHandlers } from './hooks/useSocketHandlers'
import { useNotifications } from './hooks/useNotifications'

const WebLayout = () => {
  const { user } = useAppSelector((store) => store.auth)
  // const { team, teamRole } = useAppSelector((store) => store.team)
  // console.log('🚀 ~ WebLayout ~ teamRole:', teamRole)
  // console.log('🚀 ~ WebLayout ~ teamName:', team)

  useAwayDetector(user?.id ?? null)
  useSocketHandlers()
  useNotifications()

  return (
    <SocketProvider>
      <NotificationProvider>
        <div className="sidebar-active main-page">
          <div className="messenger-box sidebar-toggle">
            <ChatSidebar />
            <ChatSection />
          </div>
          <CallManager />
        </div>
      </NotificationProvider>
    </SocketProvider>
  )
}

export default WebLayout
