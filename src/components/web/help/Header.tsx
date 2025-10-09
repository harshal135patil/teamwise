import { Container, Nav, Navbar, NavbarBrand, NavbarToggler, NavItem, NavLink } from 'reactstrap'
import { SvgIcon } from '../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { addSideBarBackGround } from '../../../store/slices/themeCustomizerSlice'

const Header = ({ activeTab, setActiveTab, tabArray }: any) => {
  const dispatch = useAppDispatch()
  const darkModeHandler = (data: string) => dispatch(addSideBarBackGround(data))
  const { mixBackgroundLayout } = useAppSelector((store) => store.theme)

  return (
    <div>
      <div className="home-section">
        <Navbar className="navbar-expand-lg" light>
          <Container className="custom-container">
            <div className="main-menu">
              <NavbarBrand href="/" className="d-flex">
                <img src="assets/images/logo/logo.svg" alt="logo" />
                <p>Help Center</p>
              </NavbarBrand>
              <div>
                <NavbarToggler className="collapsed">
                  <i className="fa fa-bars"></i>
                </NavbarToggler>
              </div>
              <ul className="nav-right">
                <li onClick={() => darkModeHandler(mixBackgroundLayout !== 'light' ? 'light' : 'dark')}>
                  <a className="btn border-light mode" href="#" title="Dark">
                    {mixBackgroundLayout === 'dark' ? (
                      <SvgIcon className="common-svg-hw fill-none for-light" iconId="sun" />
                    ) : (
                      <SvgIcon className="common-svg-hw fill-none for-dark" iconId="moon" />
                    )}
                  </a>
                </li>
              </ul>
            </div>
          </Container>
        </Navbar>
        <Container className="custom-container">
          <div className="document">Hi! How can we help?</div>
          <div className="top-heading"></div>
        </Container>
        <div className="bottom-header">
          <Nav tabs className="border-0">
            {tabArray.slice(0, 3).map((tab: any) => (
              <NavItem key={tab.id} className="mx-2">
                <NavLink className={`${tab.id === activeTab ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
                </NavLink>
              </NavItem>
            ))}
          </Nav>
        </div>
      </div>
    </div>
  )
}

export default Header
