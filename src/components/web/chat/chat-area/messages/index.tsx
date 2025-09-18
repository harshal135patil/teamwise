import { FC, memo } from 'react'
import { MessageType } from '../../../../../constants'
import { BaseMessageProps } from '../../../../../types/common'
import { getConsecutiveSystemMessages, isFirstInSystemMessageGroup } from '../../../utils/custom-functions'
import FileMessage from './FileMessage'
import ImageMessage from './ImageMessage'
import ReminderMessage from './ReminderMessage'
import SystemMessage from './SystemMessage'
import TextMessage from './TextMessage'
import VideoMessage from './VideoMessage'
import CallMessage from './CallMessage'
import AudioMessage from './AudioMessage'
import LinkMessage from './LinkMessage'

interface MessageRendererProps extends BaseMessageProps {
  allChatMessages?: any[]
  sectionMessages?: any[]
}

const MessageRenderer: FC<MessageRendererProps> = memo(
  (props) => {
    const { message, allChatMessages, sectionMessages, msgIndex } = props

    if (!message) {
      return (
        <li className="error-message-container">
          <span className="error-message">Invalid message</span>
        </li>
      )
    }

    try {
      switch (message.message_type) {
        case MessageType.Text:
          return <TextMessage {...props} />

        case MessageType.System:
          // Handle system message grouping
          if (sectionMessages) {
            const isFirstInGroup = isFirstInSystemMessageGroup(sectionMessages, msgIndex)
            const consecutiveMessages = getConsecutiveSystemMessages(sectionMessages, msgIndex)
            const currentMessageIndex = consecutiveMessages.findIndex(msg => msg.id === message.id)
            
            return (
              <SystemMessage 
                message={message} 
                consecutiveSystemMessages={consecutiveMessages}
                isGrouped={consecutiveMessages.length > 1}
                isFirstInGroup={isFirstInGroup}
                currentMessageIndex={currentMessageIndex}
              />
            )
          }
          
          // Fallback to single system message
          return <SystemMessage message={message} />

        case MessageType.Reminder:
          return <ReminderMessage {...props} />

        case MessageType.Image:
          return <ImageMessage {...props} allChatMessages={allChatMessages} />

        case MessageType.Video:
          return <VideoMessage {...props} />

        case MessageType.File:
          return <FileMessage {...props} />

        case MessageType.Call:
          return <CallMessage {...props} />

        case MessageType.Audio:
          return <AudioMessage {...props} />

        case MessageType.Link:
          return <LinkMessage {...props} />

        default:
          console.warn('Unknown message type:', message.message_type, message)
          return (
            <li className="unknown-message-container">
              <div className="message-unknown">
                <span className="unknown-type-indicator">❓</span>
                <span>{message.content || 'Unsupported message type'}</span>
              </div>
            </li>
          )
      }
    } catch (error) {
      console.error('Error rendering message:', error, message)
      return (
        <li className="error-message-container">
          <div className="error-message">⚠️ Error displaying message</div>
        </li>
      )
    }
  },
  (prevProps, nextProps) => {
    return (
      prevProps.message.id === nextProps.message.id &&
      prevProps.message.content === nextProps.message.content &&
      prevProps.message.file_url === nextProps.message.file_url &&
      prevProps.isEditing === nextProps.isEditing &&
      prevProps.message.isPinned === nextProps.message.isPinned &&
      prevProps.message.pins?.[0] === nextProps.message.pins?.[0] &&
      prevProps.message.reactions === nextProps.message.reactions &&
      prevProps.message.isFavorite === nextProps.message.isFavorite &&
      prevProps.message.statuses === nextProps.message.statuses &&
      prevProps.message.sender_id === nextProps.message.sender_id &&
      prevProps.message.recipient_id === nextProps.message.recipient_id &&
      prevProps.allChatMessages === nextProps.allChatMessages &&
      prevProps.message.metadata === nextProps.message.metadata
    )
  },
)

export default MessageRenderer
