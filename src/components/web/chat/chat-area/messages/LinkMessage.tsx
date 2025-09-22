import { FC } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const LinkMessage: FC<MessageTypeProps> = (props) => {
  const { message } = props

  return (
    // <MessageWrapper {...props}>
    <>
      <Renderer value={message.content} />
    </>
    // </MessageWrapper>
  )
}

export default LinkMessage
