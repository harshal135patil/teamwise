import { useState } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import CreateReminder from './CreateReminder'
import { SolidButton } from '../../../../shared/button'

const Reminders = () => {
  const [reminderState, setReminderState] = useState('reminder')
  
  const handleBackToNoReminder = () => {
    setReminderState('reminder')
  }

  return (
    <div className="reminder-section custom-scrollbar">
      {reminderState === 'reminder' ? (
        <div className="custom-reminder-section">
          <div className="reminder-content">
            <div className="reminder-icon">
              <SvgIcon iconId="remider" className="common-svg-lg" />
            </div>
            <div className="reminder-text">
              <h6>You're all caught up!</h6>
              <span>You don't have any upcoming reminders.</span>
            </div>
          </div>
          <div className="reminder-action">
            <SolidButton 
              color='secondary' 
              className="w-100" 
              onClick={() => setReminderState('create-reminder')}
            >
              <SvgIcon iconId="plus" className="common-svg-btn" /> Create a Reminder
            </SolidButton>
          </div>
        </div>
      ) : (
        <CreateReminder onBack={handleBackToNoReminder} />
      )}
    </div>
  )
}

export default Reminders