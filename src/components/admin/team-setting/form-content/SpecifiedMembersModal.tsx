// import { useFormikContext } from 'formik'
// import { FormGroup, InputGroup } from 'reactstrap'
// import { useTranslation } from 'react-i18next'
// import ModalFormWrapper from '../../widgets/ModalFormWrapper'
// import { queries } from '../../../../api'
// import { SearchableSelectInput } from '../../../../shared/form-fields'
// import { OptionType } from '../../../../types'
// import { SpecifiedMembersModalProps } from '../../../../types/components/TeamSetting'

// const SpecifiedMembersModal = ({ isOpen, toggle, onSave, type }: SpecifiedMembersModalProps) => {
//   const { t } = useTranslation()
//   const { values, setFieldValue } = useFormikContext<any>()
//   const { data, isLoading } = queries.useGetTeamMembersList()

//   const members = data?.members || []

//   const idsField = type === 'public' ? 'allowed_public_channel_creator_ids' : 'allowed_private_channel_creator_ids'

//   let selectedIds = values?.[idsField] || []

//   if (typeof selectedIds === 'string') {
//     try {
//       selectedIds = JSON.parse(selectedIds)
//     } catch {
//       selectedIds = []
//     }
//   }

//   const memberOptions: OptionType[] = members.map((member: any) => ({
//     label: member.name || member.email,
//     value: member.id,
//   }))

//   const selectedMemberOptions: OptionType[] = memberOptions.filter((opt) => selectedIds.includes(opt.value))

//   const handleChange = (selected: OptionType | OptionType[] | null) => {
//     const selectedArray = Array.isArray(selected) ? selected : selected ? [selected] : []
//     const selectedIds = selectedArray.map((opt) => opt.value)
//     setFieldValue(idsField, selectedIds)
//   }

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault()
//     onSave(values[idsField] || [])
//   }

//   const title = type === 'public' ? t('add_members_for_public_channels') : t('add_members_for_private_channels')

//   return (
//     <ModalFormWrapper
//       isOpen={isOpen}
//       toggle={toggle}
//       title={title}
//       iconId="user-add"
//       isLoading={isLoading}
//       submitLabel={t('save')} 
//       cancelLabel={t('cancel')}
//       onSubmit={handleSubmit}
//     >
//       <label className="margin-b-12 f-w-500">{t('team_members_name_email')}</label>
//       <FormGroup>
//         <InputGroup className="gap-2 flex-nowrap align-items-start">
//           <SearchableSelectInput
//             name={idsField}
//             options={memberOptions}
//             value={selectedMemberOptions}
//             isMulti
//             showAddButton
//             onAddClick={(option) => {
//               if (!selectedIds.includes(option.value)) {
//                 setFieldValue(idsField, [...selectedIds, option.value])
//               }
//             }}
//             placeholder={t('enter_name_or_email')}
//             formGroupClass="w-100"
//             onOptionChange={handleChange}
//           />
//         </InputGroup>
//       </FormGroup>

//       <p className="text-muted small mt-2">{t('channel_creation_permission_note')}</p>
//     </ModalFormWrapper>
//   )
// }

// export default SpecifiedMembersModal

import { useFormikContext } from 'formik'
import { SpecifiedMembersModalProps } from '../../../../types/components/TeamSetting'

const SpecifiedMembersModal = ({ type }: SpecifiedMembersModalProps) => {
  // const { t } = useTranslation()
  const { values, } = useFormikContext<any>()
  // const { data } = queries.useGetTeamMembersList()

  // const members = data?.members || []
  const idsField = type === 'public' ? 'allowed_public_channel_creator_ids' : 'allowed_private_channel_creator_ids'

  let selectedIds = values?.[idsField] || []
  if (typeof selectedIds === 'string') {
    try {
      selectedIds = JSON.parse(selectedIds)
    } catch {
      selectedIds = []
    }
  }

  // const memberOptions: OptionType[] = members.map((member: any) => ({
  //   label: member.name || member.email,
  //   value: member.id,
  // }))

  // const selectedMemberOptions: OptionType[] = memberOptions.filter((opt) => selectedIds.includes(opt.value))

  // const handleChange = (selected: OptionType | OptionType[] | null) => {
  //   const selectedArray = Array.isArray(selected) ? selected : selected ? [selected] : []
  //   const selectedIds = selectedArray.map((opt) => opt.value)
  //   setFieldValue(idsField, selectedIds)
  // }

  // const handleSubmit = () => {
  //   onSave(values[idsField] || [])
  // }

  // const title = type === 'public' ? t('add_public_channel_creators') : t('add_private_channel_creators')

  return (
    // <CommonModal
    //   isOpen={isOpen}
    //   toggle={toggle}
    //   title={title}
    //   showFooter
    //   confirmButton={{
    //     text: t('save'),
    //     color: 'secondary',
    //     onClick: handleSubmit,
    //     isLoading,
    //   }}
    //   cancelButton={{
    //     text: t('cancel'),
    //     color: 'light',
    //     onClick: toggle,
    //   }}
    // >
    //   {/* <label className="margin-b-12 f-w-500">{t('team_members_name_email')}</label> */}
    //   <FormGroup>
    //     <InputGroup className="gap-2 flex-nowrap align-items-start">
    //       <SearchableSelectInput
    //         layout="vertical"
    //         name={idsField}
    //         options={memberOptions}
    //         value={selectedMemberOptions}
    //         isMulti
    //         showAddButton
    //         onAddClick={(option) => {
    //           if (!selectedIds.includes(option.value)) {
    //             setFieldValue(idsField, [...selectedIds, option.value])
    //           }
    //         }}
    //         placeholder={t('enter_name_or_email')}
    //         formGroupClass="w-100"
    //         onOptionChange={handleChange}
    //       />
    //     </InputGroup>
    //   </FormGroup>
    //   <p className="text-muted small mt-2">{t('channel_creation_permission_note')}</p>
    // </CommonModal>

    <div>cdcdcdc</div>
  )
}

export default SpecifiedMembersModal
