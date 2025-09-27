import { FC, memo } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const TextMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideIcon } = props

  return (
    // <MessageWrapper {...props}>
    <Renderer value={message.content} message={message} hideIcon={hideIcon} />
    // </MessageWrapper>
  )
})

export default TextMessage
