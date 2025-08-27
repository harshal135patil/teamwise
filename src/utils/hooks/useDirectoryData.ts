import { useState, useEffect, useMemo, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { selectChat, setAllTeamMembers } from '../../store/slices/chatSlice'
import { queries } from '../../api'
import { ChatItem, SingleTeam } from '../../types'

export const useDirectoryData = (activeTab: string, membersLimit: number, channelsLimit: number) => {
  // State
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMore, setViewMore] = useState(false)
  const [channelSearchTerm, setChannelSearchTerm] = useState('')
  const [viewMoreChannels, setViewMoreChannels] = useState(false)

  const { allChats, allTeamMembers } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()

  // API call
  const { data: teamMembersData, isLoading: isLoadingMembers } = queries.useGetTeamMembersList(
    {},
    { enabled: activeTab === '2' },
  )

  // Effects
  useEffect(() => {
    if (teamMembersData) {
      dispatch(setAllTeamMembers(teamMembersData))
    }
  }, [teamMembersData, dispatch])

  useEffect(() => {
    setSearchTerm('')
    setViewMore(false)
    setChannelSearchTerm('')
    setViewMoreChannels(false)
  }, [activeTab])

  // Data processing functions
  const getRecentChats = useCallback(() => {
    return allChats
      .filter((chat) => chat.latest_message_at)
      .sort((a, b) => {
        const aTime = a.latest_message_at ? new Date(a.latest_message_at).getTime() : 0
        const bTime = b.latest_message_at ? new Date(b.latest_message_at).getTime() : 0
        return bTime - aTime
      })
      .slice(0, 20)
  }, [allChats])

  const getRecentDMs = useCallback(() => getRecentChats().filter((chat) => chat.type === 'dm'), [getRecentChats])

  const getRecentChannels = useCallback(
    () => getRecentChats().filter((chat) => chat.type === 'channel'),
    [getRecentChats],
  )

  const getChannels = useCallback(() => allChats.filter((chat) => chat.type === 'channel'), [allChats])

  const getTeamMembers = useCallback((): ChatItem[] => {
    if (!Array.isArray(allTeamMembers.members)) return []
    return allTeamMembers.members.map(
      (member: SingleTeam): ChatItem => ({
        type: 'dm',
        id: member.id,
        name: member.name || `User ${member.id}`,
        email: member.email || null,
        avatar: member.avatar || null,
        latest_message_at: null,
        pinned: false,
      }),
    )
  }, [allTeamMembers])

  // Filtered data with pagination
  const getFilteredTeamMembers = useMemo(() => {
    const allMembers: ChatItem[] = getTeamMembers()
    const filteredMembers: ChatItem[] = searchTerm
      ? allMembers.filter(
          (member: ChatItem) =>
            member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.email?.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : allMembers

    if (!searchTerm && !viewMore && filteredMembers.length > membersLimit) {
      return filteredMembers.slice(0, membersLimit)
    }
    return filteredMembers
  }, [getTeamMembers, searchTerm, viewMore, membersLimit])

  const getFilteredChannels = useMemo(() => {
    const allChannelList = getChannels()
    const filtered = channelSearchTerm
      ? allChannelList.filter((c) => c.name && c.name.toLowerCase().includes(channelSearchTerm.toLowerCase()))
      : allChannelList

    if (!channelSearchTerm && !viewMoreChannels && filtered.length > channelsLimit) {
      return filtered.slice(0, channelsLimit)
    }
    return filtered
  }, [getChannels, channelSearchTerm, viewMoreChannels, channelsLimit])

  // Action handlers
  const toggleViewMore = useCallback(() => {
    setViewMore((prev) => !prev)
  }, [])

  const toggleViewMoreChannels = useCallback(() => {
    setViewMoreChannels((prev) => !prev)
  }, [])

  const handleChatSelect = useCallback(
    (selectedItem: ChatItem) => {
      if (selectedItem.type === 'dm') {
        const existingDMChat = allChats.find((chat) => chat.type === 'dm' && chat.id === selectedItem.id)
        if (existingDMChat) {
          dispatch(selectChat(existingDMChat))
        } else {
          const dmChat: ChatItem = {
            id: selectedItem.id,
            name: selectedItem.name,
            type: 'dm',
            avatar: selectedItem.avatar,
            email: selectedItem.email,
            latest_message_at: null,
            pinned: false,
          }
          dispatch(selectChat(dmChat))
        }
      } else {
        dispatch(selectChat(selectedItem))
      }
    },
    [allChats, dispatch],
  )

  return {
    // State
    searchTerm,
    setSearchTerm,
    viewMore,
    setViewMore,
    channelSearchTerm,
    setChannelSearchTerm,
    viewMoreChannels,
    setViewMoreChannels,
    isLoadingMembers,

    // Data
    recentDMs: getRecentDMs(),
    recentChannels: getRecentChannels(),
    allMembers: getTeamMembers(),
    filteredMembers: getFilteredTeamMembers,
    allChannels: getChannels(),
    filteredChannels: getFilteredChannels,

    // Actions
    toggleViewMore,
    toggleViewMoreChannels,
    handleChatSelect,
  }
}
