import { ReactNode } from 'react'
import NoInternetPage from '../pages/NoInternetPage'
import { useInternetConnection } from '../utils/hooks'
import { SvgIcon } from '../shared/icons'
import { queries } from '../api'
import { useAppSelector } from '../store/hooks'
import { Image } from '../shared/image'

interface InternetConnectionWrapperProps {
  children: ReactNode
}

const InternetConnectionWrapper = ({ children }: InternetConnectionWrapperProps) => {
  const { isOnline, isChecking, retry } = useInternetConnection()
  const { isLoading } = queries.useGetConversations()
  const { isLoading: isSettingsLoading } = queries.useGetSettings()
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)
  const { logo_light_url, logo_dark_url } = useAppSelector((state) => state.setting)

  if (isChecking && isLoading && isSettingsLoading) {
    return (
      <div className="internet-connection-loading flex-center ">
        <div className="text-center">
          <div className="main-loader">
            {logo_light_url ? (
              <Image
                src={mixBackgroundLayout === 'light' ? logo_light_url : logo_dark_url}
                alt="ChatLogo"
                height={35}
              />
            ) : (
              <SvgIcon
                iconId={`${mixBackgroundLayout === 'light' ? 'light-full-logo' : 'dark-full-logo'}`}
                className="full-logo-navbar"
              />
            )}
            <p>Simple, secure messaging for fast moving teams...!</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isOnline) {
    return <NoInternetPage onRetry={retry} isRetrying={isChecking} />
  }

  return <>{children}</>
}

export default InternetConnectionWrapper
