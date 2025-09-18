import { FC, memo, useState, useEffect } from 'react'
import { BaseMessageProps, Message } from '../../../../../types/common'

interface SystemMessageProps extends Pick<BaseMessageProps, 'message'> {
  consecutiveSystemMessages?: Message[]
  isGrouped?: boolean
  isFirstInGroup?: boolean
  currentMessageIndex?: number
}

// Global store for system message group states
const systemMessageGroupStates = new Map<string, boolean>()

const SystemMessage: FC<SystemMessageProps> = memo(({ 
  message, 
  consecutiveSystemMessages, 
  isGrouped = false, 
  currentMessageIndex = 0
}) => {
  const [showAll, setShowAll] = useState(false)
  
  // Generate a group ID based on the first message in the consecutive group
  const groupId = consecutiveSystemMessages && consecutiveSystemMessages.length > 0 
    ? `group-${consecutiveSystemMessages[0].id}` 
    : `single-${message.id}`

  // Get or set the group state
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
    window.dispatchEvent(new CustomEvent(`systemMessageToggle-${groupId}`, { 
      detail: { showAll: newShowAll } 
    }))
  }

  // Listen for toggle events from other components in the same group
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
        {/* Always show the current message content if it should be visible */}
        {shouldShowMessage && (
          <div className="system-message">
            {message.content}
          </div>
        )}
        
        {/* Only show the toggle button on the last message */}
        {isLastMessage && (
          <button
            className="system-message-toggle-btn"
            onClick={handleToggle}
          >
            {showAll ? 'Hide All' : `View All (${consecutiveSystemMessages.length})`}
          </button>
        )}
      </div>
    )
  }

  // Single system message or not grouped
  return (
    <div className="system-message text-center">
      {message.content}
    </div>
  )
})

export default SystemMessage