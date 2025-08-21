import { useFormikContext } from 'formik'
import { CardWrapper } from '../../../../shared/card'
import { OptionType } from '../../../../types'
import { SearchableSelectInput } from '../../../../shared/form-fields'
import { SolidButton } from '../../../../shared/button'
import { useTranslation } from 'react-i18next'
import SwitchInput from '../../../../shared/form-fields/SwitchInput'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const NotificationSettings = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { t } = useTranslation()
  const { values, setFieldValue, touched, errors } = useFormikContext<any>()

  const notificationOptions: OptionType[] = [
    { label: t('notification_all_activity'), value: 'all' },
    { label: t('notification_mentions_only'), value: 'mentions' },
    { label: t('notification_none'), value: 'none' },
  ]

  return (
    <CardWrapper
      heading={{
        title: t('notification_settings_title'),
        subtitle: t('notification_settings_subtitle'),
      }}
    >
      <SwitchInput
        formGroupClass="margin-b-18"
        name="email_notifications_enabled"
        labelClass="mb-0"
        label={t('email_notifications_enabled')}
      />

      <SearchableSelectInput
        formGroupClass="margin-b-18"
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

export default NotificationSettings
