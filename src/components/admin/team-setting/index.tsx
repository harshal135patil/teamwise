import { Form, Formik } from 'formik'
import { useState } from 'react'
import { Accordion, AccordionBody, AccordionHeader, AccordionItem, Col, Container, Row } from 'reactstrap'
import { mutations, queries } from '../../../api'
import { FALLBACKS, TeamRole } from '../../../constants'
import { SolidButton } from '../../../shared/button'
import { CardWrapper } from '../../../shared/card'
import { toaster } from '../../../utils/custom-functions'
import AutoAddUsers from './AutoAddUsers'
import ChannelManagement from './ChannelManagement'
import FileSharingTab from './FileSharingTab'
import GeneralTab from './GeneralTab'
import InviteMembers from './InviteMembers'
import NotificationAndMessageTab from './NotificationAndMessageTab'
import PermissionsTab from './PermissionsTab'
import TeamSignUp from './TeamSignUp'

const TeamSetting = () => {
  const [open, setOpen] = useState<string>('1')
  const { data } = queries.useGetTeamSetting()
  const { mutate, isPending } = mutations.useUpdateTeamSetting()

  const handleSubmit = (values: any) => {
    mutate(values, {
      onSuccess: () => {
        toaster('success', 'Team Settings updated successfully')
      },
    })
  }
  const toggle = (id: string) => {
    setOpen(id)
  }

  return (
    <Formik
      enableReinitialize
      initialValues={{
        // general tab
        timezone: data?.teamSetting?.timezone || 'UTC',
        visibility: data?.teamSetting?.visibility || 'public',
        direct_join_enabled: data?.teamSetting?.direct_join_enabled || false,
        // permissions tab
        invitation_permission: data?.teamSetting?.invitation_permission || TeamRole.Admin,
        require_approval_to_join: data?.teamSetting?.require_approval_to_join || false,
        public_channel_creation_permission: data?.teamSetting?.public_channel_creation_permission || 'all',
        private_channel_creation_permission: data?.teamSetting?.private_channel_creation_permission || TeamRole.Admin,
        allowed_public_channel_creator_ids: data?.teamSetting?.allowed_public_channel_creator_ids || [],
        allowed_private_channel_creator_ids: data?.teamSetting?.allowed_private_channel_creator_ids || [],
        invite_only: data?.teamSetting?.invite_only || true,
        approved_domains: data?.teamSetting?.approved_domains || [],
        block_all_other_domains: data?.teamSetting?.block_all_other_domains || false,
        channel_creation_limit_per_user: data?.teamSetting?.channel_creation_limit_per_user || 20,
        // Messages tab
        email_notifications_enabled: data?.teamSetting?.email_notifications_enabled || true,
        message_retention_days: data?.teamSetting?.message_retention_days || 90,
        notifications_default: data?.teamSetting?.notifications_default || 'all',
        // File sharing tab
        file_sharing_access: data?.teamSetting?.file_sharing_access || TeamRole.Admin,
        file_sharing_type_scope: data?.teamSetting?.file_sharing_type_scope || 'all',
        allowed_file_upload_types: data?.teamSetting?.allowed_file_upload_types || [],
        allowed_file_upload_member_ids: data?.teamSetting?.allowed_file_upload_member_ids || [],
        team_file_upload_limit_mb: data?.teamSetting?.team_file_upload_limit_mb || 1000,
        member_file_upload_limit_mb: data?.teamSetting?.member_file_upload_limit_mb || 100,
        // General tab
        audio_calls_enabled: data?.teamSetting?.audio_calls_enabled || FALLBACKS.AudioCalls,
        video_calls_enabled: data?.teamSetting?.video_calls_enabled || FALLBACKS.VideoCalls,
        audio_messages_enabled: data?.teamSetting?.audio_messages_enabled || FALLBACKS.AudioMessages,
        screen_sharing_in_calls_enabled: data?.teamSetting?.screen_sharing_in_calls_enabled || FALLBACKS.ScreenSharing,
        maximum_message_length: data?.teamSetting?.maximum_message_length || FALLBACKS.MaxMessageLength,
        default_theme_mode: data?.teamSetting?.default_theme_mode || FALLBACKS.DefaultThemeMode,
      }}
      // validationSchema={yupObject({})}
      onSubmit={handleSubmit}
    >
      {() => (
        <Container fluid>
          <Row>
            <Col xl="12">
              <CardWrapper
                heading={{
                  title: 'team_permissions',
                }}
              >
                <Form className="login-form vertical-tabs ">
                  <Row>
                    <Col xl="6">
                      <Accordion open={open} toggle={toggle}>
                        <AccordionItem>
                          <AccordionHeader targetId="1">Invite Members</AccordionHeader>
                          <AccordionBody accordionId="1">
                            <InviteMembers />
                          </AccordionBody>
                        </AccordionItem>

                        <AccordionItem>
                          <AccordionHeader targetId="2">Team sign up permissions</AccordionHeader>
                          <AccordionBody accordionId="2">
                            <TeamSignUp />
                          </AccordionBody>
                        </AccordionItem>

                        <AccordionItem>
                          <AccordionHeader targetId="3">Automatically add users to the team</AccordionHeader>
                          <AccordionBody accordionId="3">
                            <AutoAddUsers />
                          </AccordionBody>
                        </AccordionItem>

                        <AccordionItem>
                          <AccordionHeader targetId="4">Channel Management</AccordionHeader>
                          <AccordionBody accordionId="4">
                            <ChannelManagement />
                          </AccordionBody>
                        </AccordionItem>

                        {/* <AccordionItem>
                        <AccordionHeader targetId="1">General</AccordionHeader>
                        <AccordionBody accordionId="1">
                          <GeneralTab />
                        </AccordionBody>
                      </AccordionItem> */}
                      </Accordion>
                    </Col>
                    <Col xl="6">
                      <Accordion open={open} toggle={toggle}>
                        <AccordionItem>
                          <AccordionHeader targetId="5">Permissions</AccordionHeader>
                          <AccordionBody accordionId="5">
                            <PermissionsTab />
                          </AccordionBody>
                        </AccordionItem>

                        <AccordionItem>
                          <AccordionHeader targetId="6">File sharing permissions</AccordionHeader>
                          <AccordionBody accordionId="6">
                            <FileSharingTab />
                          </AccordionBody>
                        </AccordionItem>

                        <AccordionItem>
                          <AccordionHeader targetId="7">Notifications & Messages</AccordionHeader>
                          <AccordionBody accordionId="7">
                            <NotificationAndMessageTab />
                          </AccordionBody>
                        </AccordionItem>
                        <AccordionItem>
                          <AccordionHeader targetId="8">General</AccordionHeader>
                          <AccordionBody accordionId="8">
                            <GeneralTab />
                          </AccordionBody>
                        </AccordionItem>

                        {/* <AccordionItem>
                        <AccordionHeader targetId="1">General</AccordionHeader>
                        <AccordionBody accordionId="1">
                          <GeneralTab />
                        </AccordionBody>
                      </AccordionItem> */}
                      </Accordion>
                    </Col>
                    <div className="form-actions">
                      <SolidButton loading={isPending} color="primary" title="submit" type="submit" />
                    </div>
                  </Row>
                </Form>
              </CardWrapper>
            </Col>
          </Row>
        </Container>
      )}
    </Formik>
  )
}
export default TeamSetting

