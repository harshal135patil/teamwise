import { format, isSameMinute, isToday, isYesterday } from 'date-fns'
import { ImageBaseUrl, MessageType } from '../../../constants'
import { Message } from '../../../types/common'
import { stringify } from '../../../utils'

export const getSectionLabel = (date: Date) => {
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMMM d, yyyy')
}

// export const shouldGroupWithPrevious = (prevMessage: any, currentMessage: any) => {
//   if (!prevMessage) return false
//   if (prevMessage.sender_id !== currentMessage.sender_id) return false
//   if ([MessageType.System, MessageType.Call, MessageType.Reminder].includes(currentMessage.message_type)) return false
//   if ([MessageType.System, MessageType.Call, MessageType.Reminder].includes(prevMessage.message_type)) return false
//   const prevTime = new Date(prevMessage.created_at)
//   const currTime = new Date(currentMessage.created_at)

//   return differenceInMinutes(currTime, prevTime) <= CHAT_CONSTANTS.GROUP_MSG_AFTER
// }

export const shouldGroupWithPrevious = (prevMessage: any, currentMessage: any) => {
  if (!prevMessage) return false
  if (prevMessage.sender_id !== currentMessage.sender_id) return false
  if ([MessageType.System, MessageType.Call, MessageType.Reminder].includes(currentMessage.message_type)) return false
  if ([MessageType.System, MessageType.Call, MessageType.Reminder].includes(prevMessage.message_type)) return false

  const prevTime = new Date(prevMessage.created_at)
  const currTime = new Date(currentMessage.created_at)

  // group only if they are in the SAME minute
  return isSameMinute(currTime, prevTime)
}

export const mergeMessagesFromPages = (pages: any[]) => {
  if (!pages?.length) return []

  const allMessages: Message[] = []

  pages.forEach((page, pageIndex) => {
    const pageMessages = page.messages || []

    if (pageIndex === 0) {
      allMessages.push(...pageMessages)
    } else {
      allMessages.unshift(...pageMessages)
    }
  })

  return allMessages
}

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

export const safeJsonParse = (jsonString: string): any => {
  let result = jsonString

  while (true) {
    if (typeof result === 'string') {
      try {
        const parsed = JSON.parse(result)
        result = parsed
      } catch {
        break
      }
    } else {
      break
    }
  }

  return result
}

