import { Form, Formik } from 'formik'
import { post } from '../../../../api'
import { URL_KEYS } from '../../../../constants'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { emailCheckSuccess } from '../../../../store/slices/authSlice'
import { hideLoader, showLoader } from '../../../../store/slices/loaderSlice'
import { setScreen } from '../../../../store/slices/screenSlice'
import { EmailCheckResponse, EmailFormValues } from '../../../../types'
import { toaster } from '../../../../utils/custom-functions'
import { emailSchema } from '../../../../utils/validation-schemas'

const EmailForm = () => {
  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((store) => store.loader)

  const handleEmailCheck = async (values: EmailFormValues) => {
    try {
      dispatch(showLoader())
      const result = await post<EmailFormValues, EmailCheckResponse>(URL_KEYS.Auth.CheckEmail, values)
      dispatch(emailCheckSuccess(values.email))
      dispatch(hideLoader())
      if (result.userExists && result.emailVerified && result.isProfileUpdated) {
        dispatch(setScreen('password'))
      } else {
        dispatch(setScreen('otp'))
      }
    } catch (error: any) {
      dispatch(hideLoader())
      toaster('error', error?.message || 'email_check_failed')
    }
  }

  return (
    <Formik initialValues={{ email: '' }} validationSchema={emailSchema} onSubmit={handleEmailCheck}>
      {() => (
        <Form className="login-form" autoComplete="off">
          <div className="login-input">
            <TextInput
              layout="vertical"
              formGroupClass="margin-b-19"
              iconProps={{
                iconId: 'massages',
                className: 'form-icon form-mark',
              }}
              label="email_address"
              name="email"
              type="email"
              placeholder="email_placeholder"
            />
          </div>

          <SolidButton
            title="login_or_create_team"
            type="submit"
            color="primary"
            className="w-100 Login-btn"
            loading={loading}
          />
        </Form>
      )}
    </Formik>
  )
}

export default EmailForm
