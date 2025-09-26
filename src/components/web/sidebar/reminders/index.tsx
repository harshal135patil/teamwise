import { useState } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import CreateReminder from './CreateReminder'
import { SolidButton } from '../../../../shared/button'
import { format, isToday, isTomorrow } from 'date-fns'
import { queries, mutations } from '../../../../api'
import { ConfirmModal } from '../../../../shared/modal'

const Reminders = () => {
  const [reminderState, setReminderState] = useState('reminder')
  const [showCompleted, setShowCompleted] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedReminder, setSelectedReminder] = useState<any>(null)
  const { data: reminders = [], isLoading } = queries.useGetReminders()
  const cancelReminderMutation = mutations.useCancelReminder()

  const handleBackToReminder = () => {
    setReminderState('reminder')
  }

  const toggleShowCompleted = () => {
    setShowCompleted(!showCompleted)
  }

  const handleCancelReminder = (reminder: any) => {
    setSelectedReminder(reminder)
    setShowCancelModal(true)
  }

  const handleConfirmCancel = async () => {
    if (selectedReminder) {
      try {
        await cancelReminderMutation.mutateAsync({
          reminder_id: selectedReminder.id,
        })
        setShowCancelModal(false)
        setSelectedReminder(null)
      } catch (error) {
        console.error('Failed to cancel reminder:', error)
      }
    }
  }

  const handleCloseCancelModal = () => {
    setShowCancelModal(false)
    setSelectedReminder(null)
  }

  const formatReminderTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const time = format(date, 'hh:mmaaa').toUpperCase()
    if (isToday(date)) {
      return `${time} Today`
    } else if (isTomorrow(date)) {
      return `${time} Tomorrow`
    } else {
      return `${time} | ${format(date, 'dd MMM')}`
    }
  }

  const getReminderForDisplay = (reminder: any) => {
    // Check if it's a channel reminder
    if (reminder.channel_id) {
      if (reminder.channel && reminder.channel.name) {
        return reminder.channel.name
      }
      return `Channel ${reminder.channel_id}`
    }

    // Check if it's a user reminder
    if (reminder.recipient_id) {
      if (reminder.recipient) {
        return reminder.recipient.name || reminder.recipient.username || `User ${reminder.recipient_id}`
      }
      return `User ${reminder.recipient_id}`
    }

    // Fallback for self-reminders or unknown type
    return 'Remind Me'
  }

  const now = new Date()
  const upcomingReminders = reminders.filter((reminder) => !reminder.is_sent && new Date(reminder.remind_at) > now)
  const completedReminders = reminders.filter((reminder) => reminder.is_sent || new Date(reminder.remind_at) <= now)

  if (isLoading) {
    return <div className="reminder-section custom-scrollbar">Loading reminders...</div>
  }

  return (
    <div className={`reminder-section custom-scrollbar ${reminderState == 'reminder' ? 'reminder-width' : ''}`}>
      {isLoading ? (
        'Loading Reminders...'
      ) : reminderState === 'reminder' ? (
        <div className="custom-reminder-section">
          {upcomingReminders?.length ? (
            <div className="reminder-action">
              <SolidButton color="primary" className="w-100" onClick={() => setReminderState('create-reminder')}>
                <SvgIcon iconId="plus" className="common-svg-btn" /> Create a Reminder
              </SolidButton>
            </div>
          ) : null}
          <div className="upcoming-reminder">
            <div className="reminder-header">Upcoming Reminders</div>
            {upcomingReminders.length > 0 ? (
              upcomingReminders.map((rem) => (
                <div key={rem.id} className="reminder-item">
                  <SvgIcon
                    iconId="close-btn-icon"
                    className="close-btn-icon"
                    onClick={() => handleCancelReminder(rem)}
                  />
                  <div className="reminder-note">{rem.note}</div>
                  <div className="reminder-type">{getReminderForDisplay(rem)}</div>
                  <div className="reminder-time">{formatReminderTime(rem.remind_at)}</div>
                </div>
              ))
            ) : (
              <>
                <div className="reminder-content">
                  <div className="reminder-icon">
                    <SvgIcon iconId="remider" className="common-svg-lg" />
                  </div>
                  <div className="reminder-text">
                    <h6>All done!</h6>
                    <span>You do not have any upcoming reminders.</span>
                  </div>
                </div>
                <div className="reminder-action">
                  <SolidButton color="primary" className="w-100" onClick={() => setReminderState('create-reminder')}>
                    <SvgIcon iconId="plus" className="common-svg-btn" /> Create a Reminder
                  </SolidButton>
                </div>
              </>
            )}
          </div>

          {completedReminders.length > 0 && (
            <div className="hide-completed-toggle" onClick={toggleShowCompleted}>
              <span className="toggle-text">{showCompleted ? 'Hide completed' : 'Show completed'}</span>
              <SvgIcon iconId={showCompleted ? 'arrow-top' : 'arrow-bottom'} className="common-svg-hw" />
            </div>
          )}

          {showCompleted && completedReminders.length > 0 && (
            <div className="completed-reminders-section">
              {completedReminders.map((rem) => (
                <div key={rem.id} className="reminder-item completed">
                  <div className="reminder-note">{rem.note}</div>
                  <div className="reminder-type">{getReminderForDisplay(rem)}</div>
                  <div className="reminder-time">{formatReminderTime(rem.remind_at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <CreateReminder onBack={handleBackToReminder} />
      )}

      <ConfirmModal
        isOpen={showCancelModal}
        onClose={handleCloseCancelModal}
        onConfirm={handleConfirmCancel}
        isLoading={cancelReminderMutation.isPending}
        title="Cancel Reminder"
        subtitle="Are you sure you want to cancel this reminder? This action cannot be undone."
        confirmText="Cancel Reminder"
        cancelText="Keep Reminder"
        variant="warning"
        loadingText="Cancelling reminder..."
      />
    </div>
  )
}

export default Reminders
