import { ReactNode } from 'react'
import NoInternetPage from '../pages/NoInternetPage'
import { useInternetConnection } from '../utils/hooks'
import { SvgIcon } from '../shared/icons'
import { queries } from '../api'

interface InternetConnectionWrapperProps {
  children: ReactNode
}

const InternetConnectionWrapper = ({ children }: InternetConnectionWrapperProps) => {
  const { isOnline, isChecking, retry } = useInternetConnection()
  const { isLoading } = queries.useGetConversations()
  const { isLoading:isSettingsLoading } = queries.useGetSettings()

  if (isChecking && isLoading && isSettingsLoading) {
    return (
      <div className="internet-connection-loading flex-center ">
        <div className="text-center">
          <div className="main-loader">
            <SvgIcon iconId="light-full-logo" />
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
