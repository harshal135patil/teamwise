import { Link } from 'react-router-dom'
import { queries } from '../../../api'
import { ROUTES } from '../../../constants'
import SvgIcon from '../../../shared/icons/SvgIcon'
import { Image } from '../../../shared/image'
import { useAppDispatch } from '../../../store/hooks'
import { toggleSidebar } from '../../../store/slices/admin/layoutSlice'

const LogoWrapper = () => {
  const dispatch = useAppDispatch()
  const { data } = queries.useGetSettings()

  console.log('data:::', data)
  // if (isLoading) return <Loader />
  return (
    <div className="logo-wrapper">
      <Link to={ROUTES.ADMIN.DASHBOARD} className="text-decoration-none">
        <SvgIcon className="favicon-logo" iconId="logo-favicon" />
        {data?.settings?.logo_url ? (
          <Image src={data?.settings?.logo_url} alt="ChatLogo" height={35} />
        ) : (
          // <h2 className="text-light">{data?.settings?.app_name || 'Logo Here'}</h2>
          <SvgIcon className="full-logo" iconId="full-logo" />
        )}
      </Link>
      <div className="toggle-sidebar" onClick={() => dispatch(toggleSidebar())}>
        <div className="sidebar-toggle">
          <SvgIcon className="Category" iconId="Category" />
        </div>
      </div>
    </div>
  )
}

export default LogoWrapper
