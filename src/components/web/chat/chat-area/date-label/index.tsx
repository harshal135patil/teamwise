import { useState } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import { SimpleModal } from '../../../../../shared/modal'
import { Section } from '../../../../../types/common'
import JumpToDateModal from '../../modals/JumpToDateModal'
import { JumpToMenu } from './JumpToMenu'

interface DateLabelProps {
  section: Section
  containerRef: React.RefObject<HTMLUListElement | null>
  forceScrollToBottom: () => void
}

const DateLabel = ({ section, containerRef, forceScrollToBottom }: DateLabelProps) => {
  const [showDateModal, setShowDateModal] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const toggleDropdown = () => setDropdownOpen((prev) => !prev)

  return (
    <>
      {/* <Dropdown  isOpen={dropdownOpen} toggle={toggleDropdown} direction="down"> */}
      <div className="date-badge" onClick={toggleDropdown}>
        <span>{section?.label}</span>
        <SvgIcon iconId="drop-down-menu" className="common-svg-hw-btn" />
      </div>
      <SimpleModal isOpen={dropdownOpen} onClose={toggleDropdown} title="Select a date to jump to" size="md" modalClassName='jump-to-date'>
        <JumpToMenu
          onOpenDateModal={() => {
            setShowDateModal(true)
            setDropdownOpen(false)
          }}
          onClose={() => setDropdownOpen(false)}
          sectionLabel={section.label}
          chatContainerRef={containerRef} // Use passed containerRef
          scrollToBottom={forceScrollToBottom} // Use passed function
        />
      </SimpleModal>
      {/* </DropdownMenu> */}
      {/* </Dropdown> */}

      <JumpToDateModal
        isOpen={showDateModal}
        onClose={() => setShowDateModal(false)}
        // chatContainerRef={containerRef}  // Use passed containerRef
        forceScrollToBottom={forceScrollToBottom} // Use passed function
      />
    </>
  )
}

export default DateLabel
