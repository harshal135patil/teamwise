import { FC, useState, useEffect } from 'react'
import { SolidButton } from '../../../../shared/button'
import { SimpleModal } from '../../../../shared/modal'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'

interface UserSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  submitButtonText?: string
  onSubmit: (selectedItems: { id: string; type: 'dm' | 'channel' }[]) => void
  initialSelectedUsers?: string[]
  isMulti?: boolean
  excludeUsers?: string[]
}

const UserSelectionModal: FC<UserSelectionModalProps> = ({
  isOpen,
  onClose,
  title,
  submitButtonText = 'Submit',
  onSubmit,
  isMulti = true,
  excludeUsers = [],
}) => {
  const [selectedItems, setSelectedItems] = useState<any[]>([])

  const handleSelectionChange = (selected: any) => {
    setSelectedItems(selected || [])
  }

  const handleSubmit = () => {
    const allSelected: { id: string; type: 'dm' | 'channel' }[] = [
      ...(selectedItems
        ?.filter((item: any) => item.data.type === 'channel')
        .map((channel: any) => ({
          id: channel.data.id,
          type: 'channel' as const, 
        })) || []),
      ...(selectedItems
        ?.filter((item: any) => item.data.type === 'user')
        .map((user: any) => ({
          id: user.data.id,
          type: 'dm' as const,
        })) || []),
    ]

    if (allSelected.length > 0) {
      onSubmit(allSelected)
    }
  }

  const handleClose = () => {
    setSelectedItems([])
    onClose()
  }

  useEffect(() => {
    if (!isOpen) {
      setSelectedItems([])
    }
  }, [isOpen])

  const totalSelected = selectedItems?.length || 0

  return (
    <SimpleModal isOpen={isOpen} onClose={handleClose} title={title} size="lg">
      <div className="user-selection-modal">
        <div className="row">
          <div className="col-md-12">
            <div className="margin-b-20">
              <label className="form-label fw-semibold">Select Channels or Team Members</label>
              <UserChannelSelector
                placeholder="Search channels or team members..."
                isMulti={isMulti}
                includeUsers={true}
                includeChannels={true}
                maxInitialItems={10}
                value={selectedItems}
                onSelectionChange={handleSelectionChange}
                excludeIds={excludeUsers}
                noWrapper={true}
              />
            </div>
          </div>
        </div>
{/* 
        {totalSelected > 0 && (
          <div className="margin-b-20">
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <small className="text-muted fw-medium">
                Selected: {totalSelected} recipient{totalSelected > 1 ? 's' : ''}
              </small>
              {selectedItems
                ?.filter((item: any) => item.data.type === 'channel')
                .map((channel: any) => (
                  <span key={`channel-${channel.data.id}`} className="badge bg-primary">
                    # {channel.label.replace('# ', '')}
                  </span>
                ))}
              {selectedItems
                ?.filter((item: any) => item.data.type === 'user')
                .map((user: any) => (
                  <span key={`user-${user.data.id}`} className="badge bg-secondary">
                    @ {user.label}
                  </span>
                ))}
            </div>
          </div>
        )} */}

        <div className="margin-t-20 forward-btn">
          <SolidButton
            title={submitButtonText}
            onClick={handleSubmit}
            color="primary"
            className="w-100"
            disabled={totalSelected === 0}
          />
        </div>
      </div>
    </SimpleModal>
  )
}

export default UserSelectionModal
