import { FC } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const LinkMessage: FC<MessageTypeProps> = (props) => {
  const { message, hideIcon, findMessageById } = props

  return <Renderer value={message.content} message={message} hideIcon={hideIcon} findMessageById={findMessageById} />
}

export default LinkMessage
