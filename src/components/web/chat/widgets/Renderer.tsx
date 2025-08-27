import Quill from 'quill'
import { useEffect, useRef, useState } from 'react'
import { RendererProps } from '../../../../types'

const Renderer = ({ value }: RendererProps) => {
  const [isEmpty, setIsEmpty] = useState(false)
  const rendererRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!rendererRef.current || !value) {
      setIsEmpty(true)
      return
    }

    const container = rendererRef.current

    // Check if it looks like Quill Delta JSON
    if (value.includes('"ops"') || (value.startsWith('{') && value.includes('"insert"'))) {
      try {
        const quill = new Quill(document.createElement('div'), {
          theme: 'snow',
          modules: { toolbar: false }
        })

        quill.enable(false)
        const contents = JSON.parse(value)

        quill.setContents(contents)

        const textContent = quill.getText().trim()

        setIsEmpty(textContent.length === 0)

        if (textContent.length > 0) {
          const html = quill.root.innerHTML
          container.innerHTML = html
        }
      } catch (error) {
        console.error('Error parsing Quill content:', error)
        setIsEmpty(true)
      }
    } else {
      setIsEmpty(value.trim().length === 0)
      if (value.trim().length > 0) {
        container.innerHTML = value
      }
    }

    return () => {
      if (container) {
        container.innerHTML = ''
      }
    }
  }, [value])

  if (isEmpty) return null

  return <div className="message-sub-title" ref={rendererRef}></div>
}

export default Renderer
