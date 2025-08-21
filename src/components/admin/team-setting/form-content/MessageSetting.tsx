import { useFormikContext } from 'formik'
import { CardWrapper } from '../../../../shared/card'
import { TextInput } from '../../../../shared/form-fields'
import { SolidButton } from '../../../../shared/button'
import { SingleTeamSettingField } from '../../../../types'
import { useTranslation } from 'react-i18next'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'


const MessageSetting = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { errors, touched } = useFormikContext<SingleTeamSettingField>()
  const { t } = useTranslation()

  return (
    <CardWrapper
      heading={{
        title: t('message_retention_title'),
        subtitle: t('message_retention_subtitle'),
      }}
    >
      <TextInput   
         formGroupClass='margin-b-18'
        type="number"
        name="message_retention_days"
        label={t('message_retention_label')}
        placeholder={t('message_retention_placeholder')}
        min={0}
        error={errors.message_retention_days as string}
        touched={touched.message_retention_days as boolean}
      />

      <div className="pt-3 text-end">
        <SolidButton
          type="submit"
          className='btn-lg-secondary'
          title={t('save')} 
          loading={loading}
          onClick={() => setActiveSectionSubmitting(sectionKey)}
        />
      </div>
    </CardWrapper>
    
  )
}

export default MessageSetting
