import Quill, { Delta, QuillOptions } from 'quill'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { Button } from 'reactstrap'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { EditorProps, EditorRef } from '../../../../types'
import EmojiWrapper from './EmojiWrapper'

class DraftManager {
  private static drafts = new Map<string, Delta>()

  static saveDraft(key: string, content: Delta): void {
    this.drafts.set(key, content)
  }

  static getDraft(key: string): Delta | null {
    return this.drafts.get(key) || null
  }

  static clearDraft(key: string): void {
    this.drafts.delete(key)
  }

  static hasDraft(key: string): boolean {
    return this.drafts.has(key)
  }
}

const Editor = forwardRef<EditorRef, EditorProps>(
  (
    {
      onCancel,
      onSubmit,
      onChange,
      placeholder = 'Type a message...',
      defaultValue = [],
      disabled = false,
      innerRef,
      variant = 'create',
      maxLength = 1000, 
      draftKey,
      enableDraft = true,
      draftSaveDelay = 1000, 
    },
    ref,
  ) => {
    const [, setEditorVisible] = useState(false)
    const [text, setText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [, setHasDraft] = useState(false)
    const submitRef = useRef(onSubmit)
    const placeholderRef = useRef(placeholder)
    const quillRef = useRef<Quill | null>(null)
    const defaultValueRef = useRef(defaultValue)
    const containerRef = useRef<HTMLDivElement>(null)
    const draftSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Draft management functions
    const saveDraft = useCallback(() => {
      if (!enableDraft || !draftKey || !quillRef.current) return

      const content = quillRef.current.getContents()
      const textContent = quillRef.current.getText().trim()

      if (textContent.length > 0) {
        DraftManager.saveDraft(draftKey, content)
        setHasDraft(true)
      } else {
        DraftManager.clearDraft(draftKey)
        setHasDraft(false)
      }
    }, [enableDraft, draftKey])

    const loadDraft = useCallback(() => {
      if (!enableDraft || !draftKey || !quillRef.current) return

      const draft = DraftManager.getDraft(draftKey)
      if (draft) {
        quillRef.current.setContents(draft)
        setText(quillRef.current.getText())
        setHasDraft(true)
      }
    }, [enableDraft, draftKey])

    const clearDraft = useCallback(() => {
      if (!enableDraft || !draftKey) return

      DraftManager.clearDraft(draftKey)
      setHasDraft(false)
      if (quillRef.current) {
        quillRef.current.setContents([])
        setText('')
      }
    }, [enableDraft, draftKey])

    // Debounced draft saving
    const debouncedSaveDraft = useCallback(() => {
      if (draftSaveTimeoutRef.current) {
        clearTimeout(draftSaveTimeoutRef.current)
      }

      draftSaveTimeoutRef.current = setTimeout(() => {
        saveDraft()
      }, draftSaveDelay)
    }, [saveDraft, draftSaveDelay])

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      clearContent: () => {
        if (quillRef.current) {
          quillRef.current.setContents([])
          setText('')
          clearDraft()
        }
      },
      focus: () => {
        if (quillRef.current) {
          quillRef.current.focus()
        }
      },
      getTextLength: () => text.trim().length,
      clearDraft,
      saveDraft,
    }))

    const toggleEditor = () => {
      setEditorVisible((prev) => {
        const isNowVisible = !prev

        // Find toolbar and editor content
        const toolbar = containerRef.current?.querySelector('.ql-toolbar') as HTMLElement
        const editor = containerRef.current?.querySelector('.ql-editor')?.parentElement as HTMLElement

        if (toolbar && editor) {
          toolbar.style.display = isNowVisible ? 'block' : 'none'
        }

        return isNowVisible
      })
    }

    const onEmojiSelect = (emojiData: any) => {
      console.log('🚀 ~ onEmojiSelect ~ emojiData:', emojiData)
      const quill = quillRef.current
      if (quill) {
        // Get current selection or cursor position
        const selection = quill.getSelection(true)
        const index = selection ? selection.index : quill.getLength()

        // Insert the emoji at the cursor position
        // Use the unified property which contains the actual emoji character
        const emojiChar = emojiData.emoji || emojiData.unified || emojiData.native

        if (emojiChar) {
          // Focus the editor first
          quill.focus()

          // Insert emoji without adding extra lines
          quill.insertText(index, emojiChar, 'user')

          // Set cursor position after the emoji
          quill.setSelection(index + emojiChar.length)

          // Trigger change event for draft saving
          if (enableDraft) {
            debouncedSaveDraft()
          }

          // Trigger onChange if provided
          if (onChange) {
            onChange()
          }
        }
      }
    }

    // Enhanced submit function with draft clearing
    const submitMessage = async () => {
      if (!quillRef.current || isSubmitting) return

      const textContent = quillRef.current.getText().trim()
      if (!textContent || textContent.length === 0) return

      if (maxLength && textContent.length > maxLength) {
        console.warn(`Message too long. Max length: ${maxLength}`)
        return
      }

      setIsSubmitting(true)
      try {
        const body = JSON.stringify(quillRef.current.getContents())
        await submitRef.current({
          image: null,
          body,
        })

        // Clear the editor and draft after successful submit
        quillRef.current.setContents([])
        setText('')
        clearDraft()
      } catch (error) {
        console.error('Failed to submit message:', error)
      } finally {
        setIsSubmitting(false)
      }
    }

    useLayoutEffect(() => {
      submitRef.current = onSubmit
      placeholderRef.current = placeholder
      defaultValueRef.current = defaultValue
    }, [onSubmit, placeholder, defaultValue])

    // Load draft when draftKey changes
    useEffect(() => {
      if (draftKey && enableDraft) {
        const hasSavedDraft = DraftManager.hasDraft(draftKey)
        setHasDraft(hasSavedDraft)

        // Load draft after a short delay to ensure Quill is ready
        const timer = setTimeout(() => {
          loadDraft()
        }, 100)

        return () => clearTimeout(timer)
      }
    }, [draftKey, enableDraft, loadDraft])

    useEffect(() => {
      if (!containerRef.current) return

      const container = containerRef.current
      const editorContainer = document.createElement('div')
      container.appendChild(editorContainer)

      // Simplified toolbar for chat
      const customToolbarOptions = [['bold', 'italic', 'underline', { color: [] }, { background: [] }, 'clean']]

      const options: QuillOptions = {
        theme: 'snow',
        placeholder: placeholderRef.current,
        modules: {
          toolbar: customToolbarOptions,
          keyboard: {
            bindings: {
              enter: {
                key: 'Enter',
                handler: () => {
                  submitMessage()
                  return false
                },
              },
              shift_enter: {
                key: 'Enter',
                shiftKey: true,
                handler: () => {
                  if (quillRef.current) {
                    const selection = quillRef.current.getSelection()
                    const index = selection?.index || 0
                    quillRef.current.insertText(index, '\n')
                    quillRef.current.setSelection(index + 1)
                  }
                  return false
                },
              },
            },
          },
        },
        bounds: container,
      }

      const quill = new Quill(editorContainer, options)
      quillRef.current = quill

      // Set initial focus
      setTimeout(() => quill.focus(), 100)

      if (innerRef) {
        innerRef.current = quill
      }

      quill.setContents(defaultValueRef.current as any)
      setText(quill.getText())

      // Enhanced text change handler with draft saving
      quill.on(Quill.events.TEXT_CHANGE, (_delta, _oldDelta, source) => {
        const currentText = quill.getText()
        setText(currentText)

        if (source === 'user' && onChange) {
          onChange()
        }
        // Handle max length
        if (maxLength && currentText.trim().length > maxLength) {
          const trimmedContent: any = quill.getText().substring(0, maxLength)
          const delta = quill.clipboard.convert(trimmedContent)
          quill.setContents(delta)
          setText(trimmedContent)
        }

        // Save draft on user input (debounced)
        if (source === 'user' && enableDraft) {
          debouncedSaveDraft()
        }
      })

      // Handle paste events
      quill.on('text-change', (_delta, _oldDelta, source) => {
        if (source === 'user') {
          const text = quill.getText()
          if (text.length > maxLength) {
            quill.deleteText(maxLength, text.length)
          }
        }
      })

      return () => {
        quill.off(Quill.events.TEXT_CHANGE)
        container.innerHTML = ''
        quillRef.current = null
        if (innerRef) {
          innerRef.current = null
        }

        // Clear timeout on cleanup
        if (draftSaveTimeoutRef.current) {
          clearTimeout(draftSaveTimeoutRef.current)
        }
      }
    }, [maxLength, enableDraft, debouncedSaveDraft])

    const isEmpty = text.replace(/<(.|\n)*?>/g, '').trim().length === 0
    const isOverLimit = maxLength && text.trim().length > maxLength

    return (
      <div className="editor-box">
        <div className="editor-toolbar">
          <div ref={containerRef} className="editor-controls" />
          <div className="editor-toolbar-box">
            {variant != 'update' && (
              <Hint label="Attach"> 
                <Button disabled={disabled} size="iconSm">
                  <SvgIcon className="editor-svg-hw" iconId="plus-icon" />
                </Button>
              </Hint>
            )}
            <Hint label="Toggle Formatting">
              <Button disabled={disabled} size="iconSm" onClick={toggleEditor}>
                <SvgIcon className="editor-svg-hw" iconId="subsup-text" />
              </Button>
            </Hint>
            <Hint label="Mention">
              <Button disabled={disabled} size="iconSm">
                <SvgIcon className="editor-svg-hw" iconId="at-the-rate" />
              </Button>
            </Hint>
            <EmojiWrapper reactionPicker={false} hint="Emoji" onEmojiSelect={onEmojiSelect} id="emoji-button">
              <Hint label="Emoji">
                <Button disabled={disabled} size="iconSm">
                  <SvgIcon className="editor-svg-hw" iconId="smile-page" />
                </Button>
              </Hint>
            </EmojiWrapper>
            {variant != 'update' && (
              <Hint label="Record Video">
                <Button disabled={disabled} size="iconSm">
                  <SvgIcon className="editor-svg-hw" iconId="team-screen" />
                </Button>
              </Hint>
            )}
            {variant != 'update' && (
              <Hint label="Record Audio">
                <Button disabled={disabled} size="iconSm" onClick={() => { }} title="Attach file">
                  <SvgIcon className="editor-svg-hw" iconId="mic-team" />
                </Button> 
              </Hint>
            )}

            {variant === 'update' ? (
              <div className="ml-auto flex items-center gap-x-2">
                <Button outline className='me-2 ms-2' size="sm" onClick={onCancel} disabled={disabled}>
                  Cancel
                </Button>
                <Button outline
                  disabled={disabled || isEmpty || isOverLimit || isSubmitting}
                  onClick={submitMessage}
                  size="sm"
                  className=""> 
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </div>
            ) : (
              ''
              // <Button
              //   disabled={disabled || isEmpty || isOverLimit || isSubmitting}
              //   onClick={submitMessage}
              //   size="iconSm"
              //   className="ml-auto"
              //   title="Send message (Enter)"
              // >
              //   {isSubmitting ? <div className="" /> : <SvgIcon className="editor-svg-hw" iconId="text-color" />}
              // </Button>
            )}
          </div>
        </div>
      </div>
    )
  },
)

Editor.displayName = 'Editor'

export default Editor
