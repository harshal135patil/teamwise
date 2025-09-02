import { useEffect, useState } from 'react'
import { queries } from '../../../api'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { setAllChats, setAllTeamMembers, setSelectedChatMessages } from '../../../store/slices/chatSlice'
import { Message, ReplyMessage } from '../../../types/common'
import { mergeAndGroupMessages, mergeMessagesFromPages } from '../utils/custom-functions'
import ChatArea from './chat-area'
import ChatHeader from './chat-header'
import MessageInput from './message-input'
import NoSelectedChat from './widgets/NoSelectedChat'
import { Channel, DM } from '../../../constants'

// interface ChatSidebarProps {
//   toggle: boolean
//   setToggle: () => void
// }

const ChatSection = () => {
  const { data: conversationsData } = queries.useGetConversations()
  const { selectedChat } = useAppSelector((store) => store.chat)
  const [editingMessage, setEditingMessage] = useState<any>(null)
  const [replyingTo, setReplyingTo] = useState<ReplyMessage | null>(null)
  const { data: teamMembers } = queries.useGetTeamMembersList()
  const { sidebarToggle } = useAppSelector((state) => state.admin_layout)
  const { currentChannel } = useAppSelector((store) => store.channel)
  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = queries.useGetMessagesInfinite(selectedChat)

  const dispatch = useAppDispatch()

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
      sender: {
        id: message.sender.id,
        name: message.sender.name,
        email: message.sender.email,
      },
    })
  }

  // Merge and process all pages of messages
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

  // const [activeTab, setActiveTab] = useState('1')
  const { data: channelData, refetch } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  const { user } = useAppSelector((state) => state.auth)
  const isMember = channelData?.channel.members?.some((member) => member.user_id == user?.id)

  useEffect(() => {
    refetch()
  }, [currentChannel])

  return selectedChat?.id ? (
    <div className={`messenger-right ${!sidebarToggle ? 'close-sidebar-messenger' : 'open-sidebar-messenger'}`}>
      <ChatHeader />
      {/* <TabContent activeTab={activeTab}>
        <TabPane tabId="1"> */}
      <ChatArea
        onEdit={handleEdit}
        onReply={handleReply}
        replyingTo={replyingTo} 
        onLoadMore={fetchNextPage}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        isLoading={isLoading}
      />
      {/* </TabPane>
      </TabContent> */}
      {(selectedChat.type === Channel && isMember) || selectedChat?.type == DM ? (
        <MessageInput
          editingMessage={editingMessage}
          onCancelEdit={handleCancelEdit}
          replyingTo={replyingTo}
          onCancelReply={handleCancelReply}
        />
      ) : (
        <div className="p-3 text-center text-sm text-gray-500">You can’t send messages in this channel.</div>
      )}
    </div>
  ) : (
    <NoSelectedChat />
  )
}

export default ChatSection
