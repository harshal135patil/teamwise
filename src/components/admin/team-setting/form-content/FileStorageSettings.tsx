import { useFormikContext } from 'formik'
import { CardWrapper } from '../../../../shared/card'
import { TextInput } from '../../../../shared/form-fields'
import { SolidButton } from '../../../../shared/button'
import { useTranslation } from 'react-i18next'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const FileStorageSettings = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { errors, touched } = useFormikContext<any>()
  const { t } = useTranslation()

  return (
    <CardWrapper
      heading={{
        title: t('file_storage_title'),
        subtitle: t('file_storage_subtitle'),
      }}
    >
      <TextInput
        formGroupClass='margin-b-18'
        type="number"
        name="team_file_upload_limit_mb"
        label={t('team_file_upload_limit')}
        placeholder={t('team_file_upload_limit_placeholder')}
        min={0}
        error={errors.team_file_upload_limit_mb as string}
        touched={touched.team_file_upload_limit_mb as boolean}
      />

      <TextInput
        formGroupClass='margin-b-18'
        type="number"
        name="member_file_upload_limit_mb"
        label={t('member_file_upload_limit')}
        placeholder={t('member_file_upload_limit_placeholder')}
        min={0}
        error={errors.member_file_upload_limit_mb as string}
        touched={touched.member_file_upload_limit_mb as boolean}
      />

      <div className="pt-3 text-end">
        <SolidButton
          type="submit"
          className="btn-lg-secondary"
          title={t('save')}
          loading={loading}
          onClick={() => setActiveSectionSubmitting(sectionKey)}
        />
      </div>
    </CardWrapper>
  )
}

export default FileStorageSettings
