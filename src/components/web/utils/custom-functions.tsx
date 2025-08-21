import { isToday, isYesterday, format, differenceInMinutes } from 'date-fns'
import { MessageType } from '../../../constants'
import Renderer from '../chat/widgets/Renderer'
import { Message } from '../../../types'

export const renderMessageContent = (message: any) => {
  switch (message.message_type) {
    case MessageType.Text:
      return <Renderer value={message.content} />

    case MessageType.Image:
      return <img src={message.file_url} alt="image" className="chat-media-image" />

    case MessageType.File:
      return (
        <a href={message.file_url} target="_blank" rel="noopener noreferrer" className="chat-file-link">
          📄 {message.content || 'Download file'}
        </a>
      )

    case MessageType.Video:
      return (
        <video controls className="chat-media-video">
          <source src={message.file_url} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      )

    case MessageType.Poll:
      return <div className="chat-poll-placeholder">📊 Poll: {message.content}</div>

    case MessageType.Form:
      return <div className="chat-form-placeholder">📝 Form: {message.content}</div>

    case MessageType.System:
      return (
        <div className="system-message text-center text-sm text-gray-500 italic w-full my-2">{message.content}</div>
      )

    default:
      return <span>Unsupported message type</span>
  }
}

export const getSectionLabel = (date: Date) => {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMMM d, yyyy')
}

export const shouldGroupWithPrevious = (prevMessage: any, currentMessage: any) => {
  if (!prevMessage) return false
  if (prevMessage.sender_id !== currentMessage.sender_id) return false

  const prevTime = new Date(prevMessage.created_at)
  const currTime = new Date(currentMessage.created_at)

  return differenceInMinutes(currTime, prevTime) <= 10
}

// Helper function to correctly merge messages from all pages
export const mergeMessagesFromPages = (pages: any[]) => {
  if (!pages?.length) return []

  const allMessages:Message[] = []

  pages.forEach((page, pageIndex) => {
    const pageMessages = page.messages || []

    if (pageIndex === 0) {
      // First page: messages are already in correct order (newest first from pinned + regular)
      allMessages.push(...pageMessages)
    } else {
      // Subsequent pages: these are older messages, add them to the beginning
      // Since they come in DESC order from DB, we need to reverse them to get chronological order
      // and then add to the beginning
      allMessages.unshift(...pageMessages)
    }
  })

  return allMessages
}

// Helper function to group messages by date

export const mergeAndGroupMessages = (messages: any[]) => {
  if (!messages?.length) {
    return []
  }

  try {
    const grouped = new Map()

    messages.forEach((message) => {
      const messageDate = new Date(message.created_at)
      const dateKey = format(messageDate, "yyyy-MM-dd")

      let dateLabel
      if (isToday(messageDate)) {
        dateLabel = "Today"
      } else if (isYesterday(messageDate)) {
        dateLabel = "Yesterday"
      } else {
        dateLabel = format(messageDate, "EEEE, MMMM d, yyyy")
      }

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, {
          label: dateLabel,
          messages: [],
        })
      }

      grouped.get(dateKey).messages.push(message)
    })

    return Array.from(grouped.values())
  } catch (error) {
    console.error("❌ Error in mergeAndGroupMessages:", error)
    return []
  }
}
