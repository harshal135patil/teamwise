import UserItem from '../../chat/widgets/UserItem'
import SearchInput from './SearchInput'
import { ChannelsTabProps } from '../../../../types'

const ChannelsTab = ({
    filteredChannels,
    allChannels,
    searchTerm,
    viewMore,
    channelsLimit,
    onSearchChange,
    onToggleViewMore,
    onChannelSelect,
    onResetPagination
}: ChannelsTabProps) => {

    const hasMoreChannels = allChannels.length > channelsLimit && !searchTerm

    return (
        <div className="channels">
            <SearchInput
                value={searchTerm}
                onChange={onSearchChange}
                placeholder="Search for Channels"
                onReset={onResetPagination}
            />

            {filteredChannels.length > 0 ? (
                <>
                    <ul className="chat-list">
                        {filteredChannels.map((channel) => (
                            <UserItem
                                key={`channel_${channel.id}`}
                                chat={channel}
                                onSelect={() => onChannelSelect(channel)}
                                hideDot={true}
                            />
                        ))}
                    </ul>
                    {hasMoreChannels && (

                        <div className="view-more-container" style={{ textAlign: 'center', marginTop: '16px' }}>
                            <button
                                onClick={onToggleViewMore}
                                className="btn"
                            >
                                {viewMore ? 'View Less' : `View More (${(allChannels.length) - channelsLimit} more)`}
                            </button>
                        </div>
                    )}
                </>
            ) : searchTerm ? (
                <div className="no-data">No channels found matching "{searchTerm}"</div>
            ) : (
                <div className="no-data">No channels found</div>
            )}
        </div>
    )
}

export default ChannelsTab
