import { useEffect } from 'react'
import { queries } from '../../api'
import CallManager from '../../components/web/call/CallManager'
import ChatSection from '../../components/web/chat'
import { useAwayDetector } from '../../components/web/chat/hooks'
import ChatSidebar from '../../components/web/sidebar'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setTeamSetting } from '../../store/slices/teamSettingSlice'
import NotificationProvider from './components/NotificationProvider'
import { useNotifications } from './hooks/useNotifications'
import { useSocketHandlers } from './hooks/useSocketHandlers'

const WebLayout = () => {
  const { user } = useAppSelector((store) => store.auth)
  const { userTeamData } = useAppSelector((store) => store.team)
  console.log("🚀 ~ WebLayout ~ userTeamData:", userTeamData)
  const { data: teamSettingData } = queries.useGetTeamSetting()
  console.log("🚀 ~ WebLayout ~ teamSettingData:", teamSettingData)
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (userTeamData && userTeamData?.team_id && teamSettingData) {
      console.log('helllllo')
      dispatch(setTeamSetting(teamSettingData?.teamSetting as any))
    }
  }, [userTeamData, teamSettingData])

  useAwayDetector(user?.id ?? null)
  useSocketHandlers()
  useNotifications()

  return (
    // <SocketProvider>
    <NotificationProvider>
      <div className="sidebar-active main-page">
        <div className="messenger-box sidebar-toggle">
          <ChatSidebar />
          <ChatSection />
        </div>
        <CallManager />
      </div>
    </NotificationProvider>
    //  </SocketProvider>
  )
}

export default WebLayout
