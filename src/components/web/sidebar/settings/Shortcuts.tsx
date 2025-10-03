import { useState } from 'react'
import { SvgIcon } from '../../../../shared/icons'
import { SimpleModal } from '../../../../shared/modal'

const Shortcuts = () => {
  const [open, setOpen] = useState(false)

  const shortcuts = [
    { keys: 'Ctrl + K', label: 'New Chat' },
    { keys: 'Ctrl + D', label: 'Recent Chats, Contacts and Directory' },
    { keys: 'Ctrl + e', label: 'Focus On Message Editor' },
    { keys: 'Ctrl + f', label: 'Search In Chat Messages' },
    { keys: 'Ctrl + Shift + F', label: 'Global Message Search' },
    // { keys: 'Alt + ↓', label: 'Cycle through open chat tabs (downward)' },
    // { keys: 'Ctrl + D', label: 'Recent Chats and Directory' },
    // { keys: 'Ctrl + .', label: 'Toggle Right Sidebar' },
    // { keys: 'Esc', label: 'Close current chat tab' },
    // { keys: 'Shift + Esc', label: 'Reopen last closed chat tab' },
    // { keys: 'Ctrl + E', label: 'Move focus to message editor' },
    // { keys: 'Ctrl + /', label: 'Show this list' },
  ]

  return (
    <>
      <li className="chat-item" onClick={() => setOpen(true)}>
        <SvgIcon className="common-svg-hw shortcut" iconId="shortcuts" />
        Shortcuts
      </li>

      <SimpleModal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Keyboard Shortcuts"
        size="md"
        bodyClassName="p-3"
      >
        <ul className="shortcuts-list">
          {shortcuts.map((item, idx) => (
            <li key={idx}>
              <span className="fw-semibold text-nowrap">{item.keys}</span>
              <span>-</span>
              <span className="text-muted flex-grow-1">{item.label}</span>
            </li>
          ))}
        </ul>
      </SimpleModal>
    </>
  )
}

export default Shortcuts
