import { FC, memo } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'
import MessageWrapper from './MessageWrapper'

const TextMessage: FC<BaseMessageProps> = memo((props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <Renderer value={message.content} message={message} />
    </MessageWrapper>
  )
})

export default TextMessage
