import { useEffect, useMemo, useRef, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { Channel, CHAT_CONSTANTS, MessageType, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import { EditorRef } from '../../../../types'
import { ReplyMessage } from '../../../../types/common'
import { extractMentionIds, extractTextWithMentions } from '../../../../utils'
import TypingIndicator from '../chat-area/TypingIndicator'
import TextEditor from '../widgets/TextEditor'
import { useChatScroll, useTypingIndicator } from '../hooks'

interface MessageInputProps {
  replyingTo?: ReplyMessage | null
  onCancelReply?: () => void
  editingMessage?: () => void
  onCancelEdit?: () => void
}

const MessageInput = ({ replyingTo, onCancelReply }: MessageInputProps) => {
  const { user } = useAppSelector((store) => store.auth)
  const { mutate } = mutations.useStartConversation()
  const { selectedChat, selectedChatMessages } = useAppSelector((store) => store.chat)
  const editorRef = useRef<EditorRef>(null)
  const { data } = queries.useGetUserDetails()
  const [isTyping, setIsTyping] = useState(false)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const plainText = replyingTo?.content ? extractTextWithMentions(replyingTo.content) : ''
  const isMyMessage = user.id == replyingTo?.sender.id
  const { typingUsers } = useTypingIndicator()
  const { forceScrollToBottom } = useChatScroll(selectedChat, selectedChatMessages, typingUsers)
  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },

    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  // Create a unique draft key based on the selected chat
  const draftKey = useMemo(() => {
    if (selectedChat?.id) {
      return `draft_chat_${selectedChat.id}`
    }
    return 'draft_general'
  }, [selectedChat?.id])

  // Focus editor when replying
  useEffect(() => {
    if (replyingTo && editorRef.current) {
      editorRef.current.focus()
    }
  }, [replyingTo])
  const handleSend = async ({ body, files }: { body: string; files?: File[] }) => {
    const hasTextContent = body && body.trim() && body !== '""' && body !== '{}';
    const hasFiles = files && files.length > 0;

    // Allow sending if either text content or files exist
    if (!hasTextContent && !hasFiles) return

    // Stop typing indicator when sending message
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    if (isTyping) {
      // Send stop typing indicator
      if (selectedChat?.type === Channel) {
        socket.emit(SOCKET.Emitters.Typing, {
          channelId: selectedChat.id,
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
      // Extract mentions from body
      let mentionIds: string[] = [];
      try {
        if (hasTextContent) {
          const deltaContent = JSON.parse(body);
          const members = channelData?.channel?.members || [];
          mentionIds = extractMentionIds(deltaContent, members);
        }
      } catch (error) {
        console.error('Error parsing message content for mentions:', error);
      }

      // Handle file uploads
      if (hasFiles) {
        // Determine message_type based on files
        let messageType = MessageType.File;
        if (files.length === 1) {
          const file = files[0];
          const mime = file.type.toLowerCase();
          if (mime.startsWith('image/')) {
            messageType = MessageType.Image;
          } else if (mime.startsWith('video/')) {
            messageType = MessageType.Video;
          } else if (mime.startsWith('audio/')) {
            messageType = MessageType.Audio;
          }
        }

        // Create FormData for file upload
        const formData = new FormData()

        // Add files to FormData
        files.forEach(file => {
          formData.append('files', file)
        })

        // Add other message data
        formData.append('channel_id', selectedChat?.type === Channel ? selectedChat?.id : '')
        formData.append('recipient_id', selectedChat?.type !== Channel ? selectedChat?.id : '')

        // FIXED: Handle content properly - store as Delta JSON, not stringified twice
        if (hasTextContent) {
          formData.append('content', body) // body is already JSON stringified from Editor
        }

        formData.append('message_type', messageType)

        if (replyingTo?.id) {
          formData.append('parent_id', replyingTo.id.toString())
        }

        if (mentionIds.length > 0) {
          mentionIds.forEach(id => formData.append('mentions', id));
        }

        // Use the mutation for file upload
        mutate(formData as any, {
          onSuccess: () => {
            if (editorRef.current) {
              editorRef.current.clearContent()
            }
            if (replyingTo && onCancelReply) {
              onCancelReply()
            }
            forceScrollToBottom()
          },
          onError: (error) => {
            console.error('File upload failed:', error)
          },
        });
      } else if (hasTextContent) {
        const payload: any = {
          channel_id: selectedChat?.type === Channel ? selectedChat?.id : null,
          recipient_id: selectedChat?.type !== Channel ? selectedChat?.id : null,
          content: body,
          message_type: 'text',
          file_url: null,
          file_type: null,
          metadata: null,
          parent_id: replyingTo?.id || null,
          sender: data?.user,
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
            forceScrollToBottom()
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
      {/* Reply indicator bar */}
      {/* {typingUsers?.length ? ( */}
      <div className="custom-typing-indicator">
        <TypingIndicator />
      </div>
      {/* ) : null} */}
      <div className="message-editor-chat-bg">
        <div className="message-editor-chat">
          {replyingTo && (
            <div className="reply-indicator-bar">
              <div className="reply-indicator-content">
                <div className="reply-info">
                  <div className="reply-info-sender">
                    <span className="reply-sender-name">{`Replying to ${isMyMessage ? 'Yourself' : replyingTo.sender.name}`}</span>
                  </div>
                  <div className="message-reply">
                    <span className="reply-preview-text">
                      {plainText.length > CHAT_CONSTANTS.Trim_Reply_Length
                        ? `${plainText.substring(0, CHAT_CONSTANTS.Trim_Reply_Length)}...`
                        : plainText}
                    </span>
                    <span className="chat-time">12:33 PM</span>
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
              placeholder={replyingTo ? `Reply to ${replyingTo.sender.name}...` : `Message ${selectedChat.name}`}
            />
          </div>
        </div>
      </div>
    </>
  )
}

export default MessageInput
