import Quill from 'quill'
import { useEffect, useRef, useState } from 'react'
import { RendererProps } from '../../../../types'
import { useAppSelector } from '../../../../store/hooks'

const Renderer = ({ value, mentions = [] }: RendererProps & { mentions?: string[] }) => {
  const [isEmpty, setIsEmpty] = useState(false)
  const rendererRef = useRef<HTMLDivElement>(null)
  const { user } = useAppSelector((store) => store.auth)

  useEffect(() => {
    if (!rendererRef.current || !value) {
      setIsEmpty(true)
      return
    }

    const container = rendererRef.current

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
        const hasMentions = contents.ops?.some((op: any) =>
          op.insert && typeof op.insert === 'object' && op.insert.mention
        )

        setIsEmpty(textContent.length === 0 && !hasMentions)

        if (textContent.length > 0 || hasMentions) {
          let html = quill.root.innerHTML

          // Enhanced URL detection and formatting
          html = formatUrls(html)

          if (user?.id) {
            html = highlightCurrentUserMentions(html, user.id, user.name, mentions)
          }
          container.innerHTML = html
        }
      } catch (error) {
        console.error('Error parsing Quill content:', error)
        setIsEmpty(true)
      }
    } else {
      setIsEmpty(value.trim().length === 0)
      if (value.trim().length > 0) {
        let html = value

        // Format URLs in plain text
        html = formatUrls(html)

        if (user?.id) {
          html = highlightCurrentUserMentions(html, user.id, user.name, mentions)
        }
        container.innerHTML = html
      }
    }

    return () => {
      if (container) {
        container.innerHTML = ''
      }
    }
  }, [value, user?.id, user?.name, mentions])

  if (isEmpty) return null

  return <div className="message-sub-title" ref={rendererRef} />
}

// Add this helper function
const formatUrls = (html: string): string => {
  const urlRegex = /(https?:\/\/[^\s<>"]+)/gi
  return html.replace(urlRegex, (url) => {
    // Check if URL is already wrapped in an anchor tag
    if (html.indexOf(`<a`) !== -1 && html.indexOf(`href="${url}"`) !== -1) {
      return url
    }
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="chat-link">${url}</a>`
  })
}


const highlightCurrentUserMentions = (html: string, currentUserId: string, currentUserName: string, mentions: string[] = []): string => {
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  const allMentionSelectors = [
    '[data-mention]',
    '.mention',
    '[data-id]',
    'span[data-denotation-char="@"]'
  ]
  allMentionSelectors.forEach(selector => {
    const mentionElements = tempDiv.querySelectorAll(selector)
    mentionElements.forEach((mention) => {
      let isCurrentUser = false
      let isSpecialMention = false

      const mentionData = mention.getAttribute('data-mention')
      if (mentionData) {
        try {
          const parsedMention = JSON.parse(mentionData)
          if (parsedMention.id === currentUserId || parsedMention.id === String(currentUserId)) {
            isCurrentUser = true
          }
          if (parsedMention.id === 'all') {
            isSpecialMention = true
          }
        } catch (error) {
          console.warn('Failed to parse mention data:', error)
        }
      }

      const dataId = mention.getAttribute('data-id')
      if (dataId && (dataId === currentUserId || dataId === String(currentUserId))) {
        isCurrentUser = true
      }
      if (dataId && dataId === 'all') {
        isSpecialMention = true
      }

      const dataValue = mention.getAttribute('data-value')
      if (dataValue && dataValue === currentUserName) {
        isCurrentUser = true
      }
      if (dataValue && (dataValue === 'all')) {
        isSpecialMention = true
      }

      const mentionText = mention.textContent || ''
      if (mentionText.includes(`@${currentUserName}`) || mentionText === `@${currentUserName}`) {
        isCurrentUser = true
      }
      if (mentionText === '@all') {
        isSpecialMention = true
      }

      if (mentions.includes(currentUserId) || mentions.includes(String(currentUserId))) {
        isCurrentUser = true
      }

      if (isCurrentUser) {
        mention.classList.add('mention-current-user')
        if (!mention.classList.contains('mention')) {
          mention.classList.add('mention')
        }
      }
      if (isSpecialMention) {
        mention.classList.add('text-red-500')
        if (!mention.classList.contains('mention')) {
          mention.classList.add('mention')
        }
      }
    })
  })

  let processedHtml = tempDiv.innerHTML

  const existingMentions = tempDiv.querySelectorAll('.mention, [data-mention]')
  if (existingMentions.length === 0) {
    const mentionRegex = new RegExp(`@${currentUserName}\\b`, 'gi')
    processedHtml = processedHtml.replace(mentionRegex, `<span class="mention mention-current-user">@${currentUserName}</span>`)
    processedHtml = processedHtml.replace(/@all\b/gi, `<span class="mention text-red-500">@all</span>`)
  }

  return processedHtml
}

export default Renderer
