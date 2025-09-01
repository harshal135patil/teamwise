import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'
import MessageWrapper from './MessageWrapper'

const TextMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <Renderer value={message.content} />
    </MessageWrapper>
  )
}

export default TextMessage
