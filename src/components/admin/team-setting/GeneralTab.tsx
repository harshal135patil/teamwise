import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { SearchableSelectInput, SwitchInput, TextInput } from '../../../shared/form-fields'

const GeneralTab = () => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()

  const visibilityOptions: any[] = [
    { label: t('team_visibility_private'), value: 'private' },
    { label: t('team_visibility_public'), value: 'public' },
  ]

  const timezoneOptions: any[] = [
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Kolkata',
    'Asia/Tokyo',
    'Australia/Sydney',
  ].map((tz) => ({ label: tz, value: tz }))

  return (
    <Container fluid>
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
        helperText="team_visibility_helper"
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

      <SwitchInput
        formGroupClass="margin-b-20"
        helperText="direct_join_helper"
        name="direct_join_enabled"
        label={t('auto_join')}
        labelClass="mb-0"
        //   onToggle={handleToggle}
        checked={values?.direct_join_enabled}
        //   disabled={loading}
      />

      <TextInput
        formGroupClass="margin-b-20"
        helperText="channel_creation_limit_helper"
        type="number"
        name="channel_creation_limit_per_user"
        label={t('channel_creation_limit_per_user')}
        min={1}
        placeholder={t('enter_limit')}
      />
    </Container>
  )
}

export default GeneralTab
