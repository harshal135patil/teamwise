// // FULLY UPDATED CODE

// import { Formik, Form as FormikForm } from 'formik'
// import { useEffect, useMemo, useState } from 'react'
// import { useTranslation } from 'react-i18next'
// import { useLocation, useNavigate } from 'react-router-dom'
// import { Col, Container, Label, Row } from 'reactstrap'
// import { mutations, queries } from '../../../api'
// import { ROUTES, STORAGE_KEYS } from '../../../constants'
// import { SolidButton } from '../../../shared/button'
// import { CardWrapper } from '../../../shared/card'
// import { SearchableSelectInput } from '../../../shared/form-fields'
// import CheckboxInput from '../../../shared/form-fields/CheckboxInput'
// import RadioWithTagInput from '../../../shared/form-fields/RadioWithTagInput'
// import TextInput from '../../../shared/form-fields/TextInput'
// import { SvgIcon } from '../../../shared/icons'
// import { CustomFieldFormValues, OptionType } from '../../../types'
// import { getStorage } from '../../../utils'
// import { toaster } from '../../../utils/custom-functions'

// const CreateCustomFieldForm = () => {
//   const { t } = useTranslation()
//   const navigate = useNavigate()
//   const location = useLocation()
//   const customFieldData = location.state?.customField
//   const isEdit = !!customFieldData?.id

//   const { data } = queries.useGetCustomFieldList()
//   const { mutate: createCustomField, isPending } = mutations.useCreateCustomField()
//   const { mutate: updateCustomField } = mutations.useCustomFieldUpdate()

//   const fieldMap = useMemo(() => {
//     const map: Record<string, OptionType[]> = {}
//     data?.fields.forEach((field) => {
//       if (field.field_name && field.value) {
//         const valuesArray =
//           typeof field.value === 'string'
//             ? field.value.split(',').map((v: string) => ({ label: v.trim(), value: v.trim() }))
//             : []
//         map[field.field_name] = valuesArray
//       }
//     })
//     return map
//   }, [data])

//   const [showParentWarning, setShowParentWarning] = useState(false)
//   const [showParentConditions, setShowParentConditions] = useState(false)
//   const [parentConditions, setParentConditions] = useState<
//     { selectedField: OptionType | null; selectedValue: OptionType | null }[]
//   >([{ selectedField: null, selectedValue: null }])

//   const initialValues: CustomFieldFormValues = {
//     field_name: customFieldData?.field_name || '',
//     description: customFieldData?.description || '',
//     values: customFieldData?.value?.split(',') || [],
//     user_ids: '',
//     parent_field_condition: '',
//     is_mandatory: customFieldData?.is_mandatory ?? false,
//     is_user_editable: customFieldData?.is_user_editable ?? false,
//     use_parent_condition: !!customFieldData?.parent_field_condition,
//   }

//   useEffect(() => {
//     if (customFieldData?.parent_field_condition) {
//       try {
//         const parsed =
//           typeof customFieldData.parent_field_condition === 'string'
//             ? JSON.parse(customFieldData.parent_field_condition)
//             : customFieldData.parent_field_condition

//         const mapped = parsed.map((cond: any) => ({
//           selectedField: { label: cond.field, value: cond.field },
//           selectedValue: { label: cond.value, value: cond.value },
//         }))
//         setParentConditions(mapped)
//         setShowParentConditions(true)
//       } catch (e) {
//         console.error('Invalid JSON in parent_field_condition')
//       }
//     }
//   }, [customFieldData])

//   const handleSubmit = (values: CustomFieldFormValues) => {
//

//     const parentConditionsFormatted =
//       values.use_parent_condition && showParentConditions
//         ? parentConditions
//             .filter((cond) => cond.selectedField && cond.selectedValue)
//             .map((cond) => ({
//               field: cond.selectedField?.value,
//               value: cond.selectedValue?.value,
//             }))
//         : []

//     const payload = {
//       ...values,
//       value: values.values.join(','),
//       parent_field_condition: parentConditionsFormatted,
//       team_id: team.teamId,
//       user_id: team?.userId,
//       action: isEdit ? 'update' : 'create',
//     }

//     delete (payload as any).values

//     const errorHandler = (error: any) => {
//       const errorMsg =
//         error?.response?.data?.message ||
//         error?.message ||
//         (Array.isArray(error?.response?.data) ? error.response.data.map((e: any) => e?.message).join(', ') : '')

