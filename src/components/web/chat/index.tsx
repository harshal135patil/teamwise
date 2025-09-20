import { useEffect, useRef, useState } from 'react'
import { queries } from '../../../api'
import { Channel, DM } from '../../../constants'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  clearTargetMessageId,
  setAllChats,
  setAllTeamMembers,
  setSelectedChatMessages,
} from '../../../store/slices/chatSlice'
import { Message, ReplyMessage } from '../../../types/common'
import { mergeAndGroupMessages, mergeMessagesFromPages } from '../utils/custom-functions'
import ChatHeader from './chat-header'
import ChatArea from './chat-area'
import MessageInput from './message-input'
import NoSelectedChat from './widgets/NoSelectedChat'
import DragDropWrapper from './widgets/DragDropWrapper'

const ChatSection = () => {
  const { data: conversationsData } = queries.useGetConversations()
  const { selectedChat, targetMessageId } = useAppSelector((store) => store.chat)
  const [editingMessage, setEditingMessage] = useState<any>(null)
  const [replyingTo, setReplyingTo] = useState<ReplyMessage | null>(null)
  const [dragDropFiles, setDragDropFiles] = useState<File[]>([])
  const { data: teamMembers } = queries.useGetTeamMembersList()
  const { sidebarToggle } = useAppSelector((state) => state.admin_layout)
  const { currentChannel } = useAppSelector((store) => store.channel)
  const { isFileModalOpen } = useAppSelector((state) => state.admin_layout);
  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = queries.useGetMessagesInfinite(selectedChat)
  
  const dispatch = useAppDispatch()
  const scrollToMessageRef = useRef<(messageId: string) => void>(() => {}) // Ref to hold scrollToMessage
   const scrollToBottomRef = useRef<() => void>(() => {})

  const handleCancelReply = () => {
    setReplyingTo(null)
  }

  const handleEdit = (message: any) => {
    setEditingMessage(message)
    setReplyingTo(null)
  }

  const handleCancelEdit = () => {
    setEditingMessage(null)
  }

  const handleReply = (message: Message) => {
    setReplyingTo({
      id: String(message.id),
      content: message.content,
      message_type: message.message_type,
      file_url: message.file_url,
      file_name: message.file_name,
      created_at: message.created_at,
      sender: {
        id: message.sender.id,
        name: message.sender.name,
        email: message.sender.email,
      },
    })
  }

  const handleDragDropFiles = (files: File[]) => {
    setDragDropFiles(files)
  }

  useEffect(() => {
    if (messagesData?.pages) {
      const allMessages = mergeMessagesFromPages(messagesData.pages)
      const processedMessages = mergeAndGroupMessages(allMessages)
      dispatch(setSelectedChatMessages(processedMessages))
    }
  }, [messagesData, dispatch])

  useEffect(() => {
    if (conversationsData) {
      dispatch(setAllChats(conversationsData))
    }
    if (teamMembers) {
      dispatch(setAllTeamMembers(teamMembers))
    }
  }, [conversationsData, dispatch, teamMembers])

  useEffect(() => {
    handleCancelReply()
  }, [selectedChat])

  const { data: channelData, refetch } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  const { user } = useAppSelector((state) => state.auth)
  const isMember = channelData?.channel.members?.some((member) => member.user_id == user?.id)

  useEffect(() => {
    if (selectedChat && selectedChat.type === Channel) {
      refetch()
    }
  }, [currentChannel])

  const isMessageLoaded = (id: string) => {
    if (!messagesData?.pages) return false
    const allMessages = mergeMessagesFromPages(messagesData.pages)
    return allMessages.some((m: Message) => String(m.id) === id)
  }

  useEffect(() => {
    if (targetMessageId && hasNextPage && !isFetchingNextPage && !isMessageLoaded(targetMessageId)) {
      fetchNextPage()
    } else if (targetMessageId && isMessageLoaded(targetMessageId) && scrollToMessageRef.current) {
      scrollToMessageRef.current(targetMessageId)
      dispatch(clearTargetMessageId())
    }
  }, [targetMessageId, messagesData, hasNextPage, isFetchingNextPage, fetchNextPage, dispatch])

  return selectedChat?.id ? (
    <div className={`messenger-right ${!sidebarToggle ? 'close-sidebar-messenger' : 'open-sidebar-messenger'} ${isFileModalOpen ? 'modal-open' : ''}`}>
      <ChatHeader />
      <ChatArea
        onEdit={handleEdit}
        onReply={handleReply}
        replyingTo={replyingTo}
        onLoadMore={fetchNextPage}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        isLoading={isLoading}
        targetMessageId={targetMessageId}
        scrollToMessageRef={scrollToMessageRef}
        scrollToBottomRef={scrollToBottomRef}
      />
      {(selectedChat.type === Channel && isMember) || selectedChat?.type == DM || !channelData ? (
        <MessageInput
          editingMessage={editingMessage}
          onCancelEdit={handleCancelEdit}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
          scrollToBottomRef={scrollToBottomRef}
          dragDropFiles={dragDropFiles}
          onDragDropFilesCleared={() => setDragDropFiles([])}
        />
      ) : (
        <div className="p-3 text-center text-sm text-gray-500">You can't send messages in this channel.</div>
      )}
      <DragDropWrapper onFilesSelected={handleDragDropFiles} />
    </div>
  ) : (
    <NoSelectedChat />
  )
}

export default ChatSection
