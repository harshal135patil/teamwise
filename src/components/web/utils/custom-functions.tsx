import { isToday, isYesterday, format, differenceInMinutes } from 'date-fns'
import { CHAT_CONSTANTS, MessageType } from '../../../constants'
import Renderer from '../chat/widgets/Renderer'
import { Message } from '../../../types/common'
// export const renderMessageContent = (message: any) => {
//     const messageMetadata = JSON.parse(message.metadata)
//     if(messageMetadata?.callId){
//       return  <p>Call Message {messageMetadata.callStatus} </p>
//     }
//   switch (message.message_type) {
//     case MessageType.Text:
//       return <Renderer value={message.content} />

//     case MessageType.Image:
//       return <img src={message.file_url} alt="image" className="chat-media-image" />

//     case MessageType.File:
//       return (
//         <a href={message.file_url} target="_blank" rel="noopener noreferrer" className="chat-file-link">
//           📄 {message.content || 'Download file'}
//         </a>
//       )

//     case MessageType.Video:
//       return (
//         <video controls className="chat-media-video">
//           <source src={message.file_url} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>
//       )

//     case MessageType.Poll:
//       return <div className="chat-poll-placeholder">📊 Poll: {message.content}</div>

//     case MessageType.Form:
//       return <div className="chat-form-placeholder">📝 Form: {message.content}</div>

//     case MessageType.System:
//       return (
//         <div className="system-message text-center text-sm text-gray-500 italic w-full my-2">{message.content}</div>
//       )

//     default:
//       return <span>Unsupported message type</span>
//   }
// }

export const getSectionLabel = (date: Date) => {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMMM d, yyyy')
}

export const shouldGroupWithPrevious = (prevMessage: any, currentMessage: any) => {
  if (!prevMessage) return false
  if (prevMessage.sender_id !== currentMessage.sender_id) return false
  if ([MessageType.System, MessageType.Call, MessageType.Reminder].includes(currentMessage.message_type)) return false
  const prevTime = new Date(prevMessage.created_at)
  const currTime = new Date(currentMessage.created_at)

  return differenceInMinutes(currTime, prevTime) <= CHAT_CONSTANTS.GROUP_MSG_AFTER
}

// Helper function to correctly merge messages from all pages
export const mergeMessagesFromPages = (pages: any[]) => {
  if (!pages?.length) return []

  const allMessages: Message[] = []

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
      const dateKey = format(messageDate, 'yyyy-MM-dd')

      let dateLabel
      if (isToday(messageDate)) {
        dateLabel = 'Today'
      } else if (isYesterday(messageDate)) {
        dateLabel = 'Yesterday'
      } else {
        dateLabel = format(messageDate, 'EEEE, MMMM d, yyyy')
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
    console.error('❌ Error in mergeAndGroupMessages:', error)
    return []
  }
}

// Utility function to safely parse JSON
const safeJsonParse = (jsonString: string, fallback: any = {}) => {
  try {
    return JSON.parse(jsonString)
  } catch (error) {
    console.warn('Failed to parse JSON:', jsonString, error)
    return fallback
  }
}

// Utility function to safely parse rich text content
const parseRichTextContent = (content: string): string => {
  try {
    const parsed = safeJsonParse(content)

    // Handle Quill.js delta format
    if (parsed?.ops && Array.isArray(parsed.ops)) {
      return parsed.ops
        .map((op: any) => {
          if (typeof op.insert === 'string') {
            return op.insert
          }
          // Handle embeds like images, videos, etc.
          if (typeof op.insert === 'object') {
            if (op.insert.mention) {
              return `@${op.insert.mention.value || op.insert.mention.name || 'mention'}`
            }
            // Handle other embeds like images, videos, etc.
            if (op.insert.image) return '[Image]'
            if (op.insert.video) return '[Video]'
            if (op.insert.audio) return '[Audio]'
            return '[Media]'
          }
          return ''
        })
        .join('')
        .trim()
    }

    // Handle other rich text formats
    if (parsed?.blocks && Array.isArray(parsed.blocks)) {
      return parsed.blocks
        .map((block: any) => block.text || '')
        .join(' ')
        .trim()
    }

    // If it's a parsed object but not recognized format, try to extract text
    if (typeof parsed === 'object' && parsed !== null) {
      if (parsed.text) return parsed.text
      if (parsed.message) return parsed.message
      if (parsed.body) return parsed.body
    }

    return content
  } catch (error) {
    return content
  }
}

