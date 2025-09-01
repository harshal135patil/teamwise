import Quill, { Delta, QuillOptions } from 'quill'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { Button } from 'reactstrap'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { EditorProps, EditorRef } from '../../../../types'
import EmojiWrapper from './EmojiWrapper'
import { CHAT_CONSTANTS } from '../../../../constants'
import { useAppSelector } from '../../../../store/hooks'
import { queries } from '../../../../api'
import { Mention, MentionBlot } from 'quill-mention'

Quill.register({ 'blots/mention': MentionBlot, 'modules/mention': Mention })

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

interface MentionUser {
  id: string
  value: string
  name?: string
  email?: string
  avatar?: string
  special?: boolean
  className?: string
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
      maxLength = CHAT_CONSTANTS.MESSAGE_MAX_LENGTH,
      draftKey,
      enableDraft = true,
      draftSaveDelay = CHAT_CONSTANTS.MESSAGE_MAX_LENGTH,
      onMaxLengthExceeded,
    },
    ref,
  ) => {
    const [, setEditorVisible] = useState(false)
    const [text, setText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [, setHasDraft] = useState(false)
    const [isOverLimit, setIsOverLimit] = useState(false)
    const submitRef = useRef(onSubmit)
    const placeholderRef = useRef(placeholder)
    const quillRef = useRef<Quill | null>(null)
    const defaultValueRef = useRef(defaultValue)
    const containerRef = useRef<HTMLDivElement>(null)
    const draftSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Get channel data for mentions and current user
    const { selectedChat } = useAppSelector((store) => store.chat)
    const { data: channelData } = queries.useGetChannelById(
      { id: selectedChat?.id },
      { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
    )
    const { user } = useAppSelector((store) => store.auth)
    const getMentionUsers = useCallback((): MentionUser[] => {
      if (selectedChat?.type === 'channel' && channelData?.channel?.members) {
        const members = channelData.channel.members
          .filter((member: any) => member.user_id !== user?.id)
          .map((member: any) => ({
            id: String(member.user_id),
            value: member.User.name,
            name: member.User.name,
            email: member.User.email,
            avatar: member.User.avatar || null,
          }))

        // Add special mentions with proper styling
        return [
          {
            id: 'all',
            value: 'all',
            name: 'Notify everyone',
            special: true,
            className: 'mention-special',
          },
          ...members,
        ]
      }
      return []
    }, [selectedChat, channelData, user?.id])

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
          setIsOverLimit(false)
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
      // Add method to insert mention programmatically
      insertMention: () => {
        if (quillRef.current) {
          const selection = quillRef.current.getSelection(true)
          const index = selection ? selection.index : quillRef.current.getLength()
          quillRef.current.insertText(index, '@', 'user')
          quillRef.current.setSelection(index + 1)
        }
      },
    }))

    // Handle mention click from toolbar
    const handleMentionClick = () => {
      if (quillRef.current) {
        const selection = quillRef.current.getSelection(true)
        const index = selection ? selection.index : quillRef.current.getLength()
        quillRef.current.focus()
        quillRef.current.insertText(index, '@', 'user')
        quillRef.current.setSelection(index + 1)
      }
    }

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
      const quill = quillRef.current
      if (quill) {
        const selection = quill.getSelection(true)
        const index = selection ? selection.index : quill.getLength()
        const emojiChar = emojiData.emoji || emojiData.unified || emojiData.native

        if (emojiChar) {
          // Focus the editor first
          quill.focus()
          quill.insertText(index, emojiChar, 'user')
          quill.setSelection(index + emojiChar.length)

          if (enableDraft) {
            debouncedSaveDraft()
          }

          if (onChange) {
            onChange()
          }
        }
      }
    }

    const submitMessage = async () => {
      if (!quillRef.current || isSubmitting) return

      const deltaContent = quillRef.current.getContents()
      const textContent = quillRef.current.getText().trim()

      const hasRealContent = deltaContent.ops?.some((op: any) => {
        if (typeof op.insert === 'string') {
          return op.insert.trim().length > 0
        }
        if (typeof op.insert === 'object') {
          return op.insert.mention || op.insert.image || op.insert.video
        } 
        return false
      })

      if (!hasRealContent) {
        return
      }

      if (maxLength && textContent.length > maxLength) {
        if (onMaxLengthExceeded) {
          onMaxLengthExceeded(textContent.length, maxLength)
        }
        return
      }

      setIsSubmitting(true)
      try {
        const body = JSON.stringify(deltaContent)
        await submitRef.current({
          image: null,
          body,
        })

        quillRef.current.setContents([])
        setText('')
        setIsOverLimit(false)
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

    useEffect(() => {
      if (draftKey && enableDraft) {
        const hasSavedDraft = DraftManager.hasDraft(draftKey)
        setHasDraft(hasSavedDraft)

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

      const customToolbarOptions = [['bold', 'italic', 'underline', { color: [] }, { background: [] }, 'clean']]
      const mentionUsers = getMentionUsers()

      const options: QuillOptions = {
        theme: 'snow',
        placeholder: placeholderRef.current,
        modules: {
          toolbar: customToolbarOptions,
          mention: {
            allowedChars: /^[A-Za-z\sÅÄÖåäö]*$/,
            mentionDenotationChars: ['@'],
            source: function (
              searchTerm: string,
              renderList: (matches: MentionUser[], searchTerm: string) => void,
            ) {
              let matches = mentionUsers.filter((user) => user.value.toLowerCase().includes(searchTerm.toLowerCase()))
              if (!searchTerm) {
                matches = mentionUsers
              }
              renderList(matches, searchTerm)
            },
            renderItem: function (item: MentionUser) {
              return item.special ? item.value : item.name
            },
            onSelect: function (item: MentionUser, insertItem: (item: MentionUser) => void) {
              if (user?.id && item.id === user.id) {
                return
              }
              insertItem(item)
              if (onChange) {
                onChange()
              }
              if (enableDraft) {
                debouncedSaveDraft()
              }
            },
          },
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

        // Check if over limit and update state
        const isCurrentlyOverLimit = maxLength ? currentText.trim().length > maxLength : false
        setIsOverLimit(isCurrentlyOverLimit)

        if (source === 'user' && onChange) {
          onChange()
        }

        // Save draft on user input (debounced)
        if (source === 'user' && enableDraft) {
          debouncedSaveDraft()
        }
      })

      // Handle paste events
      quill.on('text-change', (_delta, _oldDelta, source) => {
        if (source === 'user') {
          const currentText = quill.getText()
          const isCurrentlyOverLimit = maxLength ? currentText.trim().length > maxLength : false
          setIsOverLimit(isCurrentlyOverLimit)
        }
      })

      return () => {
        quill.off(Quill.events.TEXT_CHANGE)
        container.innerHTML = ''
        quillRef.current = null
        if (innerRef) {
          innerRef.current = null
        }

        if (draftSaveTimeoutRef.current) {
          clearTimeout(draftSaveTimeoutRef.current)
        }
      }
    }, [maxLength, enableDraft, debouncedSaveDraft, getMentionUsers, user?.id])

    const isEmpty = text.replace(/<(.|\n)*?>/g, '').trim().length === 0

    return (
      <div className="editor-box">
        <div className="editor-toolbar">
          <div ref={containerRef} className="editor-controls" />
          <div className='common-flex flex-between editor-toolbar-wrapper'>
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
                <Button disabled={disabled} size="iconSm" onClick={handleMentionClick}>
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
              {/* {variant != 'update' && (
              <Hint label="Record Video">
                <Button disabled={disabled} size="iconSm">
                  <SvgIcon className="editor-svg-hw" iconId="team-screen" />
                </Button>
              </Hint>
            )} */}
              {variant != 'update' && (
                <Hint label="Record Audio">
                  <Button disabled={disabled} size="iconSm" onClick={() => { }} title="Attach file">
                    <SvgIcon className="editor-svg-hw" iconId="mic-team" />
                  </Button>
                </Hint>
              )}

              {/* {variant === 'update' ? (
              <div className="ml-auto flex items-center gap-x-2">
                <Button outline className="me-2 ms-2" size="sm" onClick={onCancel} disabled={disabled}>
                  Cancel
                </Button>
                <Button
                  outline
                  disabled={disabled || isEmpty || isOverLimit || isSubmitting}
                  onClick={submitMessage}
                  size="sm"
                  className=""
                >
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </div>
            ) : (
              <Button
                disabled={disabled || isEmpty || isOverLimit || isSubmitting}
                onClick={submitMessage}
                size="iconSm"
                className="ml-auto"
                title="Send message (Enter)"
              >
                {isSubmitting ? (
                  <div className="spinner" style={{ width: '16px', height: '16px' }} />
                ) : (
                  <SvgIcon className="common-svg-hw" iconId="send-icon" />
                )}
              </Button>
            )} */}
              {/* Character count indicator */}
              {maxLength && (
                <div>
                  <span className='text-red-500'>
                    {isOverLimit && 'Message too long'}
                  </span>
                </div>
              )}
            </div>
            <div className='editor-toolbar-send'>
              {variant === 'update' ? (
                <div className="ml-auto flex items-center gap-x-2">
                  <Button  className='me-2 ms-2 btn-bg-light' size="sm" onClick={onCancel} disabled={disabled}>
                    Cancel 
                  </Button> 
                  <Button
                  className='btn-bg-secondary'
                    disabled={disabled || isEmpty || isOverLimit || isSubmitting}
                    onClick={submitMessage}
                    size="sm">
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              ) : (
                <Button
                  disabled={disabled || isEmpty || isOverLimit || isSubmitting}
                  onClick={submitMessage}
                  size="iconSm"
                  className="ml-auto"
                  title="Send message (Enter)"
                >
                  {isSubmitting ? (
                    <div className="spinner" style={{ width: '16px', height: '16px' }} />
                  ) : (
                    <SvgIcon className="common-svg-hw" iconId="send-icon" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  },
)

Editor.displayName = 'Editor'

export default Editor
