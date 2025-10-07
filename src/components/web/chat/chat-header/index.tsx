import { useEffect, useState } from 'react'
import { queries } from '../../../../api'
import {  ChatType, RoleType } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSidebarToggle } from '../../../../store/slices/admin/layoutSlice'
import { setCurrentChannel, setCurrentUserRoleInChannel } from '../../../../store/slices/channelSlice'
import ChannelDetailsModal from '../modals/channel-details'
import Calling from './Calling'
import HeaderInfo from './ChatInformation'
import Mute from './Mute'
import Search from './Search'

const ChatHeader = () => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()
  const [addMembersModal, setAddMembersModal] = useState(false)
  const { sidebarToggle } = useAppSelector((store) => store.admin_layout)
  const [detailModal, setDetailModal] = useState(false)
  const { currentUserRole } = useAppSelector((store) => store.channel)
  const { user: userData } = useAppSelector((store) => store.auth)

  const { data: channelData } = queries.useGetChannelById(
    { id: selectedChat?.id },
    { enabled: selectedChat?.type === ChatType.Channel && !!selectedChat?.id },
  )

  const onToggle = () => {
    dispatch(setSidebarToggle(!sidebarToggle))
  }

  useEffect(() => {
    if (channelData?.channel) {
      dispatch(setCurrentChannel(channelData?.channel))
      dispatch(setCurrentUserRoleInChannel({ userId: userData.id }))
    }
  }, [channelData, selectedChat, dispatch])
  return (
    <>
      <div className="user-profile-header">
        <div className={`apps-toggle ${!sidebarToggle ? 'close-toggle' : 'open-toggle'}`}>
          <div className="apps-toggle-icon" onClick={onToggle}>
            <SvgIcon iconId="arrow-right" className="apps-menu-icon" />
          </div>
        </div>
        <HeaderInfo setDetailModal={setDetailModal} />

        <div className="common-flex header-utilities">
          <Search />
          <Calling />
          <Mute />
          {selectedChat?.type === ChatType.Channel && currentUserRole === RoleType.Admin && (
            <button className="settings" onClick={() => setAddMembersModal(true)}>
              <SvgIcon iconId="user-add" className="common-svg-hw user-add" />
            </button>
          )}
        </div>
        <ChannelDetailsModal
          detailsModal={detailModal}
          setDetailModal={setDetailModal}
          addMembersModal={addMembersModal}
          setAddMembersModal={setAddMembersModal}
        />
      </div>
    </>
  )
}

export default ChatHeader