// Utility function to get file icon based on file type
export const getFileIcon = (fileType: string = '', fileName: string = ''): string => {
  const type = fileType.toLowerCase()
  const ext = fileName.split('.').pop()?.toLowerCase() || ''

  if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return '🖼️'
  if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) return '🎥'
  if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) return '🎵'
  if (type.includes('pdf') || ext === 'pdf') return '📄'
  if (['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(type))
    return '📝'
  if (['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(type))
    return '📊'
  if (['application/ppt', 'application/pptx'].includes(type)) return '📽️'
  if (['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed', 'application/json'].includes(type)) return '📦'
  if (['text/plain', 'text/csv', 'md'].includes(type)) return '📄'
  return '📎'
}

// New function to get file type colors
export const getFileColor = (fileType: string = '', fileName: string = ''): string => {
  const type = fileType.toLowerCase()
  const ext = fileName.split('.').pop()?.toLowerCase() || ''

  if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return '#4285f4'
  if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) return '#ea4335'
  if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) return '#34a853'
  if (type.includes('pdf') || ext === 'pdf') return '#d93025'
  if (['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(type)) return '#1a73e8'
  if (['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(type)) return '#0f9d58'
  if (['application/ppt', 'application/pptx'].includes(type)) return '#ff6d00'
  if (['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed'].includes(type)) return '#ff6d00'
  if (['text/plain', 'text/csv', 'md'].includes(type)) return '#5f6368'
  return '#5f6368'
}

// Utility function to format file size
export const formatFileSize = (bytes: number = 0): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}
// Enhanced message preview function
export const getMessagePreview = (message: any): string => {
  if (!message) return 'No messages yet'
  // if (message.message_type == MessageType.System)
  try {
    // Handle metadata first (call messages, etc.)
    // if (message.metadata) {
    //   const messageMetadata = safeJsonParse(message.metadata)
    //   if (messageMetadata?.callId) {
    //     const callStatus = messageMetadata.callStatus || 'call'
    //     return `📞 ${callStatus.charAt(0).toUpperCase() + callStatus.slice(1)} call`
    //   }
    // }

    // Handle different message types
    switch (message.message_type) {
      case MessageType.System:
        return `${message.content}`

      case MessageType.Image:
        return '🖼️ xPhoto'

      case MessageType.Video:
        return '🎥 Video'

      case MessageType.Audio:
      case MessageType.Voice:
        return '🎵 Audio'

      case MessageType.File:
      case MessageType.Document:
        const fileIcon = getFileIcon(message.file_type, message.file_name)
        const fileName = message.file_name || message.content || 'File'
        return `${fileIcon} ${fileName}`

      case MessageType.Poll:
        return '📊 Poll'

      case MessageType.Form:
        return '📝 Form'

      case MessageType.Location:
        return '📍 Location'

      case MessageType.Contact:
        return '👤 Contact'

      case MessageType.Sticker:
        return '😀 Sticker'

      case MessageType.Gif:
        return '🎭 GIF'

      case MessageType.Link:
        return '🔗 Link'

      case MessageType.Call:
        return '📞 Call'

      case MessageType.Text:
      default:
        // Handle rich text content
        if (message.content) {
          // First try to parse as Delta format (rich text with mentions)
          let textContent = ''

          try {
            const deltaContent = JSON.parse(message.content)
            if (deltaContent.ops && Array.isArray(deltaContent.ops)) {
              // Extract text from Delta format
              textContent = deltaContent.ops
                .map((op: any) => {
                  if (typeof op.insert === 'string') {
                    return op.insert
                  } else if (op.insert && op.insert.mention) {
                    // Handle mention
                    return `@${op.insert.mention.value || op.insert.mention.name || 'mention'}`
                  }
                  return ''
                })
                .join('')
            } else {
              // Fallback to regular parsing
              textContent = parseRichTextContent(message.content)
            }
          } catch {
            // If JSON parsing fails, try regular text parsing
            textContent = parseRichTextContent(message.content)
          }

          const trimmedContent = textContent.trim()

          if (!trimmedContent) {
            return 'Message'
          }

          // Truncate long messages
          const maxLength = 50
          if (trimmedContent.length > maxLength) {
            return trimmedContent.substring(0, maxLength) + '...'
          }

          return trimmedContent
        }

        return 'Message'
    }
  } catch (error) {
    console.warn('Error in getMessagePreview:', error, message)
    return 'Message'
  }
}

// Enhanced message rendering function
export const renderMessageContent = (message: Message): React.ReactNode => {
  if (!message) {
    return <span className="error-message">Invalid message</span>
  }

  try {
    // Handle metadata first (call messages, etc.)
    // if (message.metadata) {
    //   const messageMetadata = safeJsonParse(message.metadata);
    //   if (messageMetadata?.callId) {
    //     const callStatus = messageMetadata.callStatus || 'unknown';
    //     return (
    //       <div className="call-message">
    //         📞 Call {callStatus}
    //       </div>
    //     );
    //   }
    // }

    // Handle different message types
    switch (message.message_type) {
      case MessageType.Text:
        return <Renderer value={message.content} />

      case MessageType.Reminder:
        return (
          <div>
            {' '}
            <span>{message.content}</span>
          </div>
        )

      case MessageType.Image:
        return (
          <div className="message-image">
            <img
              src={message.file_url}
              alt={message.file_name || 'image'}
              className="chat-media-image"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = '/placeholder-image.png' // Fallback image
              }}
            />
            {message.content && <p className="image-caption">{message.content}</p>}
          </div>
        )

      case MessageType.Video:
        return (
          <div className="message-video">
            <video
              controls
              className="chat-media-video"
              onError={() => console.warn('Video failed to load:', message.file_url)}
            >
              <source src={message.file_url} type="video/mp4" />
              <source src={message.file_url} type="video/webm" />
              <source src={message.file_url} type="video/ogg" />
              Your browser does not support the video tag.
            </video>
            {message.content && <p className="video-caption">{message.content}</p>}
          </div>
        )

      case MessageType.Audio:
      case MessageType.Voice:
        return (
          <div className="message-audio">
            <audio
              controls
              className="chat-media-audio"
              onError={() => console.warn('Audio failed to load:', message.file_url)}
            >
              <source src={message.file_url} type="audio/mpeg" />
              <source src={message.file_url} type="audio/wav" />
              <source src={message.file_url} type="audio/ogg" />
              Your browser does not support the audio element.
            </audio>
            {message.content && <p className="audio-caption">{message.content}</p>}
          </div>
        )

      case MessageType.File:
      case MessageType.Document:
        const fileIcon = getFileIcon(message.file_type, message.file_name)
        const fileName = message.file_name || message.content || 'Download file'
        const fileSize = message.file_size ? ` (${formatFileSize(message.file_size)})` : ''

        return (
          <div className="message-file">
            <a
              href={message.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="chat-file-link"
              onClick={(e) => {
                if (!message.file_url) {
                  e.preventDefault()
                  console.warn('File URL not available')
                }
              }}
            >
              <span className="file-icon">{fileIcon}</span>
              <span className="file-info">
                <span className="file-name">{fileName}</span>
                {fileSize && <span className="file-size">{fileSize}</span>}
              </span>
            </a>
          </div>
        )

      case MessageType.Poll:
        return (
          <div className="message-poll">
            📊 <span className="poll-title">{message.content || 'Poll'}</span>
            {/* Add poll rendering logic here based on your poll structure */}
          </div>
        )

      case MessageType.Form:
        return (
          <div className="message-form">
            📝 <span className="form-title">{message.content || 'Form'}</span>
            {/* Add form rendering logic here based on your form structure */}
          </div>
        )

      case MessageType.Location:
        return (
          <div className="message-location">
            📍 <span className="location-text">{message.content || 'Location shared'}</span>
            {/* Add location map integration here */}
          </div>
        )

      case MessageType.Contact:
        return (
          <div className="message-contact">
            👤 <span className="contact-text">{message.content || 'Contact shared'}</span>
            {/* Add contact card here */}
          </div>
        )

      case MessageType.Sticker:
        return (
          <div className="message-sticker">
            {message.file_url ? (
              <img
                src={message.file_url}
                alt="sticker"
                className="chat-sticker"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                }}
              />
            ) : (
              <span>😀 Sticker</span>
            )}
          </div>
        )

      case MessageType.Gif:
        return (
          <div className="message-gif">
            <img
              src={message.file_url}
              alt="gif"
              className="chat-gif"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = '/placeholder-gif.png' // Fallback image
              }}
            />
          </div>
        )

      case MessageType.Link:
        return (
          <div className="message-link">
            🔗{' '}
            <a
              href={message.file_url || message.content}
              target="_blank"
              rel="noopener noreferrer"
              className="chat-link"
            >
              {message.content || 'Link'}
            </a>
          </div>
        )

      case MessageType.System:
        return (
          <div className="system-message text-center text-sm text-gray-500 italic w-full my-2">{message.content}</div>
        )

      default:
        // Fallback for unknown message types
        console.warn('Unknown message type:', message.message_type, message)
        return (
          <div className="message-unknown">
            <span className="unknown-type-indicator">❓</span>
            <span>{message.content || 'Unsupported message type'}</span>
          </div>
        )
    }
  } catch (error) {
    console.error('Error rendering message:', error, message)
    return <div className="error-message">⚠️ Error displaying message</div>
  }
}

