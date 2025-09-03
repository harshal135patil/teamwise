import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import MessageWrapper from './MessageWrapper'

const ReminderMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props
  console.log("🚀 ~ ReminderMessage ~ message:", message)

  return (
    <MessageWrapper {...props} customIcon="reminder-svg" customSenderName="Reminder">
      <div className="reminder-message-content">
        <span>{message.content}</span>
      </div>
      <div className="reply-preview">
        <div className="reply-line"></div>
        <div className="reply-content">
         
          <div className="flex-between">
            <div className="common-flex">
              <span className="reply-text">rgt</span>
            </div>
            <div className="common-flex gap-2">
              {' '}
              <div className="d-flex gap-2">
                <div className="letter-box-secondary">D</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* <div className="btn btn-outline-badge-secondary reminder-badge">
        <SvgIcon iconId="reminder"/>
        Send Reminder
      </div> */}
    </MessageWrapper>
  )
}

export default ReminderMessage
