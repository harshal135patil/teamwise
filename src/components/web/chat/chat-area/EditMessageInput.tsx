import { useEffect, useRef, FC } from 'react'
import { EditorRef } from '../../../../types'
import TextEditor from '../widgets/TextEditor'
import { mutations } from '../../../../api'
import { safeJsonParse } from '../../utils/custom-functions'

interface EditMessageInputProps {
  message: any
  onCancel: () => void
  onSave: (content: string) => void
}

const EditMessageInput: FC<EditMessageInputProps> = ({ message, onCancel, onSave }) => {
  const editorRef = useRef<EditorRef>(null)
  const { mutate: editMessage, isPending } = mutations.useEditMessage()

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.focus()

      setTimeout(() => {
        if (editorRef.current && 'setCursorToEnd' in editorRef.current) {
          ;(editorRef.current as any).setCursorToEnd()
        } else {
          try {
            const editableElements = document.querySelectorAll('[contenteditable="true"]')
            const editorElement = Array.from(editableElements).find((el) =>
              el.closest('.edit-message-container'),
            ) as HTMLElement

            if (editorElement) {
              const range = document.createRange()
              const selection = window.getSelection()
              const lastChild = editorElement.lastChild
              if (lastChild) {
                if (lastChild.nodeType === Node.TEXT_NODE) {
                  range.setStart(lastChild, lastChild.textContent?.length || 0)
                } else {
                  range.setStart(lastChild, lastChild.childNodes.length)
                }
                range.collapse(true)
                selection?.removeAllRanges()
                selection?.addRange(range)
              }
            }
          } catch (error) {
            console.warn('Could not position cursor at end:', error)
          }
        }
      }, 100)
    }
  }, [])

  const handleSave = ({ body }: { body: string }) => {
    // Enhanced validation: check if body has meaningful content
    const trimmedBody = body?.trim()
    if (!trimmedBody || trimmedBody.length === 0) return

    // Additional check for rich text content
    try {
      const parsedContent = safeJsonParse(body)
      const hasValidContent = parsedContent.ops?.some((op: any) => {
        if (typeof op.insert === 'string') {
          const trimmed = op.insert.trim()
          return trimmed.length > 0 && trimmed !== '\n' && trimmed !== ' '
        }
        if (typeof op.insert === 'object') {
          return op.insert.mention || op.insert.image || op.insert.video
        }
        return false
      })

      if (!hasValidContent) return
    } catch {
      // If not JSON, check if it's meaningful text
      if (trimmedBody.length === 0) return
    }

    editMessage(
      { message_id: message.id, content: body },
      {
        onSuccess: () => {
          onSave(body)
        },
        onError: (error) => {
          console.error('Failed to edit message:', error)
        },
      },
    )
  }

  const getInitialContent = () => {
    try {
      return safeJsonParse(message.content)
    } catch {
      return [{ insert: message.content }, { insert: '\n' }]
    }
  }

  return (
    <div className="edit-message-container">
      <TextEditor
        ref={editorRef}
        onCancel={onCancel}
        onSubmit={handleSave}
        variant="update"
        placeholder="Edit your message..."
        defaultValue={getInitialContent()}
        disabled={isPending}
        enableDraft={false}
      />
    </div>
  )
}

export default EditMessageInput
