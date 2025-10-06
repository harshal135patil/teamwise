import { ReactNode } from 'react'
import NoInternetPage from '../pages/NoInternetPage'
import { useInternetConnection } from '../utils/hooks'

interface InternetConnectionWrapperProps {
  children: ReactNode
}

const InternetConnectionWrapper = ({ children }: InternetConnectionWrapperProps) => {
  const { isOnline, isChecking, retry } = useInternetConnection()
  // const { isLoading } = queries.useGetConversations()

  if (isChecking) {
    return (
      <div className="internet-connection-loading flex-center min-vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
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
