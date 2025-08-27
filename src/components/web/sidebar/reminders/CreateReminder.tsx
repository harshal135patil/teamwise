import { FC, useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import { toast } from 'react-toastify'
import { mutations } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'
import { SvgIcon } from '../../../../shared/icons'
import { OptionType } from '../../../../types'
import { toaster } from '../../../../utils/custom-functions'
import UserItem from '../../chat/widgets/UserItem'

const CreateReminder: FC<{ onBack: () => void }> = ({ onBack }) => {
  const [reminderFor, setReminderFor] = useState<OptionType[]>([])
  const [reminderAbout, setReminderAbout] = useState('')
  const [selectedTime, setSelectedTime] = useState('1')
  const [selectedTimeUnit, setSelectedTimeUnit] = useState('minutes')
  const [showCustomTime, setShowCustomTime] = useState(false)
  const [customDate, setCustomDate] = useState(null)
  const [customTime, setCustomTime] = useState('')
  const [repeatOption, setRepeatOption] = useState('Do not repeat')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { mutateAsync: setReminder } = mutations.useSetReminder()

  useEffect(() => {
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    const formatTime = (date) => {
      return date
        .toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
        .replace(' ', '')
    }

    setCustomDate(tomorrow)
    setCustomTime(formatTime(now))
  }, [])

  const timeOptions = [
    { value: '1', label: '1', unit: 'minutes' },
    { value: '30', label: '30', unit: 'minutes' },
    { value: '1', label: '1', unit: 'hour' },
  ]

  const calculateReminderTime = () => {
    const now = new Date()

    if (showCustomTime && customDate) {
      // Parse custom date and time
      const [time, period] = customTime.match(/(\d{1,2}:\d{2})(AM|PM)/).slice(1)
      const [hours, minutes] = time.split(':').map(Number)

      let actualHours = hours
      if (period === 'PM' && hours !== 12) actualHours += 12
      if (period === 'AM' && hours === 12) actualHours = 0

      const reminderDate = new Date(customDate)
      reminderDate.setHours(actualHours, parseInt(minutes), 0, 0)

      return reminderDate
    }

    // Default time calculation
    const reminderDate = new Date(now)
    const timeValue = parseInt(selectedTime)

    if (selectedTimeUnit === 'minutes') {
      reminderDate.setMinutes(reminderDate.getMinutes() + timeValue)
    } else if (selectedTimeUnit === 'hour') {
      reminderDate.setHours(reminderDate.getHours() + timeValue)
    }

    return reminderDate
  }

  const handleTimeSelection = (value, unit) => {
    setSelectedTime(value)
    setSelectedTimeUnit(unit)
    setShowCustomTime(false)
  }

  const toggleCustomTime = () => {
    setShowCustomTime(!showCustomTime)
    if (!showCustomTime) {
      setSelectedTime('')
      setSelectedTimeUnit('')
      // Reset to default date when opening custom time
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setCustomDate(tomorrow)
    }
  }

  const handleSubmit = async () => {
    if (!reminderFor) {
      toast.error('Please select who to remind')
      return
    }

    if (!reminderAbout.trim()) {
      toast.error('Please enter what to remind about')
      return
    }

    setIsSubmitting(true)

    try {
      const remindAt = calculateReminderTime()
      const {type ,id} = reminderFor.data
      // const [type, id] = reminderFor.value.split('_')

      const payload = {
        remind_at: remindAt.toISOString(),
        note: reminderAbout.trim(),
        ...(type === 'channel' ? { channel_id: parseInt(id) } : { recipient_id: parseInt(id) }),
      }

      await setReminder(payload)
      toaster('success', 'Reminder set successfully!')
      onBack()
    } catch (error) {
      console.error('Failed to set reminder:', error)
      toast.error(error?.data?.message || 'Failed to set reminder. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const customFormatOptionLabel = ({ data, label, type }) => {
    if (type === 'user' && data && label !== 'Me') {
      return (
        <div className="d-flex align-items-center">
          <UserItem chat={data} />
        </div>
      )
    }
    return label
  }

  const customSingleValue = ({ data }) => {
    if (data.type === 'user' && data.data && data.label !== 'Me') {
      return (
        <div className="d-flex align-items-center">
          <UserItem chat={data.data} />
        </div>
      )
    }
    return data.label
  }

  const getPreviewTime = () => {
    if (showCustomTime && customDate) {
      const reminderTime = calculateReminderTime()
      const now = new Date()
      const isToday = reminderTime.toDateString() === now.toDateString()
      const isTomorrow = reminderTime.toDateString() === new Date(now.getTime() + 24 * 60 * 60 * 1000).toDateString()

      let dayLabel = reminderTime.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })

      if (isToday) dayLabel = 'Today'
      else if (isTomorrow) dayLabel = 'Tomorrow'

      return `${dayLabel}, ${reminderTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })}`
    }
    return ''
  }

  return (
    <div className="create-reminder-container">
      <div className="create-reminder-header">
        <div className="common-flex gap-2">
          <button className="back-button" onClick={onBack}>
            <SvgIcon iconId="remider" className="common-svg-hw" />
          </button>
          <h3>Set a Reminder</h3>
        </div>
        <button className="close-button" onClick={onBack}>
          <SvgIcon iconId="close-icon" className="common-svg-hw" />
        </button>
      </div>

      <div className="create-reminder-content">
        {/* Reminder For Section */}
        <div className="form-section">
          <label className="form-label">Reminder for (Channel or contacts)</label>
          <UserChannelSelector
            name="groupMembers"
            placeholder="Select chats to remind..."
            isMulti={false}
            includeUsers={true}
            includeChannels={true}
            maxInitialItems={6}
            value={reminderFor}
            onSelectionChange={(selected) => setReminderFor(selected as OptionType[])}
            helperText="Select at least 2 members to create a group"
          />
        </div>

        {/* Reminder About Section */}
        <div className="form-section">
          <TextInput
            label="Reminder about"
            layout="vertical"
            name="reminderAbout"
            placeholder="A task, meeting or some  thing else..."
            value={reminderAbout}
            onChange={(e) => setReminderAbout(e.target.value)}
            className="reminder-about-input"
          />
        </div>

        {/* Remind In Section */}
        <div className="form-section margin-b-0">
          <label className="form-label">Remind in</label>

          {/* Quick Time Options */}
          <div className="time-options-grid">
            {timeOptions.map((option) => (
              <button
                key={`${option.value}-${option.unit}`}
                className={`time-option ${selectedTime === option.value && selectedTimeUnit === option.unit ? 'selected' : ''}`}
                onClick={() => handleTimeSelection(option.value, option.unit)}
              >
                <span className="time-value">{option.label}</span>
                <span className="time-unit">{option.unit}</span>
              </button>
            ))}
          </div>

          {/* Custom Time Toggle */}
          <button className={`custom-time-toggle ${showCustomTime ? 'active' : ''}`} onClick={toggleCustomTime}>
            <span>Select custom time and repeat</span>
            <SvgIcon iconId={showCustomTime ? 'drop-down-menu' : 'drop-down-menu'} className="common-svg-hw" />
          </button>

          {/* Custom Time Section */}
          {showCustomTime && (
            <div className="custom-time-section">
              <div className="custom-date-time-container">
                <div className="date-picker-container">
                  <label className="custom-time-label">Select Date</label>
                  <DatePicker
                    selected={customDate}
                    onChange={(date) => setCustomDate(date)}
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    inline
                    minDate={new Date()}
                    maxDate={new Date(new Date().getFullYear() + 1, 11, 31)}
                    calendarClassName="custom-reminder-calendar"
                  />
                </div>

                <div className="time-picker-container">
                  <label className="custom-time-label">Select Time</label>
                  <select
                    className="custom-select time-select custom-scrollbar"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                  >
                    {[...Array(24)].map((_, hour) => {
                      return ['00', '30'].map((minute) => {
                        const time24 = `${hour.toString().padStart(2, '0')}:${minute}`
                        const date = new Date()
                        date.setHours(hour, parseInt(minute))
                        const time12 = date
                          .toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true,
                          })
                          .replace(' ', '')

                        return (
                          <option key={time24} value={time12}>
                            {time12}
                          </option>
                        )
                      }) 
                    })}
                  </select>
                  <select
                    className="repeat-select"
                    value={repeatOption}
                    onChange={(e) => setRepeatOption(e.target.value)}
                  >
                    <option value="Do not repeat">Do not repeat</option>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div className="custom-time-preview">{getPreviewTime()}</div>
            </div>
          )}
        </div>
        {/* Set Reminder Button */}
        <div className="form-actions margin-t-0">
          <SolidButton
            color="secondary"
            className="w-100 set-reminder-btn"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Setting Reminder...' : 'Set Reminder'}
          </SolidButton>
        </div>
      </div>
    </div>
  )
}

export default CreateReminder