// import { Form, Formik } from 'formik'
// import { useMemo, useState } from 'react'
// import { Col, Container, Row, TabContent, TabPane } from 'reactstrap'
// import { mutations, queries } from '../../../api'
// import { SolidButton } from '../../../shared/button'
// import { CardWrapper } from '../../../shared/card'
// import TabHeader from '../../../shared/tab/TabHeader'
// import { toaster } from '../../../utils/custom-functions'
// import FileSharingTab from './FileSharingTab'
// import GeneralTab from './GeneralTab'
// import NotificationAndMessageTab from './NotificationAndMessageTab'
// import PermissionsTab from './PermissionsTab'

// const TeamSetting = () => {
//   const [activeTab, setActiveTab] = useState('1')
//   const { data } = queries.useGetTeamSetting()
//   const { mutate, isPending } = mutations.useUpdateTeamSetting()

//   // Parse initial values properly like your working version
//   const parsedInitialValues = useMemo(() => {
//     const raw = data?.teamSetting

//     if (!raw) return {
//       require_approval_to_join: false,
//       invite_only: true,
//       approved_domains: [],
//       block_all_other_domains: false,
//       invitation_permission: 'admin',
//       email_notifications_enabled: true,
//       direct_join_enabled: false,
//       members_can_create_channels: true,
//       message_retention_days: 90,
//       notifications_default: 'all',
//       public_channel_creation_permission: 'all',
//       allowed_public_channel_creator_ids: [],
//       private_channel_creation_permission: 'admin',
//       allowed_private_channel_creator_ids: [],
//       channel_creation_limit_per_user: 20,
//       file_sharing_access: 'admin',
//       file_sharing_type_scope: 'all',
//       allowed_file_upload_types: [],
//       allowed_file_upload_member_ids: [],
//       team_file_upload_limit_mb: 1000,
//       member_file_upload_limit_mb: 100,
//       timezone: 'UTC',
//       visibility: 'public',
//     }

