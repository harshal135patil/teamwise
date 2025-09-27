import { debounce } from 'lodash'
import { FC, useCallback, useEffect, useMemo, useState } from 'react'
import { queries } from '../../api'
import { useAppSelector } from '../../store/hooks'
import SearchableSelectInput from './SearchableSelectInput'
import { ID } from '../../types/common'
import { Image } from '../image'

export interface UserChannelSelectorProps {
  label?: string
  id?: string
  name?: string
  placeholder?: string
  isMulti?: boolean
  isClearable?: boolean
  includeUsers?: boolean
  includeChannels?: boolean
  showAddButton?: boolean
  maxInitialItems?: number
  onSelectionChange?: (selected: any | any[] | null) => void
  onAddClick?: (option: any) => void
  error?: string
  touched?: boolean
  helperText?: string
  formGroupClass?: string
  layout?: 'horizontal' | 'vertical'
  value?: any | any[] | null
  excludeIds?: Array<string | number>
  noWrapper?: boolean
  menuIsOpen?: boolean
  onMenuOpen?: () => void
  onMenuClose?: () => void
  onInputChange?: (option: any) => void
  options?: any
  closeMenuOnSelect?: boolean
}

interface UserChannelOptionType {
  data: {
    id: ID
    type: string
    avatar: string
    email: string
  }
  label: string
  value: any
}

const isChannelType = (value: any) => {
  return value === 'channel'
}

const normalizeId = (id: ID) => String(id)

