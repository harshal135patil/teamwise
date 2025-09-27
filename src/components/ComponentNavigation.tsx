import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import WebLayout from '../layout/web'
import Error403 from '../pages/ErrorPage403'
import { useAppSelector } from '../store/hooks'
import { setSidebarToggle, setToolSidebarToggle } from '../store/slices/admin/layoutSlice'
import { setScreen } from '../store/slices/screenSlice'
import { Screen } from '../types'
import { getStorage } from '../utils'
import Email from './authentication/auth-pages/email'
import ForgotPassword from './authentication/auth-pages/forgot-password'
import NewPassword from './authentication/auth-pages/new-password'
import OtpVerification from './authentication/auth-pages/otp-verification'
import Password from './authentication/auth-pages/password'
import ChannelBanner from './authentication/channel-pages/channel-banner'
import CreateChannel from './authentication/channel-pages/create-channel'
import InviteMembers from './authentication/channel-pages/invite-channel'
import CreateTeam from './authentication/team-pages/create-team'
import CustomFields from './authentication/team-pages/custom-fields'
import DiscoverTeam from './authentication/team-pages/discover-team'
import InviteTeam from './authentication/team-pages/invite-team'
import JoinTeam from './authentication/team-pages/join-team'
import ReturningUser from './authentication/team-pages/returning-user'
import SetupProfile from './authentication/team-pages/setup-profile'
import TermReview from './authentication/team-pages/term-review'
import WelcomeTeam from './authentication/team-pages/welcome-team'

const authScreens: Screen[] = ['email', 'password', 'forgotPassword', 'otp', 'resetPassword']

const ComponentNavigation = () => {
  const dispatch = useDispatch()
  const screen = useAppSelector((store) => store.screen.screen)
  const [isScreenLoaded, setIsScreenLoaded] = useState(false)
  const storage = getStorage()

  useEffect(() => {
    const savedScreen = storage.getItem('currentScreen') as Screen | null
    const redirectAfterTerms = storage.getItem('redirectAfterTerms') as Screen | null
    const validScreens: Screen[] = [
      'email',
      'password',
      'forgotPassword',
      'otp',
      'resetPassword',
      'joinTeam',
      'createTeam',
      'setupProfile',
      'discoverTeam',
      'welcome',
      'webScreen',
      'termsAndConditions',
      'inviteTeam',
      'inviteChannel',
      'channelBanner',
      'customFields',
      'createChannel',
    ]

    if (savedScreen === 'webScreen') {
      dispatch(setScreen('webScreen'))
    } else if (redirectAfterTerms) {
      dispatch(setScreen('redirectScreen'))
    }
    // Handle valid saved screens
    else if (savedScreen && validScreens.includes(savedScreen)) {
      if (authScreens.includes(savedScreen)) {
        dispatch(setScreen('email'))
      } else {
        storage.setItem('redirectAfterTerms', savedScreen)
        dispatch(setScreen('redirectScreen'))
      }
    }
    // Default case
    else {
      dispatch(setScreen('email'))
    }

    setIsScreenLoaded(true)
  }, [dispatch])

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      dispatch(setSidebarToggle(width >= 768))
      dispatch(setToolSidebarToggle(width >= 768))
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [dispatch])

  useEffect(() => {
    if (screen && screen !== 'redirectScreen') {
      storage.setItem('currentScreen', screen)
    }
  }, [screen])

  if (!isScreenLoaded) return null

  return (
    <>
      {screen === 'email' && <Email />}
      {screen === 'password' && <Password />}
      {screen === 'forgotPassword' && <ForgotPassword />}
      {screen === 'otp' && <OtpVerification />}
      {screen === 'resetPassword' && <NewPassword />}
      {screen === 'joinTeam' && <JoinTeam />}
      {screen === 'createTeam' && <CreateTeam />}
      {screen === 'setupProfile' && <SetupProfile />}
      {screen === 'discoverTeam' && <DiscoverTeam />}
      {screen === 'welcome' && <WelcomeTeam />}
      {screen === 'termsAndConditions' && <TermReview />}
      {screen === 'redirectScreen' && <ReturningUser />}
      {screen === 'webScreen' && <WebLayout />}
      {/* {screen === 'customFields' && <TeamInfo />} */}
      {screen === 'customFields' && <CustomFields />}
      {screen === 'channelBanner' && <ChannelBanner />}
      {screen === 'createChannel' && <CreateChannel />}
      {screen === 'inviteChannel' && <InviteMembers />}
      {screen === 'inviteTeam' && <InviteTeam />}
      {screen === 'Error403' && <Error403 />}
    </>
  )
}

export default ComponentNavigation
