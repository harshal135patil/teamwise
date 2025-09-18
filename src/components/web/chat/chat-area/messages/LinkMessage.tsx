import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'
import MessageWrapper from './MessageWrapper'
import Renderer from '../../widgets/Renderer'

const LinkMessage: FC<BaseMessageProps> = (props) => {
  const { message } = props

  return (
    <MessageWrapper {...props}>
      <Renderer value={message.content} />
    </MessageWrapper>
  )
}

export default LinkMessage