//       toaster('error', errorMsg)
//     }

//     if (isEdit) {
//       updateCustomField(
//         { id: customFieldData.id, ...payload },
//         {
//           onSuccess: () => {
//             navigate(ROUTES.ADMIN.CUSTOM_FIELDS)
//           },
//           onError: errorHandler,
//         },
//       )
//     } else {
//       createCustomField(payload, {
//         onSuccess: () => {
//           navigate(ROUTES.ADMIN.CUSTOM_FIELDS)
//         },
//         onError: errorHandler,
//       })
//     }
//   }

//   const addCondition = () => {
//     const last = parentConditions[parentConditions.length - 1]
//     if (!last.selectedField || !last.selectedValue) {
//       setShowParentWarning(true)
//       return
//     }
//     setShowParentWarning(false)
//     setParentConditions((prev) => [...prev, { selectedField: null, selectedValue: null }])
//   }

//   const removeCondition = (index: number) => {
//     setParentConditions((prev) => {
//       if (prev.length === 1) return prev
//       return prev.filter((_, i) => i !== index)
//     })
//   }

//   const handleConditionFieldChange = (index: number, selected: OptionType | null) => {
//     setParentConditions((prev) =>
//       prev.map((item, i) => (i === index ? { ...item, selectedField: selected, selectedValue: null } : item)),
//     )
//   }

//   const handleConditionValueChange = (index: number, selected: OptionType | null) => {
//     setParentConditions((prev) => prev.map((item, i) => (i === index ? { ...item, selectedValue: selected } : item)))
//   }

//   return (
//     <Container fluid>
//       <Row>
//         <Col xl="12">
//           <CardWrapper heading={{ title: isEdit ? 'edit_custom_field' : 'create_custom_field' }}>
//             <Formik
//               initialValues={initialValues}
//               // validationSchema={nameSchema}
//               onSubmit={handleSubmit}
//               enableReinitialize
//             >
//               {({ values, setFieldValue }) => {
//                 useEffect(() => {
//                   setShowParentConditions(values.use_parent_condition || false)
//                 }, [values.use_parent_condition])

//                 return (
//                   <FormikForm className="login-form custom-field">
//                     <Row md="12">
//                       <Col md="6">
//                         <TextInput
//                           layout="vertical"
//                           className="custom-input "
//                           formGroupClass="margin-b-25"
//                           label={t('give_your_field_a_name')}
//                           name="field_name"
//                           labelClass="margin-b-10"
//                           placeholder={t('enter_name')}
//                         />
//                         <TextInput
//                           layout="vertical"
//                           formGroupClass="margin-b-25"
//                           labelClass="margin-b-10"
//                           className="custom-input"
//                           label={t('description_of_the_field')}
//                           name="description"
//                           placeholder={t('enter_description')}
//                         />
//                         <RadioWithTagInput
//                           layout="vertical"
//                           name="approved_domains"
//                           label="Signup Options"
//                           radioOptions={[
//                             {
//                               value: 'list',
//                               label: 'Provide a list of values from which to select.',
//                               showTagInput: true,
//                               checkboxAbove: {
//                                 show: false,
//                               },
//                               checkboxBelow: {
//                                 name: 'allow_custom_domains',
//                                 label: 'Allow users to enter custom values',
//                                 show: true,
//                               },
//                             },
//                             {
//                               value: 'team_members',
//                               label: 'Allow users to pick other team members as a value',
//                             },
//                           ]}
//                         />
//                       </Col>
//                       <Col md="6">
//                         <Label className="form-label">{t('additional_parameters')}</Label>

//                         <CheckboxInput
//                           customClass
//                           name="use_parent_condition"
//                           labelClass="custom-form-label"
//                           label="select_a_parent_for_this_field"
//                           onChange={(e: ChangeEvent<HTMLInputElement>) => {
//                             const checked = e.target.checked
//                             setFieldValue('use_parent_condition', checked)
//                             setShowParentConditions(checked)
//                             if (!checked) {
//                               setParentConditions([{ selectedField: null, selectedValue: null }])
//                               setShowParentWarning(false)
//                             }
//                           }}
//                         />

