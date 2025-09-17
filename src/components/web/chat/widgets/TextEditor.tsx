import Quill, { Delta, QuillOptions } from 'quill'
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Button } from 'reactstrap'
import { SvgIcon } from '../../../../shared/icons'
import { Hint } from '../../../../shared/tooltip'
import { EditorProps, EditorRef } from '../../../../types'
import EmojiWrapper from './EmojiWrapper'
import { CHAT_CONSTANTS, DM } from '../../../../constants'
import { useAppSelector } from '../../../../store/hooks'
import { queries } from '../../../../api'
import { Mention, MentionBlot } from 'quill-mention'
import FilePreview from '../chat-area/FilePreview'
import FileUploadDropdown from '../chat-area/FileUploadDropdown'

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
    const [, setEditorVisible] = useState(true)
    const [text, setText] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [, setHasDraft] = useState(false)
    const [isOverLimit, setIsOverLimit] = useState(false)
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const submitRef = useRef(onSubmit)
    const placeholderRef = useRef(placeholder)
    const quillRef = useRef<Quill | null>(null)
    const defaultValueRef = useRef(defaultValue)
    const containerRef = useRef<HTMLDivElement>(null)
    const draftSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
    const [isRecording, setIsRecording] = useState(false)
    const [, setAudioBlob] = useState<Blob | null>(null)
    const [recordingTime, setRecordingTime] = useState(0) // Time in seconds
    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const audioChunksRef = useRef<Blob[]>([])
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    // Get channel data for mentions and current user
    const { selectedChat } = useAppSelector((store) => store.chat)
    const { data: channelData } = queries.useGetChannelById(
      { id: selectedChat?.id },
      { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
    )
    const { user } = useAppSelector((store) => store.auth)

    const startRecording = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        mediaRecorderRef.current = new MediaRecorder(stream)
        audioChunksRef.current = []

        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data)
          }
        }

        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' })
          const audioFile = new File([audioBlob], `recording-${Date.now()}.mp3`, { type: 'audio/mp3' })
          setAudioBlob(audioBlob)
          setSelectedFiles((prevFiles) => [...prevFiles, audioFile])
          stream.getTracks().forEach((track) => track.stop())
          if (timerRef.current) {
            clearInterval(timerRef.current)
            setRecordingTime(0)
          }
        }

        mediaRecorderRef.current.start()
        setIsRecording(true)

        // Start timer
        timerRef.current = setInterval(() => {
          setRecordingTime((prevTime) => prevTime + 1)
        }, 1000)
      } catch (error) {
        console.error('Error starting recording:', error)
      }
    }

    // Stop audio recording
    const stopRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop()
        setIsRecording(false)
        if (timerRef.current) {
          clearInterval(timerRef.current)
          setRecordingTime(0)
        }
      }
    }

    const handleRecordClick = () => {
      if (!isRecording) {
        startRecording()
      } else if (isRecording) {
        stopRecording()
      }
    }

    const formatTime = (seconds: number) => {
      const minutes = Math.floor(seconds / 60)
      const secs = seconds % 60
      return `${minutes}:${secs < 10 ? '0' : ''}${secs}`
    }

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

    // Add file handling functions
    const handleFilesSelected = (files: File[]) => {
      setSelectedFiles((prevFiles) => [...prevFiles, ...files])
    }

    const handleRemoveFile = (index: number) => {
      setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index))
    }

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      clearContent: () => {
        if (quillRef.current) {
          quillRef.current.setContents([])
          setText('')
          setIsOverLimit(false)
          setSelectedFiles([])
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
      insertMention: () => {
        if (quillRef.current) {
          const selection = quillRef.current.getSelection(true)
          const index = selection ? selection.index : quillRef.current.getLength()
          quillRef.current.insertText(index, '@', 'user')
          quillRef.current.setSelection(index + 1)
        }
      },
      setDragDropFiles: (files: File[]) => {
        setSelectedFiles((prevFiles) => [...prevFiles, ...files])
      },
    }))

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

    const formatUrlsInEditor = useCallback((quill: Quill) => {
      const text = quill.getText()
      const urlRegex = /(https?:\/\/[^\s<>"]+)/gi
      let match

      while ((match = urlRegex.exec(text)) !== null) {
        const url = match[0]
        const index = match.index

        // Check if this text range is already formatted as a link
        const format = quill.getFormat(index, url.length)
        if (!format.link) {
          // Store current selection
          const selection = quill.getSelection()

          // Apply link formatting
          quill.formatText(index, url.length, 'link', url)

          // Restore selection if it existed
          if (selection) {
            quill.setSelection(selection)
          }
        }
      }
    }, [])

    // Enhanced submit function with length validation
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

      const hasFiles = selectedFiles.length > 0

      // Allow submit if either content or files exist
      if (!hasRealContent && !hasFiles) {
        return
      }

      // Check if content exceeds max length and show toast
      if (maxLength && textContent.length > maxLength) {
        if (onMaxLengthExceeded) {
          onMaxLengthExceeded(textContent.length, maxLength)
        }
        return
      }

      setIsSubmitting(true)
      try {
        const body = hasRealContent ? JSON.stringify(deltaContent) : ''

        await submitRef.current({
          body,
          files: hasFiles ? selectedFiles : undefined,
        })

        quillRef.current.setContents([])
        setText('')
        setIsOverLimit(false)
        setSelectedFiles([]) // Clear files after successful submit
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
            source: function (searchTerm: string, renderList: (matches: MentionUser[], searchTerm: string) => void) {
              const quill = quillRef.current
              if (!quill) return

              const selection = quill.getSelection()
              if (!selection) return

              const index = selection.index
              const fullText = quill.getText(0, index) // Get text before cursor

              // Find the last '@' before cursor
              const lastAtIndex = fullText.lastIndexOf('@')

              if (lastAtIndex === -1) {
                renderList([], searchTerm)
                return
              }

              // Check that @ is at start or preceded by space
              const charBefore = lastAtIndex > 0 ? fullText[lastAtIndex - 1] : null
              if (charBefore && charBefore !== ' ') {
                renderList([], searchTerm)
                return
              }

              // Count consecutive '@' before the cursor
              let atCount = 0
              for (let i = lastAtIndex; i >= 0; i--) {
                if (fullText[i] === '@') {
                  atCount++
                } else {
                  break
                }
              }
              if (atCount !== 1) {
                renderList([], searchTerm)
                return
              }

              // Check if there's a space immediately after @
              const textAfterAt = fullText.substring(lastAtIndex + 1)
              if (textAfterAt.startsWith(' ')) {
                renderList([], searchTerm)
                return
              }

              // Passed all checks → show mentions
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
       clipboard: {
            matchers: [
              ['p', (node: HTMLElement) => {
                if (node.tagName === 'PRE' || node.tagName === 'CODE') {
                  // Handle preformatted or code content, strip inline styles
                  const text = node.textContent || ''
                  const lines = text.split('\n').map((line) => ({ insert: line + '\n' }))
                  return new Delta(lines)
                } else if (node.tagName === 'P') {
                  // Handle paragraphs, strip inline styles
                  const text = node.textContent || ''
                  return new Delta().insert(text + '\n')
                }
                // Fallback: preserve text with line breaks, strip styles
                const text = node.textContent || ''
                const lines = text.split('\n').map((line) => ({ insert: line + '\n' }))
                return new Delta(lines)
              }],
              ['*', (node: HTMLElement) => {
                // Strip all inline styles and attributes except allowed formats
                const allowedFormats = ['bold', 'italic', 'underline', 'strike', 'color', 'background', 'link', 'mention']
                const text = node.textContent || ''
                const lines = text.split('\n').map((line) => ({ insert: line + '\n' }))
                const ops = lines.map((op:any) => {
                  if (op?.attributes) {
                    const filteredAttributes: { [key: string]: any } = {}
                    for (const key of allowedFormats) {
                      if (op?.attributes[key]) {
                        filteredAttributes[key] = op.attributes[key]
                      }
                    }
                    return { ...op, attributes: filteredAttributes }
                  }
                  return op
                })
                return new Delta(ops)
              }],
            ],
          },
          keyboard: {
            bindings: {
              enter: {
                key: 'Enter',
                handler: () => {
                  if (!quillRef.current) return false

                  const deltaContent = quillRef.current.getContents()
                  const hasFiles = selectedFiles.length > 0

                  const hasRealContent = deltaContent.ops?.some((op: any) => {
                    if (typeof op.insert === 'string') {
                      return op.insert.trim().length > 0
                    }
                    if (typeof op.insert === 'object') {
                      return op.insert.mention || op.insert.image || op.insert.video || op.insert.embed
                    }
                    return false
                  })

                  if (hasRealContent || hasFiles) {
                    submitMessage()
                  }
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
        formats: ['bold', 'italic', 'underline', 'strike', 'color', 'background', 'link', 'mention'],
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

        if (source === 'user') {
          setTimeout(() => {
            formatUrlsInEditor(quill)
          }, 0)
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
    }, [maxLength, enableDraft, debouncedSaveDraft, getMentionUsers, user?.id, selectedFiles])

    const isEmpty = useMemo(() => {
      if (!quillRef.current) return true

      const deltaContent = quillRef.current.getContents()

      // Check if there's any meaningful content (text or mentions/embeds)
      const hasContent = deltaContent.ops?.some((op: any) => {
        if (typeof op.insert === 'string') {
          return op.insert.trim().length > 0
        }
        if (typeof op.insert === 'object') {
          return op.insert.mention || op.insert.image || op.insert.video || op.insert.embed
        }
        return false
      })

      return !hasContent
    }, [text])

    return (
      <div className="editor-box">
        <div className="editor-toolbar">
          <FilePreview files={selectedFiles} onRemoveFile={handleRemoveFile} />
          <div ref={containerRef} className="editor-controls" />
          <div className="common-flex flex-between editor-toolbar-wrapper">
            <div className="editor-toolbar-box">
              {variant != 'update' && <FileUploadDropdown onFilesSelected={handleFilesSelected} disabled={disabled} />}
              <Hint label="Toggle Formatting">
                <Button disabled={disabled} size="iconSm" onClick={toggleEditor}>
                  <SvgIcon className="editor-svg-hw" iconId="subsup-text" />
                </Button>
              </Hint>
              {selectedChat.type != DM && (
                <Hint label="Mention">
                  <Button disabled={disabled} size="iconSm" onClick={handleMentionClick}>
                    <SvgIcon className="editor-svg-hw" iconId="at-the-rate" />
                  </Button>
                </Hint>
              )}
              <EmojiWrapper reactionPicker={false} hint="Emoji" onEmojiSelect={onEmojiSelect} id="emoji-button">
                <Hint label="Emoji">
                  <Button disabled={disabled} size="iconSm">
                    <SvgIcon className="editor-svg-hw" iconId="smile-page" />
                  </Button>
                </Hint>
              </EmojiWrapper>
              {variant !== 'update' && (
                <Hint label={isRecording ? 'Stop Recording' : 'Record Audio'}>
                  <Button disabled={disabled} size="iconSm" onClick={handleRecordClick}>
                    <SvgIcon className="editor-svg-hw" iconId={isRecording ? 'mic-off' : 'mic'} />
                  </Button>
                </Hint>
              )}
              {isRecording && <span className="recording-time">{formatTime(recordingTime)}</span>}
              {/* Character count indicator */}
              {maxLength && (
                <div>
                  <span className="text-red-500">{isOverLimit && 'Message too long'}</span>
                </div>
              )}
            </div>
            <div className="editor-toolbar-send">
              {variant === 'update' ? (
                <div className="ml-auto flex items-center gap-x-2">
                  <Button className="me-2 ms-2 btn-bg-light" size="sm" onClick={onCancel} disabled={disabled}>
                    Cancel
                  </Button>
                  <Button
                    className="btn-bg-secondary"
                    disabled={disabled || (isEmpty && selectedFiles.length === 0) || isOverLimit || isSubmitting}
                    onClick={submitMessage}
                    size="sm"
                  >
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              ) : (
                <Button
                  disabled={disabled || (isEmpty && selectedFiles.length === 0) || isOverLimit || isSubmitting}
                  onClick={submitMessage}
                  size="iconSm"
                  className="ml-auto"
                  title="Send message (Enter)"
                >
                  {isSubmitting ? (
                    <div className="spinner" />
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
