import {SvgIcon} from "../../../shared/icons";

const Notifications = () => {
  return (
    <li className="notification-down nav-menu-li on-hover-dropdown">
      <div className="notification-box">
        <SvgIcon iconId="notification-header" className="common-svg-hw" />
        {/* <span className="badge rounded-pill badge-secondary">3</span> */}
      </div>
      {/* <div className="on-hover-show-div notification-dropdown ">
        <div className="card">
          <div className="card-header text-center">
            <h4 className="card-title">No Notification</h4>
          </div>
          <div className="card-body">
            <div className="notification">
            </div>
          </div>
        </div>
      </div> */}
    </li>
  );
};

export default Notifications;
