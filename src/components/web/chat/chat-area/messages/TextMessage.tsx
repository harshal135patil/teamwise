import { FC, memo } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const TextMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideTime } = props
  console.log('props ::', props)

  return (
    // <MessageWrapper {...props}>
    <Renderer value={message.content} message={message} hideTime={hideTime} />
    // </MessageWrapper>
  )
})

export default TextMessage
