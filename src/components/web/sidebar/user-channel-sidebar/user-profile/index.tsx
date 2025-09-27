import { useEffect, useState } from 'react'
import { Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap'
import { SvgIcon } from '../../../../../shared/icons'
import ChatAvatar from '../../../../../shared/image/ChatAvatar'
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks'
import { mutations, queries } from '../../../../../api'
import { Team } from '../../../../../types'
import { getInitials } from '../../../../../utils'
import { useTranslation } from 'react-i18next'
import { ConfirmModal } from '../../../../../shared/modal'
import { logout } from '../../../../../store/slices/authSlice'
import { setToolSidebarToggle } from '../../../../../store/slices/admin/layoutSlice'

const UserProfile = () => {
  const { user } = useAppSelector((store) => store.auth)
  const { userTeamData } = useAppSelector((store) => store.team)
  const { toolSidebarToggle } = useAppSelector((store) => store.admin_layout)
  const { mutate: leaveTeam } = mutations.useLeaveTeam()
  const { data, refetch } = queries.useGetTeamList()
  const { t } = useTranslation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false)
  const dispatch = useAppDispatch()

  const confirmLeaveChannel = () => {
    leaveTeam(
      { user_id: user?.id, team_id: userTeamData.team_id },
      {
        onSuccess: () => {
          dispatch(logout())
          setConfirmLeaveOpen(false)
        },
      },
    )
  }

  useEffect(() => {
    refetch()
  }, [refetch])

  const toggle = () => setDropdownOpen((prev) => !prev)

  const handleLeaveChannel = () => {
    setConfirmLeaveOpen(true)
  }
   const onToolSidebarToggle = () => {
    dispatch(setToolSidebarToggle(!toolSidebarToggle))
  }

  return (
    <>
      <Dropdown isOpen={dropdownOpen} toggle={toggle} className="user-profile-dropdown">
        <DropdownToggle tag="div" className="user-profile-header">
          <div className="user-info">
               <div className='d-md-none d-block' onClick={onToolSidebarToggle}>
          <SvgIcon iconId="logo-messenger" className="menu-icon" />
        </div>
           <div className="position-relative d-md-block d-none">
          <ChatAvatar data={user} name={user} customClass="avatar" />
          <span className="status-dot online" />
        </div>
            <div className="text-group">
              <div className="name">
                {user?.name}
                <SvgIcon iconId="drop-down-menu" className="dropdown-icon" />
              </div>
              <div className="status">Available</div>
            </div>
          </div>
        </DropdownToggle>

        <DropdownMenu end className="team-dropdown">
          {data?.teams?.map((team: Team) => (
            <DropdownItem key={team.id} className="team-data team-btn">
              <div className="team-des">
                <div className="user-info">
                  <span>{getInitials(team.name)}</span>
                </div>
                <div className="user-data">
                  <h5>{team.name}</h5>
                  <span className="divider-text">
                    {team.memberCount} {team.memberCount > 1 ? t('members') : t('member')}
                  </span>
                </div>
                {team.id === userTeamData?.team_id && (
                  <SvgIcon iconId="log-out" className="common-svg-hw" onClick={handleLeaveChannel} />
                )}
              </div>
            </DropdownItem>
          ))}
        </DropdownMenu>
      </Dropdown>
      <ConfirmModal
        isOpen={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        onConfirm={confirmLeaveChannel}
        title="Leave Team"
        subtitle={`Are you sure you want to leave "${user?.name}"?`}
        confirmText="Leave Team"
        cancelText="Cancel"
        variant="danger"
        showIcon={true}
        iconId="login"
      />
    </>
  )
}

export default UserProfile
