import { useTypingIndicator } from '../hooks'

const TypingIndicator = () => {
  const { getTypingText } = useTypingIndicator()

  return (
    
    <div className="typing-indicator">
      <span>{getTypingText()}</span>
      <div className="typing-dots">
        <div className="dot"/>
        <div className="dot"/>
        <div className="dot"/>
      </div>
    </div>
   
  )
}

export default TypingIndicator
