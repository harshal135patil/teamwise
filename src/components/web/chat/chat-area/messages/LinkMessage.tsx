import { FC } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const LinkMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon } = props

  return (
    <Renderer value={message.content} message={message} hideIcon={hideIcon} />
  )
}

export default LinkMessage
