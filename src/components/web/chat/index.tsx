import { useEffect, useRef, useState } from 'react'
import { mutations, queries } from '../../../api'
import { SvgIcon } from '../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import {
  clearTargetMessageId,
  setAllChats,
  setAllTeamMembers,
  setSelectedChatMessages,
} from '../../../store/slices/chatSlice'
import { updateDndState } from '../../../store/slices/teamSlice'
import { Message, ReplyMessage } from '../../../types/common'
import { mergeAndGroupMessages, mergeMessagesFromPages } from '../utils/custom-functions'
import ChatArea from './chat-area'
import NoSelectedChat from './chat-area/NoSelectedChat'
import ChatHeader from './chat-header'
import NewMessageInput from './message-input/new-message'
import DragDropWrapper from './widgets/DragDropWrapper'
import RestrictChatWrapper from './widgets/RestrictChatWrapper'

const ChatSection = () => {
  const { data: conversationsData } = queries.useGetConversations()
  console.log('🚀 ~ ChatSection ~ conversationsData:', conversationsData)
  const { selectedChat, targetMessageId } = useAppSelector((store) => store.chat)
  const [editingMessage, setEditingMessage] = useState<any>(null)
  const [replyingTo, setReplyingTo] = useState<ReplyMessage | null>(null)
  const [dragDropFiles, setDragDropFiles] = useState<File[]>([])
  const { data: teamMembers } = queries.useGetTeamMembersList()
  const { sidebarToggle, isFileModalOpen } = useAppSelector((state) => state.admin_layout)
  const { userTeamData, team } = useAppSelector((state) => state.team)
  const { user } = useAppSelector((state) => state.auth)
  const { mutate: doNotDisturbMutate } = mutations.useDoNotDisturb()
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

  const handleEdit = (message: Message | null) => {
    if (message) {
      setEditingMessage(message)
      setReplyingTo(null)
    }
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

  const handleTurnOffDnd = () => {
    doNotDisturbMutate(
      {
        value: false,
      },
      {
        onSuccess: () => {
          if (user?.id) {
            dispatch(
              updateDndState({
                userId: user.id,
                teamId: team?.id || userTeamData?.team_id || '',
                do_not_disturb: false,
                do_not_disturb_until: null,
              }),
            )
          }
        },
      },
    )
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
    <div
      className={`messenger-right ${!sidebarToggle ? 'close-sidebar-messenger' : 'open-sidebar-messenger'} ${isFileModalOpen ? 'modal-open' : ''}`}
    >
      {userTeamData?.do_not_disturb && (
        <div className="donotdisturb">
          <SvgIcon className="common-svg-hw" iconId="dnd" />
          <span>You are on DND</span>
          <button type="button" className="btn btn-outline-danger" onClick={handleTurnOffDnd}>
            turn off
          </button>
        </div>
      )}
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
      <RestrictChatWrapper selectedChat={selectedChat}>
        <NewMessageInput
          editingMessage={editingMessage}
          onCancelEdit={handleCancelEdit}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
          scrollToBottomRef={scrollToBottomRef}
          dragDropFiles={dragDropFiles}
          onDragDropFilesCleared={() => setDragDropFiles([])}
        />
      </RestrictChatWrapper>
      <DragDropWrapper onFilesSelected={handleDragDropFiles} />
    </div>
  ) : (
    <NoSelectedChat />
  )
}

export default ChatSection
