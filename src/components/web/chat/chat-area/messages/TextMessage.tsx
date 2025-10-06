import { FC, memo } from 'react'
import { MessageTypeProps } from '../../../../../types/common'
import Renderer from '../../widgets/Renderer'

const TextMessage: FC<MessageTypeProps> = memo((props) => {
  const { message, hideIcon } = props

  return (
    <Renderer value={message.content} message={message} hideIcon={hideIcon} />
  )
})

export default TextMessage
