// 3. Create EditMessageInput component
import React, { useEffect, useRef } from 'react'
import { EditorRef } from '../../../../types'
import TextEditor from '../widgets/TextEditor'
import { mutations } from '../../../../api'

interface EditMessageInputProps {
  message: any
  onCancel: () => void
  onSave: (content: string) => void
}

const EditMessageInput: React.FC<EditMessageInputProps> = ({ message, onCancel, onSave }) => {
  const editorRef = useRef<EditorRef>(null)
  const { mutate: editMessage, isPending } = mutations.useEditMessage()

  useEffect(() => {
    // Focus the editor and set initial content
    if (editorRef.current) {
      editorRef.current.focus()
    }
  }, [])

  const handleSave = ({ body }: { body: string }) => {
    if (!body.trim()) return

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

  // Parse the existing message content for the editor
  const getInitialContent = () => {
    try {
      return JSON.parse(message.content)
    } catch {
      // If content is not JSON, create a simple delta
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
        enableDraft={false} // Disable draft for editing
      />
    </div>
  )
}

export default EditMessageInput
