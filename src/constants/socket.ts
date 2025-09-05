export const SOCKET = {
  Events: {
    Channel_Updates: 'channel-updates',
  },
  Type: {
    Removal: 'removal',
  },
  Listeners: {
    Bulk_Status_Update: 'bulk-user-status-update',
    User_Status_Update: 'user-status-update',
    Receive_Message: 'receive-message',
    Channel_Added: 'channel-added',
    Channel_Deleted: 'channel-deleted',
    New_Channel: 'new-channel',
    Members_Added: 'members-added',
    Message_Status_Updated: 'message-status-updated',
    Message_Deleted: 'message-deleted',
    Message_Pin:'message-pin',
    Message_Updated:'message-updated',
    Message_Reaction_Updated: 'message-reaction-updated'
  },
  Emitters: {
    Message_Delivered: 'message-delivered',
    Message_Seen: 'message-seen',
    Typing: 'typing',
    Join_Room: 'join-room',
    Send_Message: 'send-message',
    Channel_Created: 'channel-created',
    Set_Online: 'set-online',
    Set_Away: 'set-away',
    Add_Reaction: 'add-reaction',
    Remove_Reaction: 'remove-reaction',
  },
}
