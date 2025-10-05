import { FC } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const LinkMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon } = props

  return (
    // <MessageWrapper {...props}>
    <Renderer value={message.content} message={message} hideIcon={hideIcon} />
    // </MessageWrapper>
  )
}

export default LinkMessage
