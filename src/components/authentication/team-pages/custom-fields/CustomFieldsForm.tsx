import { Form, Formik } from 'formik'
import { useState } from 'react'
import { Col, Row } from 'reactstrap'
import { SolidButton } from '../../../../shared/button'
import { SearchableSelectInput, TextInput } from '../../../../shared/form-fields'
import { toaster } from '../../../../utils/custom-functions'
import { dynamicNameSchema, yupObject } from '../../../../utils/validation-schemas'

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

// Props for CustomFieldForm (assuming API response is passed as a prop)
interface CustomFieldFormProps {
  apiResponse: ApiResponse
  onSubmit: (values: Record<string, string | string[]>) => void // Callback for form submission
}

const CustomFieldForm = ({  onSubmit }: CustomFieldFormProps) => {
  // const dispatch = useAppDispatch()
  const fields = [
    {
      id: 5,
      team_id: 1,
      field_name: 'T shirt Size',
      description: 'Size of tshirt',
      value: 's,m,l,xl,xxl',
      is_user_add_value: false,
      parent_field_condition: null,
      is_mandatory: true,
      is_user_editable: true,
      created_at: '2025-09-22T12:03:02.000Z',
      updated_at: '2025-09-22T12:03:02.000Z',
    },
    {
      id: 6,
      team_id: 1,
      field_name: 'My Lead',
      description: 'Lead of mine',
      value: '',
      is_user_add_value: false,
      parent_field_condition: '[{"field":"T shirt Size","value":"s"}]',
      is_mandatory: false,
      is_user_editable: false,
      created_at: '2025-09-22T12:07:25.000Z',
      updated_at: '2025-09-22T12:07:25.000Z',
    },
  ]

  // State to manage visibility of conditional fields
  const [fieldVisibility,] = useState<Record<string, boolean>>({})

  // Generate initial values for Formik based on fields
  const initialValues = fields.reduce((acc, field) => {
    const defaultValue = field.value.includes(',') ? [] : '' // Multi-select for comma-separated values
    return { ...acc, [field.field_name]: defaultValue }
  }, {})

  // Generate validation schema dynamically
  const validationSchema = yupObject(
    fields.reduce((acc, field) => {
      if (field.is_mandatory) {
        return {
          ...acc,
          [field.field_name]: dynamicNameSchema(field.field_name),
        }
      }
      return acc
    }, {}),
  )

  // Parse field values into options for select inputs
  const getFieldOptions = (field: CustomField) => {
    if (field.value.includes(',')) {
      return field.value.split(',').map((val) => ({
        label: val.trim(),
        value: val.trim(),
      }))
    }
    return []
  }

  // Check if a field should be visible based on parent_field_condition
  const isFieldVisible = (field: CustomField, values: Record<string, any>) => {
    if (!field.parent_field_condition) return true
    try {
      const conditions = JSON.parse(field.parent_field_condition) as Array<{
        field: string
        value: string
      }>
      return conditions.every((condition) => {
        const fieldValue = values[condition.field]
        return Array.isArray(fieldValue) ? fieldValue.includes(condition.value) : fieldValue === condition.value
      })
    } catch (error) {
      console.error('Error parsing parent_field_condition:', error)
      return true // Default to visible if condition parsing fails
    }
  }

  // Handle form value changes to update visibility of conditional fields
  // const handleFieldChange = (
  //   fieldName: string,
  //   value: string | string[] | null,
  //   setFieldValue: (field: string, value: any) => void,
  // ) => {
  //   setFieldValue(fieldName, value)
  //   // Update visibility for fields with parent_field_condition
  //   const updatedVisibility = fields.reduce((acc, field) => {
  //     if (field.parent_field_condition) {
  //       const isVisible = isFieldVisible(field, { ...initialValues, [fieldName]: value })
  //       return { ...acc, [field.field_name]: isVisible }
  //     }
  //     return acc
  //   }, fieldVisibility)
  //   setFieldVisibility(updatedVisibility)
  // }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values) => {
        try {
          onSubmit(values)
          toaster('success', 'Custom fields saved successfully')
        } catch (error: any) {
          toaster('error', error?.message || 'Failed to save custom fields')
        }
      }}
    >
      {({  values }) => (
        <Form className="custom-field-form">
          <div className="form-inputs">
            {fields.map((field) => {
              const isVisible = fieldVisibility[field.field_name] ?? isFieldVisible(field, values)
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
                        isMulti={true} // Assuming comma-separated values are multi-select
                        placeholder={`Select ${field.field_name}`}
                        // onOptionChange={(option) =>
                        //   handleFieldChange(
                        //     field.field_name,
                        //     // option ? option?.map((opt) => opt.value) : [],
                        //     setFieldValue,
                        //   )
                        // }
                        isClearable={!field.is_mandatory}
                        helperText={field.description}
                        layout="vertical"
                      />
                    ) : (
                      <TextInput
                        label={field.field_name}
                        name={field.field_name}
                        type="text"
                        placeholder={`Enter ${field.field_name}`}
                        helperText={field.description}
                        layout="vertical"
                      />
                    )}
                  </Col>
                </Row>
              )
            })}
          </div>
          <SolidButton type="submit" color="primary" className="w-100 submit-btn" title="Save Custom Fields" />
        </Form>
      )}
    </Formik>
  )
}

export default CustomFieldForm
