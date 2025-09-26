import { memo, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { DM, STORAGE_KEYS } from '../../../../constants'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSidebarToggle } from '../../../../store/slices/admin/layoutSlice'
import { addNewChat, selectChat, togglePinChat } from '../../../../store/slices/chatSlice'
import { ChatItem, ExtendedChatItem } from '../../../../types'
import { getStorage } from '../../../../utils'
import { useDebounce } from '../../../../utils/hooks'
import ChatListItem from './ChatListItem'
import SearchBox from './search/SearchBox'
import SearchResultItem from './search/SearchResultItem'

const UserChannelSidebar = () => {
  const { allChats, selectedChat, unreadCounts } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [chatSearchResults, setChatSearchResults] = useState<ExtendedChatItem[]>([])
  const [showResults, setShowResults] = useState(false)
  const { mutate: pinUnpinChat } = mutations.usePinUnpinChat()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const { data: allTeamMembers } = queries.useGetTeamMembersList(
    {
      search: debouncedSearch,
    },
    {
      enabled: !!debouncedSearch,
    },
  )

  const enhancedChats = useMemo(() => {
    return allChats.map((chat) => {
      const chatKey = `${chat.type}_${chat.id}`
      return {
        ...chat,
        unread_count: unreadCounts[chatKey] || 0,
      }
    })
  }, [allChats, unreadCounts])

  // Update your pinned/unpinned chats to use enhancedChats
  const { pinnedChats, unpinnedChats } = useMemo(() => {
    const pinned: ChatItem[] = []
    const unpinned: ChatItem[] = []

    enhancedChats?.forEach((chat) => {
      if (chat.pinned) {
        pinned.push(chat)
      } else {
        unpinned.push(chat)
      }
    })

    return { pinnedChats: pinned, unpinnedChats: unpinned }
  }, [enhancedChats])

  // const { pinnedChats, unpinnedChats } = useMemo(() => {
  //   const pinned: ChatItem[] = []
  //   const unpinned: ChatItem[] = []

  //   allChats?.forEach((chat) => {
  //     if (chat.pinned) {
  //       pinned.push(chat)
  //     } else {
  //       unpinned.push(chat)
  //     }
  //   })

  //   return { pinnedChats: pinned, unpinnedChats: unpinned }
  // }, [allChats])

  const filterChats = useCallback(
    (chats: ChatItem[]) => {
      return chats.filter((chat) => chat.name?.toLowerCase().includes(search?.toLowerCase()))
    },
    [search],
  )

  const handleStartNewChat = useCallback(
    (user: any) => {
      const newChat: ExtendedChatItem = {
        type: DM,
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        profile_color: user.profile_color,
        latest_message_at: null,
        pinned: false,
        last_message: null,
      }

      dispatch(addNewChat(newChat))
      dispatch(selectChat(newChat))
      setSearch('')
      setShowResults(false)
    },
    [dispatch],
  )

  const handlePinUnpinChat = useCallback(
    (e: MouseEvent, chat: ChatItem) => {
      e.stopPropagation()
      const updatedPinStatus = !chat.pinned
      dispatch(
        togglePinChat({
          id: chat.id,
          type: chat.type,
          pinned: updatedPinStatus,
        }),
      )

      pinUnpinChat(
        {
          type: chat.type,
          target_id: chat.id,
          pin: updatedPinStatus,
        },
        {
          onError: (error) => {
            dispatch(
              togglePinChat({
                id: chat.id,
                type: chat.type,
                pinned: chat.pinned,
              }),
            )
            console.error('Failed to update pin status:', error)
          },
        },
      )
    },
    [dispatch, pinUnpinChat],
  )

  const handleSelectChat = useCallback(
    (chat: ExtendedChatItem) => {
      dispatch(selectChat(chat))
      const width = window.innerWidth
      dispatch(setSidebarToggle(width >= 768))
      storage.setItem(STORAGE_KEYS.SELECTED_CHAT, chat)
    },
    [dispatch, storage],
  )

  useEffect(() => {
    if (!debouncedSearch.trim()) {
      setShowResults(false)
      setSearchResults([])
      setChatSearchResults([])
      return
    }

    // Filter existing chats that match the search
    const matchingChats =
      allChats?.filter((chat) => chat.name?.toLowerCase().includes(debouncedSearch.toLowerCase())) || []

    setChatSearchResults(matchingChats)

    // Filter team members that aren't already in chats
    const newMembers = (allTeamMembers?.members || []).filter(
      (member) => !allChats?.some((chat) => chat.id === member.id),
    )

    setSearchResults(newMembers)
    setShowResults(newMembers.length > 0 || matchingChats.length > 0)
  }, [debouncedSearch, allChats, allTeamMembers])

  useEffect(() => {
    setSearchResults([])
    setChatSearchResults([])
    setShowResults(false)
    setSearch('')
  }, [selectedChat?.id])

  useEffect(() => {
    // Only run when allChats changes from empty to having data
    if (!allChats || allChats.length === 0) return

    const savedChat = storage.getItem(STORAGE_KEYS.SELECTED_CHAT)

    // If no saved chat, or if current selectedChat is valid, don't interfere
    if (!savedChat) {
      // If no chat is selected and we have chats, select the first one
      if (!selectedChat && allChats.length > 0) {
        const firstChat = allChats.find((chat) => chat.pinned) || allChats[0]
        dispatch(selectChat(firstChat))
        storage.setItem(STORAGE_KEYS.SELECTED_CHAT, firstChat)
      }
      return
    }

    try {
      // Check if the saved chat still exists in allChats
      const existingSavedChat = allChats.find((chat) => chat.id === savedChat.id && chat.type === savedChat.type)

      if (existingSavedChat) {
        // Only dispatch if it's different from current selected chat
        if (
          !selectedChat ||
          selectedChat?.id !== existingSavedChat.id ||
          selectedChat.type !== existingSavedChat.type
        ) {
          dispatch(selectChat(existingSavedChat))
        }
      } else {
        // Saved chat no longer exists, clear it and select first available
        storage.removeItem(STORAGE_KEYS.SELECTED_CHAT)
        if (allChats.length > 0) {
          const firstChat = allChats.find((chat) => chat.pinned) || allChats[0]
          dispatch(selectChat(firstChat))
          storage.setItem(STORAGE_KEYS.SELECTED_CHAT, firstChat)
        }
      }
    } catch (e) {
      console.error('Failed to parse saved chat', e)
      storage.removeItem(STORAGE_KEYS.SELECTED_CHAT)
    }
  }, [allChats, dispatch, storage]) // Removed selectedChat from dependencies

  // Handle automatic chat selection when the current selected chat is removed
  useEffect(() => {
    if (!selectedChat || !allChats) return

    // Check if selected chat still exists
    const chatExists = allChats.some((chat) => chat?.id === selectedChat?.id && chat?.type === selectedChat?.type)

    if (!chatExists && allChats.length > 0) {
      // Find the first available chat to select
      const newSelectedChat = allChats.find((chat) => chat.pinned) || allChats[0]

      dispatch(selectChat(newSelectedChat))
      storage.setItem(STORAGE_KEYS.SELECTED_CHAT, newSelectedChat)
    }
  }, [allChats, selectedChat, dispatch, storage])

  return (
    <>
      <div className="chat-sidebar">
        <SearchBox value={search} onChange={setSearch} />
        <div className="custom-scrollbar chat-sidebar-menu">
          {showResults ? (
            <div className="search-results">
              {/* Show matching existing chats */}
              {chatSearchResults.length > 0 && (
                <>
                  <div className="sidebar-header">
                    <span>Existing Chats</span>
                    {/* <SvgIcon iconId="vertical-dots" className=" vertical-dots-icon" /> */}
                  </div>
                  <ul className="chat-list custom-scrollbar">
                    {chatSearchResults.map((chat, i) => (
                      <ChatListItem
                        key={`search-${i}`}
                        chat={chat}
                        isActive={selectedChat?.id === chat.id && selectedChat?.type === chat?.type}
                        onSelect={() => handleSelectChat(chat)}
                        onPin={(e) => handlePinUnpinChat(e, chat)}
                      />
                    ))}
                  </ul>
                </>
              )}

              {/* Show new team members to chat with */}
              {searchResults.length > 0 && (
                <>
                  <div className="sidebar-header">Connect with new team members </div>
                  <ul className="chat-list custom-scrollbar">
                    {searchResults.map((member) => (
                      <SearchResultItem
                        key={member.id}
                        member={member}
                        onStartChat={() => handleStartNewChat(member)}
                      />
                    ))}
                  </ul>
                </>
              )}

              {/* Show no results message if nothing matches */}
              {chatSearchResults.length === 0 && searchResults.length === 0 && (
                <div className="sidebar-header">No Results found</div>
              )}
            </div>
          ) : (
            <>
              {/* <div className='search-not-found-icon'>
            <SvgIcon iconId='search-not-found' className='not-found-icon'/>
            <span className='search-not-found-text'>
              No Search Data 
            </span> 
          </div> */}
              <div className="custom-scrollbar chat-sidebar-menu">
                {/* Pinned Chats Section */}
                {pinnedChats.length > 0 && (
                  <>
                    {filterChats(pinnedChats)?.length ? (
                      <div className="sidebar-header">
                        <span>Priority Chats & Channels </span>
                        {/* <SvgIcon iconId="vertical-dots" className="vertical-dots-icon" /> */}
                      </div>
                    ) : null}
                    <ul className="chat-list custom-scrollbar">
                      {filterChats(pinnedChats).map((chat, i) => (
                        <ChatListItem
                          key={`pinned-${i}`}
                          chat={chat}
                          isActive={selectedChat?.id === chat.id && selectedChat?.type === chat?.type}
                          onSelect={() => handleSelectChat(chat)}
                          onPin={(e) => handlePinUnpinChat(e, chat)}
                        />
                      ))}
                    </ul>
                  </>
                )}

                {/* All Chats Section */}
                {filterChats(unpinnedChats)?.length ? (
                  <div className="sidebar-header">
                    <span>Chats & Channels </span>
                    {/* <SvgIcon iconId="vertical-dots" className="vertical-dots-icon" /> */}
                  </div>
                ) : null}
                <ul className="chat-list custom-scrollbar">
                  {filterChats(unpinnedChats).map((chat, i) => (
                    <ChatListItem
                      key={`unpinned-${i}`}
                      chat={chat}
                      isActive={selectedChat?.id === chat.id && selectedChat?.type === chat?.type}
                      onSelect={() => handleSelectChat(chat)}
                      onPin={(e) => handlePinUnpinChat(e, chat)}
                    />
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default memo(UserChannelSidebar)
