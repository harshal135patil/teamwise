import { subDays } from 'date-fns'
import { useAppSelector } from '../../../../../store/hooks'
import { JumpToMenuProps } from '../../../../../types'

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
    // <DropdownMenu>
    //   <DropdownItem onClick={jumpToBeginning}>Very beginning</DropdownItem>
    //   <DropdownItem onClick={jumpToLastWeek}>Last week</DropdownItem>
    //   <DropdownItem onClick={jumpToToday}>Today</DropdownItem>
    //   <DropdownItem onClick={() => jumpToSection(sectionLabel)}>This period</DropdownItem>
    //   <DropdownItem onClick={onOpenDateModal} className="calendar-section">
    //     Specific date...
    //   </DropdownItem>
    // </DropdownMenu>
        <ul>
      <li onClick={jumpToBeginning}>Very beginning</li>
      <li onClick={jumpToLastWeek}>Last week</li>
      <li onClick={jumpToToday}>Today</li>
      <li onClick={() => jumpToSection(sectionLabel)}>This period</li>
      <li onClick={onOpenDateModal} className="calendar-section">
        Specific date...
      </li>
    </ul>
    
  )
}
