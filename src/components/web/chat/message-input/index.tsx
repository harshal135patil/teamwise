import { useEffect, useMemo, useRef, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { Channel, CHAT_CONSTANTS, ImageBaseUrl, ImagePath, MessageType, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import { useAppSelector } from '../../../../store/hooks'
import { EditorRef, MessageInputProps } from '../../../../types'
import { ReplyMessage } from '../../../../types/common'
import { extractMentionIds, extractTextWithMentions } from '../../../../utils'
import { safeJsonParse } from '../../utils/custom-functions'
import TypingIndicator from '../chat-area/TypingIndicator'
import TextEditor from '../widgets/TextEditor'

const MessageInput = ({
  replyingTo,
  onCancelReply,
  scrollToBottomRef,
  dragDropFiles,
  onDragDropFilesCleared,
}: MessageInputProps) => {
  const { user } = useAppSelector((store) => store.auth)
  const { mutate } = mutations.useStartConversation()
  const { selectedChat } = useAppSelector((store) => store.chat)
  const editorRef = useRef<EditorRef>(null)
  const [isTyping, setIsTyping] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const plainText = replyingTo?.content ? extractTextWithMentions(replyingTo.content) : ''
  const isMyMessage = user.id == replyingTo?.sender.id

  const getMessagePreview = (message: ReplyMessage | null) => {
    if (!message) return null

    // Handle different message types
    switch (message.message_type) {
      case MessageType.Image:
        return {
          type: 'image',
          content: message.file_url ? `${ImageBaseUrl}${message.file_url}` : null,
          alt: message.file_name || 'Image',
          text: plainText,
        }
      case MessageType.Video:
        return {
          type: 'video',
          content: message.file_url ? `${ImageBaseUrl}${message.file_url}` : null,
          alt: message.file_name || 'Video',
          text: plainText,
        }
      case MessageType.Audio:
        return {
          type: 'audio',
          content: message.file_url ? `${ImageBaseUrl}${message.file_url}` : null,
          alt: message.file_name || 'Audio',
          text: plainText,
        }
      case MessageType.File:
        return {
          type: 'file',
          content: message.file_url ? `${ImageBaseUrl}${message.file_url}` : null,
          alt: message.file_name || 'File',
          text: plainText,
        }
      case MessageType.Call:
        return {
          type: 'call',
          text: plainText,
        }
      default:
        return {
          type: 'text',
          content: null,
          alt: null,
          text: plainText,
        }
    }
  }

  const messagePreview = getMessagePreview(replyingTo || null)
  console.log('🚀 ~ MessageInput ~ messagePreview:', messagePreview)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },

    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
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
      // Pass the files to the TextEditor
      editorRef.current.setDragDropFiles?.(dragDropFiles)
      // Clear the drag drop files from parent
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
      if (selectedChat?.type === Channel) {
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

        formData.append('channel_id', selectedChat?.type === Channel ? selectedChat?.id : '')
        formData.append('recipient_id', selectedChat?.type !== Channel ? selectedChat?.id : '')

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
          channel_id: selectedChat?.type === Channel ? selectedChat?.id : null,
          recipient_id: selectedChat?.type !== Channel ? selectedChat?.id : null,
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
      if (selectedChat.type === Channel) {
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
      if (selectedChat.type === Channel) {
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
        if (selectedChat.type === Channel) {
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
            <div className="reply-indicator-bar">
              <div className="reply-indicator-content">
                <div className="reply-info">
                  <div className="reply-info-sender">
                    <span className="reply-sender-name">{`${isMyMessage ? 'You' : replyingTo.sender.name}`}</span>
                  </div>
                  <div className="message-reply">
                    {/* Media Preview */}
                    {messagePreview.type === 'image' && messagePreview.content && (
                      <div className="reply-media-preview">
                        <Image
                          src={messagePreview.content}
                          alt={messagePreview.alt}
                          style={{
                            width: '40px',
                            height: '40px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            marginRight: '8px',
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.src = `${ImagePath}/user/placeholder.png`
                          }}
                        />
                      </div>
                    )}

                    {messagePreview.type === 'video' && messagePreview.content && (
                      <div className="reply-media-preview">
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#f0f0f0',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '8px',
                          }}
                        >
                          <SvgIcon iconId="video" className="w-5 h-5" />
                        </div>
                      </div>
                    )}

                    {messagePreview.type === 'audio' && messagePreview.content && (
                      <div className="reply-media-preview">
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#f0f0f0',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '8px',
                          }}
                        >
                          <SvgIcon iconId="audio" className="w-5 h-5" />
                        </div>
                        <span className="reply-media-type">🎵 Audio</span>
                      </div>
                    )}

                    {messagePreview.type === 'file' && messagePreview.content && (
                      <div className="reply-media-preview">
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#f0f0f0',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '8px',
                          }}
                        >
                          <SvgIcon iconId="file" className="w-5 h-5" />
                        </div>
                        <span className="reply-media-type">📄 File</span>
                      </div>
                    )}

                    {messagePreview.type === 'call' && (
                      <div className="reply-media-preview">
                        <div
                          style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#f0f0f0',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: '8px',
                          }}
                        >
                          <SvgIcon iconId="call" className="common-svg-md call-icon" />
                        </div>
                        <span className="reply-media-type">reply to call</span>
                      </div>
                    )}

                    {/* Text Content */}
                    {messagePreview.text && (
                      <span className="reply-preview-text">
                        {messagePreview.text.length > CHAT_CONSTANTS.Trim_Reply_Length
                          ? `${messagePreview.text.substring(0, CHAT_CONSTANTS.Trim_Reply_Length)}...`
                          : messagePreview.text}
                      </span>
                    )}

                    {/* Fallback for messages without text or media */}
                    {!messagePreview.text && !messagePreview.content && (
                      <span className="reply-preview-text" style={{ fontStyle: 'italic', color: '#666' }}>
                        {messagePreview.type === 'text' ? 'Empty message' : `${messagePreview.type} message`}
                      </span>
                    )}
                  </div>
                </div>
                <button className="reply-cancel-btn" onClick={onCancelReply}>
                  <SvgIcon iconId="close" className="common-svg-hw-btn" />
                </button>
              </div>
            </div>
          )}
          <div className="message-editor">
            <TextEditor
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
    </>
  )
}

export default MessageInput
