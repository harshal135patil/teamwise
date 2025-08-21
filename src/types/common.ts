export type ID = string | number

export interface Status {
  status: string
  user_id?: string
  [key: string]: any // Allow for additional properties if needed
}

export interface Section {
  label: string
  [key: string]: any // Allow for additional properties if needed
}

export interface Reaction {
  emoji: string
  count: number
  users: Array<{ id: string; name: string; email?: string; avatar?: string | null }> // Now full objects
}


export interface Message {
  id: string | number
  sender_id: string
  content: string
  created_at: string
  parent_id?: string // Optional, for reply messages
  statuses?: Status[]
  edited?: boolean // Optional, based on usage
  reactions?: Reaction[]
  [key: string]: any // Allow additional properties
  
}

export interface ReplyMessage {
  id: string
  content: string
  sender: {
    id: string
    name: string
    email: string
  }
}

export interface ChatAreaProps {
  //   message: Message;
  onReply: (message: Message) => void
  onEdit: (message: Message | null) => void
  replyingTo?: ReplyMessage | null
}