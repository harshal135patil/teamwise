import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import MessageWrapper from './MessageWrapper'

const LinkMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <div className="message-link">
        <a href={message.file_url || message.content} target="_blank" rel="noopener noreferrer" className="chat-link">
          {message.content || 'Link'}
        </a>
      </div>
    </MessageWrapper>
  )
}

export default LinkMessage
