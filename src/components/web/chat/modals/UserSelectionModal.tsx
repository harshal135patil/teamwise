import { FC, useState } from 'react'
import { useDebounce } from '../../../../utils/hooks'
import { SimpleModal } from '../../../../shared/modal'
import { queries } from '../../../../api'
import { SearchableSelectInput } from '../../../../shared/form-fields'
import { SolidButton } from '../../../../shared/button'
import UserItem from '../widgets/UserItem'

interface UserSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  submitButtonText?: string
  onSubmit: (selectedUserIds: string[]) => void
  initialSelectedUsers?: string[]
  isMulti?: boolean
  excludeUsers?: string[] // Users to exclude from selection
}

const UserSelectionModal: FC<UserSelectionModalProps> = ({
  isOpen,
  onClose,
  title,
  submitButtonText = 'Submit',
  onSubmit,
  initialSelectedUsers = [],
  isMulti = true,
  excludeUsers = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<string[]>(initialSelectedUsers)
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  const { data: allTeamMembers } = queries.useGetTeamMembersList({ search: debouncedSearchTerm, limit:3 })

  // Filter out excluded users
  const filteredMembers = allTeamMembers?.members?.filter((member) => !excludeUsers.includes(member.id as unknown as string)) || []

  const handleSubmit = () => {
    onSubmit(selectedUsers)
    onClose()
  }

  const handleUserSelect = (userId: string) => {
    if (isMulti) {
      setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
    } else {
      setSelectedUsers([userId])
    }
  }

  return (
    <SimpleModal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="user-selection-modal">
        {/* Search Input */}
        <div className="margin-b-20">
          <SearchableSelectInput onInputChange={setSearchTerm} placeholder="Search team members..." hideDropdown />
        </div>

        {/* Users List */}
        <div className="user-list custom-scrollbar">
          {filteredMembers.map((member) => (
            <UserItem
              key={member.id}
              chat={{
                id: member.id,
                name: member.name,
                avatar: member.avatar,
                type: 'dm', // Treating as DM for display purposes
                email: member.email,             // placeholder (SingleTeam has no avatar)
                latest_message_at: null,   // required by ChatItem
                pinned: false,
              }}
              onSelect={() => handleUserSelect(member.id as unknown as string)}
              isActive={selectedUsers.includes(member.id as unknown as string)}
            />
          ))}
        </div>

        {/* Submit Button */}
        <div className="margin-t-20">
          <SolidButton
            title={submitButtonText}
            onClick={handleSubmit}
            color="primary"
            className="w-100"
            disabled={selectedUsers.length === 0}
          />
        </div>
      </div>
    </SimpleModal>
  )
}

export default UserSelectionModal
