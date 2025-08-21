import Quill from 'quill'
import { useEffect, useRef, useState } from 'react'
import { RendererProps } from '../../../../types'

const Renderer = ({ value }: RendererProps) => {
  const [isEmpty, setIsEmpty] = useState(false)
  const rendererRef = useRef<HTMLDivElement>(null)

  // useEffect(() => {
  //   if (!rendererRef.current) return

  //   const container = rendererRef.current
  //   const quill = new Quill(document.createElement('div'), {
  //     theme: 'snow',
  //   })

  //   quill.enable(false)
  //   const contents = JSON.parse(value)
  //   quill.setContents(contents)

  //   const isEmptyText = quill.getText().trim().length === 0
  //   setIsEmpty(isEmptyText)

  //   container.innerHTML = quill.root.innerHTML

  //   return () => { 
  //     if (container) {
  //       container.innerHTML = ''
  //     }
  //   }
  // }, [value])

  useEffect(() => {
  if (!rendererRef.current) return

  const container = rendererRef.current
  const quill = new Quill(document.createElement('div'), { theme: 'snow' })

  quill.enable(false)
  const contents = JSON.parse(value)
  quill.setContents(contents)

  const isEmptyText = quill.getText().trim().length === 0
  setIsEmpty(isEmptyText)

  let html = quill.root.innerHTML 

  // Wrap emojis in span
  html = html.replace(
    /([\p{Emoji_Presentation}\p{Emoji}\u200d]+)/gu,
    '<span class="emoji-name">$1</span>'
  )

  container.innerHTML = html

  return () => {
    container.innerHTML = ''
  }
}, [value])


  if (isEmpty) return null

  return <p className="message-sub-title" ref={rendererRef}></p>
  
 
}

export default Renderer
