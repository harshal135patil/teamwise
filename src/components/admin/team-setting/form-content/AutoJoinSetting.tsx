import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { FormGroup } from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { CardWrapper } from '../../../../shared/card'
import SwitchInput from '../../../../shared/form-fields/SwitchInput'
import { SingleTeamSettingField } from '../../../../types'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const AutoJoinSetting = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { t } = useTranslation()
  const { values, setFieldValue } = useFormikContext<SingleTeamSettingField>()
  const { refetch } = queries.useGetTeamSetting()
  const updateTeamSetting = mutations.useUpdateTeamSetting()

  const handleToggle = (checked: boolean) => {
    setFieldValue('direct_join_enabled', checked)
    setActiveSectionSubmitting(sectionKey)

    const updatedValues: SingleTeamSettingField = {
      ...values,
      direct_join_enabled: checked,
    }

    updateTeamSetting.mutate(
      {
        teamSetting: updatedValues,
      },
      {
        onSuccess: () => {
          refetch()
          setActiveSectionSubmitting(null)
        },
      },
    )
  }

  return (
    <CardWrapper
      heading={{
        title: t('auto_join_title'),
        subtitle: t('auto_join_subtitle'),
      }}
    >
      <FormGroup check className="form-switch p-0">
        <SwitchInput
          name="direct_join_enabled"
          label={t('turn_on_auto_join')}
          labelClass="mb-0"
          onToggle={handleToggle}
          checked={values?.direct_join_enabled}
          disabled={loading}
        />
      </FormGroup>

    </CardWrapper>
  )
}

export default AutoJoinSetting