export const extractFormattedText = (content: string): string => {
  try {
    const delta = JSON.parse(content)

    if (delta && delta.ops && Array.isArray(delta.ops)) {
      return delta.ops
        .map((op: any) => {
          let text = ''

          // Handle different types of inserts
          if (typeof op.insert === 'string') {
            text = op.insert
          } else if (op.insert && typeof op.insert === 'object') {
            // Handle special inserts like mentions, embeds, etc.
            if (op.insert.mention) {
              // Debug log to see what's in the mention object
              console.log('Mention object:', op.insert.mention)

              // More robust mention value extraction
              const mention = op.insert.mention
              let mentionValue = ''

              // Check value first, then id, with proper undefined checks
              if (mention.value !== undefined && mention.value !== null && mention.value !== '') {
                mentionValue = mention.value
              } else if (mention.id !== undefined && mention.id !== null && mention.id !== '') {
                mentionValue = mention.id
              } else {
                mentionValue = 'unknown'
              }

              text = `@${mentionValue}`
              console.log('Final mention text:', text) // Debug log
            } else if (op.insert.image) {
              text = '[Image]'
            } else if (op.insert.video) {
              text = '[Video]'
            } else if (op.insert.link) {
              text = op.insert.link
            } else {
              text = JSON.stringify(op.insert)
            }
          }

          // Apply formatting if present
          if (op.attributes) {
            if (op.attributes.bold) {
              text = `**${text}**`
            }
            if (op.attributes.italic) {
              text = `*${text}*`
            }
            if (op.attributes.underline) {
              text = `_${text}_`
            }
            if (op.attributes.strike) {
              text = `~~${text}~~`
            }
            if (op.attributes.code) {
              text = `\`${text}\``
            }
            if (op.attributes.link) {
              text = `[${text}](${op.attributes.link})`
            }
          }

          return text
        })
        .join('')
        .replace(/\n$/, '')
    }

    return content
  } catch (error) {
    console.error('Error parsing content:', error)
    return content
  }
}

