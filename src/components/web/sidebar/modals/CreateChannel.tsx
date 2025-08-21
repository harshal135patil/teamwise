import { Form, Formik } from 'formik'
import { FC, useState } from 'react'
import { mutations, queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { SearchableSelectInput, TextInput } from '../../../../shared/form-fields'
import { SimpleModal } from '../../../../shared/modal'
import { CreateChannelFormValues, CreateChannelProps } from '../../../../types'
import { useDebounce } from '../../../../utils/hooks'
import { dynamicNameSchema, yupObject } from '../../../../utils/validation-schemas'

const CreateChannel: FC<CreateChannelProps> = ({ createChannelModal, setCreateChannelModal }) => {
  const { mutate, isPending } = mutations.useChannelCreate()
  const [searchTerm, setSearchTerm] = useState('')
  const debouncedSearchTerm = useDebounce(searchTerm, 300) // Use your debounce hook

  const handleSubmit = async (values: CreateChannelFormValues) => {
    mutate(
      { name: values?.name, description: values?.description, type: values?.type, member_ids: values?.members },
      {
        onSuccess: () => {
          setCreateChannelModal(false)
        },
      },
    )
  }

  const { data: allTeamMembers } = queries.useGetTeamMembersList({ search: debouncedSearchTerm })

  const memberOptions =
    allTeamMembers?.members?.map((member) => ({
      label: member.name,
      value: member.id,
    })) || []
  return (
    <SimpleModal
      isOpen={createChannelModal}
      onClose={() => setCreateChannelModal(false)}
      title="Create a New Channel"
      size="md"
    >
      <Formik
        initialValues={{ name: '', description: '', type: 'public', members: [] }}
        validationSchema={yupObject({
          name: dynamicNameSchema('Channel name'),
          description: dynamicNameSchema('Description'),
        })}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, values, touched, errors }) => (
          <Form className="login-form">
            <TextInput
              formGroupClass="margin-b-15"
              layout="vertical"
              label="channel_name"
              name="name"
              type="text"
              placeholder="Dev squad, kudos corner, design hub, etc..."
              className="custom-input"
            />

            <TextInput
              formGroupClass="margin-b-30"
              layout="vertical"
              label="description"
              name="description"
              type="text"
              placeholder="enter_a_short_description_for_your_channel"
              className="custom-input"
            />

            <SearchableSelectInput
              onInputChange={(inputValue) => setSearchTerm(inputValue)}
              layout="vertical"
              label="Add Members"
              name="members"
              isMulti
              value={memberOptions.filter((opt) => values?.members?.includes(opt.value))}
              options={memberOptions}
              onOptionChange={(selectedOptions) =>
                setFieldValue('members', Array.isArray(selectedOptions) ? selectedOptions.map((opt) => opt.value) : [])
              }
              touched={touched.members}
              error={errors.members}
              formGroupClass="margin-b-30"
              placeholder="Search members..."
            />

            <SolidButton title="submit" loading={isPending} type="submit" color="primary" className="w-100 Login-btn" />
          </Form>
        )}
      </Formik>
    </SimpleModal>
  )
}

export default CreateChannel
