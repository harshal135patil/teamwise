import { FC, memo } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const TextMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideIcon, findMessageById } = props

  return <Renderer value={message.content} message={message} hideIcon={hideIcon} findMessageById={findMessageById} />
})

export default TextMessage
