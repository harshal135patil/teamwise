import { Form, Formik } from 'formik'
import { useMemo, useState } from 'react'
import { Col, Container, Row } from 'reactstrap'
import { mutations, queries } from '../../../api'
import { TeamSettingField } from '../../../types'
import { useTeamSettingSections } from './teamSettingConfig'
import { stringify } from '../../../utils'

const TeamSettingOld = () => {
const { data: fetchedTeamSetting, refetch } = queries.useGetTeamSetting()
  const updateTeamSetting = mutations.useUpdateTeamSetting()
  const sections = useTeamSettingSections()
  const [activeSectionSubmitting, setActiveSectionSubmitting] = useState<string | null>(null)

  const parsedInitialValues:any = useMemo(() => {
    const raw = fetchedTeamSetting?.teamSetting

    if (!raw) return null

    return {
      ...raw,
      approved_domains: (() => {
        try {
          return Array.isArray(raw.approved_domains) ? raw.approved_domains : JSON.parse(raw.approved_domains || '[]')
        } catch {
          return []
        }
      })(),
    }
  }, [fetchedTeamSetting])

  const handleSubmit = (values: TeamSettingField) => {
    const payload = {
      ...values,
      approved_domains: stringify(values.approved_domains),
    }

    updateTeamSetting.mutate(
      { ...payload, teamSetting: payload },
      { 
        onSuccess: () => {
          refetch()
        },
      },
    )
  }

  // if (isLoading || !parsedInitialValues) return <Loader />

  return (
    <>
      <Formik initialValues={parsedInitialValues} onSubmit={handleSubmit} enableReinitialize>
        <Form className='custom-team-permission'>
          <Container fluid>
          <Row>
              {sections.map(({ component: Component, key, col }) => (
                <Col xl={col ? col : "6"} key={key}>
                  <Component
                    loading={updateTeamSetting.isPending && activeSectionSubmitting === key}
                    setActiveSectionSubmitting={setActiveSectionSubmitting}
                    sectionKey={key}
                  />
                </Col>
              ))}
            </Row>
          </Container>
        </Form>
      </Formik>
    </>
  )
}

export default TeamSettingOld

// import { Form, Formik } from 'formik'
// import { useState } from 'react'
// import { Col, Container, Row, TabContent, TabPane } from 'reactstrap'
// import { mutations, queries } from '../../../api'
// import { toaster } from '../../../utils/custom-functions'
// import { CardWrapper } from '../../../shared/card'
// import TabHeader from '../../../shared/tab/TabHeader'
// import { SolidButton } from '../../../shared/button'

// const Setting = () => {
//   const [activeTab, setActiveTab] = useState('general')
//   const { data } = queries.useGetTeamSetting()
//   const { mutate, isPending } = mutations.useUpdateTeamSetting()

//   const handleSubmit = (values: any) => {
//     mutate(values, {
//       onSuccess: () => {
//         toaster('success', 'Settings updated successfully')
//       },
//     })
//   }
//   const tabItems = [
//     { id: 'general', icon: 'setting-stroke', label: 'General' },
//     { id: 'permissions', icon: 'mail-stroke', label: 'Permissions' },
//     { id: 'file_sharing', icon: 'mail-stroke', label: 'File Sharing ' },
//     { id: 'notification_messages', icon: 'mail-stroke', label: 'Notifications & Messages' },
//   ]
//   return (
//     <Formik
//       enableReinitialize
//       initialValues={{
//         require_approval_to_join: data?.teamSetting?.require_approval_to_join || '',
//         invite_only: data?.teamSetting?.require_approval_to_join || '',
//         approved_domains: data?.teamSetting?.approved_domains || [],
//         block_all_other_domains: data?.teamSetting?.block_all_other_domains || false,
//         invitation_permission: data?.teamSetting?.invitation_permission || 'admin',
//         email_notifications_enabled: data?.teamSetting?.email_notifications_enabled || true,
//         direct_join_enabled: data?.teamSetting?.direct_join_enabled || false,
//         members_can_create_channels: data?.teamSetting?.members_can_create_channels || true,
//         message_retention_days: data?.teamSetting?.message_retention_days || 90,
//         notifications_default: data?.teamSetting?.notifications_default || 'all',
//         public_channel_creation_permission: data?.teamSetting?.public_channel_creation_permission || 'all',
//         // allowed_public_channel_creator_ids:  data?.teamSetting?.all null,
//         private_channel_creation_permission: data?.teamSetting?.private_channel_creation_permission || 'admin',
//         // allowed_private_channel_creator_ids:   data?.teamSetting?.require_approval_to_join|| null,
//         channel_creation_limit_per_user: data?.teamSetting?.channel_creation_limit_per_user || 20,
//         file_sharing_access: data?.teamSetting?.file_sharing_access || 'admin',
//         file_sharing_type_scope: data?.teamSetting?.file_sharing_type_scope || 'all',
//         allowed_file_upload_types: data?.teamSetting?.allowed_file_upload_types || [],
//         // allowed_file_upload_member_ids:  data?.teamSetting?.al|| null,
//         team_file_upload_limit_mb: data?.teamSetting?.team_file_upload_limit_mb || 1000,
//         member_file_upload_limit_mb: data?.teamSetting?.member_file_upload_limit_mb || 100,
//         timezone: data?.teamSetting?.timezone || 'UTC',
//         visibility: data?.teamSetting?.visibility || 'public',
//       }}
//       // validationSchema={yupObject({})}
//       onSubmit={handleSubmit}
//     >
//       {() => (
//         <Container fluid>
//           <Row>
//             <Col xl="12">
//               <CardWrapper
//                 heading={{
//                   title: 'Settings',
//                 }}
//               >
//                 <Form className="login-form">
//                   <TabHeader activeId={activeTab} setActiveId={setActiveTab} tabs={tabItems} />
//                   <TabContent activeTab={activeTab}>
//                     <TabPane tabId="general">{/* <GeneralTab /> */}</TabPane>
//                     <TabPane tabId="permissions">{/* <EmailConfigurationTab /> */}</TabPane>
//                     <TabPane tabId="file_sharing">{/* <EmailConfigurationTab /> */}</TabPane>
//                     <TabPane tabId="notification_messages">{/* <EmailConfigurationTab /> */}</TabPane>
//                   </TabContent>
//                   <div className="form-actions">
//                     <SolidButton loading={isPending} color="secondary" title="submit" type="submit" />
//                   </div>
//                 </Form>
//               </CardWrapper>
//             </Col>
//           </Row>
//         </Container>
//       )}
//     </Formik>
//   )
// }
// export default Setting
