import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { CardWrapper } from '../../../../shared/card'
import SearchableSelectInput from '../../../../shared/form-fields/SearchableSelectInput'
import { OptionType } from '../../../../types'
import { SolidButton } from '../../../../shared/button'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const GeneralSettings = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()
  const { t } = useTranslation()

  const timezoneOptions: OptionType[] = [
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Kolkata',
    'Asia/Tokyo',
    'Australia/Sydney',
  ].map((tz) => ({ label: tz, value: tz }))

  const visibilityOptions: OptionType[] = [
    { label: t('team_visibility_private'), value: 'private' },
    { label: t('team_visibility_public'), value: 'public' },
  ]

  return (
    <CardWrapper
      heading={{
        title: t('general_settings_title'),
        subtitle: t('general_settings_subtitle'),
      }}
    >
      <SearchableSelectInput
        formGroupClass="margin-b-18"
        label={t('timezone')}
        name="timezone"
        options={timezoneOptions}
        value={values?.timezone ? timezoneOptions.find((opt) => opt.value === values.timezone) || null : null}
        onOptionChange={(selected) => {
          if (Array.isArray(selected) || !selected) {
            setFieldValue('timezone', '')
          } else {
            setFieldValue('timezone', selected.value)
          }
        }}
        touched={!!touched.timezone}
        error={typeof errors.timezone === 'string' ? errors.timezone : undefined}
      />

      <SearchableSelectInput
        formGroupClass="margin-b-18"
        label={t('team_visibility')}
        name="visibility"
        options={visibilityOptions}
        value={values?.visibility ? visibilityOptions.find((opt) => opt.value === values.visibility) || null : null}
        onOptionChange={(selected) => {
          if (Array.isArray(selected) || !selected) {
            setFieldValue('visibility', '')
          } else {
            setFieldValue('visibility', selected.value)
          }
        }}
        touched={!!touched.visibility}
        error={typeof errors.visibility === 'string' ? errors.visibility : undefined}
        isSearchable={false}
        isClearable={false}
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

export default GeneralSettings
