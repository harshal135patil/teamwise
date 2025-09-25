import { Form, Formik } from 'formik'
import { useEffect, useState } from 'react'
import { Col, Row } from 'reactstrap'
import * as Yup from 'yup'
import { mutations, queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { SearchableSelectInput, TextInput } from '../../../../shared/form-fields'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { CustomField } from '../../../../types'
import { toaster } from '../../../../utils/custom-functions'
import { yupObject } from '../../../../utils/validation-schemas'
import { safeJsonParse } from '../../../web/utils/custom-functions'

interface CustomFieldFormProps {
  onSubmit: (values: Record<string, string | string[]>) => void
}

type FormValues = Record<string, string | string[]>

const CustomFieldForm = ({ onSubmit }: CustomFieldFormProps) => {
  const { data } = queries.useGetCustomFieldList()
  const dispatch = useAppDispatch()
  const fields = data?.fields || []

  const [fieldVisibility, setFieldVisibility] = useState<Record<string, boolean>>({})
  const [customOptions, setCustomOptions] = useState<Record<string, string[]>>({})

  const { mutate: updateCustomFields, isPending } = mutations.useUpdateCustomFields()

  const initialValues: FormValues = fields.reduce((acc, field) => {
    const isMultiSelect = field.value.includes(',')
    if (isMultiSelect) {
      return { ...acc, [field.field_name]: [] }
    }
    return { ...acc, [field.field_name]: '' }
  }, {} as FormValues)

  const validationSchema = yupObject(
    fields.reduce((acc, field) => {
      if (field?.is_mandatory) {
        const isMultiSelect = field.value.includes(',')
        if (isMultiSelect) {
          return {
            ...acc,
            [field.field_name]: Yup.array()
              .of(Yup.string())
              .min(1, `${field.field_name} is required`)
              .required(`${field.field_name} is required`),
          }
        } else {
          return {
            ...acc,
            [field.field_name]: Yup.string().required(`${field.field_name} is required`),
          }
        }
      }
      return acc
    }, {}),
  )

  const getFieldOptions = (field: CustomField) => {
    if (field.value.includes(',')) {
      const baseOptions = field.value.split(',').map((val) => ({
        label: val.trim(),
        value: val.trim(),
      }))

      const customFieldOptions = customOptions[field.field_name] || []
      const customOptionsFormatted = customFieldOptions.map((val) => ({
        label: val,
        value: val,
      }))

      return [...baseOptions, ...customOptionsFormatted]
    }
    return []
  }

  const handleAddCustomValue = (fieldName: string, value: string) => {
    if (value.trim()) {
      setCustomOptions((prev) => ({
        ...prev,
        [fieldName]: [...(prev[fieldName] || []), value.trim()],
      }))
    }
  }

  const isFieldVisible = (field: CustomField, values: Record<string, any>) => {
    if (!field.parent_field_condition) return true
    try {
      const conditions = Array.isArray(field.parent_field_condition)
        ? field.parent_field_condition
        : safeJsonParse(field.parent_field_condition)
      console.log(`Parsed conditions for ${field.field_name}:`, conditions)
      return conditions.every((condition: { field: string; value: string }) => {
        const fieldValue = values[condition.field]
        return Array.isArray(fieldValue) ? fieldValue.includes(condition.value) : fieldValue === condition.value
      })
    } catch (error) {
      console.error(`Error parsing parent_field_condition for ${field.field_name}:`, error)
      return false
    }
  }

  useEffect(() => {
    if ( data && !data?.fields.length) {
      dispatch(setScreen('webScreen'))
    }
  }, [data])

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      validateOnChange={true}
      validateOnBlur={true}
      onSubmit={(values, { setSubmitting }) => {
        try {
          const payload = {
            value: JSON.stringify(values),
          }
          updateCustomFields(payload, {
            onSuccess: () => {
              toaster('success', 'Custom fields saved successfully')
              onSubmit(values)
              setSubmitting(false)
            },
            onError: (error: any) => {
              console.error('API error:', error)
              toaster('error', error?.message || 'Failed to save custom fields')
              setSubmitting(false)
            },
          })
        } catch (error: any) {
          console.error('Submit error:', error)
          toaster('error', error?.message || 'Failed to save custom fields')
          setSubmitting(false)
        }
      }}
    >
      {({ setFieldValue, values, errors, touched, isValid, isSubmitting }) => {
        const handleFieldChange = (fieldName: string, value: string | string[] | null) => {
          setFieldValue(fieldName, value)
          const currentValues = { ...values, [fieldName]: value }
          const updatedVisibility = fields.reduce((acc, field) => {
            if (field.parent_field_condition) {
              const isVisible = isFieldVisible(field, currentValues)
              return { ...acc, [field.field_name]: isVisible }
            }
            return { ...acc, [field.field_name]: true }
          }, {})
          setFieldVisibility(updatedVisibility)
        }

        const getSelectValue = (field: CustomField) => {
          const fieldValue = values[field.field_name as keyof FormValues]
          if (field.value.includes(',')) {
            if (Array.isArray(fieldValue)) {
              return fieldValue.map((val: string) => ({ label: val, value: val }))
            }
            return []
          }
          return fieldValue && typeof fieldValue === 'string' ? { label: fieldValue, value: fieldValue } : null
        }

        return (
          <Form className="custom-field-form">
            <div className="form-inputs">
              {fields.map((field) => {
                const isVisible = fieldVisibility[field.field_name] ?? isFieldVisible(field, values)
                console.log(
                  `Field: ${field.field_name}, isVisible: ${isVisible}, fieldVisibility: ${
                    fieldVisibility[field.field_name]
                  }, isFieldVisible: ${isFieldVisible(field, values)}`,
                )
                if (!isVisible || !field.is_user_editable) return null

                const isSelectField = field.value.includes(',')
                return (
                  <Row key={field.id} className="margin-b-19">
                    <Col>
                      {isSelectField ? (
                        <SearchableSelectInput
                          label={field.field_name}
                          name={field.field_name}
                          options={getFieldOptions(field)}
                          value={getSelectValue(field)}
                          isMulti={true}
                          placeholder={`Select ${field.field_name}`}
                          onOptionChange={(option) =>
                            handleFieldChange(
                              field.field_name,
                              option ? (option as any[]).map((opt: any) => opt.value) : [],
                            )
                          }
                          isClearable={!field.is_mandatory}
                          helperText={field.description}
                          layout="vertical"
                          error={
                            touched[field.field_name as keyof typeof touched] &&
                            errors[field.field_name as keyof typeof errors]
                              ? errors[field.field_name as keyof typeof errors]
                              : undefined
                          }
                          touched={touched[field.field_name as keyof typeof touched]}
                          showAddButton={field?.is_user_add_value}
                          onAddClick={(option) => handleAddCustomValue(field.field_name, String(option?.value || ''))}
                          noOptionsMessage={() =>
                            field?.is_user_add_value ? 'Type to add new option' : 'No options available'
                          }
                        />
                      ) : (
                        <TextInput
                          label={field.field_name}
                          name={field.field_name}
                          type="text"
                          placeholder={`Enter ${field.field_name}`}
                          helperText={field.description}
                          layout="vertical"
                          error={
                            touched[field.field_name as keyof typeof touched] &&
                            errors[field.field_name as keyof typeof errors]
                              ? errors[field.field_name as keyof typeof errors]
                              : undefined
                          }
                          touched={touched[field.field_name as keyof typeof touched]}
                        />
                      )}
                    </Col>
                  </Row>
                )
              })}
            </div>
            <SolidButton
              type="submit"
              color="primary"
              className="w-100 submit-btn"
              title="Save Custom Fields"
              disabled={isPending || isSubmitting || !isValid}
              onClick={() => console.log('Button clicked')}
            />
          </Form>
        )
      }}
    </Formik>
  )
}

export default CustomFieldForm
