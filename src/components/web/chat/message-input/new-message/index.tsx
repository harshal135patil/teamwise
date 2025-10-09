import { useEffect, useMemo, useRef, useState } from 'react'
import { mutations, queries } from '../../../../../api'
import { CHAT_CONSTANTS, ChatType, MessageType, SOCKET } from '../../../../../constants'
import { socket } from '../../../../../services/socket-setup'
import { useAppSelector } from '../../../../../store/hooks'
import { EditorRef, MessageInputProps } from '../../../../../types'
import { extractMentionIds, extractTextWithMentions } from '../../../../../utils'
import { getRepliedMessagePreview, safeJsonParse } from '../../../utils/custom-functions'
import TypingIndicator from './TypingIndicator'
import RepliedMessagePreview from './RepliedMessagePreview'
import Editor from '../text-editor'
import { SvgIcon } from '../../../../../shared/icons'

const NewMessageInput = ({
  replyingTo,
  onCancelReply,
  scrollToBottomRef,
  dragDropFiles,
  onDragDropFilesCleared,
}: MessageInputProps) => {
  const { user } = useAppSelector((store) => store.auth)
  console.log("🚀 ~ NewMessageInput ~ user:", user)
  const { mutate } = mutations.useStartConversation()
  const { selectedChat } = useAppSelector((store) => store.chat)
  const editorRef = useRef<EditorRef>(null)
  const [isTyping, setIsTyping] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const plainText = replyingTo?.content ? extractTextWithMentions(replyingTo.content) : ''

  const messagePreview = getRepliedMessagePreview(replyingTo || null, plainText)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },

    { enabled: selectedChat?.type === ChatType.Channel && !!selectedChat?.id },
  )
  const draftKey = useMemo(() => {
    if (selectedChat?.id) {
      return `draft_chat_${selectedChat?.id}`
    }
    return 'draft_general'
  }, [selectedChat?.id])

  useEffect(() => {
    if (replyingTo && editorRef.current) {
      editorRef.current.focus()
    }
  }, [replyingTo])

  // Handle drag drop files
  useEffect(() => {
    if (dragDropFiles && dragDropFiles.length > 0 && editorRef.current) {
      editorRef.current.setDragDropFiles?.(dragDropFiles)
      if (onDragDropFilesCleared) {
        onDragDropFilesCleared()
      }
    }
  }, [dragDropFiles, onDragDropFilesCleared])

  const handleSend = async ({ body, files }: { body: string; files?: File[] }) => {
    const hasTextContent = body && body.trim() && body !== '""' && body !== '{}'
    const hasFiles = files && files.length > 0

    if (!hasTextContent && !hasFiles) return

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    if (isTyping) {
      if (selectedChat?.type === ChatType.Channel) {
        socket.emit(SOCKET.Emitters.Typing, {
          channelId: selectedChat?.id,
          userId: user?.id,
          userName: user?.name,
          isTyping: false,
        })
      } else {
        socket.emit(SOCKET.Emitters.Typing, {
          senderId: user?.id,
          recipientId: selectedChat?.id,
          userId: user?.id,
          userName: user?.name,
          isTyping: false,
        })
      }
      setIsTyping(false)
    }

    try {
      let mentionIds: string[] = []
      let messageType = MessageType.Text // Default to text
      let metadata: any = null

      // Detect URLs in the body
      const urlRegex = /(https?:\/\/[^\s]+)/g
      const urls = hasTextContent ? body.match(urlRegex) : null

      if (hasTextContent) {
        const deltaContent = safeJsonParse(body)
        const members = channelData?.channel?.members || []
        mentionIds = extractMentionIds(deltaContent, members)

        // If URLs are found and no files are attached, set message type to 'link'
        if (urls && urls.length > 0 && !hasFiles) {
          messageType = MessageType.Link // Assuming MessageType.Link exists
          metadata = { urls } // Optionally include URLs in metadata
        }
      }

      if (hasFiles) {
        // Determine message_type based on files
        messageType = MessageType.File
        if (files.length === 1) {
          const file = files[0]
          const mime = file.type.toLowerCase()
          if (mime.startsWith('image/')) {
            messageType = MessageType.Image
          } else if (mime.startsWith('video/')) {
            messageType = MessageType.Video
          } else if (mime.startsWith('audio/')) {
            messageType = MessageType.Audio
          }
        }

        const formData = new FormData()
        files.forEach((file) => {
          formData.append('files', file)
        })

        formData.append('channel_id', selectedChat?.type === ChatType.Channel ? selectedChat?.id : '')
        formData.append('recipient_id', selectedChat?.type !== ChatType.Channel ? selectedChat?.id : '')

        if (hasTextContent) {
          formData.append('content', body)
        }

        formData.append('message_type', messageType)

        if (replyingTo?.id) {
          formData.append('parent_id', replyingTo.id.toString())
        }

        if (mentionIds.length > 0) {
          mentionIds.forEach((id) => formData.append('mentions', id))
        }

        mutate(formData as any, {
          onSuccess: () => {
            if (editorRef.current) {
              editorRef.current.clearContent()
            }
            if (replyingTo && onCancelReply) {
              onCancelReply()
            }
            if (scrollToBottomRef?.current) {
              setTimeout(() => {
                scrollToBottomRef.current()
              }, 100)
            }
          },
          onError: (error) => {
            console.error('File upload failed:', error)
          },
        })
      } else {
        // Handle text or link messages
        const payload: any = {
          channel_id: selectedChat?.type === ChatType.Channel ? selectedChat?.id : null,
          recipient_id: selectedChat?.type !== ChatType.Channel ? selectedChat?.id : null,
          content: body,
          message_type: messageType, // Use dynamically determined messageType
          file_url: null,
          file_type: null,
          metadata: metadata, // Include metadata if needed
          parent_id: replyingTo?.id || null,
          sender: user,
          sender_id: user?.id,
          statuses: [],
          mentions: mentionIds,
        }

        mutate(payload, {
          onSuccess: () => {
            if (editorRef.current) {
              editorRef.current.clearContent()
            }
            if (replyingTo && onCancelReply) {
              onCancelReply()
            }
            if (scrollToBottomRef?.current) {
              setTimeout(() => {
                scrollToBottomRef.current()
              }, 100)
            }
          },
          onError: (error) => {
            console.error('Message sending failed:', error)
          },
        })
      }
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleTyping = () => {
    if (!selectedChat?.id || !user?.id) return

    if (!isTyping) {
      // Send start typing indicator
      if (selectedChat.type === ChatType.Channel) {
        socket.emit(SOCKET.Emitters.Typing, {
          channelId: selectedChat.id,
          userId: user.id,
          userName: user.name,
          isTyping: true,
        })
      } else {
        socket.emit(SOCKET.Emitters.Typing, {
          senderId: user.id,
          recipientId: selectedChat.id,
          userId: user.id,
          userName: user.name,
          isTyping: true,
        })
      }
      setIsTyping(true)
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      if (selectedChat.type === ChatType.Channel) {
        socket.emit(SOCKET.Emitters.Typing, {
          channelId: selectedChat.id,
          userId: user.id,
          userName: user.name,
          isTyping: false,
        })
      } else {
        socket.emit(SOCKET.Emitters.Typing, {
          senderId: user.id,
          recipientId: selectedChat.id,
          userId: user.id,
          userName: user.name,
          isTyping: false,
        })
      }
      setIsTyping(false)
    }, CHAT_CONSTANTS.Typing_Interval)
  }

  // Stop typing when component unmounts or chat changes
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      if (isTyping && selectedChat?.id && user?.id) {
        // Send stop typing when leaving
        if (selectedChat.type === ChatType.Channel) {
          socket.emit(SOCKET.Emitters.Typing, {
            channelId: selectedChat.id,
            userId: user.id,
            userName: user.name,
            isTyping: false,
          })
        } else {
          socket.emit(SOCKET.Emitters.Typing, {
            senderId: user.id,
            recipientId: selectedChat.id,
            userId: user.id,
            userName: user.name,
            isTyping: false,
          })
        }
      }
      setIsTyping(false)
    }
  }, [])

  return (
    <>
      <div className="custom-typing-indicator">
        <TypingIndicator />
      </div>
      <div className="message-editor-chat-bg">
        <div className="message-editor-chat">
          {replyingTo && messagePreview && (
            <RepliedMessagePreview onCancelReply={onCancelReply} replyingTo={replyingTo} />
          )}
          <div className="message-editor">
            <Editor
              onChange={handleTyping}
              ref={editorRef}
              onCancel={() => console.log('cancelled')}
              onSubmit={handleSend}
              draftKey={draftKey}
              enableDraft={true}
              draftSaveDelay={500}
              placeholder={
                replyingTo ? `Reply to ${replyingTo.sender.name}...` : `Write a message to ${selectedChat.name}`
              }
            />
          </div>
        </div>
      </div>

      <div className='mobile-menu d-md-none'>
        <ul>
          <li>
            <a href="#!" className='active'>
              <SvgIcon iconId='menuHome' />
              <h6>Home</h6>
            </a>
          </li>
          <li>
            <a href="#!">
              <SvgIcon iconId='searchSidebar' />
              <h6>Search</h6>
            </a>
          </li>
          <li>
            <a href="#!">
              <SvgIcon iconId='menuDirectory' />
              <h6>Directory</h6>
            </a>
          </li>
          <li>
            <a href="#!">
              <SvgIcon iconId='menuFiles' />
              <h6>Files</h6>
            </a>
          </li>
          <li>
            <a href="#!">
              <SvgIcon iconId='burgerMenu' />
              <h6>Menu</h6>
            </a>
          </li>
        </ul>
      </div>
    </>
  )
}

export default NewMessageInput
