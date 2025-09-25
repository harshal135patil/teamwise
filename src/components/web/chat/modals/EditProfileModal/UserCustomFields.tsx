import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import { mutations, queries } from '../../../../../api'
import { SolidButton } from '../../../../../shared/button/SolidButton'
import { TextInput, SearchableSelectInput } from '../../../../../shared/form-fields'
import { toaster } from '../../../../../utils/custom-functions'
import { OptionType } from '../../../../../types'

interface UserCustomFieldsProps {
  customFieldValues: Record<string, any>
}

const UserCustomFields = ({customFieldValues}: UserCustomFieldsProps) => {
  const { mutate: updateCustomFields, isPending: isCustomFieldsPending } = mutations.useUpdateCustomFields()
  const {data} = queries.useGetCustomFieldList()
  const { refetch } = queries.useGetUserDetails()

  console.log("🚀 ~ UserCustomFields ~ data:", data)
  console.log("🚀 ~ UserCustomFields ~ customFieldValues:", customFieldValues)

  // Helper function to get field by name
  const getFieldByName = (fieldName: string) => {
    return data?.fields?.find(field => field.field_name === fieldName)
  }

  // Create validation schema based on mandatory fields
  const createValidationSchema = () => {
    const schema: Record<string, any> = {}
    
    if (data?.fields) {
      data.fields.forEach((field: any) => {
        if (field.is_mandatory) {
          schema[field.field_name] = Yup.string()
            .required(`${field.field_name} is required`)
            .test('not-empty', `${field.field_name} is required`, (value) => {
              return value !== undefined && value !== null && value.trim() !== ''
            })
        }
      })
    }
    
    return Yup.object().shape(schema)
  }

  // Helper function to convert field values to options
  const getFieldOptions = (field: any): OptionType[] => {
    if (!field?.value) return []
    
    return field.value.split(',').map((option: string) => ({
      label: option.trim(),
      value: option.trim()
    }))
  }

  // Helper function to get current value for a field
  const getCurrentValue = (field: any, currentFormValue: any) => {
    if (!currentFormValue || !field?.value) return null
    
    const options = getFieldOptions(field)
    return options.find(option => option.value === currentFormValue) || null
  }

  return (
    <Formik
      enableReinitialize
      initialValues={customFieldValues}
      validationSchema={createValidationSchema()}
      onSubmit={(values, { setSubmitting }) => {
        updateCustomFields(
          { value: JSON.stringify(values) },
          {
            onSuccess: () => {
              toaster('success', 'Custom fields updated successfully')
              setSubmitting(false)
              refetch()
            },
            onError: (err: any) => {
              toaster('error', err?.message || 'Failed to update custom fields')
              setSubmitting(false)
            },
          },
        )
      }}
    >
      {({ isSubmitting, setFieldValue, values, errors, touched }) => (
        <Form className="p-2">
          {Object.keys(customFieldValues).map((fieldKey) => {
            const field = getFieldByName(fieldKey)
            const hasPredefinedValues = field?.value && field.value.trim() !== ''
            const currentFormValue = values[fieldKey]
            const isMandatory = (field as any)?.is_mandatory || false
            const fieldError = errors[fieldKey] as string | undefined
            const fieldTouched = touched[fieldKey] as boolean | undefined
            
            console.log(`🚀 ~ Field ${fieldKey}:`, {
              field,
              hasPredefinedValues,
              currentFormValue,
              isMandatory,
              options: hasPredefinedValues ? getFieldOptions(field) : null,
              fieldError,
              fieldTouched
            })
            
            return (
              <div className="mb-3" key={fieldKey}>
                {hasPredefinedValues ? (
                  <SearchableSelectInput
                    layout="vertical"
                    label={`${fieldKey}${isMandatory ? ' *' : ''}`}
                    name={fieldKey}
                    options={getFieldOptions(field)}
                    value={getCurrentValue(field, currentFormValue)}
                    onOptionChange={(selectedOption) => {
                      const value = Array.isArray(selectedOption) 
                        ? selectedOption[0]?.value 
                        : selectedOption?.value
                      setFieldValue(fieldKey, value || '')
                    }}
                    placeholder={`Select ${fieldKey}${isMandatory ? ' (required)' : ''}`}
                    isClearable={true}
                    error={fieldError}
                    touched={fieldTouched}
                  />
                ) : (
                  <TextInput
                    layout="vertical"
                    label={`${fieldKey}${isMandatory ? ' *' : ''}`}
                    name={fieldKey}
                    type="text"
                    placeholder={`Enter ${fieldKey}${isMandatory ? ' (required)' : ''}`}
                    error={fieldError}
                    touched={fieldTouched}
                  />
                )}
              </div>
            )
          })}
          <SolidButton
            type="submit"
            color="primary"
            className="mt-2"
            title="Save"
            loading={isSubmitting || isCustomFieldsPending}
          />
        </Form>
      )}
    </Formik>
  )
}

export default UserCustomFields