//                         {showParentConditions && (
//                           <>
//                             {parentConditions.map((condition, index) => (
//                               <div key={index} className="border p-3 rounded mb-3 custom-tag-values">
//                                 <Label className="form-label">{t('this_custom_field_will_only_appear_when')}</Label>
//                                 <Row className="align-items-center g-2 mb-2">
//                                   <Col md="5">
//                                     <SearchableSelectInput
//                                       layout="vertical"
//                                       options={Object.keys(fieldMap).map((key) => ({
//                                         label: key,
//                                         value: key,
//                                       }))}
//                                       value={condition.selectedField}
//                                       isSearchable={false}
//                                       name={`parent_field_${index}`}
//                                       onOptionChange={(selected) => {
//                                         if (!Array.isArray(selected)) handleConditionFieldChange(index, selected)
//                                       }}
//                                       isClearable
//                                       className="custom-input p-0"
//                                     />
//                                   </Col>
//                                   <Col md="5">
//                                     <SearchableSelectInput
//                                       layout="vertical"
//                                       options={
//                                         condition.selectedField?.value
//                                           ? fieldMap[condition.selectedField.value] || []
//                                           : []
//                                       }
//                                       value={condition.selectedValue}
//                                       onOptionChange={(selected) => {
//                                         if (!Array.isArray(selected)) handleConditionValueChange(index, selected)
//                                       }}
//                                       isSearchable={false}
//                                       isClearable
//                                       name={`parent_value_${index}`}
//                                       className="custom-input p-0"
//                                     />
//                                   </Col>
//                                   <Col md="2">
//                                     <SolidButton
//                                       className="btn-bg-danger"
//                                       disabled={parentConditions.length === 1}
//                                       onClick={() => removeCondition(index)}
//                                     >
//                                       <SvgIcon className="common-svg-hw danger-fill-stroke" iconId="table-delete" />
//                                     </SolidButton>
//                                   </Col>
//                                 </Row>
//                                 {index === parentConditions.length - 1 && showParentWarning && (
//                                   <div className="text-danger small mt-n2 mb-2">
//                                     Please first select previous field values
//                                   </div>
//                                 )}
//                                 {index === parentConditions.length - 1 && (
//                                   <div className="text-center mt-2">
//                                     <SolidButton type="button" color="outline-bg-secondary" onClick={addCondition}>
//                                       + {t('specify_another_parent_value')}
//                                     </SolidButton>
//                                   </div>
//                                 )}
//                               </div>
//                             ))}
//                           </>
//                         )}

//                         <CheckboxInput
//                           customClass
//                           name="is_mandatory"
//                           labelClass="custom-form-label"
//                           label="filling_out_this_custom_field_is_compulsory_for_all_users"
//                         />
//                         <CheckboxInput
//                           customClass
//                           name="is_user_editable"
//                           labelClass="custom-form-label"
//                           label="let_users_change_this_value"
//                         />
//                       </Col>
//                     </Row>

//                     <div className="form-actions mt-3">
//                       <SolidButton
//                         loading={isPending}
//                         title={isEdit ? 'update' : 'save'}
//                         type="submit"
//                         color="secondary"
//                         className="btn btn-secondary"
//                       />
//                       <SolidButton
//                         title="cancel"
//                         color="outline-light"
//                         onClick={() => navigate(ROUTES.ADMIN.CUSTOM_FIELDS)}
//                       />
//                     </div>
//                   </FormikForm>
//                 )
//               }}
//             </Formik>
//           </CardWrapper>
//         </Col>
//       </Row>
//     </Container>
//   )
// }

// export default CreateCustomFieldForm

// CORRECTED CODE

