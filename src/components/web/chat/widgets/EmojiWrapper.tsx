import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Popover, PopoverBody, Tooltip } from 'reactstrap'
import { EmojiWrapperProps } from '../../../../types'
const EmojiPicker = lazy(() => import('emoji-picker-react'))

const EmojiWrapper: React.FC<EmojiWrapperProps> = ({ children, hint, onEmojiSelect, id, reactionPicker }) => {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const pickerRef = useRef<any>(null)

  const togglePopover = () => {
    setPopoverOpen((prev) => !prev)
    // Preload the emoji picker when first opened
    if (!isLoaded) {
      setIsLoaded(true)
    }
  }

  const toggleTooltip = () => setTooltipOpen((prev) => !prev)

  const handleEmojiClick = (emojiData: any) => {
    // Pass the emoji data to parent
    onEmojiSelect(emojiData)
    // Close the popover immediately after selection
    setPopoverOpen(false) 
  }
  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverOpen && pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        const popoverElement = document.querySelector(`[id*="${id}"]`)
        const buttonElement = document.getElementById(id)

        if (
          popoverElement &&
          !popoverElement.contains(event.target as Node) &&
          buttonElement &&
          !buttonElement.contains(event.target as Node)
        ) { 
          setPopoverOpen(false)
        }
      }
    }

    if (popoverOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [popoverOpen, id])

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

      <Popover className={`${ reactionPicker?'custom-emoji-warraper':''}`}  placement="top" isOpen={popoverOpen} target={id} toggle={togglePopover} trigger="legacy">
        <PopoverBody style={{ padding: 0 }}>
          <div ref={pickerRef}>
            {popoverOpen && (
              <Suspense
                fallback={
                  <div 
                    style={{ 
                      width: '350px',
                      height: '200px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: '14px',
                      color: '#666',
                    }}
                  >
                    Loading emojis...
                  </div>
                }
              >
                <EmojiPicker
                  onEmojiClick={handleEmojiClick}
                  lazyLoadEmojis={true}
                  previewConfig={{
                    showPreview: false,
                  }}
                  searchDisabled={false}
                  skinTonesDisabled={false}
                  width={350}
                  height={400}
                  reactionsDefaultOpen={reactionPicker}
                /> 
              </Suspense>
            )}
          </div>
        </PopoverBody>
      </Popover>
    </>
  )
}

export default EmojiWrapper