//     return {
//       ...raw,
//       // Parse approved_domains properly
//       approved_domains: (() => {
//         try {
//           return Array.isArray(raw.approved_domains) ? raw.approved_domains : JSON.parse(raw.approved_domains || '[]')
//         } catch {
//           return []
//         }
//       })(),
//       // Ensure boolean fields are properly set
//       require_approval_to_join: raw.require_approval_to_join || false,
//       invite_only: raw.invite_only !== undefined ? raw.invite_only : true,
//       direct_join_enabled: raw.direct_join_enabled || false,
//       block_all_other_domains: raw.block_all_other_domains || false,
//     }
//   }, [data])

//   const handleSubmit = (values: any) => {
//     // Prepare payload like your working version
//     const payload = {
//       ...values,
//       approved_domains: JSON.stringify(values.approved_domains),
//     }

//     mutate(payload, {
//       onSuccess: () => {
//         toaster('success', 'Team Settings updated successfully')
//       },
//     })
//   }

//   const tabItems = [
//     { id: '1', icon: 'setting-stroke', label: 'general' },
//     { id: '2', icon: 'security', label: 'permissions' },
//     { id: '3', icon: 'file-transfer', label: 'file_sharing' },
//     { id: '4', icon: 'chat-new', label: 'notifications_messages' },
//   ]

//   return (
//     <Formik
//       enableReinitialize
//       initialValues={parsedInitialValues}
//       onSubmit={handleSubmit}
//     >
//       {() => (
//         <Container fluid>
//           <Row>
//             <Col xl="12">
//               <CardWrapper
//                 heading={{
//                   title: 'team_settings',
//                 }}
//               >
//                 <Form className="login-form vertical-tabs">
//                   <Row>
//                     <Col xl="3" lg="4">
//                       <TabHeader vertical activeId={activeTab} setActiveId={setActiveTab} tabs={tabItems} />
//                     </Col>
//                     <Col xl="9" lg="8">
//                       <TabContent activeTab={activeTab}>
//                         <TabPane tabId="1">
//                           <GeneralTab />
//                         </TabPane>
//                         <TabPane tabId="2">
//                           <PermissionsTab />
//                         </TabPane>
//                         <TabPane tabId="3">
//                           <FileSharingTab />
//                         </TabPane>
//                         <TabPane tabId="4">
//                           <NotificationAndMessageTab />
//                         </TabPane>
//                       </TabContent>
//                     </Col>
//                     <div className="form-actions">
//                       <SolidButton loading={isPending} color="secondary" title="submit" type="submit" />
//                     </div>
//                   </Row>
//                 </Form>
//               </CardWrapper>
//             </Col>
//           </Row>
//         </Container>
//       )}
//     </Formik>
//   )
// }

// export default TeamSetting
