import { FC, memo, useEffect, useState } from 'react'
import { SystemMessageProps } from '../../../../../types'

const systemMessageGroupStates = new Map<string, boolean>()

const SystemMessage: FC<SystemMessageProps> = memo(
  ({ message, consecutiveSystemMessages, isGrouped = false, currentMessageIndex = 0 }) => {
    const [showAll, setShowAll] = useState(false)

    // Generate a group ID based on the first message in the consecutive group
    const groupId =
      consecutiveSystemMessages && consecutiveSystemMessages.length > 0
        ? `group-${consecutiveSystemMessages[0].id}`
        : `single-${message.id}`

    useEffect(() => {
      if (isGrouped && consecutiveSystemMessages && consecutiveSystemMessages.length > 1) {
        const currentState = systemMessageGroupStates.get(groupId) ?? false
        setShowAll(currentState)
      }
    }, [groupId, isGrouped, consecutiveSystemMessages])

    const handleToggle = () => {
      const newShowAll = !showAll
      setShowAll(newShowAll)
      systemMessageGroupStates.set(groupId, newShowAll)

      // Trigger re-render for all components in this group
      window.dispatchEvent(
        new CustomEvent(`systemMessageToggle-${groupId}`, {
          detail: { showAll: newShowAll },
        }),
      )
    }

    useEffect(() => {
      if (isGrouped && consecutiveSystemMessages && consecutiveSystemMessages.length > 1) {
        const handleGroupToggle = (event: CustomEvent) => {
          setShowAll(event.detail.showAll)
        }

        window.addEventListener(`systemMessageToggle-${groupId}`, handleGroupToggle as EventListener)
        return () => {
          window.removeEventListener(`systemMessageToggle-${groupId}`, handleGroupToggle as EventListener)
        }
      }
    }, [groupId, isGrouped, consecutiveSystemMessages])

    // If this is a grouped system message with multiple consecutive messages
    if (isGrouped && consecutiveSystemMessages && consecutiveSystemMessages.length > 1) {
      const isLastMessage = currentMessageIndex === consecutiveSystemMessages.length - 1
      const shouldShowMessage = showAll || isLastMessage

      return (
        <div className="system-message-group text-center">
          {shouldShowMessage && <div className="system-message">{message.content}</div>}

          {isLastMessage && (
            <button className="system-message-toggle-btn" onClick={handleToggle}>
              {showAll ? 'Hide All' : `View All (${consecutiveSystemMessages.length})`}
            </button>
          )}
        </div>
      )
    }

    return <div className="system-message text-center">{message.content}</div>
  },
)

export default SystemMessage
