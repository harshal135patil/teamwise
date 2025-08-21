// JumpToMenu.tsx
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
    <div className="jump-to-popover-menu">
      <ul className="jump-to-list">
        <li>
          <button className="jump-to-option" onClick={jumpToBeginning}>
            Very beginning
          </button>
        </li>
        <li>
          <button className="jump-to-option" onClick={jumpToLastWeek}>
            Last week
          </button>
        </li>
        <li>
          <button className="jump-to-option" onClick={jumpToToday}>
            Today
          </button>
        </li>
        <li>
          <button className="jump-to-option" onClick={() => jumpToSection(sectionLabel)}>
            This period ({sectionLabel})
          </button>
        </li>
        <li className="calendar-section">
          <button className="jump-to-option" onClick={onOpenDateModal}>
            Specific date...
          </button>
        </li>
      </ul>
    </div>
  )
}
