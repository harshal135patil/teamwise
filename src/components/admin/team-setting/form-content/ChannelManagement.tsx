import { useState } from 'react'
import { useField, useFormikContext } from 'formik'
import { CardWrapper } from '../../../../shared/card'
import SearchableSelectInput from '../../../../shared/form-fields/SearchableSelectInput'
import TextInput from '../../../../shared/form-fields/TextInput'
import { SolidButton } from '../../../../shared/button'
import { OptionType } from '../../../../types'
import { useTranslation } from 'react-i18next'
import SwitchInput from '../../../../shared/form-fields/SwitchInput'
import { FormGroup } from 'reactstrap'
import SpecifiedMembersModal from './SpecifiedMembersModal'
import { queries } from '../../../../api'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'
import { RoleType } from '../../../../constants'

const ChannelManagement = ({ loading, setActiveSectionSubmitting, sectionKey }: TeamSettingProps) => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors, isSubmitting } = useFormikContext<any>()
  const { data: memberData } = queries.useGetTeamMembersList()
  const members = memberData?.members || []

  const [publicField] = useField('public_channel_creation_permission')
  const [privateField] = useField('private_channel_creation_permission')

  const [modalType, setModalType] = useState<'public' | 'private' | null>(null)

  const permissionOptions: OptionType[] = [
    { value: 'all', label: 'Anyone' },
    { value: RoleType.Admin, label: 'Only Admins' },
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
            {count} {t('users_allowed')}{' '}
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
    <>
      <CardWrapper
        heading={{
          title: t('channel_management_title'),
          subtitle: t('channel_management_subtitle'),
        }}
      >
        <FormGroup check className="form-switch mb-3 p-0">
          <SwitchInput
            formGroupClass="margin-b-18"
            labelClass="mb-0"
            name="members_can_create_channels"
            label={t('allow_members_to_create_channels')}
            onToggle={(checked) => setFieldValue('members_can_create_channels', checked)}
            checked={values?.members_can_create_channels}
            disabled={isSubmitting}
          />
        </FormGroup>

        <SearchableSelectInput
          formGroupClass="margin-b-18"
          label={t('who_can_create_public_channels')}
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
          formGroupClass="margin-b-18"
          label={t('who_can_create_private_channels')}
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

        <TextInput
          type="number"
          name="channel_creation_limit_per_user"
          label={t('channel_creation_limit_per_user')}
          min={1}
          placeholder={t('enter_limit')}
        />

        <div className="pt-3 text-end">
          <SolidButton
            type="submit"
            className="btn-lg-secondary"
            color="secondary"
            title={t('save')}
            loading={loading}
            onClick={() => setActiveSectionSubmitting(sectionKey)}
          />
        </div>
      </CardWrapper>

      <SpecifiedMembersModal
        isOpen={modalType !== null}
        toggle={() => setModalType(null)}
        onSave={handleModalSave}
        type={modalType}
      />
    </>
  )
}

export default ChannelManagement
