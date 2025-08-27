import { subDays } from 'date-fns'
import { useAppSelector } from '../../../../../store/hooks'
import { JumpToMenuProps } from '../../../../../types'
import { DropdownItem, DropdownMenu } from 'reactstrap'

export const JumpToMenu = ({
  sectionLabel,
  chatContainerRef,
  scrollToBottom,
  onClose,
  onOpenDateModal,
}: JumpToMenuProps & { onOpenDateModal: () => void }) => {
  const { selectedChatMessages: chatSections } = useAppSelector((store) => store.chat)

  const jumpToBeginning = () => {
    chatContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    onClose?.()
  }

  const jumpToLastWeek = () => {
    const lastWeekSection = chatSections.find(
      (section) =>
        section.label === 'Last week' ||
        section.label.includes('Earlier') ||
        new Date(section.messages[0]?.created_at) < subDays(new Date(), 7),
    )

    if (lastWeekSection) {
      jumpToSection(lastWeekSection.label)
    }
    onClose?.()
  }

  const jumpToToday = () => {
    scrollToBottom()
    onClose?.()
  }

  const jumpToSection = (label: string) => {
    const element = document.querySelector(`[data-section-id="${label}"]`)
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    onClose?.()
  }

  return (
    // <div className="jump-to-popover-menu">
    <DropdownMenu >

      {/* <ul className="jump-to-list"> */}
        <DropdownItem onClick={jumpToBeginning}>
          {/* <button  onClick={jumpToBeginning}> */}
            Very beginning
          {/* </button> */}
        </DropdownItem>
        <DropdownItem onClick={jumpToLastWeek}>
          {/* <button  onClick={jumpToLastWeek}> */}
            Last week
          {/* </button> */}
        </DropdownItem>
        <DropdownItem onClick={jumpToToday}>
          {/* <button  onClick={jumpToToday}> */}
            Today
          {/* </button> */}
        </DropdownItem>
        <DropdownItem onClick={() => jumpToSection(sectionLabel)}>
          {/* <button  onClick={() => jumpToSection(sectionLabel)}> */}
            This period
          {/* </button> */}
        </DropdownItem>
        <DropdownItem onClick={onOpenDateModal} className="calendar-section">
          {/* <button  onClick={onOpenDateModal}> */}
            Specific date...
          {/* </button> */}
        </DropdownItem>
      {/* </ul> */}
    </DropdownMenu>
  )
}
