import React, { useEffect, useRef, useState } from 'react'
import { Popover, PopoverBody, Tooltip } from 'reactstrap'
import { EmojiWrapperProps } from '../../../../types'

interface EmojiMartPicker {
  el: HTMLElement
  [key: string]: any
}

const EmojiWrapper: React.FC<
  EmojiWrapperProps & {
    onPickerStateChange?: (isOpen: boolean) => void
  }
> = ({ children, hint, onEmojiSelect, id, reactionPicker, onPickerStateChange }) => {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [pickerReady, setPickerReady] = useState(false)
  const pickerContainerRef = useRef<HTMLDivElement>(null)
  const pickerInstanceRef = useRef<EmojiMartPicker | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  const togglePopover = () => {
    const newState = !popoverOpen
    setPopoverOpen(newState)

    // Notify parent component about picker state change
    if (onPickerStateChange) {
      onPickerStateChange(newState)
    }

    if (!isLoaded) {
      setIsLoaded(true)
    }
  }

  const toggleTooltip = () => setTooltipOpen((prev) => !prev)

  const handleEmojiSelect = (emoji: any) => {
    const emojiData = {
      emoji: emoji.native,
      unified: emoji.unified,
      names: emoji.names || [emoji.name],
      originalUnified: emoji.unified,
      ...emoji,
    }

    onEmojiSelect(emojiData)
    setPopoverOpen(false)

    // Notify parent that picker is closed
    if (onPickerStateChange) {
      onPickerStateChange(false)
    }
  }

  // Initialize emoji picker when popover opens
  useEffect(() => {
    const initializePicker = async () => {
      if (popoverOpen && pickerContainerRef.current && !pickerInstanceRef.current) {
        try {
          // Dynamically import emoji-mart
          const { Picker } = await import('emoji-mart')

          // Create a wrapper div that we can safely manage
          const wrapperDiv = document.createElement('div')
          wrapperDiv.style.cssText = 'width: 100%; height: 100%;'

          // Create picker instance
          const picker = new Picker({
            data: async () => {
              const response = await fetch('https://cdn.jsdelivr.net/npm/@emoji-mart/data')
              return response.json()
            },
            onEmojiSelect: handleEmojiSelect,
            theme: 'light',
            previewPosition: 'none',
            searchPosition: 'sticky',
            navPosition: 'bottom',
            perLine: 9,
            maxFrequentRows: 2,
            set: 'native',
          }) as unknown as EmojiMartPicker

          // Append picker to wrapper
          if (picker.el) {
            wrapperDiv.appendChild(picker.el)
          } else {
            // If picker is already a DOM element (fallback)
            wrapperDiv.appendChild(picker as unknown as Node)
          }

          // Mount wrapper to container
          if (pickerContainerRef.current) {
            pickerContainerRef.current.appendChild(wrapperDiv)
            pickerInstanceRef.current = picker

            // Store cleanup function
            cleanupRef.current = () => {
              try {
                if (pickerContainerRef.current && wrapperDiv.parentNode === pickerContainerRef.current) {
                  pickerContainerRef.current.removeChild(wrapperDiv)
                }
              } catch (error) {
                // Ignore cleanup errors
                console.warn('Cleanup warning:', error)
              }
            }

            setPickerReady(true)
          }
        } catch (error) {
          console.error('Failed to load emoji picker:', error)
          setPickerReady(true) // Show error state
        }
      }
    }

    if (popoverOpen && !pickerReady) {
      initializePicker()
    }
  }, [popoverOpen, pickerReady])

  // Cleanup when popover closes
  useEffect(() => {
    if (!popoverOpen && pickerInstanceRef.current) {
      // Use the stored cleanup function
      if (cleanupRef.current) {
        cleanupRef.current()
        cleanupRef.current = null
      }

      pickerInstanceRef.current = null
      setPickerReady(false)
    }
  }, [popoverOpen])

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!popoverOpen || !event.target) return

      const target = event.target as Node
      const buttonElement = document.getElementById(id)
      const popoverElement =
        document.querySelector(`[aria-describedby*="${id}"], [id*="popover-${id}"]`) ||
        document.querySelector('.popover') ||
        pickerContainerRef.current?.closest('.popover')

      // Don't close if clicking on the trigger button
      if (buttonElement && buttonElement.contains(target)) {
        return
      }

      // Don't close if clicking inside the popover/picker
      if (popoverElement && popoverElement.contains(target)) {
        return
      }

      // Don't close if clicking inside the picker container
      if (pickerContainerRef.current && pickerContainerRef.current.contains(target)) {
        return
      }

      // Close the popover if clicking outside
      setPopoverOpen(false)

      // Notify parent that picker is closed
      if (onPickerStateChange) {
        onPickerStateChange(false)
      }
    }

    if (popoverOpen) {
      // Use capture phase to ensure we get the event before other handlers
      document.addEventListener('mousedown', handleClickOutside, true)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true)
    }
  }, [popoverOpen, id, onPickerStateChange])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current()
      }

      // Notify parent that picker is closed on unmount
      if (onPickerStateChange) {
        onPickerStateChange(false)
      }
    }
  }, [onPickerStateChange])

  return (
    <>
      <div id={id} onClick={togglePopover} style={{ display: 'inline-block', cursor: 'pointer' }}>
        {children}
      </div>

      <Tooltip
        placement="top"
        isOpen={tooltipOpen && !popoverOpen}
        target={id}
        toggle={toggleTooltip}
        delay={{ show: 500, hide: 50 }}
      >
        {hint}
      </Tooltip>

      <Popover
        className={`${reactionPicker ? 'custom-emoji-warraper' : ''}`}
        placement="top"
        isOpen={popoverOpen}
        target={id}
        toggle={togglePopover}
        trigger="legacy"
      >
        <PopoverBody style={{ padding: 0 }}>
          <div
            ref={pickerContainerRef}
            style={{
              width: '352px',
              height: '435px',
              minHeight: '200px',
              position: 'relative',
            }}
          >
            {popoverOpen && !pickerReady && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  color: '#666',
                  backgroundColor: 'white',
                  zIndex: 1,
                }}
              >
                Loading emojis...
              </div>
            )}
          </div>
        </PopoverBody>
      </Popover>
    </>
  )
}

export default EmojiWrapper
