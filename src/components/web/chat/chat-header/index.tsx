import { useState } from 'react'
import { Channel, RoleType } from '../../../../constants'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { setSidebarToggle } from '../../../../store/slices/admin/layoutSlice'
import ChannelDetailsModal from '../modals/channel-details'
import HeaderInfo from './HeaderInfo'
import Calling from './widgets/Calling'
import Mute from './widgets/Mute'
import Search from './widgets/Search'

const ChatHeader = () => {
  const { selectedChat } = useAppSelector((store) => store.chat)
  const dispatch = useAppDispatch()
  const [addMembersModal, setAddMembersModal] = useState(false)
  const { sidebarToggle } = useAppSelector((store) => store.admin_layout)
  const [detailModal, setDetailModal] = useState(false)
  const { currentUserRole } = useAppSelector((store) => store.channel)

  const onToggle = () => {
    dispatch(setSidebarToggle(!sidebarToggle))
  }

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
          {selectedChat?.type === Channel && currentUserRole === RoleType.Admin && (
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
