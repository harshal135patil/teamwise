import { FC } from 'react'
import { BaseMessageProps } from '../../../../../types/common'

const SystemMessage: FC<Pick<BaseMessageProps, 'message'>> = ({ message }) => {
  return (
      <div className="system-message text-center ">
        {message.content}
      </div>
  )
}

export default SystemMessage