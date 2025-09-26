import { Form, Formik } from 'formik'
import { FC } from 'react'
import { Col, Row } from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { SolidButton } from '../../../../shared/button/SolidButton'
import { PhoneInput, TextInput } from '../../../../shared/form-fields'
import { EditProfileFormValues, EditProfileProps } from '../../../../types'
import { toaster } from '../../../../utils/custom-functions'
import { nameSchema, phoneSchema, yupObject } from '../../../../utils/validation-schemas'
import { useTranslation } from 'react-i18next'
import { useAppSelector } from '../../../../store/hooks'

const EditProfileForm: FC<EditProfileProps> = ({ profileImageFile }) => {
  const { mutate: updateProfile, isPending } = mutations.useUpdateProfile()
  const { refetch } = queries.useGetUserDetails()
  const { user } = useAppSelector((store) => store.auth)
  const { t } = useTranslation()

  const handleSubmit = async (values: EditProfileFormValues) => {
    const formData = new FormData()
    formData.append('name', `${values.first_name} ${values.last_name}`)
    formData.append('country_code', values.country_code)
    formData.append('phone', values.phone)

    if (profileImageFile instanceof File) {
      formData.append('avatars', profileImageFile)
    }

    updateProfile(formData, {
      onSuccess: (response: any) => {
        const message = response?.message || t('profile_updated_successfully')
        toaster('success', message)
        refetch
      },
    })
  }

  return (
    <Formik
      initialValues={{
        first_name: user?.name?.split(' ')[0] || '',
        last_name: user?.name?.split(' ')[1] || '',
        country_code: user?.country_code || '',
        phone: user?.phone || '',
        email: user?.email || '',
      }}
      validationSchema={yupObject({
        first_name: nameSchema(t('first_name')),
        last_name: nameSchema(t('last_name')),
        phone: phoneSchema,
      })}
      enableReinitialize
      onSubmit={handleSubmit}
    >
      {() => (
        <Form className="login-form">
          <Row className="margin-b-12">
            <Col xs="12" md="6">
              <TextInput
                layout="vertical"
                className="custom-input"
                label={t('first_name')}
                name="first_name"
                placeholder={t('enter_firstname')}
                onlyAlphabets
              />
            </Col>
            <Col xs="12" md="6">
              <TextInput
                layout="vertical"
                className="custom-input"
                label={t('last_name')}
                name="last_name"
                placeholder={t('enter_lastname')}
                onlyAlphabets
              />
            </Col>
          </Row>
          <PhoneInput codeName="country_code" name="phone" label={t('phone')} />
          <div className="form-actions">
            <SolidButton
              loading={isPending}
              title={t('save')}
              type="submit"
              color="primary"
              className="btn btn-primary"
            />
          </div>
        </Form>
      )}
    </Formik>
  )
}
export default EditProfileForm