export const downloadFile = async (fileUrl: string, fileName: string, fileType?: string): Promise<void> => {
  if (!fileUrl) {
    console.warn('File URL not available')
    return
  }

  const fullUrl = fileUrl.startsWith('http') ? fileUrl : ImageBaseUrl + fileUrl
  const defaultFileName = fileType === 'image' ? 'image' : 'download'

  try {
    const response = await fetch(fullUrl, { mode: 'cors' })
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`)
    }
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName || defaultFileName
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error downloading file:', error)
    // Fallback: Open file in new tab
    window.open(fullUrl, '_blank')
  }
}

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

export const getFileIcon = (fileType: string = '', fileName: string = ''): string => {
  const type = fileType.toLowerCase()
  const ext = fileName.split('.').pop()?.toLowerCase() || ''

  if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return '🖼️'
  if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) return '🎥'
  if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) return '🎵'
  if (type.includes('application/pdf')) return '📄'
  if (['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(type))
    return '📝'
  if (['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(type))
    return '📊'
  if (['application/ppt', 'application/pptx'].includes(type)) return '📽️'
  if (
    ['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed', 'application/json'].includes(
      type,
    )
  )
    return '📦'
  if (['text/plain', 'text/csv', 'md'].includes(type)) return '📄'
  return '📎'
}

export const getFileColor = (fileType: string = '', fileName: string = ''): string => {
  const type = fileType.toLowerCase()
  const ext = fileName.split('.').pop()?.toLowerCase() || ''

  if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return '#4285f4'
  if (type.includes('video') || ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'].includes(ext)) return '#ea4335'
  if (type.includes('audio') || ['mp3', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) return '#34a853'
  if (type.includes('application/pdf') || ext === 'application/pdf') return '#d93025'
  if (['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(type))
    return '#1a73e8'
  if (['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(type))
    return '#0f9d58'
  if (['application/ppt', 'application/pptx'].includes(type)) return '#ff6d00'
  if (['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed'].includes(type))
    return '#ff6d00'
  if (['text/plain', 'text/csv', 'md'].includes(type)) return '#5f6368'
  return '#5f6368'
}

export const formatFileSize = (bytes: number = 0): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export const getLastMessagePreview = (message: any): string => {
  if (!message) return ''
  try {
    // Handle different message types
    switch (message.message_type) {
      case MessageType.System:
        return `${message.content}`

      case MessageType.Image:
        return '🖼️ Image'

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
        const callType = getCallType(message)
        if (callType === 'audio') {
          return '📞'
        } else if (callType === 'video') {
          return '🎥'
        }
        return '📞'

      case MessageType.Text:
      default:
        if (message.content) {
          let textContent = ''

          try {
            const deltaContent = safeJsonParse(message.content)
            if (deltaContent.ops && Array.isArray(deltaContent.ops)) {
              textContent = deltaContent.ops
                .map((op: any) => {
                  if (typeof op.insert === 'string') {
                    return op.insert
                  } else if (op.insert && op.insert.mention) {
                    return `@${op.insert.mention.value || op.insert.mention.name || 'mention'}`
                  }
                  return ''
                })
                .join('')
            } else {
              textContent = parseRichTextContent(message.content)
            }
          } catch {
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

export const extractFormattedText = (content: string): string => {
  try {
    const delta = safeJsonParse(content)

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
            } else if (op.insert.image) {
              text = '[Image]'
            } else if (op.insert.video) {
              text = '[Video]'
            } else if (op.insert.link) {
              text = op.insert.link
            } else {
              text = stringify(op.insert)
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
    const delta = safeJsonParse(content)

    if (delta && delta.ops && Array.isArray(delta.ops)) {
      return delta.ops
        .map((op: any) => {
          let text = ''

          if (typeof op.insert === 'string') {
            text = op.insert
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#39;')
              .replace(/\n/g, '<br>')
          } else if (op.insert && typeof op.insert === 'object') {
            if (op.insert.mention) {
              const mention = op.insert.mention
              let mentionValue = ''

              if (mention.value !== undefined && mention.value !== null && mention.value !== '') {
                mentionValue = mention.value
              } else if (mention.id !== undefined && mention.id !== null && mention.id !== '') {
                mentionValue = mention.id
              } else {
                mentionValue = 'unknown'
              }

              text = `@${mentionValue}`
            } else if (op.insert.image) {
              text = `<img src="${op.insert.image}" alt="Image" />`
            }
          }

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

export const getMetadata = (message: Message) => {
  try {
    if (message.metadata) {
      return safeJsonParse(message.metadata)
    }
    return null
  } catch (error) {
    console.error('Error parsing metadata:', error)
    return null
  }
}

// Get file name from metadata if available
export const getFileName = (message: Message) => {
  const metadata = getMetadata(message)
  return metadata?.original_filename || null
}

export const getCallType = (message: Message) => {
  const metadata = getMetadata(message)
  return metadata?.call_kind || null
}

export const formatMessagesForCopy = (messages: Message[], getUserName: (userId: string) => string): string => {
  return messages
    .map((message) => {
      const senderName = getUserName(message.sender_id)
      const timestamp = format(new Date(message.created_at), 'MMM d, yyyy HH:mm')
      let messageContent = ''

      switch (message.message_type) {
        case MessageType.Text:
          messageContent = extractFormattedText(message.content)
          break
        case MessageType.Image:
          messageContent = message.content ? extractFormattedText(message.content) : '[Image]'
          break
        case MessageType.Video:
          messageContent = message.content ? extractFormattedText(message.content) : '[Video]'
          break
        case MessageType.File:
          messageContent = message.content ? extractFormattedText(message.content) : '[File]'
          break
        case MessageType.Audio:
          messageContent = message.content ? extractFormattedText(message.content) : '[Audio]'
          break
        case MessageType.Call:
          messageContent = '[Call]'
          break
        case MessageType.System:
          messageContent = extractFormattedText(message.content)
          break
        default:
          messageContent = message.content || ''
      }

      return `[${timestamp}] ${senderName}: ${messageContent}`
    })
    .join('\n')
}

export const formatMessagesForHTMLCopy = (messages: Message[], getUserName: (userId: string) => string): string => {
  return messages
    .map((message) => {
      const senderName = getUserName(message.sender_id);
      const timestamp = format(new Date(message.created_at), 'MMM d, yyyy HH:mm');
      let messageContent = '';

      switch (message.message_type) {
        case MessageType.Text:
          messageContent = extractAsHTML(message.content);
          break;
        case MessageType.Image:
          messageContent = message.content ? extractAsHTML(message.content) : '[Image]';
          break;
        case MessageType.Video:
          messageContent = message.content ? extractAsHTML(message.content) : '[Video]';
          break;
        case MessageType.File:
          messageContent = message.content ? extractAsHTML(message.content) : '[File]';
          break;
        case MessageType.Audio:
          messageContent = message.content ? extractAsHTML(message.content) : '[Audio]';
          break;
        case MessageType.Call:
          messageContent = '[Call]';
          break;
        case MessageType.System:
          messageContent = extractAsHTML(message.content);
          break;
        default:
          messageContent = message.content || '';
      }

      return `<div>[${timestamp}] <strong>${senderName}:</strong> ${messageContent}</div>`;
    })
    .join('<br>');
};

export const getConsecutiveSystemMessages = (messages: Message[], currentIndex: number): Message[] => {
  const consecutiveMessages: Message[] = []

  // Safety check for valid index and message array
  if (!messages || currentIndex < 0 || currentIndex >= messages.length) {
    return consecutiveMessages
  }

  const currentMessage = messages[currentIndex]

  if (currentMessage.message_type !== MessageType.System) {
    return [currentMessage]
  }

  // Look backward for consecutive system messages
  let backwardIndex = currentIndex
  while (backwardIndex >= 0 && messages[backwardIndex].message_type === MessageType.System) {
    consecutiveMessages.unshift(messages[backwardIndex])
    backwardIndex--
  }

  // Look forward for consecutive system messages
  let forwardIndex = currentIndex + 1
  while (forwardIndex < messages.length && messages[forwardIndex].message_type === MessageType.System) {
    consecutiveMessages.push(messages[forwardIndex])
    forwardIndex++
  }

  return consecutiveMessages
}

export const isFirstInSystemMessageGroup = (messages: Message[], currentIndex: number): boolean => {
  // Safety check for valid index and message array
  if (!messages || currentIndex < 0 || currentIndex >= messages.length) {
    return false
  }

  const currentMessage = messages[currentIndex]

  if (currentMessage.message_type !== MessageType.System) {
    return false
  }

  // Check if the previous message is also a system message
  const prevMessage = messages[currentIndex - 1]
  return !prevMessage || prevMessage.message_type !== MessageType.System
}
