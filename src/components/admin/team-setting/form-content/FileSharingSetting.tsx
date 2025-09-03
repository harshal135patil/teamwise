import { useFormikContext } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { CardWrapper } from '../../../../shared/card'
import { SearchableSelectInput, TagInput } from '../../../../shared/form-fields'
import { OptionType } from '../../../../types'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'
import SpecifiedMembersModal from './SpecifiedMembersModal'
import { RoleType } from '../../../../constants'

const FileSharingSettings = ({ loading }: TeamSettingProps) => {
  const { setFieldValue, values, errors, touched } = useFormikContext<any>()
  const { t } = useTranslation()
  const [showModal, setShowModal] = useState(false)

  const { data: memberData } = queries.useGetTeamMembersList()
  const members = memberData?.members || []

  const permissionOptions: OptionType[] = [
    { value: 'all', label: t('anyone') },
    { value: RoleType.Admin, label: t('only_admins') },
    { value: 'specified_members', label: t('specified_members') },
  ]

  const fileScopeOptions: OptionType[] = [
    { value: 'all', label: t('anyone') },
    { value: 'specified_types', label: t('specified_types') },
  ]

  const handlePermissionChange = (selected: OptionType | OptionType[] | null) => {
    if (!selected || Array.isArray(selected)) {
      setFieldValue('file_sharing_access', '')
      return
    }

    const value = selected.value
    setFieldValue('file_sharing_access', value)

    if (value === 'specified_members') {
      setShowModal(true)
    }
  }

  const handleModalSave = (selectedMemberIds: (string | number)[]) => {
    setFieldValue('allowed_file_upload_member_ids', selectedMemberIds)
    setShowModal(false)
  }

  const renderManageMembers = () => {
    if (values?.file_sharing_access !== 'specified_members') return null

    let selectedIds = values?.allowed_file_upload_member_ids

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

    const matchedMembers = selectedIds.filter((id: string | number) => members.some((member: any) => member.id === id))

    const count = matchedMembers.length

    return (
      <p className="text-sm mt-2">
        {count > 0 ? (
          <span className="text-muted">
            {count} {t('users_allowed')}{' '}
            <span className="text-success cursor-pointer ps-2" onClick={() => setShowModal(true)} role="button">
              | {t('manage_members')}
            </span>
          </span>
        ) : (
          <span className="text-success cursor-pointer" onClick={() => setShowModal(true)} role="button">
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
          title: t('file_sharing_permissions_title'),
          subtitle: t('file_sharing_permissions_subtitle'),
        }}
      >
        <SearchableSelectInput
          formGroupClass='margin-b-18'
          label={t('who_can_share_files')}
          name="file_sharing_access"
          options={permissionOptions}
          value={permissionOptions.find((opt) => opt.value === values?.file_sharing_access) || null}
          onOptionChange={handlePermissionChange}
          error={errors.file_sharing_access as string}
          touched={touched.file_sharing_access as boolean}
          isClearable={false}
        />
        {renderManageMembers()}

        <SearchableSelectInput
          formGroupClass='margin-b-18'
          label={t('file_sharing_scope')}
          name="file_sharing_type_scope"
          options={fileScopeOptions}
          value={fileScopeOptions.find((opt) => opt.value === values?.file_sharing_type_scope) || null}
          onOptionChange={(selected) => {
            if (!selected || Array.isArray(selected)) {
              setFieldValue('file_sharing_type_scope', '')
            } else {
              setFieldValue('file_sharing_type_scope', selected.value)
            }
          }}
          error={errors.file_sharing_type_scope as string}
          touched={touched.file_sharing_type_scope as boolean}
          isClearable={false}
        />

        <div className="margin-b-18">
          <label className="form-label">{t('allowed_file_upload_types')}</label>
          <TagInput name="allowed_file_upload_types" placeholder={t('upload_types_placeholder')} />
        </div>

        <div className="pt-3 text-end">
          <SolidButton
            type="submit"
            className="btn-lg-secondary"
            color="secondary"
            title={t('save')}
            loading={loading}
          />
        </div>
      </CardWrapper>

      <SpecifiedMembersModal isOpen={showModal} toggle={() => setShowModal(false)} onSave={handleModalSave} />
    </>
  )
}

export default FileSharingSettings
