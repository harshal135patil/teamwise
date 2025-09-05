import { useEffect, useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Col, Row } from 'reactstrap'
import { queries } from '../../../../api'
import { Channel, DM } from '../../../../constants'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'
import { SimpleModal } from '../../../../shared/modal'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { selectChat, setTargetMessageId } from '../../../../store/slices/chatSlice'
import { ExtendedChatItem } from '../../../../types'
import { getPlainTextFromMessage } from '../../../../utils'
import { ID } from '../../../../types/common'

type SearchParams = {
  query?: string
  channel_id?: string | number
  recipient_id?: string | number
  fromDate?: string
  toDate?: string
  sender_id?: string | number
  scope?: 'channel' | 'dm' | 'global'
}

type SearchMessage = {
  id: string | number
  content: string
  timestamp: string
  created_at: string
  sender_id?: string | number
  sender?: { id: ID; name?: string; avatar?: string }
  recipient?: { id?: string | number; name?: string; avatar?: string }
  channel?: { id: string | number; name: string }
}

const SearchModal = ({
  searchModal,
  setSearchModal,
}: {
  searchModal: boolean
  setSearchModal: (val: boolean) => void
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [searchedChat, setSearchedChat] = useState<any>(null)
  const [fromDate, setFromDate] = useState<Date | null>(null)
  const [toDate, setToDate] = useState<Date | null>(new Date())
  const [searchParams, setSearchParams] = useState<SearchParams>({})
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const { allTeamMembers } = useAppSelector((store) => store.chat)
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null)
  const [selectedChat, setSelectedChat] = useState<ExtendedChatItem | null>(null)

  const maxDate = new Date()

  const {
    data: searchResults,
    isLoading,
    refetch,
  } = queries.useSearchMessages(searchParams, {
    enabled: hasSearched && Object.keys(searchParams).length > 0,
  })

  const {
    data: messageData,
    error: messageError,
    isLoading: isMessageLoading,
  } = queries.useGetMessageById({ id: selectedMessageId }, { enabled: !!selectedMessageId })

  const { user } = useAppSelector((store) => store.auth)
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (hasSearched && Object.keys(searchParams).length > 0) {
      refetch()
    }
  }, [searchParams, refetch, hasSearched])

  useEffect(() => {
    if (searchTerm === '') {
      setHasSearched(false)
      setSearchParams({})
    }
  }, [searchTerm])

  useEffect(() => {
    if (selectedMessageId && messageData?.message && selectedChat && !isMessageLoading && !messageError) {
      dispatch(selectChat(selectedChat))
      dispatch(setTargetMessageId(String(selectedMessageId)))
      setSearchModal(false)
      // Reset states after redirection
      setSelectedMessageId(null)
      // setSelectedChat(null)
    } else if (selectedMessageId && messageError) {
      setSelectedMessageId(null)
      // setSelectedChat(null)
    }
  }, [messageData, messageError, isMessageLoading, selectedMessageId, selectedChat, dispatch, setSearchModal])

  const handleFromDateChange = (date: Date | null) => {
    setFromDate(date)
    if (date && toDate && date > toDate) {
      setToDate(date)
    }
  }

  const handleToDateChange = (date: Date | null) => {
    setToDate(date)
    if (fromDate && date && date < fromDate) {
      setFromDate(date)
    }
  }

  const handleSearch = () => {
    const params: SearchParams = {
      query: searchTerm,
      channel_id: searchedChat?.data?.type === 'channel' ? searchedChat?.data?.id : undefined,
      recipient_id: searchedChat?.data?.type !== 'channel' ? searchedChat?.data?.id : undefined,
      fromDate: fromDate ? fromDate.toISOString().split('T')[0] : undefined,
      toDate: toDate ? toDate.toISOString().split('T')[0] : undefined,
      sender_id: user?.id,
      scope: searchedChat ? (searchedChat?.data?.type === 'channel' ? 'channel' : 'dm') : 'global',
    }

    Object.keys(params).forEach((key) => {
      if (params[key as keyof SearchParams] === undefined) {
        delete params[key as keyof SearchParams]
      }
    })

    setSearchParams(params)
    setHasSearched(true)
  }

  const highlightSearchTerm = (text: string) => {
    if (!searchTerm || !text) return text

    const regex = new RegExp(`(${searchTerm})`, 'gi')
    const parts = text.split(regex)

    return parts.map((part, index) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <mark key={index} className="search-highlight">
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getSenderName = (senderId?: ID) => {
    if (!senderId || !allTeamMembers?.members) return 'Unknown'

    const sender = allTeamMembers.members.find((member: any) => member.id === senderId)
    return sender?.name || `User ${senderId}`
  }

  const handleRedirect = (message: SearchMessage) => {
    let chat: ExtendedChatItem

    if (message?.channel) {
      chat = {
        ...message,
        id: message?.channel.id,
        type: Channel,
        name: message?.channel.name,
        avatar: null,
        pinned: false,
        unread_count: 0,
      }
    } else {
      const otherUserId = (message?.sender_id === user?.id ? message?.recipient?.id : message?.sender_id) || user?.id
      const otherUserName = message?.sender_id === user?.id ? message?.recipient?.name : message?.sender?.name
      const otherUserAvatar = message?.sender_id === user?.id ? message?.recipient?.avatar : message?.sender?.avatar

      chat = {
        ...message,
        id: otherUserId,
        type: DM,
        name: otherUserName || `User ${otherUserId}`,
        avatar: otherUserAvatar || null,
        pinned: false,
        unread_count: 0,
      }
    }

    // Set states to trigger message fetch and redirection
    setSelectedMessageId(String(message?.id))
    setSelectedChat(chat)
  }

  return (
    <SimpleModal
      className={`custom-channel search-modal-container ${isDatePickerOpen ? 'date-picker-modal' : ''}`}
      isOpen={searchModal}
      onClose={() => setSearchModal(false)}
      title={'Search Messages'}
      size="lg"
    >
      <div className="search-modal">
        <Row className="mb-3 gy-3">
          <Col xs="6">
            <div className="date-aligns">
              <label className="form-label">From Date :</label>
              <DatePicker
                selected={fromDate}
                onChange={handleFromDateChange}
                selectsStart
                startDate={fromDate}
                endDate={toDate}
                maxDate={maxDate}
                placeholderText="Select start date"
                className="form-control"
                isClearable
                onCalendarOpen={() => setIsDatePickerOpen(true)}
                onCalendarClose={() => setIsDatePickerOpen(false)}
              />
            </div>
          </Col>

          <Col xs="6">
            <div className="date-aligns">
              <label className="form-label">To Date :</label>
              <DatePicker
                selected={toDate}
                onChange={handleToDateChange}
                selectsEnd
                startDate={fromDate}
                endDate={toDate}
                minDate={fromDate || undefined}
                maxDate={maxDate}
                placeholderText="Select end date"
                className="form-control"
                onCalendarOpen={() => setIsDatePickerOpen(true)}
                onCalendarClose={() => setIsDatePickerOpen(false)}
              />
            </div>
          </Col>
          <Col xs="12">
            <label className="form-label">Channel or Contact :</label>
            <UserChannelSelector
              onMenuOpen={() => setIsDatePickerOpen(true)}
              onMenuClose={() => setIsDatePickerOpen(false)}
              name="groupMembers"
              placeholder="Select chat to search in..."
              isMulti={false}
              includeUsers={true}
              includeChannels={true}
              maxInitialItems={6}
              value={searchedChat}
              onSelectionChange={(selected) => setSearchedChat(selected)}
            />
          </Col>
        </Row>
        <div className="search-input-section">
          <div className="search-box">
            <input
              type="text"
              placeholder={'Search messages...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button className="btn btn-primary search-button" onClick={handleSearch} disabled={isLoading || !searchTerm}>
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {/* Search Results Section */}
        {hasSearched && searchResults && (
          <div className="search-results-section">
            <h4>Search Results ({searchResults.messages?.length || 0})</h4>
            <div className="results-list">
              {searchResults.messages?.length === 0 ? (
                <div className="no-results">No messages found matching your search criteria.</div>
              ) : (
                searchResults.messages?.map((message: SearchMessage) => {
                  return (
                    <div key={message?.id} className="message-result" onClick={() => handleRedirect(message)}>
                      <div className="message-header">
                        <span className="sender-name">{getSenderName(message?.sender_id)}</span>
                        <span className="message-time">{formatDate(message.created_at)}</span>
                      </div>
                      <div className="message-content">
                        {highlightSearchTerm(getPlainTextFromMessage(message?.content))}
                      </div>
                      {message?.channel && <div className="message-channel">In: {message?.channel.name}</div>}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </SimpleModal>
  )
}

export default SearchModal
