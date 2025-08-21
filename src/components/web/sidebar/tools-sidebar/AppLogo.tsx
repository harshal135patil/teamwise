import { Href } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'

const AppLogo = () => {
  return (
    <div className="logo-container">
      <a href={Href}>
        <SvgIcon iconId="logo-messenger" className="logo-messenger left-arrow-form" />
      </a>
    </div>
  )
}

export default AppLogo
