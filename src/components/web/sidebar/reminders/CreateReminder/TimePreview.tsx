import { FC } from 'react'

interface TimePreviewProps {
  previewText: string
}

const TimePreview: FC<TimePreviewProps> = ({ previewText }) => {
  return (
    <div className="custom-time-preview">{previewText}</div>
  )
}

export default TimePreview
