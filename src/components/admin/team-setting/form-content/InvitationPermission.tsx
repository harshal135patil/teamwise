import { useTranslation } from 'react-i18next'
import { TeamRole } from '../../../../constants'
import { SolidButton } from '../../../../shared/button/SolidButton'
import { CardWrapper } from '../../../../shared/card'
import RadioInput from '../../../../shared/form-fields/RadioInput'
import { TeamSettingProps } from '../../../../types/components/TeamSetting'

const InvitationPermission = ({ sectionKey, setActiveSectionSubmitting, loading }: TeamSettingProps) => {
  const { t } = useTranslation()

  return (
    <CardWrapper
      cardProps={{ className: 'custom-permission-card' }}
      heading={{
        title: t('invitation_permission'),
        subtitle: t('manage_permission_settings_to_invite_members_in_this_team'),
      }}
    >
      <RadioInput
        name="themeChoice"
        labelClass="custom-label-title margin-b-19"
        label={t('who_can_invite_team_members')}
        options={[
          { label: 'Admin Access Only', value: TeamRole.Admin },
          { label: 'Every team member (excluding the guest)', value: 'all' },
        ]}
        wrapperClass="radio-secondary"
        formGroupClass="mb-3"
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

export default InvitationPermission
