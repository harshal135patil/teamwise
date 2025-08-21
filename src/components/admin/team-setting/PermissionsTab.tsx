import { useField, useFormikContext } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { queries } from '../../../api'
import { SearchableSelectInput, SwitchInput, TagInput } from '../../../shared/form-fields'
import { OptionType } from '../../../types'
import SpecifiedMembersModal from './SpecifiedMembersModal'

const PermissionsTab = () => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()
  const { data: memberData } = queries.useGetTeamMembersList()
  const members = memberData?.members || []

  const [publicField] = useField('public_channel_creation_permission')
  const [privateField] = useField('private_channel_creation_permission')

  const [modalType, setModalType] = useState<'public' | 'private' | null>(null)

  const notificationOptions: OptionType[] = [
    { label: t('Only Admins'), value: 'admin' },
    { label: t('All team members (excluding the guest)'), value: 'all' },
  ]
  // const teamSignupOptions = [
  //   {
  //     label: t('invited_members_only'), // e.g., "Invited members only"
  //     value: 'invite_only',
  //   },
  //   {
  //     label: t('anyone_can_join'), // e.g., "Anyone can join"
  //     value: 'direct_join_enabled',
  //   },
  // ]

  const permissionOptions: OptionType[] = [
    { value: 'all', label: 'Anyone' },
    { value: 'admin', label: 'Only Admins' },
    { value: 'specified_members', label: 'Allow specific users and team admins' },
  ]

  const handlePermissionChange = (type: 'public' | 'private', option: OptionType | null) => {
    const value = option?.value || ''
    const fieldName = type === 'public' ? 'public_channel_creation_permission' : 'private_channel_creation_permission'
    setFieldValue(fieldName, value)

    if (value === 'specified_members') {
      setModalType(type)
    }
  }

  const handleModalSave = (selectedMemberIds: (string | number)[]) => {
    if (modalType === 'public') {
      setFieldValue('allowed_public_channel_creator_ids', selectedMemberIds)
    } else if (modalType === 'private') {
      setFieldValue('allowed_private_channel_creator_ids', selectedMemberIds)
    }
    setModalType(null)
  }

  const renderManageMembers = (type: 'public' | 'private') => {
    const fieldValue = type === 'public' ? publicField.value : privateField.value
    let selectedIds =
      type === 'public' ? values?.allowed_public_channel_creator_ids : values?.allowed_private_channel_creator_ids

    if (typeof selectedIds === 'string') {
      try {
        selectedIds = JSON.parse(selectedIds)
      } catch {
        selectedIds = []
      }
    }

    if (!Array.isArray(selectedIds)) {
      selectedIds = []
    }

    if (fieldValue !== 'specified_members') return null

    const matchedMembers = selectedIds.filter((id: string | number) => members.some((member: any) => member.id === id))
    const count = matchedMembers.length

    return (
      <p className="text-sm mt-2">
        {count > 0 ? (
          <span className="text-muted">
            {count} {t('users_allowed')}
            <span className="text-success cursor-pointer ps-2" onClick={() => setModalType(type)} role="button">
              {t('manage_members')}
            </span>
          </span>
        ) : (
          <span className="text-success cursor-pointer" onClick={() => setModalType(type)} role="button">
            {t('manage_members')}
          </span>
        )}
      </p>
    )
  }
  return (
    <Container fluid>
      <SearchableSelectInput
        helperText="invite_permission_helper"
        formGroupClass="margin-b-20"
        label={t('invite_permissions')}
        name="invitation_permission"
        options={notificationOptions}
        value={
          values?.invitation_permission
            ? notificationOptions.find((opt) => opt.value === values?.invitation_permission) || null
            : null
        }
        onOptionChange={(option) => {
          if (!Array.isArray(option)) {
            setFieldValue('invitation_permission', option?.value || '')
          }
        }}
        error={typeof errors.invitation_permission === 'string' ? errors.invitation_permission : undefined}
        touched={!!touched.themeChoice}
        isSearchable={false}
        isClearable={false}
      />

      <SwitchInput
        helperText="invite_only_helper"
        formGroupClass="margin-b-20"
        name="invite_only"
        label={t('Restricted Access')}
        onToggle={(checked) => setFieldValue('invite_only', checked)}
        checked={values?.invite_only}
        // disabled={isSubmitting}
        labelClass="mb-0"
      />

      {values?.invite_only && (
        <>
          <TagInput
            formGroupClass="margin-b-20"
            helperText="approved_domain_helper."
            name="approved_domains"
            placeholder={t('upload_types_placeholder')}
            label="Approved Domains"
          />
          <SwitchInput
            helperText="block_other_domains_helper"
            formGroupClass="margin-b-20"
            name="block_all_other_domains"
            label={t('Block other domains')}
            onToggle={(checked) => setFieldValue('block_all_other_domains', checked)}
            checked={values?.block_all_other_domains}
            // disabled={isSubmitting}
            labelClass="mb-0"
          />
        </>
      )}

      <SwitchInput
        helperText="require_approval_to_join_helper"
        formGroupClass="margin-b-20"
        name="require_approval_to_join"
        label={t('require_join_approval')}
        onToggle={(checked) => setFieldValue('require_approval_to_join', checked)}
        checked={values?.require_approval_to_join}
        // disabled={isSubmitting}
        labelClass="mb-0"
      />

      <SwitchInput
        formGroupClass="margin-b-20"
        // labelClass="mb-0"
        helperText="member_can_create_channel_helper"
        name="members_can_create_channels"
        label={t('allow_members_to_create_channels')}
        onToggle={(checked) => setFieldValue('members_can_create_channels', checked)}
        checked={values?.members_can_create_channels}
        // disabled={isSubmitting}
      />

      <SearchableSelectInput
        helperText="public_channel_creation_helper"
        formGroupClass="margin-b-20"
        label={t('public_channel_permission')}
        name="public_channel_creation_permission"
        options={permissionOptions}
        value={permissionOptions.find((opt) => opt.value === publicField.value) || null}
        onOptionChange={(opt) => {
          if (!Array.isArray(opt)) handlePermissionChange('public', opt)
        }}
        error={errors.public_channel_creation_permission as string}
        touched={touched.public_channel_creation_permission as boolean}
        isClearable={false}
        isMulti={false}
      />
      {renderManageMembers('public')}

      <SearchableSelectInput
        helperText="private_channel_creation_helper"
        formGroupClass="margin-b-20"
        label={t('private_channel_permission')}
        name="private_channel_creation_permission"
        options={permissionOptions}
        value={permissionOptions.find((opt) => opt.value === privateField.value) || null}
        onOptionChange={(opt) => {
          if (!Array.isArray(opt)) handlePermissionChange('private', opt)
        }}
        error={errors.private_channel_creation_permission as string}
        touched={touched.private_channel_creation_permission as boolean}
        isClearable={false}
        isMulti={false}
      />
      {renderManageMembers('private')}
      <SpecifiedMembersModal
        isOpen={modalType !== null}
        toggle={() => setModalType(null)}
        onSave={handleModalSave}
        type={modalType}
      />
    </Container>
  )
}

export default PermissionsTab
