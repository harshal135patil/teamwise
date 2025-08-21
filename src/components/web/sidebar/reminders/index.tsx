import { SvgIcon } from '../../../../shared/icons'

const Reminders = () => {
  return (
    
      <div className="reminder-section">
        <div className="custom-reminder-section">
          <div className="reminder-content">
            <div className="reminder-icon">
              <SvgIcon iconId="remider" className="common-svg-lg" />
            </div>
            <div className="reminder-text">
              <h6>You’re all caught up!</h6>
              <span>You don’t have any upcoming reminders.</span>
            </div>
          </div>
          <div className="reminder-action">
            <button className="btn-secondary btn w-100">
              <SvgIcon iconId="plus" className="common-svg-btn" /> Create a Reminder
            </button>
          </div>
        </div>
      </div>
    
  )
}

export default Reminders
