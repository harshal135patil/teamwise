import { ChatItem, MembersTabProps } from '../../../../types'
import UserItem from '../../chat/widgets/UserItem'
import SearchInput from './SearchInput'

const MembersTab = ({
  filteredMembers,
  searchTerm,
  isLoading,
  onSearchChange,
  onMemberSelect,
  onResetPagination,
}: MembersTabProps) => {

  return (
    <div className="team-members">
      <SearchInput
        value={searchTerm}
        onChange={onSearchChange}
        placeholder="Search for Members"
        onReset={onResetPagination}
      />

      {isLoading ? (
        <div className="loading">Loading team members...</div>
      ) : filteredMembers.length > 0 ? (
        <ul className="chat-list custom-scrollbar">
          {[...filteredMembers]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((member: ChatItem) => (
              <UserItem
                key={`member_${member.id}`}
                chat={member}
                onSelect={() => onMemberSelect(member)}
                hideDot={false}
              />
            ))}
        </ul>
      ) : searchTerm ? (
        <div className="no-data">No members found matching "{searchTerm}"</div>
      ) : (
        <div className="no-data">No team members found</div>
      )}
    </div>
  )
}

export default MembersTab
