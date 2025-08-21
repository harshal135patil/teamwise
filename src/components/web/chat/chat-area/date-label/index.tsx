import { useState } from 'react'
import { SvgIcon } from '../../../../../shared/icons'
import DynamicPopover from '../../../../../shared/popover'
import { useAppSelector } from '../../../../../store/hooks'
import { useChatScroll, useTypingIndicator } from '../../hooks'
import JumpToDateModal from '../../modals/JumpToDateModal'
import { JumpToMenu } from './JumpToMenu'
import { Section } from '../../../../../types/common'

const DateLabel = ({ section }: { section: Section }) => {
  const { selectedChatMessages, selectedChat } = useAppSelector((store) => store.chat)
  const { typingUsers } = useTypingIndicator()
  const [showDateModal, setShowDateModal] = useState(false)
  const { containerRef, forceScrollToBottom } = useChatScroll(selectedChat, selectedChatMessages, typingUsers)
  return (
    <>
      <DynamicPopover
        placement="bottom"
        hideArrow
        trigger={
          <div className="date-badge">
            <span>{section?.label}</span>
            <SvgIcon iconId="drop-down-menu" className="common-svg-hw-btn" />
          </div>
        }
        onToggle={(isOpen) => !isOpen}
      >
        {({ closePopover }) => (
          <JumpToMenu
            onOpenDateModal={() => {
              setShowDateModal(true)
              closePopover()
            }}
            onClose={closePopover}
            sectionLabel={section.label}
            chatContainerRef={containerRef}
            scrollToBottom={forceScrollToBottom}
          />
        )}
      </DynamicPopover>
      <JumpToDateModal isOpen={showDateModal} onClose={() => setShowDateModal(false)} />
    </>
  )
}

export default DateLabel
