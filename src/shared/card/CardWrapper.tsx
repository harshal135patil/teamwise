import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RiAddFill, RiDownload2Line, RiUpload2Line } from 'react-icons/ri'
import { useLocation, useNavigate } from 'react-router-dom'
import { Card, CardBody, CardFooter, CardHeader } from 'reactstrap'
import { mutations } from '../../api'
import { ROUTES } from '../../constants'
import { CardWrapperProps } from '../../types'
import { SolidButton } from '../button'
import { SvgIcon } from '../icons'
import { useTeamPermissions } from '../../utils/hooks'
import CreateChannel from '../../components/web/sidebar/modals/CreateChannel'
import { SimpleModal } from '../modal'
import AddChannelMember from '../../components/web/chat/modals/AddChannelMember'

const CardWrapper: FC<CardWrapperProps> = ({
  heading,
  cardClassName,
  className,
  footer,
  children,
  cardProps = {},
  headerProps = {},
  bodyProps = {},
  footerProps = {},
  headerActions,
  showAddNew,
  backBtn = false,
  createChannelBtn = false,
  addMember = false,
  channelId,
}) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { mutate: exportMutate } = mutations.useExportCsv(headerActions?.exportUrl!)
  const { checkPermission } = useTeamPermissions()
  const { t } = useTranslation()
  const [createChannelModal, setCreateChannelModal] = useState(false)
  const [addMembersModal, setAddMembersModal] = useState(false)
  const { mutate: addMembersToChannelMutate, isPending: isAddingMembers } = mutations.useAddMembersToChannel()

  const handleExport = () => {
    exportMutate(headerActions?.exportParams || {}, {
      onSuccess: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${headerActions?.exportFileName?.toLowerCase() || 'data'}.csv`
        link.click()
        window.URL.revokeObjectURL(url)
      },
    })
  }

  const handleBack = () => {
    const segments = location.pathname.split('/').filter(Boolean)
    if (segments.length > 1) {
      segments.pop()
      navigate('/' + segments.join('/'))
    } else {
      navigate('/')
    }
  }

  const handleCreateChannelClick = () => {
    const hasPermission = checkPermission('create_public_channel', {
      title: t('Permission Required'),
      content: t('Only admins or specified members can create channels.'),
      variant: 'warning',
    })

    if (hasPermission) {
      setCreateChannelModal(true)
    }
  }

  return (
    <Card
      {...cardProps}
      className={`${backBtn ? 'managechannel' : ''} ${cardClassName ? cardClassName : ''}`} //card-height-equal
    >
      {(heading?.title || heading?.subtitle || heading?.headerChildren) && (
        <CardHeader className={`flex-between ${className ? className : ''}`} {...headerProps}>
          <div className="d-flex flex-column">
            {backBtn && (
              <div className="admin-back-btn-badge me-3" onClick={handleBack}>
                <SvgIcon iconId="back-arrow-icon" />
              </div>
            )}
            {heading?.title && <h4 className="card-title">{t(heading.title)}</h4>}
            {heading?.subtitle && <span className="card-subtitle">{t(heading.subtitle)}</span>}
          </div>
          {heading?.headerChildren}
          <div className="d-flex flex-btns gap-3">
            {headerActions && headerActions?.showExport && (
              <SolidButton className="btn-outline-primary" onClick={handleExport}>
                <RiDownload2Line className="me-1" />
                {t(headerActions?.exportText || 'export')}
              </SolidButton>
            )}
            {headerActions && headerActions?.showImport && (
              <SolidButton className="btn-outline-primary">
                <RiUpload2Line className="me-1" />
                {t(headerActions?.importText || 'import')}
              </SolidButton>
            )}
            {showAddNew && (
              <SolidButton
                // className="btn-outline-primary"
                color="primary"
                onClick={() =>
                  showAddNew?.redirectUrl
                    ? navigate(ROUTES.ADMIN.CREATE_CUSTOM_FIELD)
                    : showAddNew?.onClick && showAddNew?.onClick()
                }
              >
                <RiAddFill className="me-1" />

                {t(showAddNew?.text ? showAddNew?.text : 'create_new')}
              </SolidButton>
            )}
            {createChannelBtn && (
              <button
                type="button"
                onClick={handleCreateChannelClick}
                className=" btn-outline-primary  btn-solid btn btn-  "
              >
                <SvgIcon className="editor-svg-hw" iconId="plus-icon" />
                Add Channel
              </button>
            )}
            <CreateChannel createChannelModal={createChannelModal} setCreateChannelModal={setCreateChannelModal} />
            {addMember && (
              <div className="channel-actions d-flex gap-2">
                <SvgIcon iconId="user-add" className="common-svg-hw" onClick={() => setAddMembersModal(true)} />
              </div>
            )}
          </div>
        </CardHeader>
      )}
      {children && <CardBody {...bodyProps}>{children}</CardBody>}
      {footer && <CardFooter {...footerProps}>{footer.content}</CardFooter>}
      <SimpleModal
        className="custom-channel profile-setting add-members"
        isOpen={addMembersModal}
        onClose={() => setAddMembersModal(false)}
        title={`Add Members to Channel (${heading?.title})`}
      >
        <AddChannelMember
          setAddMembersModal={setAddMembersModal}
          addMembersToChannelMutate={addMembersToChannelMutate}
          isAddingMembers={isAddingMembers}
          channelId={channelId}
        />
      </SimpleModal>
    </Card>
  )
}

export default CardWrapper
