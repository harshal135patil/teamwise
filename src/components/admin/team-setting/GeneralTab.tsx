import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { SearchableSelectInput } from '../../../shared/form-fields'

const GeneralTab = () => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()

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
    </Container>
  )
}

export default GeneralTab
