import { useEffect, useMemo, useRef, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { Channel, CHAT_CONSTANTS, MessageType, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { useAppSelector } from '../../../../store/hooks'
import { EditorRef } from '../../../../types'
import { ReplyMessage } from '../../../../types/common'
import { getPlainText } from '../../../../utils'
import TypingIndicator from '../chat-area/TypingIndicator'
import TextEditor from '../widgets/TextEditor'
import { useChatScroll, useTypingIndicator } from '../hooks'

// Add props interface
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
  const plainText = getPlainText(replyingTo?.content || '')
  const isMyMessage = user.id == replyingTo?.sender.id
  const { typingUsers } = useTypingIndicator()
  const { forceScrollToBottom } = useChatScroll(selectedChat, selectedChatMessages, typingUsers)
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

  const handleSend = ({ body }: { body: string }) => {
    if (!body.trim()) return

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

    const payload: any = {
      channel_id: selectedChat?.type === Channel ? selectedChat?.id : null,
      recipient_id: selectedChat?.type !== Channel ? selectedChat?.id : null,
      content: body,
      message_type: MessageType.Text,
      file_url: null,
      file_type: null,
      metadata: null,
      parent_id: replyingTo?.id || null,
      sender: data?.user,
      sender_id: user?.id,
      statuses: [],
    }

    mutate(payload, {
      onSuccess: () => {
        // Clear the editor after successful send
        if (editorRef.current) {
          editorRef.current.clearContent()
        }
        // Clear reply state after sending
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
