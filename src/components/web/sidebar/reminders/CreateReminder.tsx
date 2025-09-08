import { addDays, addHours, addMinutes, format, isToday, isTomorrow, isValid, parse } from 'date-fns'
import { FC, useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import { toast } from 'react-toastify'
import { mutations, queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'
import { SvgIcon } from '../../../../shared/icons'
import { OptionType } from '../../../../types'
import { toaster } from '../../../../utils/custom-functions'

interface ReminderForData {
  type: string
  id: string
  [key: string]: any
}

interface OptionTypeWithData extends OptionType {
  data: ReminderForData
}

const CreateReminder: FC<{ onBack: () => void }> = ({ onBack }) => {
  const [reminderFor, setReminderFor] = useState<OptionTypeWithData | null>(null)
  const [reminderAbout, setReminderAbout] = useState('')
  const [selectedTime, setSelectedTime] = useState('1')
  const [selectedTimeUnit, setSelectedTimeUnit] = useState('minutes')
  const [showCustomTime, setShowCustomTime] = useState(false)
  const [customDate, setCustomDate] = useState<Date | null>(null)
  const [customTime, setCustomTime] = useState('')
  const [repeatOption, setRepeatOption] = useState('Do not repeat')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { mutateAsync: setReminder } = mutations.useSetReminder()
  const { refetch } = queries.useGetReminders()
  useEffect(() => {
    const now = new Date()
    const tomorrow = addDays(now, 1)

    const formatTime = (date: Date) => {
      return format(date, 'h:mmaaa').toLowerCase()
    }

    setCustomDate(tomorrow)
    setCustomTime(formatTime(now))
  }, [])

  const timeOptions = [
    { value: '1', label: '1', unit: 'minutes' },
    { value: '30', label: '30', unit: 'minutes' },
    { value: '1', label: '1', unit: 'hour' },
  ]

  const calculateReminderTime = (): Date => {
    const now = new Date()

    if (showCustomTime && customDate && customTime) {
      try {
        // Parse the custom time string (e.g., "2:30pm")
        const parsedTime = parse(customTime, 'h:mmaaa', now)

        if (!isValid(parsedTime)) {
          throw new Error('Invalid time format')
        }

        // Combine date and time
        const reminderDate = new Date(customDate)
        reminderDate.setHours(parsedTime.getHours())
        reminderDate.setMinutes(parsedTime.getMinutes())
        reminderDate.setSeconds(0)
        reminderDate.setMilliseconds(0)

        return reminderDate
      } catch (error) {
        console.error('Error parsing custom time:', error)
        // Fallback to default time calculation
      }
    }

    // Default time calculation
    const timeValue = parseInt(selectedTime)

    if (selectedTimeUnit === 'minutes') {
      return addMinutes(now, timeValue)
    } else if (selectedTimeUnit === 'hour') {
      return addHours(now, timeValue)
    }

    // Fallback to now if no valid selection
    return now
  }

  const handleTimeSelection = (value: string, unit: string) => {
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
      const tomorrow = addDays(new Date(), 1)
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
      const { type, id } = reminderFor.data

      const payload = {
        remind_at: remindAt.toISOString(),
        note: reminderAbout.trim(),
        ...(type === 'channel' ? { channel_id: parseInt(id) } : { recipient_id: parseInt(id) }),
      }

      await setReminder(payload)
      toaster('success', 'Reminder set successfully!')
      await refetch()
      onBack()
    } catch (error: any) {
      console.error('Failed to set reminder:', error)
      toast.error(error?.data?.message || 'Failed to set reminder. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getPreviewTime = (): string => {
    if (showCustomTime && customDate && customTime) {
      try {
        const reminderTime = calculateReminderTime()

        let dayLabel = ''

        if (isToday(reminderTime)) {
          dayLabel = 'Today'
        } else if (isTomorrow(reminderTime)) {
          dayLabel = 'Tomorrow'
        } else {
          dayLabel = format(reminderTime, 'EEEE, MMM d')
        }

        return `${dayLabel}, ${format(reminderTime, 'h:mm a')}`
      } catch (error) {
        console.error('Error generating preview time:', error)
      }
    }
    return ''
  }

  return (
    <div className="create-reminder-container">
        {/* <div className="create-reminder-header">
        <button className="close-button" onClick={onBack}>
          <SvgIcon iconId="close-icon" className="common-svg-hw" />
        </button>
      </div> */}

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
            onSelectionChange={(selected) => setReminderFor(selected as OptionTypeWithData)}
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
                        const time12 = format(date, 'h:mmaaa').toLowerCase()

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
