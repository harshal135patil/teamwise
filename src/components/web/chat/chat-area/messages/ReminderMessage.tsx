import { FC } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import { format } from 'date-fns'

const ReminderMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon } = props
  const isChannel = !!message.channel_id

  return (
    // <MessageWrapper hideStatus {...props} customIcon="reminder-svg" customSenderName="Reminder">
    <>
      <div className="reminder-message-content">
        <span>{`${message?.sender?.name} wanted me to remind ${isChannel ? 'you all' : 'you'}`} </span>
      </div>
      <div className="reply-preview">
        <div className="reply-line"></div>
        <div className="reply-content">
          <div className="flex-between">
            <div className="common-flex">
              <span className="reply-text">{message?.content}</span>
            </div>
          </div>
        </div>
      </div>
      {!hideIcon && (
        <span className="visible-chat-time">
          {message?.created_at && format(new Date(message.created_at), 'hh:mm a')}
        </span>
      )}
      {/* <div className="btn btn-outline-badge-secondary reminder-badge">
        <SvgIcon iconId="reminder"/>
        Send Reminder
      </div> */}
    </>
    // </MessageWrapper>
  )
}

export default ReminderMessage
