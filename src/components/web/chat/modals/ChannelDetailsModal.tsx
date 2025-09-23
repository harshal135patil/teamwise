import { KeyboardEvent as ReactKeyboardEvent, useEffect, useMemo, useState } from 'react'
import {
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane,
  UncontrolledDropdown,
} from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { ChannelRole, RoleType, SOCKET } from '../../../../constants'
import { socket } from '../../../../services/socket-setup'
import { SvgIcon } from '../../../../shared/icons'
import { ConfirmModal, SimpleModal } from '../../../../shared/modal'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import {
  dismissChannelAdmin,
  makeChannelAdmin,
  removeChannelMember,
  setCurrentChannel,
  setCurrentUserRoleInChannel,
} from '../../../../store/slices/channelSlice'
import { removeChannelFromChats, selectChat, updateChatName } from '../../../../store/slices/chatSlice'
import { ChannelMember, ChatItem, ExtendedChatItem } from '../../../../types'
import UserItem from '../widgets/UserItem'
import AddChannelMember from './AddChannelMember'

const ChannelDetailsModal = ({ detailsModal, setDetailModal, addMembersModal, setAddMembersModal }: any) => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const { currentChannel, currentUserRole } = useAppSelector((store) => store.channel)
  const [activeTab, setActiveTab] = useState('1') // Default to "About" tab
  const { user: userData } = useAppSelector((store) => store.auth)
  const { allTeamMembers } = useAppSelector((store) => store.chat)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false)
  const [confirmRemoveMemberOpen, setConfirmRemoveMemberOpen] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<ChatItem | null>(null)
  const [isEditingName, setIsEditingName] = useState(false)
  const [isEditingDescription, setIsEditingDescription] = useState(false)
  const [editedName, setEditedName] = useState('')
  const [editedDescription, setEditedDescription] = useState('')

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === 'channel' && !!selectedChat?.id },
  )
  const { mutate: removeMemberMutate } = mutations.useRemoveMemberFromChannel()
  const { mutate: updateRoleMutate } = mutations.useUpdateChannelMemberRole()
  const { mutate: leaveChannel } = mutations.useLeaveChannel()
  // const { mutate: pinUnpinChat } = mutations.usePinUnpinChat()
  const { mutate: updateChannelMutate } = mutations.useUpdateChannel()
  const { mutate: deleteChannelMutate, isPending: isDeleting } = mutations.useDeleteChannel()
  const { mutate: addMembersToChannelMutate, isPending: isAddingMembers } = mutations.useAddMembersToChannel()
  const dispatch = useAppDispatch()
  const owner = currentChannel?.members.find((member) => currentChannel?.created_by === member.user_id)
  const { user } = useAppSelector((store) => store.auth)

  useEffect(() => {
    if (channelData?.channel) {
      dispatch(setCurrentChannel(channelData?.channel))
      dispatch(setCurrentUserRoleInChannel({ userId: userData.id }))
    }
  }, [channelData, selectedChat, dispatch])

  useEffect(() => {
    if (currentChannel) {
      setEditedName(currentChannel?.name || '')
      setEditedDescription(currentChannel?.description || '')
    }
  }, [currentChannel])

  useEffect(() => {
    if (!selectedChat?.id || selectedChat.type !== 'channel') return

    const handleMemberAddedToChannel = ({
      channelId,
      channel,
    }: {
      channelId: string
      userIds?: string[]
      channel?: any
    }) => {
      if (channelId === selectedChat.id && channel?.members && currentChannel?.id) {
        const updatedChannel = {
          ...currentChannel,
          id: currentChannel.id,
          members: channel.members,
        }

        dispatch(setCurrentChannel(updatedChannel))
      }
    }

    const handleMemberRemovedFromChannel = ({ channelId, userId }: { channelId: string; userId: string }) => {
      if (channelId === selectedChat.id) {
        dispatch(removeChannelMember(userId))
      }
    }

    const handleMemberRoleUpdated = ({
      channelId,
      userId,
      newRole,
    }: {
      channelId: string
      userId: string
      newRole: string
    }) => {
      if (channelId === selectedChat.id) {
        if (newRole === ChannelRole.Admin) {
          dispatch(makeChannelAdmin(userId))
        } else {
          dispatch(dismissChannelAdmin(userId))
        }
      }
    }

    const handleMemberLeftChannel = ({ channelId, userId }: { channelId: string; userId: string }) => {
      if (channelId === selectedChat?.id && userId) {
        dispatch(removeChannelMember(userId))
      }
    }

    // Add a new handler for when the current user leaves a channel
    const handleChannelLeft = ({ channelId, userId }: { channelId: string; userId: string }) => {
      if (userId === userData?.id && channelId === selectedChat?.id) {
        // Close the modal when current user leaves
        setDetailModal(false)
      }
    }

    // Listen to socket events
    socket.on(SOCKET.Listeners.Member_Added_To_Channel, handleMemberAddedToChannel)
    socket.on(SOCKET.Listeners.Member_Removed_From_Channel, handleMemberRemovedFromChannel)
    socket.on(SOCKET.Listeners.Member_Role_Updated, handleMemberRoleUpdated)
    socket.on(SOCKET.Listeners.Member_Left_Channel, handleMemberLeftChannel)
    socket.on(SOCKET.Listeners.Channel_Left, handleChannelLeft)

    // Cleanup
    return () => {
      socket.off(SOCKET.Listeners.Member_Added_To_Channel, handleMemberAddedToChannel)
      socket.off(SOCKET.Listeners.Member_Removed_From_Channel, handleMemberRemovedFromChannel)
      socket.off(SOCKET.Listeners.Member_Role_Updated, handleMemberRoleUpdated)
      socket.off(SOCKET.Listeners.Member_Left_Channel, handleMemberLeftChannel)
      socket.off(SOCKET.Listeners.Channel_Left, handleChannelLeft)
    }
  }, [selectedChat?.id, currentChannel, dispatch])

  const tabItems = useMemo(() => {
    const baseItems = [
      { id: '1', label: 'About' },
      { id: '2', label: 'Members' },
    ]
    if (currentUserRole === ChannelRole.Admin) {
      baseItems.push({ id: '3', label: 'Settings' })
    }

    return baseItems
  }, [currentUserRole])

  useEffect(() => {
    const availableTabIds = tabItems.map((tab) => tab.id)
    if (!availableTabIds.includes(activeTab)) {
      setActiveTab('1')
    }
  }, [tabItems, activeTab])

  const handleSaveName = () => {
    if (
      editedName.trim() &&
      editedName !== currentChannel?.name &&
      selectedChat?.id &&
      currentChannel?.name &&
      currentChannel?.type
    ) {
      updateChannelMutate(
        {
          id: selectedChat.id,
          name: editedName.trim(),
          description: currentChannel.description || '',
          type: currentChannel.type,
        },
        {
          onSuccess: () => {
            const trimmedName = editedName.trim()
            setIsEditingName(false)

            dispatch((dispatch) => {
              dispatch(
                setCurrentChannel({
                  ...currentChannel,
                  name: trimmedName,
                }),
              )

              dispatch(
                updateChatName({
                  id: selectedChat.id,
                  type: selectedChat.type,
                  name: trimmedName,
                }),
              )
            })
          },
          onError: (error) => {
            console.error('Failed to update channel name:', error)
            setEditedName(currentChannel?.name || '')
          },
        },
      )
    } else {
      setIsEditingName(false)
      setEditedName(currentChannel?.name || '')
    }
  }

  const handleSaveDescription = () => {
    if (
      editedDescription !== currentChannel?.description &&
      selectedChat?.id &&
      currentChannel?.name &&
      currentChannel?.type
    ) {
      updateChannelMutate(
        {
          id: selectedChat.id,
          name: currentChannel.name,
          description: editedDescription.trim(),
          type: currentChannel.type,
        },
        {
          onSuccess: () => {
            const trimmedDescription = editedDescription.trim()
            setIsEditingDescription(false)

            if (currentChannel) {
              dispatch(
                setCurrentChannel({
                  ...currentChannel,
                  description: trimmedDescription,
                }),
              )
            }
          },
          onError: (error) => {
            console.error('Failed to update channel description:', error)
            setEditedDescription(currentChannel?.description || '')
          },
        },
      )
    } else {
      setIsEditingDescription(false)
      setEditedDescription(currentChannel?.description || '')
    }
  }

  const handleCancelNameEdit = () => {
    setIsEditingName(false)
    setEditedName(currentChannel?.name || '')
  }

  const handleCancelDescriptionEdit = () => {
    setIsEditingDescription(false)
    setEditedDescription(currentChannel?.description || '')
  }

  const handleNameKeyPress = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveName()
    } else if (e.key === 'Escape') {
      handleCancelNameEdit()
    }
  }

  const handleDescriptionKeyPress = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSaveDescription()
    } else if (e.key === 'Escape') {
      handleCancelDescriptionEdit()
    }
  }

  const isCurrentUserAdmin = currentChannel?.members?.find(
    (member: ChannelMember) => member.user_id === userData?.id && member?.role === ChannelRole.Admin,
  )

  const handleRemoveMember = (user: ChatItem) => {
    setMemberToRemove(user)
    setConfirmRemoveMemberOpen(true)
  }

  const confirmRemoveMember = () => {
    if (!memberToRemove) return

    const isSelfRemoval = memberToRemove?.id === userData?.id

    removeMemberMutate(
      { channel_id: selectedChat?.id, user_id: memberToRemove?.id },
      {
        onSuccess: () => {
          dispatch(removeChannelMember(memberToRemove?.id))

          if (isSelfRemoval) {
            dispatch(removeChannelFromChats({ channelId: selectedChat?.id }))
            dispatch(selectChat(null as unknown as ExtendedChatItem))
          }

          // Emit socket event to notify other users
          socket.emit(SOCKET.Emitters.Member_Removed_From_Channel, {
            channelId: selectedChat?.id,
            userId: memberToRemove?.id,
          })

          setConfirmRemoveMemberOpen(false)
          setMemberToRemove(null)
        },
        onError: (error) => {
          console.error('Failed to remove member:', error)
          setConfirmRemoveMemberOpen(false)
          setMemberToRemove(null)
        },
      },
    )
  }

  const updateChannelMemberRole = (user: ChannelMember) => {
    const isAdmin = user?.role === ChannelRole.Admin
    const newRole = isAdmin ? ChannelRole.Member : ChannelRole.Admin

    updateRoleMutate(
      { channel_id: selectedChat?.id, user_id: user?.user_id, new_role: newRole },
      {
        onSuccess: () => {
          if (isAdmin) {
            dispatch(dismissChannelAdmin(user.user_id))
          } else {
            dispatch(makeChannelAdmin(user.user_id))
          }

          // Emit socket event to notify other users
          socket.emit(SOCKET.Emitters.Member_Role_Updated, {
            channelId: selectedChat?.id,
            userId: user?.user_id,
            newRole: newRole,
          })
        },
      },
    )
  }

  // const handlePinUnpinChat = useCallback(
  //   (e: MouseEvent, chat: ChatItem) => {
  //     e.stopPropagation()
  //     const updatedPinStatus = !chat.pinned
  //     dispatch(
  //       togglePinChat({
  //         id: chat.id,
  //         type: chat.type,
  //         pinned: updatedPinStatus,
  //       }),
  //     )

  //     pinUnpinChat(
  //       {
  //         type: chat.type,
  //         target_id: chat.id,
  //         pin: updatedPinStatus,
  //       },
  //       {
  //         onError: (error) => {
  //           dispatch(
  //             togglePinChat({
  //               id: chat.id,
  //               type: chat.type,
  //               pinned: !updatedPinStatus,
  //             }),
  //           )
  //           console.error('Failed to update pin status:', error)
  //         },
  //       },
  //     )
  //   },
  //   [dispatch, pinUnpinChat],
  // )

  const handleLeaveChannel = () => {
    setConfirmLeaveOpen(true)
  }

  const confirmLeaveChannel = () => {
    leaveChannel(
      { channel_id: selectedChat?.id },
      {
        onSuccess: () => {
          dispatch(removeChannelMember(userData.id))
          dispatch(removeChannelFromChats({ channelId: selectedChat?.id }))
          dispatch(selectChat(null as unknown as ExtendedChatItem))

          // Emit socket event to notify other users
          socket.emit(SOCKET.Emitters.Member_Left_Channel, {
            channelId: selectedChat?.id,
            userId: userData.id,
          })

          setDetailModal(false)
          setConfirmLeaveOpen(false)
        },
      },
    )
  }

  const handleDeleteChannel = () => {
    setConfirmDeleteOpen(true)
  }

  const confirmDelete = () => {
    if (!selectedChat?.id) return

    deleteChannelMutate(
      { id: selectedChat.id },
      {
        onSuccess: () => {
          dispatch(removeChannelFromChats({ channelId: selectedChat.id }))
          dispatch(selectChat(null as unknown as ExtendedChatItem))
          setDetailModal(false)
          setConfirmDeleteOpen(false)
        },
        onError: (error) => {
          console.error('Failed to delete channel:', error)
          setConfirmDeleteOpen(false)
        },
      },
    )
  }

  const getCreatorName = () => {
    const createdBy = selectedChat?.created_by || currentChannel?.created_by
    if (!createdBy) return 'Unknown'

    const creator = allTeamMembers?.members?.find((member: any) => member?.id == createdBy)
    return creator?.name || `User ${createdBy}`
  }

  const modalActions = useMemo(() => [], [setDetailModal])

  return (
    <>
      <SimpleModal
        isOpen={detailsModal}
        onClose={() => setDetailModal(false)}
        title={`${currentChannel?.name || selectedChat?.name || 'Channel'}`} // Use currentChannel first
        size="lg"
        className="channel-details-modal"
        actions={modalActions}
        closeOnBackdrop={true}
        closeOnEscape={true}
        closable={true}
        subtitle={currentChannel?.description || `${currentChannel?.type} Channel`}
      >
        <div className="login-form custom-channel-details">
          {/* Tab Navigation with Action Buttons */}
          <div className="tab-section">
            <div className="tabs-wrapper d-flex align-items-center justify-content-between">
              <Nav tabs className="mb-1" role="tablist">
                {tabItems.map((tab) => (
                  <NavItem className="nav-item" role="presentation" key={tab.id}>
                    <NavLink
                      className={`nav-link ${tab.id === activeTab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                      {tab.id === '2' && (
                        <span className="badge bg-light text-dark ms-2">{currentChannel?.members?.length || 0}</span>
                      )}
                    </NavLink>
                  </NavItem>
                ))}
              </Nav>
              {currentUserRole === RoleType.Admin && (
                <div className="channel-actions d-flex gap-2">
                  {/* <Hint label={selectedChat?.pinned ? 'Unpin chat' : 'Pin chat'}>
                  <SvgIcon
                    onClick={(e) => handlePinUnpinChat(e, selectedChat)}
                    iconId={selectedChat?.pinned ? 'pinned' : 'pin'}
                    className="common-svg-hw"
                  />
                </Hint> */}
                  {/* <Hint label="Add members"> */}
                  <SvgIcon iconId="user-add" className="common-svg-hw" onClick={() => setAddMembersModal(true)} />
                </div>
              )}
            </div>
          </div>

          {/* Tab Content */}
          <TabContent activeTab={activeTab}>
            {/* About Tab */}
            <TabPane tabId="1">
              <div className="about-section">
                {/* Channel Name Section */}
                <div className="section-item mb-4">
                  <h6 className="section-label mb-2">Channel Name</h6>
                  <div className="position-relative">
                    <div className="d-flex align-items-center">
                      <div className="flex-grow-1 position-relative">
                        <input
                          type="text"
                          className={`form-control ${!isEditingName ? 'border-0' : ''}`}
                          value={isEditingName ? editedName : currentChannel?.name || ''}
                          onChange={isEditingName ? (e) => setEditedName(e.target.value) : undefined}
                          onKeyDown={isEditingName ? handleNameKeyPress : undefined}
                          readOnly={!isEditingName}
                          placeholder="Enter channel name"
                          style={{
                            paddingRight: isEditingName ? '80px' : '60px',
                            cursor: !isEditingName ? 'default' : 'text',
                          }}
                        />
                        {isCurrentUserAdmin && (
                          <div className="position-absolute top-50 end-0 translate-middle-y me-2">
                            {isEditingName ? (
                              <div className="d-flex gap-1">
                                <button
                                  className="btn btn-link btn-sm text-success p-0"
                                  onClick={handleSaveName}
                                  disabled={!editedName.trim()}
                                  style={{ fontSize: '12px' }}
                                >
                                  Save
                                </button>
                                <button
                                  className="btn btn-link btn-sm text-secondary p-0"
                                  onClick={handleCancelNameEdit}
                                  style={{ fontSize: '12px' }}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                className="btn btn-link btn-sm text-primary p-0"
                                onClick={() => setIsEditingName(true)}
                                style={{ fontSize: '12px' }}
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description Section */}
                <div className="section-item mb-4">
                  <h6 className="section-label mb-2">Description</h6>
                  <div className="position-relative">
                    <textarea
                      className={`form-control ${!isEditingDescription ? 'border-0' : ''}`}
                      value={isEditingDescription ? editedDescription : currentChannel?.description || ''}
                      onChange={isEditingDescription ? (e) => setEditedDescription(e.target.value) : undefined}
                      onKeyDown={isEditingDescription ? handleDescriptionKeyPress : undefined}
                      readOnly={!isEditingDescription}
                      placeholder="Add a description"
                      rows={3}
                      style={{
                        paddingRight: isEditingDescription ? '80px' : '60px',
                        cursor: !isEditingDescription ? 'default' : 'text',
                        resize: 'none',
                        overflowY: 'scroll',
                        msOverflowStyle: 'none',
                        scrollbarWidth: 'none',
                      }}
                    />
                    {isCurrentUserAdmin && (
                      <div className="position-absolute top-0 end-0 me-2 mt-2">
                        {isEditingDescription ? (
                          <div className="d-flex flex-column gap-1">
                            <button
                              className="btn btn-link btn-sm text-success p-0"
                              onClick={handleSaveDescription}
                              style={{ fontSize: '12px' }}
                            >
                              Save
                            </button>
                            <button
                              className="btn btn-link btn-sm text-secondary p-0"
                              onClick={handleCancelDescriptionEdit}
                              style={{ fontSize: '12px' }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-link btn-sm text-primary p-0"
                            onClick={() => setIsEditingDescription(true)}
                            style={{ fontSize: '12px' }}
                          >
                            Edit
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {isEditingDescription && (
                    <small className="text-muted d-block mt-1">
                      Press Enter to save, Shift+Enter for new line, Esc to cancel
                    </small>
                  )}
                </div>

                {/* Created by Section */}
                <div className="section-item-created-by">
                  <h6 className="section-label mb-2">Created by</h6>
                  <p className="mb-0 text-muted">
                    {getCreatorName()} on{' '}
                    {new Date(currentChannel?.created_at || Date.now()).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <hr />
                  <div className="pt-2">
                    <div className="danger-zone d-flex align-items-center justify-content-between p-3">
                      <div>
                        <div className="text-danger fw-medium">Leave channel</div>
                        <small className="text-muted">You will no longer have access to this channel</small>
                      </div>
                      <button className="btn btn-outline-danger btn-sm" onClick={handleLeaveChannel}>
                        Leave channel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </TabPane>

            {/* Members Tab */}
            <TabPane tabId="2">
              <div className="members-list custom-scrollbar">
                {currentChannel?.members
                  ?.slice()
                  .sort((a, b) => {
                    if (a.user_id === user.id) return -1
                    if (b.user_id === user.id) return 1
                    if (a.role === ChannelRole.Admin && b.role !== ChannelRole.Admin) return -1
                    if (b.role === ChannelRole.Admin && a.role !== ChannelRole.Admin) return 1
                    return a.User.name.localeCompare(b.User.name)
                  })
                  .map((member: ChannelMember) => (
                    <div
                      className="member-item d-flex align-items-center justify-content-between py-2"
                      key={member.user_id}
                    >
                      <div className={`member-info d-flex align-items-center flex-grow-1`}>
                        <UserItem chat={member?.User} />
                        {member?.role === ChannelRole.Admin && (
                          <span className="badge bg-light text-dark ms-2">Admin</span>
                        )}
                      </div>

                      <div className="member-actions d-flex gap-2">
                        {member.user_id !== owner?.user_id && currentUserRole == ChannelRole.Admin ? (
                          <>
                            {member.user_id !== owner?.user_id && (
                              <UncontrolledDropdown direction="start">
                                <DropdownToggle tag="li" className="list-unstyled" caret={false}>
                                  <SvgIcon className="common-svg-hw-btn" iconId="more-horizontal" />
                                </DropdownToggle>

                                <DropdownMenu>
                                  <DropdownItem onClick={() => updateChannelMemberRole(member)}>
                                    {member.role !== ChannelRole.Admin ? 'Make admin' : 'Remove as admin'}
                                  </DropdownItem>
                                  <DropdownItem onClick={() => handleRemoveMember(member?.User)}>
                                    Remove from channel
                                  </DropdownItem>
                                </DropdownMenu>
                              </UncontrolledDropdown>
                            )}
                          </>
                        ) : (
                          member.user_id == userData.id && (
                            <button className="btn btn-link btn-sm text-danger p-0" onClick={handleLeaveChannel}>
                              <SvgIcon iconId="log-out" className="common-svg-hw" />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </TabPane>

            {currentUserRole === ChannelRole.Admin && (
              <TabPane tabId="3">
                <div className="settings-section">
                  <div className="setting-group mb-4">
                    <h6 className="setting-group-title mb-3">Notifications</h6>
                    <div className="setting-item d-flex align-items-center justify-content-between py-2">
                      <div>
                        <label className="mb-0">Message notifications</label>
                        <div className="text-muted small">Get notifications for new messages</div>
                      </div>
                      <select className="form-select" style={{ width: 'auto' }}>
                        <option>All messages</option>
                        <option>Mentions only</option>
                        <option>Mute</option>
                      </select>
                    </div>
                  </div>

                  <div className="setting-group mb-4">
                    <h6 className="setting-group-title mb-3">Channel Settings</h6>
                    <div className="setting-item d-flex align-items-center justify-content-between py-2">
                      <div>
                        <label className="mb-0">Channel visibility</label>
                        <div className="text-muted small">Control who can access this channel</div>
                      </div>
                      <select className="form-select" style={{ width: 'auto' }}>
                        <option>Public</option>
                        <option>Private</option>
                      </select>
                    </div>
                  </div>

                  {isCurrentUserAdmin && (
                    <div className="d-flex align-items-center justify-content-between p-3 danger-zone">
                      <div className="d-flex align-items-center">
                        <SvgIcon iconId="trash-icon" className="common-svg-hw me-2 text-danger" />
                        <div>
                          <div className="text-danger fw-medium">Delete this channel</div>
                          <small className="text-muted">This action cannot be undone. All messages will be lost.</small>
                        </div>
                      </div>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={handleDeleteChannel}
                        disabled={isDeleting}
                      >
                        {isDeleting ? 'Deleting...' : 'Delete Channel'}
                      </button>
                    </div>
                  )}
                </div>
              </TabPane>
            )}
          </TabContent>
        </div>
      </SimpleModal>
      <SimpleModal
        className="custom-channel profile-setting add-members"
        isOpen={addMembersModal}
        onClose={() => setAddMembersModal(false)}
        title={`Add Members to Channel (${selectedChat?.name})`}
      >
        <AddChannelMember
          setAddMembersModal={setAddMembersModal}
          addMembersToChannelMutate={addMembersToChannelMutate}
          isAddingMembers={isAddingMembers}
          channelId={selectedChat?.id}
        />
      </SimpleModal>
      <ConfirmModal
        isLoading={isDeleting}
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Are you sure you want to delete this channel?"
        subtitle="This action cannot be undone. All messages, files, and channel history will be permanently deleted."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
        iconId="trash-icon"
      />
      <ConfirmModal
        isOpen={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        onConfirm={confirmLeaveChannel}
        title="Leave Channel"
        subtitle={`Are you sure you want to leave "${selectedChat?.name}"? You won't be able to see messages or participate in this channel anymore.`}
        confirmText="Leave Channel"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
        iconId="login"
      />
      <ConfirmModal
        isOpen={confirmRemoveMemberOpen}
        onClose={() => {
          setConfirmRemoveMemberOpen(false)
          setMemberToRemove(null)
        }}
        onConfirm={confirmRemoveMember}
        title="Remove Member"
        subtitle={`Are you sure you want to remove "${memberToRemove?.name || 'this member'}" from "${selectedChat?.name}"? They will no longer have access to this channel.`}
        confirmText="Remove Member"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
        iconId="user-remove"
      />
    </>
  )
}

export default ChannelDetailsModal
