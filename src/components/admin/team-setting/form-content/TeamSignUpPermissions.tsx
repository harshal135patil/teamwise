import { useEffect } from 'react'
import { useFormikContext } from 'formik'
import { CardWrapper } from '../../../../shared/card'
import { useTranslation } from 'react-i18next'
import { SolidButton } from '../../../../shared/button'
import { RadioWithTagInput, SwitchInput } from '../../../../shared/form-fields'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const TeamSignUpPermissions = ({ loading }: TeamSettingProps) => {
  const { values, setFieldValue, isSubmitting } = useFormikContext<any>()
  const { t } = useTranslation()

  useEffect(() => {
    if (typeof values?.approved_domains === 'string') {
      try {
        const parsed = JSON.parse(values?.approved_domains)
        setFieldValue('approved_domains', parsed)
      } catch (error) {
        setFieldValue('approved_domains', [])
      }
    }
  }, [])

  return (
    <CardWrapper
      heading={{
        title: t('team_sign_up_permissions'),
        subtitle: t('team_sign_up_permissions_description'),
      }}
    >
      <SwitchInput
      formGroupClass='margin-b-18'
        name="require_approval_to_join"
        label={t('require_approval_before_joining')}
        onToggle={(checked) => setFieldValue('require_approval_to_join', checked)}
        checked={values?.require_approval_to_join}
        disabled={isSubmitting}
        labelClass="mb-0" 
      />
      <RadioWithTagInput
        name="approved_domains"
        label={t('team_sign_up_permissions')}
        radioOptions={[
          {
            value: 'invite_only',
            label: t('invited_members_only'),
            showTagInput: true,
            checkboxAbove: {
              name: 'approved_domains',
              label: t('approved_domains_description'),
              show: true,
            },
            checkboxBelow: {
              name: 'block_all_other_domains',
              label: t('block_all_other_domains_description', {
                domain: 'listed domains',
              }),
              show: true,
            },
          },
          {
            value: 'direct_join_enabled',
            label: t('anyone_can_join'),
          },
        ]}
        placeholder={t('add_more_domains')}
      />

      <div className="pt-3 text-end">
        <SolidButton type="submit" className="btn-lg-secondary" title={t('save')} loading={loading} />
      </div>
    </CardWrapper>
  )
}

export default TeamSignUpPermissions
