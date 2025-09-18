import UserItem from '../../chat/widgets/UserItem'
import SearchInput from './SearchInput'
import { ChannelsTabProps } from '../../../../types'

const ChannelsTab = ({
    filteredChannels,
    searchTerm,
    onSearchChange,
    onChannelSelect,
    onResetPagination
}: ChannelsTabProps) => {

    return (
        <div className="channels">
            <SearchInput
                value={searchTerm}
                onChange={onSearchChange}
                placeholder="Search for Channels"
                onReset={onResetPagination}
            />

            {filteredChannels.length > 0 ? (
                <ul className="chat-list custom-scrollbar">
                    {filteredChannels.map((channel) => (
                        <UserItem
                            key={`channel_${channel.id}`}
                            chat={channel}
                            onSelect={() => onChannelSelect(channel)}
                            hideDot={true}
                        />
                    ))}
                </ul>
            ) : searchTerm ? (
                <div className="no-data">No channels found matching "{searchTerm}"</div>
            ) : (
                <div className="no-data">No channels found</div>
            )}
        </div>
    )
}

export default ChannelsTab
