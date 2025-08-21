import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { SearchableSelectInput, SwitchInput, TextInput } from '../../../shared/form-fields'
import { OptionType } from '../../../types'

const NotificationAndMessageTab = () => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()

  const notificationOptions: OptionType[] = [
    { label: t('notification_all_activity'), value: 'all' },
    { label: t('notification_mentions_only'), value: 'mentions' },
    { label: t('notification_none'), value: 'none' },
  ]

  return (
    <Container fluid>
      <SwitchInput
        formGroupClass="margin-b-20"
        name="email_notifications_enabled"
        labelClass="mb-0"
        label={t('email_notifications_enabled')}
      />

      <SearchableSelectInput
        formGroupClass="margin-b-20"
        label={t('default_notification_preference')}
        name="notifications_default"
        options={notificationOptions}
        // value={notificationOptions.find((opt) => opt.value === values.notifications_default) ?? null}
        value={
          values?.notifications_default
            ? notificationOptions.find((opt) => opt.value === values?.notifications_default) || null
            : null
        }
        onOptionChange={(option) => {
          if (!Array.isArray(option)) {
            setFieldValue('notifications_default', option?.value || '')
          }
        }}
        error={typeof errors.notifications_default === 'string' ? errors.notifications_default : undefined}
        touched={!!touched.notifications_default}
        isSearchable={false}
        isClearable={false}
      />
      <TextInput
        formGroupClass="margin-b-20"
        type="number"
        name="message_retention_days"
        label={t('message_retention_label')}
        placeholder={t('message_retention_placeholder')}
        min={0}
        error={errors.message_retention_days as string}
        touched={touched.message_retention_days as boolean}
      />
    </Container>
  )
}

export default NotificationAndMessageTab