import { Formik, Form as FormikForm } from 'formik'
import { ChangeEvent, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { Col, Container, Label, Row } from 'reactstrap'
import { mutations, queries } from '../../../api'
import { ROUTES } from '../../../constants'
import { SolidButton } from '../../../shared/button'
import { CardWrapper } from '../../../shared/card'
import { SearchableSelectInput } from '../../../shared/form-fields'
import CheckboxInput from '../../../shared/form-fields/CheckboxInput'
import RadioWithTagInput from '../../../shared/form-fields/RadioWithTagInput'
import TextInput from '../../../shared/form-fields/TextInput'
import { SvgIcon } from '../../../shared/icons'
import { useAppSelector } from '../../../store/hooks'
import { CustomFieldFormValues, OptionType } from '../../../types'
import { toaster } from '../../../utils/custom-functions'

const CreateCustomFieldForm = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const customFieldData = location.state?.customField
  const isEdit = !!customFieldData?.id
  const { userTeamData } = useAppSelector((store) => store.team)
  console.log('🚀 ~ CreateCustomFieldForm ~ userTeamData:', userTeamData)
  const { data } = queries.useGetCustomFieldList()
  const { mutate: createCustomField, isPending } = mutations.useCreateCustomField()
  const { mutate: updateCustomField } = mutations.useCustomFieldUpdate()

  const fieldMap = useMemo(() => {
    const map: Record<string, OptionType[]> = {}
    data?.fields.forEach((field) => {
      if (field.field_name && field.value) {
        const valuesArray =
          typeof field.value === 'string'
            ? field.value.split(',').map((v: string) => ({ label: v.trim(), value: v.trim() }))
            : []
        map[field.field_name] = valuesArray
      }
    })
    return map
  }, [data])

  const [showParentWarning, setShowParentWarning] = useState(false)
  const [showParentConditions, setShowParentConditions] = useState(false)
  const [parentConditions, setParentConditions] = useState<
    { selectedField: OptionType | null; selectedValue: OptionType | null }[]
  >([{ selectedField: null, selectedValue: null }])

  // Determine the signup option type based on existing data
  const getSignupOptionType = () => {
    if (!customFieldData) return 'list'

    // If it has values, it's a list type
    if (customFieldData.value && customFieldData.value.trim()) {
      return 'list'
    }

    // If it has user_ids or some indicator it's for team members
    if (customFieldData.user_ids || customFieldData.field_type === 'team_members') {
      return 'team_members'
    }

    return 'list'
  }

  const initialValues: CustomFieldFormValues = {
    field_name: customFieldData?.field_name || '',
    description: customFieldData?.description || '',
    user_ids: customFieldData?.user_ids || '',
    parent_field_condition: customFieldData?.parent_field_condition || '',
    is_mandatory: customFieldData?.is_mandatory ?? false,
    is_user_editable: customFieldData?.is_user_editable ?? false,
    use_parent_condition: !!customFieldData?.parent_field_condition,
    // For RadioWithTagInput - it expects either a string or array
    approved_domains: (() => {
      const signupType = getSignupOptionType()
      if (signupType === 'list' && customFieldData?.value) {
        // Return array with the option value and the actual values
        return [
          signupType,
          ...customFieldData.value
            .split(',')
            .map((v: string) => v.trim())
            .filter((v: any) => v),
        ]
      }
      return signupType
    })(),
    // Add field for custom values allowance
    allow_custom_domains: customFieldData?.allow_custom_values ?? false,
    // Keep values separate for easier access
    values: customFieldData?.value
      ? customFieldData.value
          .split(',')
          ?.map((v: any) => v.trim())
          .filter((v: any) => v)
      : [],
  }

  useEffect(() => {
    if (customFieldData?.parent_field_condition) {
      try {
        const parsed =
          typeof customFieldData.parent_field_condition === 'string'
            ? JSON.parse(customFieldData.parent_field_condition)
            : customFieldData.parent_field_condition

        if (Array.isArray(parsed) && parsed.length > 0) {
          const mapped = parsed.map((cond: any) => ({
            selectedField: { label: cond.field, value: cond.field },
            selectedValue: { label: cond.value, value: cond.value },
          }))
          setParentConditions(mapped)
          setShowParentConditions(true)
        }
      } catch (e) {
        console.error('Invalid JSON in parent_field_condition:', e)
      }
    }
  }, [customFieldData])

  const handleSubmit = (values: CustomFieldFormValues) => {
    const parentConditionsFormatted =
      values.use_parent_condition && showParentConditions
        ? parentConditions
            .filter((cond) => cond.selectedField && cond.selectedValue)
            .map((cond) => ({
              field: cond.selectedField?.value,
              value: cond.selectedValue?.value,
            }))
        : []

    let payload: any = {
      field_name: values.field_name,
      description: values.description,
      is_mandatory: values.is_mandatory,
      is_user_editable: values.is_user_editable,
      parent_field_condition: parentConditionsFormatted.length > 0 ? parentConditionsFormatted : null,
      team_id: userTeamData?.team_id,
      user_id: userTeamData?.user_id,
      action: isEdit ? 'update' : 'create',
    }

    // Extract the actual field type and values from approved_domains
    const selectedFieldType = Array.isArray(values.approved_domains)
      ? values.approved_domains[0]
      : values.approved_domains

    // Handle different field types
    if (selectedFieldType === 'list') {
      // If it's an array, extract values (skip the first element which is the type)
      const fieldValues = Array.isArray(values.approved_domains)
        ? values.approved_domains.slice(1)
        : values.values || []

      payload.value = fieldValues.join(',')
      payload.field_type = 'list'
      payload.allow_custom_values = values?.allow_custom_domains || false
    } else if (selectedFieldType === 'team_members') {
      payload.field_type = 'team_members'
      payload.user_ids = values.user_ids || ''
      payload.value = '' // No predefined values for team member fields
    }

    const errorHandler = (error: any) => {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        (Array.isArray(error?.response?.data)
          ? error.response.data.map((e: any) => e?.message).join(', ')
          : 'An error occurred')

      toaster('error', errorMsg)
    }

    const successHandler = () => {
      toaster('success', isEdit ? 'Custom field updated successfully' : 'Custom field created successfully')
      navigate(ROUTES.ADMIN.CUSTOM_FIELDS)
    }

    if (isEdit) {
      updateCustomField(
        { id: customFieldData.id, ...payload },
        {
          onSuccess: successHandler,
          onError: errorHandler,
        },
      )
    } else {
      createCustomField(payload, {
        onSuccess: successHandler,
        onError: errorHandler,
      })
    }
  }

  const addCondition = () => {
    const last = parentConditions[parentConditions.length - 1]
    if (!last.selectedField || !last.selectedValue) {
      setShowParentWarning(true)
      return
    }
    setShowParentWarning(false)
    setParentConditions((prev) => [...prev, { selectedField: null, selectedValue: null }])
  }

  const removeCondition = (index: number) => {
    setParentConditions((prev) => {
      if (prev.length === 1) {
        // Reset to empty condition instead of removing
        return [{ selectedField: null, selectedValue: null }]
      }
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleConditionFieldChange = (index: number, selected: OptionType | null) => {
    setParentConditions((prev) =>
      prev.map((item, i) => (i === index ? { ...item, selectedField: selected, selectedValue: null } : item)),
    )
    setShowParentWarning(false)
  }

  const handleConditionValueChange = (index: number, selected: OptionType | null) => {
    setParentConditions((prev) => prev.map((item, i) => (i === index ? { ...item, selectedValue: selected } : item)))
    setShowParentWarning(false)
  }

  return (
    <Container fluid>
      {/* <Row>
        <Col xl="12"> */}
      <CardWrapper heading={{ title: isEdit ? 'edit_custom_field' : 'create_custom_field' }}>
        <Formik
          initialValues={initialValues}
          // validationSchema={nameSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values, setFieldValue }) => {
            useEffect(() => {
              setShowParentConditions(values.use_parent_condition || false)
              if (!values.use_parent_condition) {
                setParentConditions([{ selectedField: null, selectedValue: null }])
                setShowParentWarning(false)
              }
            }, [values.use_parent_condition])

            return (
              <FormikForm className="login-form custom-field">
                <Row>
                  <Col md="6">
                    <TextInput
                      layout="vertical"
                      className="custom-input"
                      formGroupClass="margin-b-25"
                      label={t('give_your_field_a_name')}
                      name="field_name"
                      labelClass="margin-b-10"
                      placeholder={t('enter_name')}
                      onlyAlphabets
                      required
                    />

                    <TextInput
                      layout="vertical"
                      formGroupClass="margin-b-25"
                      labelClass="margin-b-10"
                      className="custom-input"
                      label={t('description_of_the_field')}
                      name="description"
                      placeholder={t('enter_description')}
                    />

                    <RadioWithTagInput
                      layout="vertical"
                      name="approved_domains"
                      label="Signup Options"
                      radioOptions={[
                        {
                          value: 'list',
                          label: 'Provide a list of values from which to select.',
                          showTagInput: true,
                          checkboxAbove: {
                            show: false,
                          },
                          checkboxBelow: {
                            name: 'allow_custom_domains',
                            label: 'Allow users to enter custom values',
                            show: true,
                          },
                        },
                        {
                          value: 'team_members',
                          label: 'Allow users to pick other team members as a value',
                          showTagInput: false,
                        },
                      ]}
                    />
                  </Col>

                  <Col md="6">
                    <Label className="form-label">{t('additional_parameters')}</Label>

                    <CheckboxInput
                      customClass
                      name="use_parent_condition"
                      labelClass="custom-form-label"
                      label="select_a_parent_for_this_field"
                      onChange={(e: ChangeEvent<HTMLInputElement>) => {
                        const checked = e.target.checked
                        setFieldValue('use_parent_condition', checked)
                        setShowParentConditions(checked)
                        if (!checked) {
                          setParentConditions([{ selectedField: null, selectedValue: null }])
                          setShowParentWarning(false)
                          setFieldValue('parent_field_condition', '')
                        }
                      }}
                    />

                    {showParentConditions && (
                      <div className="parent-conditions-container">
                        {parentConditions.map((condition, index) => (
                          <div key={index} className="border p-3 rounded mb-3 custom-tag-values">
                            <Label className="form-label">{t('this_custom_field_will_only_appear_when')}</Label>
                            <Row className="align-items-center g-2 mb-2">
                              <Col md="5">
                                <SearchableSelectInput
                                  layout="vertical"
                                  options={Object.keys(fieldMap).map((key) => ({
                                    label: key,
                                    value: key,
                                  }))}
                                  value={condition.selectedField}
                                  isSearchable={false}
                                  name={`parent_field_${index}`}
                                  onOptionChange={(selected) => {
                                    if (!Array.isArray(selected)) handleConditionFieldChange(index, selected)
                                  }}
                                  isClearable
                                  className="custom-input p-0"
                                  placeholder="Select field"
                                />
                              </Col>
                              <Col md="5">
                                <SearchableSelectInput
                                  layout="vertical"
                                  options={
                                    condition.selectedField?.value ? fieldMap[condition.selectedField.value] || [] : []
                                  }
                                  value={condition.selectedValue}
                                  onOptionChange={(selected) => {
                                    if (!Array.isArray(selected)) handleConditionValueChange(index, selected)
                                  }}
                                  isSearchable={false}
                                  isClearable
                                  name={`parent_value_${index}`}
                                  className="custom-input p-0"
                                  placeholder="Select value"
                                  // isDisabled={!condition.selectedField}
                                />
                              </Col>
                              <Col md="2">
                                <SolidButton
                                  className="btn-bg-danger"
                                  disabled={parentConditions.length === 1}
                                  onClick={() => removeCondition(index)}
                                  type="button"
                                >
                                  <SvgIcon className="common-svg-hw danger-fill-stroke" iconId="table-delete" />
                                </SolidButton>
                              </Col>
                            </Row>

                            {index === parentConditions.length - 1 && showParentWarning && (
                              <div className="text-danger small mt-n2 mb-2">
                                Please first select previous field values
                              </div>
                            )}

                            {index === parentConditions.length - 1 && (
                              <div className="text-center mt-2">
                                <SolidButton type="button" color="outline-bg-secondary" onClick={addCondition}>
                                  + {t('specify_another_parent_value')}
                                </SolidButton>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <CheckboxInput
                      customClass
                      name="is_mandatory"
                      labelClass="custom-form-label"
                      label="filling_out_this_custom_field_is_compulsory_for_all_users"
                    />

                    <CheckboxInput
                      customClass
                      name="is_user_editable"
                      labelClass="custom-form-label"
                      label="let_users_change_this_value"
                    />
                  </Col>
                </Row>

                <div className="form-actions mt-3">
                  <SolidButton
                    loading={isPending}
                    title={isEdit ? 'update' : 'save'}
                    type="submit"
                    color="secondary"
                    className="btn btn-secondary"
                  />
                  <SolidButton
                    title="cancel"
                    color="outline-light"
                    type="button"
                    onClick={() => navigate(ROUTES.ADMIN.CUSTOM_FIELDS)}
                  />
                </div>
              </FormikForm>
            )
          }}
        </Formik>
      </CardWrapper>
      {/* </Col>
      </Row> */}
    </Container>
  )
}

export default CreateCustomFieldForm