const UserChannelSelector: FC<UserChannelSelectorProps> = ({
  label = 'Select Users/Channels',
  id,
  name = 'userChannelSelector',
  placeholder = 'Search users or channels...',
  isMulti = true,
  isClearable = true,
  includeUsers = true,
  includeChannels = true,
  showAddButton = false,
  maxInitialItems = 6,
  onSelectionChange,
  onAddClick,
  error,
  touched,
  helperText,
  formGroupClass = '',
  layout = 'horizontal',
  value,
  excludeIds = [],
  noWrapper = true,
  closeMenuOnSelect,
  ...rest
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [hasError, setHasError] = useState(false)
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  // Store data: allChats is an array of channel/user chats; allTeamMembers is the object with .members[]
  const { allChats, allTeamMembers } = useAppSelector((state) => state.chat)
  console.log('🚀 ~ UserChannelSelector ~ allChats:', allChats)

  // Search API for additional users when needed
  const { data: searchedUsersRaw, isLoading: isSearchingUsers } = queries.useGetTeamMembersList(
    {
      search: debouncedSearchTerm,
      limit: 6,
    },
    {
      enabled: includeUsers && debouncedSearchTerm.length > 0,
    },
  )

  // Debounce search term
  const debouncedSearch = useMemo(() => debounce((term: string) => setDebouncedSearchTerm(term), 300), [])

  useEffect(() => {
    debouncedSearch(searchTerm)
    return () => debouncedSearch.cancel()
  }, [searchTerm, debouncedSearch])

  // Normalize searched users: API returns { total, page, limit, members: [...] }
  const searchedUsers: any[] = useMemo(() => {
    if (!searchedUsersRaw) return []
    if (Array.isArray(searchedUsersRaw)) return searchedUsersRaw
    if (Array.isArray((searchedUsersRaw as any).members)) return (searchedUsersRaw as any).members
    if (Array.isArray((searchedUsersRaw as any).data)) return (searchedUsersRaw as any).data
    return []
  }, [searchedUsersRaw])

  // Transform data to options
  const transformToOption = useCallback((item: any): UserChannelOptionType => {
    const rawType = item.type ?? (item.email ? 'user' : 'channel')
    const isChannel = isChannelType(rawType)
    const idStr = normalizeId(item.id)
    const label = isChannel ? `# ${item.name}` : item.name
    return {
      value: idStr,
      label,
      data: {
        ...item,
        id: idStr,
        type: isChannel ? 'channel' : 'user',
        avatar: item.avatar || (isChannel ? '#' : undefined),
        email: !isChannel ? item.email : undefined,
      },
    }
  }, [])

  const options = useMemo(() => {
    const allOptions: UserChannelOptionType[] = []
    const seenIds = new Set<string>()
    const excluded = new Set<string>(excludeIds.map(normalizeId))

    const addUniqueItem = (item: any) => {
      const idStr = normalizeId(item.id)
      if (!idStr) return
      if (seenIds.has(idStr)) return
      if (excluded.has(idStr)) return
      seenIds.add(idStr)
      allOptions.push(transformToOption(item))
    }

    // Channels from allChats
    if (includeChannels && Array.isArray(allChats)) {
      const channels = allChats.filter((chat) => isChannelType(chat.type))
      if (searchTerm) {
        channels
          .filter((channel) => channel.name?.toLowerCase().includes(searchTerm.toLowerCase()))
          .forEach(addUniqueItem)
      } else {
        channels.slice(0, Math.max(0, Math.floor(maxInitialItems / 2))).forEach(addUniqueItem)
      }
    }

    // Users from team members
    const teamMembers = Array.isArray(allTeamMembers?.members) ? allTeamMembers.members : []
    if (includeUsers) {
      if (searchTerm) {
        teamMembers
          .filter(
            (m: any) =>
              m.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              m.email?.toLowerCase().includes(searchTerm.toLowerCase()),
          )
          .forEach(addUniqueItem)
      } else {
        teamMembers.slice(0, Math.max(0, Math.floor(maxInitialItems / 2))).forEach(addUniqueItem)
      }
    }

    // Add searched users (avoiding duplicates)
    if (includeUsers && debouncedSearchTerm) {
      searchedUsers
        .filter((u) => !isChannelType(u.type)) // users only
        .forEach(addUniqueItem)
    }

    // Add users from conversations (avoid duplicates)
    if (includeUsers && Array.isArray(allChats) && (searchTerm || allOptions.length < maxInitialItems)) {
      const conversationUsers = allChats.filter((chat) => !isChannelType(chat.type))
      if (searchTerm) {
        conversationUsers
          .filter(
            (u) =>
              u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              u.email?.toLowerCase().includes(searchTerm.toLowerCase()),
          )
          .forEach(addUniqueItem)
      } else {
        const remainingSlots = Math.max(0, maxInitialItems - allOptions.length)
        conversationUsers.slice(0, remainingSlots).forEach(addUniqueItem)
      }
    }

    return allOptions.sort((a, b) => {
      const aIsChannel = a?.data?.type === 'channel'
      const bIsChannel = b?.data?.type === 'channel'
      if (aIsChannel && !bIsChannel) return -1
      if (!aIsChannel && bIsChannel) return 1
      return a.label.localeCompare(b.label)
    })
  }, [
    allChats,
    allTeamMembers,
    searchedUsers,
    searchTerm,
    debouncedSearchTerm,
    includeUsers,
    includeChannels,
    maxInitialItems,
    excludeIds,
    transformToOption,
  ])

  const filterOption = useCallback(() => true, [])

  const handleInputChange = useCallback((inputValue: string) => {
    setSearchTerm(inputValue)
    return inputValue
  }, [])

  const handleSelectionChange = useCallback(
    (selected: any | any[] | null) => {
      onSelectionChange?.(selected)
    },
    [onSelectionChange],
  )

  const formatOptionLabel = useCallback((option: any) => {
    console.log('🚀 ~ UserChannelSelector ~ option:', option)
    const isChannel = option.data?.type === 'channel'
    return (
      <div className="d-flex align-items-center ">
        <div className="me-2">
          {isChannel ? (
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
              style={{ width: '24px', height: '24px', fontSize: '12px' }}
            >
              #
            </div>
          ) : (
            <div
              className="rounded-circle text-white d-flex align-items-center justify-content-center"
              style={{
                width: '24px',
                height: '24px',
                fontSize: '10px',
                backgroundColor: option.data?.profile_color ? option.data?.profile_color : '#5579F8',
              }}
            >
              {!hasError && option.data.avatar ? (
                <Image
                  src={option.data.avatar}
                  fallbackSrc={option.data.avatar}
                  height={50}
                  width={50}
                  alt={option.data.name}
                  onError={() => setHasError(true)}
                  className="avtar-sm"
                />
              ) : (
                option.label.charAt(0).toUpperCase()
              )}
            </div>
          )}
        </div>
        <div>
          <div className="fw-medium">{option.label.replace(/^#/, '')}</div>
          {!isChannel && option.data?.email && <small className="text-muted">{option.data.email}</small>}
        </div>
      </div>
    )
  }, [])

  // Custom noOptionsMessage based on selection state
  const noOptionsMessage = useCallback(
    ({ inputValue }: { inputValue: string }) => {
      const allOptionsSelected = options.length === 0 && !inputValue && Array.isArray(value) && value.length > 0
      if (allOptionsSelected) {
        return 'All available options selected'
      }
      return inputValue ? `No results found for "${inputValue}"` : 'Start typing to search...'
    },
    [options, value],
  )

  return (
    <SearchableSelectInput
      label={label}
      id={id}
      name={name}
      placeholder={placeholder}
      isMulti={isMulti}
      isClearable={isClearable}
      showAddButton={showAddButton}
      options={options}
      value={value}
      onOptionChange={handleSelectionChange}
      onAddClick={onAddClick}
      error={error}
      touched={touched}
      helperText={helperText}
      formGroupClass={formGroupClass}
      layout={layout}
      formatOptionLabel={formatOptionLabel}
      filterOption={filterOption}
      onInputChange={handleInputChange}
      isLoading={isSearchingUsers}
      noWrapper={noWrapper}
      noOptionsMessage={noOptionsMessage}
      closeMenuOnSelect={closeMenuOnSelect}
      {...rest}
    />
  )
}

export default UserChannelSelector
