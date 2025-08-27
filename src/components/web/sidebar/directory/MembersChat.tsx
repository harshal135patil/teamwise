import UserItem from '../../chat/widgets/UserItem'
import SearchInput from './SearchInput'
import { ChatItem, MembersTabProps } from '../../../../types'

const MembersTab = ({
    filteredMembers,
    allMembers,
    searchTerm,
    viewMore,
    isLoading,
    membersLimit,
    onSearchChange,
    onToggleViewMore,
    onMemberSelect,
    onResetPagination
}: MembersTabProps) => {
    const hasMoreMembers = allMembers.length > membersLimit && !searchTerm

    return (
        <div className="team-members">
            <SearchInput
                value={searchTerm}
                onChange={onSearchChange}
                placeholder="Search for Contacts"
                onReset={onResetPagination}
            />

            {isLoading ? (
                <div className="loading">Loading team members...</div>
            ) : filteredMembers.length > 0 ? (
                <>
                    <ul className="chat-list">
                        {filteredMembers.map((member: ChatItem) => (
                            <UserItem
                                key={`member_${member.id}`}
                                chat={member}
                                onSelect={() => onMemberSelect(member)}
                                hideDot={false}
                            />
                        ))}
                    </ul>
                    {hasMoreMembers && (
                        <div className="view-more-container" style={{ textAlign: 'center', marginTop: '16px' }}>
                            <button
                                onClick={onToggleViewMore}
                                className="btn"
                            >
                                {viewMore ? 'View Less' : `View More (${(allMembers.length) - membersLimit} more)`}
                            </button>
                        </div>
                    )}
                </>
            ) : searchTerm ? (
                <div className="no-data">No members found matching "{searchTerm}"</div>
            ) : (
                <div className="no-data">No team members found</div>
            )}
        </div>
    )
}

export default MembersTab