export const extractAsHTML = (content: string): string => {
  try {
    const delta = JSON.parse(content)

    if (delta && delta.ops && Array.isArray(delta.ops)) {
      return delta.ops
        .map((op: any) => {
          let text = ''

          if (typeof op.insert === 'string') {
            // Escape HTML characters
            text = op.insert
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#39;')
              .replace(/\n/g, '<br>')
          } else if (op.insert && typeof op.insert === 'object') {
            if (op.insert.mention) {
              // Same robust mention handling for HTML
              const mention = op.insert.mention
              let mentionValue = ''

              if (mention.value !== undefined && mention.value !== null && mention.value !== '') {
                mentionValue = mention.value
              } else if (mention.id !== undefined && mention.id !== null && mention.id !== '') {
                mentionValue = mention.id
              } else {
                mentionValue = 'unknown'
              }

              text = `<span class="mention">@${mentionValue}</span>`
            } else if (op.insert.image) {
              text = `<img src="${op.insert.image}" alt="Image" />`
            }
            // Add more object types as needed
          }

          // Apply HTML formatting
          if (op.attributes && text) {
            if (op.attributes.bold) text = `<strong>${text}</strong>`
            if (op.attributes.italic) text = `<em>${text}</em>`
            if (op.attributes.underline) text = `<u>${text}</u>`
            if (op.attributes.strike) text = `<del>${text}</del>`
            if (op.attributes.code) text = `<code>${text}</code>`
            if (op.attributes.color) text = `<span style="color: ${op.attributes.color}">${text}</span>`
            if (op.attributes.background)
              text = `<span style="background-color: ${op.attributes.background}">${text}</span>`
            if (op.attributes.link) text = `<a href="${op.attributes.link}">${text}</a>`
            // Add more formatting as needed
          }

          return text
        })
        .join('')
    }

    return content
  } catch (error) {
    console.error('Error parsing content for HTML:', error)
    return content
  }
}
