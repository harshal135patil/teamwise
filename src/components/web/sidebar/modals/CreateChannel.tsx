import { Form, Formik } from 'formik'
import { FC, useMemo } from 'react'
import { mutations, queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import { SimpleModal } from '../../../../shared/modal'
import { CreateChannelFormValues, CreateChannelProps } from '../../../../types'
import * as Yup from 'yup' // Import Yup directly
import { dynamicNameSchema } from '../../../../utils/validation-schemas'
import { useAppSelector } from '../../../../store/hooks'
import UserChannelSelector from '../../../../shared/form-fields/UserChannelInput'

const CreateChannel: FC<CreateChannelProps> = ({ createChannelModal, setCreateChannelModal }) => {
  const { mutate, isPending } = mutations.useChannelCreate()
  const { user } = useAppSelector((state) => state.auth)
  const authUserId = user?.id

  // Fetch team members without search term (rely on UserChannelSelector's internal search)
  const { data: allTeamMembers } = queries.useGetTeamMembersList({ search: '' })

  // Map team members to options format expected by UserChannelSelector
  const memberOptions = useMemo(
    () =>
      allTeamMembers?.members
        ?.filter((member) => member.id !== authUserId)
        .map((member) => ({
          label: member.name,
          value: String(member.id),
          data: {
            id: String(member.id),
            type: 'user',
            name: member.name,
            avatar: member.avatar || undefined,
            email: member.email || undefined,
          },
        })) || [],
    [allTeamMembers, authUserId],
  )

  const handleSubmit = async (values: CreateChannelFormValues) => {
    mutate(
      { 
        name: values.name, 
        description: values.description, 
        type: values.type, 
        member_ids: values.members || [] 
      },
      {
        onSuccess: () => {
          setCreateChannelModal(false)
        },
      },
    )
  }

  // Validation schema using Yup directly
  const validationSchema = Yup.object({
    name: dynamicNameSchema('Channel name'),
    description: dynamicNameSchema('Description'),
    members: Yup.array()
      .min(1, 'At least one member is required')
      .required('Members are required'),
  })

  return (
    <SimpleModal
      isOpen={createChannelModal}
      onClose={() => setCreateChannelModal(false)}
      title="Create a New Channel"
      size="md"
    >
      <Formik
        initialValues={{
          name: '',
          description: '',
          type: 'public',
          members: []
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, values, touched, errors }) => (
          <Form className="login-form">
            <TextInput
              autoFocus
              formGroupClass="margin-b-15"
              layout="vertical"
              label="Channel Name"
              name="name"
              type="text"
              placeholder="Dev squad, kudos corner, design hub, etc..."
              className="custom-input"
            />

            <TextInput
              formGroupClass="margin-b-30"
              layout="vertical"
              label="Description"
              name="description"
              type="text"
              placeholder="Enter a short description for your channel"
              className="custom-input"
            />

            <UserChannelSelector
              layout="vertical"
              label="Members"
              name="members"
              placeholder="Select members..."
              isMulti={true}
              includeUsers={true}
              includeChannels={false}
              excludeIds={[authUserId]}
              value={memberOptions.filter((opt) =>
                values.members?.includes(Number(opt.value))
              )}
              onSelectionChange={(selectedOptions) => {
                // Extract member IDs and convert to numbers
                const selectedIds = Array.isArray(selectedOptions)
                  ? selectedOptions.map((opt) => Number(opt.value))
                  : []
                setFieldValue('members', selectedIds)
              }}
              touched={touched.members}
              error={errors.members}
              formGroupClass="margin-b-30"
              noWrapper={false}
            />

            <SolidButton title="Submit" loading={isPending} type="submit" color="primary" className="w-100 Login-btn" />
          </Form>
        )}
      </Formik>
    </SimpleModal>
  )
}

export default CreateChannel
