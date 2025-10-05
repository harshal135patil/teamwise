import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import { emailSchema } from '../../../../utils/validation-schemas'

const InviteChannelForm = () => {
  const handleEmailCheck = async () => { }
  const { t } = useTranslation()

  return (
    <Formik initialValues={{ email: '' }} validationSchema={emailSchema} onSubmit={handleEmailCheck}>
      {() => (
        <Form className="login-form">
          <div className="login-input margin-b-15">
            <TextInput
              layout="vertical"
              label="channel_name"
              name="name"
              type="text"
              placeholder="Marketing mavens, sales sharks, HR folks, etc..."
              className="custom-input"
            />
          </div>
          <div className="login-input margin-b-30">
            <TextInput
              layout="vertical"
              label="invite_members_to_this_topic"
              name="name"
              type="text"
              placeholder="add_an_email_then_press_enter_to_add_more_members"
              className="custom-input"
            />
          </div>

          <SolidButton title="next" type="submit" color="primary" className="w-100 login-btn" />

          <div>
            <p className="link-text">{t('skip')}</p>
          </div>
        </Form>
      )}
    </Formik>
  )
}

export default InviteChannelForm
