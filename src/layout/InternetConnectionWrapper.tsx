import { ReactNode, useEffect } from 'react'
import { queries } from '../api'
import NoInternetPage from '../pages/NoInternetPage'
import { SvgIcon } from '../shared/icons'
import { Image } from '../shared/image'
import { useAppSelector } from '../store/hooks'
import { useInternetConnection } from '../utils/hooks'
import { useDispatch } from 'react-redux'
import { setSetting } from '../store/slices/settingSlice'

interface InternetConnectionWrapperProps {
  children: ReactNode
}

const InternetConnectionWrapper = ({ children }: InternetConnectionWrapperProps) => {
  const { isOnline, isChecking, retry } = useInternetConnection()
  const { data } = queries.useGetPublicSettings()
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)
  const { logo_light_url, logo_dark_url } = useAppSelector((state) => state.setting)
  const dispatch = useDispatch()

  useEffect(() => {
    if (data) {
      dispatch(setSetting(data))
    }
  }, [data])

  if (isChecking) {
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
