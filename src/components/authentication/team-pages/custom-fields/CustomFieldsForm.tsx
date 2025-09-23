import { Form, Formik } from 'formik'
import { useState } from 'react'
import { Col, Row } from 'reactstrap'
import * as Yup from 'yup'
import { mutations } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { SearchableSelectInput, TextInput } from '../../../../shared/form-fields'
import { toaster } from '../../../../utils/custom-functions'
import { yupObject } from '../../../../utils/validation-schemas'
import { safeJsonParse } from '../../../web/utils/custom-functions'

// Define the shape of a custom field from the API
interface CustomField {
  id: number
  team_id: number
  field_name: string
  description: string
  value: string
  is_user_add_value: boolean
  parent_field_condition: string | null
  is_mandatory: boolean
  is_user_editable: boolean
  created_at: string
  updated_at: string
}

// Define the shape of the API response
interface ApiResponse {
  message: string
  token: string
  user: {
    id: number
    email: string
    name: string
  }
  showTeamsScreen: boolean
  teamId: number
  teamMemberRole: string
  fields: CustomField[]
}

// Define the shape of the API payload
interface CustomFieldPayload {
  value: string // JSON-stringified form values
}

// Props for CustomFieldForm
interface CustomFieldFormProps {
  apiResponse: ApiResponse
  onSubmit: (values: Record<string, string | string[]>) => void
}

// Form values type
type FormValues = Record<string, string | string[]>

const CustomFieldForm = ({ apiResponse, onSubmit }: CustomFieldFormProps) => {
  // Use apiResponse.fields instead of hardcoded fields
  const fields = apiResponse.fields || []

  const [fieldVisibility, setFieldVisibility] = useState<Record<string, boolean>>({})
  const [customOptions, setCustomOptions] = useState<Record<string, string[]>>({})

  // Use the API hook
  const { mutate: updateCustomFields, isPending } = mutations.useUpdateCustomFields()

  // Generate initial values for Formik based on fields
  const initialValues: FormValues = fields.reduce((acc, field) => {
    const isMultiSelect = field.value.includes(',')
    if (isMultiSelect) {
      return { ...acc, [field.field_name]: [] }
    }
    return { ...acc, [field.field_name]: '' }
  }, {} as FormValues)

  // Generate validation schema dynamically
  const validationSchema = yupObject(
    fields.reduce((acc, field) => {
      if (field.is_mandatory) {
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

      // Add custom options if user can add values
      const customFieldOptions = customOptions[field.field_name] || []
      const customOptionsFormatted = customFieldOptions.map((val) => ({
        label: val,
        value: val,
      }))

      return [...baseOptions, ...customOptionsFormatted]
    }
    return []
  }

  // Handle adding custom values for fields that allow it
  const handleAddCustomValue = (fieldName: string, value: string) => {
    if (value.trim()) {
      setCustomOptions((prev) => ({
        ...prev,
        [fieldName]: [...(prev[fieldName] || []), value.trim()],
      }))
    }
  }

  // Check if a field should be visible based on parent_field_condition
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

  // Handle form value changes to update visibility of conditional fields
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      validateOnChange={true}
      validateOnBlur={true}
      onSubmit={(values, { setSubmitting }) => {
        try {
          const payload: CustomFieldPayload = {
            value: JSON.stringify(values),
          }
          console.log("🚀 ~ payload:", payload)
          console.log('🚀 ~ Submitting payload:', payload)
          updateCustomFields(payload, {
            onSuccess: () => {
              toaster('success', 'Custom fields saved successfully')
              onSubmit(values) // Call prop if needed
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
        console.log('🚀 ~ Formik state:', { values, errors, isValid, isSubmitting })

        const handleFieldChange = (fieldName: string, value: string | string[] | null) => {
          setFieldValue(fieldName, value)
          // Use current values for visibility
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

        // Convert form values to react-select format
        const getSelectValue = (field: CustomField) => {
          const fieldValue = values[field.field_name as keyof FormValues]
          if (field.value.includes(',')) {
            // Multi-select field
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
                          showAddButton={field.is_user_add_value}
                          onAddClick={(option) => handleAddCustomValue(field.field_name, String(option?.value || ''))}
                          noOptionsMessage={() =>
                            field.is_user_add_value ? 'Type to add new option' : 'No options available'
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
