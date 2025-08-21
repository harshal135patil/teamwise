import { Row } from "reactstrap";
import { useAppSelector } from "../../../store/hooks";
import DarkLight from "./DarkLight";
import FullScreen from "./FullScreen";
import HeaderNotifications from "./Notifications";
import UserProfile from "./UserProfile";

const Header = () => {
  const { isSidebarOpen } = useAppSelector((store) => store.admin_layout);

  return (
    <div className={`page-header ${isSidebarOpen ? "close_icon" : ""}`}>
      <Row className="header-wrapper m-0">
        <div className="nav-right">
          <ul className="nav-menus">
            <DarkLight />
            <FullScreen />
            <HeaderNotifications />
            <UserProfile />
          </ul>
        </div>
      </Row>
    </div>
  );
};

export default Header;
