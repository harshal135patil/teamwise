import { memo, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'
import { mutations, queries } from '../../../../api'
import { ChatType, STORAGE_KEYS } from '../../../../constants'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSidebarToggle } from '../../../../store/slices/admin/layoutSlice'
import { addNewChat, selectChat, togglePinChat } from '../../../../store/slices/chatSlice'
import { ChatItem, ExtendedChatItem } from '../../../../types'
import { getStorage } from '../../../../utils'
import { useClickOutside, useDebounce } from '../../../../utils/hooks'
import ChatListItem from './ChatListItem'
import SearchBox from './search/SearchBox'
import SearchResultItem from './search/SearchResultItem'

const UserChannelSidebar = () => {
  const { allChats, selectedChat, unreadCounts } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const { mutate: pinUnpinChat } = mutations.usePinUnpinChat()
  const searchRef = useRef<HTMLInputElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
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

  const filterChats = useCallback(
    (chats: ChatItem[]) => {
      const lowerSearch = search?.toLowerCase() || ''
      return chats.filter(
        (chat) => chat.name?.toLowerCase().includes(lowerSearch) || chat.email?.toLowerCase().includes(lowerSearch),
      )
    },
    [search],
  )

  const filteredPinned = useMemo(() => filterChats(pinnedChats), [filterChats, pinnedChats])
  const filteredUnpinned = useMemo(() => filterChats(unpinnedChats), [filterChats, unpinnedChats])
  const totalFiltered = filteredPinned.length + filteredUnpinned.length

  const handleStartNewChat = useCallback(
    (user: any) => {
      const newChat: ExtendedChatItem = {
        type: ChatType.DM,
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
      setSearchResults([])
      return
    }

    // Filter team members that aren't already in chats (only check DM chats to avoid ID collisions with channels)
    const newMembers = (allTeamMembers?.members || []).filter(
      (member) => !allChats?.some((chat) => chat.id === member.id && chat.type === ChatType.DM),
    )

    setSearchResults(newMembers)
  }, [debouncedSearch, allChats, allTeamMembers])

  useEffect(() => {
    setSearchResults([])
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

  useHotkeys(
    'alt+k',
    (event) => {
      event.preventDefault()
      searchRef.current?.focus()
    },
    {
      enableOnFormTags: true,
      preventDefault: true,
    },
  )

  useClickOutside(sidebarRef, () => setSearch(''))

  return (
    <>
      <div className="chat-sidebar" ref={sidebarRef}>
        <SearchBox ref={searchRef} value={search} onChange={setSearch} />
        <div className="custom-scrollbar chat-sidebar-menu">
          {/* Pinned Chats Section */}
          {filteredPinned.length > 0 && (
            <>
              <div className="sidebar-header">
                <span>Pinned Channel and Chat</span>
                {/* <SvgIcon iconId="vertical-dots" className="vertical-dots-icon" /> */}
              </div>
              <ul className="chat-list custom-scrollbar">
                {filteredPinned.map((chat, i) => (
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
          {filteredUnpinned.length > 0 && (
            <>
              <div className="sidebar-header">
                <span>Explore Chats & Channels</span>
                {/* <SvgIcon iconId="vertical-dots" className="vertical-dots-icon" /> */}
              </div>
              <ul className="chat-list custom-scrollbar">
                {filteredUnpinned.map((chat, i) => (
                  <ChatListItem
                    key={`unpinned-${i}`}
                    chat={chat}
                    isActive={selectedChat?.id === chat.id && selectedChat?.type === chat?.type}
                    onSelect={() => handleSelectChat(chat)}
                    onPin={(e) => handlePinUnpinChat(e, chat)}
                  />
                ))}
              </ul>
            </>
          )}

          {/* New team members to chat with */}
          {searchResults.length > 0 && (
            <>
              <div className="sidebar-header">Connect with new team members </div>
              <ul className="chat-list custom-scrollbar">
                {searchResults.map((member) => (
                  <SearchResultItem key={member.id} member={member} onStartChat={() => handleStartNewChat(member)} />
                ))}
              </ul>
            </>
          )}

          {/* No results message if nothing matches (only after search settles) */}
          {search.trim() && debouncedSearch === search && totalFiltered === 0 && searchResults.length === 0 && (
            <div className="sidebar-header">No Results found</div>
          )}
        </div>
      </div>
    </>
  )
}

export default memo(UserChannelSidebar)
