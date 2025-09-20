import { Form, Formik } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { post, queries } from '../../../../api'
import { STORAGE_KEYS, URL_KEYS } from '../../../../constants'
import { SolidButton } from '../../../../shared/button'
import { TextInput } from '../../../../shared/form-fields'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch, useAppSelector } from '../../../../store/hooks'
import { loginSuccess } from '../../../../store/slices/authSlice'
import { hideLoader, showLoader } from '../../../../store/slices/loaderSlice'
import { setScreen } from '../../../../store/slices/screenSlice'
import { LoginPayload, LoginResponse } from '../../../../types'
import { getStorage } from '../../../../utils'
import { errorMessage, toaster } from '../../../../utils/custom-functions'
import { emailSchema } from '../../../../utils/validation-schemas'
import { setTeam, setTeamRole } from '../../../../store/slices/teamSlice'

const PasswordForm = () => {
  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((store) => store.loader)
  const [showPassword, setShowPassword] = useState(false)
  const storage = getStorage()
  const checkEmail = storage.getItem(STORAGE_KEYS.CHECK_EMAIL) || null
  const { t } = useTranslation()
  const { refetch: fetchTeams } = queries.useGetTeamList()

  // const handleSubmit = async (values: LoginPayload) => {
  //   try {
  //     dispatch(showLoader())
  //     const result: LoginResponse = await post(URL_KEYS.Auth.Login, values)
  //     dispatch(loginSuccess(result))
  //     dispatch(hideLoader())
  //     if (result.showTeamsScreen) {
  //       fetchTeams().then(() => {
  //         if (teamList?.teams?.length && teamList?.teams?.length > 1) {
  //           dispatch(setScreen('welcome'))
  //         }
  //       })
  //     } else {
  //       if (!result.teamId) {
  //         dispatch(setScreen('createTeam'))
  //       } else {
  //         dispatch(setScreen('webScreen'))
  //       }
  //     }
  //   } catch (error) {
  //     dispatch(hideLoader())
  //     toaster('error', errorMessage(error))
  //   }
  // }

  const handleSubmit = async (values: LoginPayload) => {
    try {
      dispatch(showLoader())
      const result: LoginResponse = await post(URL_KEYS.Auth.Login, values)
      dispatch(setTeam(result))
      dispatch(setTeamRole(result.teamMemberRole))
      dispatch(loginSuccess(result))

      if (result.showTeamsScreen) {
        const { data: updatedTeamList } = await fetchTeams()

        if (updatedTeamList?.teams?.length && updatedTeamList.teams.length > 1) {
          dispatch(setScreen('welcome'))
        } else if (!result.teamId) {
          dispatch(setScreen('createTeam'))
        } else {
          dispatch(setScreen('webScreen'))
        }
      } else {
        if (!result.teamId) {
          dispatch(setScreen('createTeam'))
        } else {
          dispatch(setScreen('webScreen'))
        }
      }

      dispatch(hideLoader())
    } catch (error) {
      dispatch(hideLoader())
      toaster('error', errorMessage(error))
    }
  }

  return (
    <Formik
      initialValues={{
        email: checkEmail,
        password: '',
      }}
      validationSchema={emailSchema}
      onSubmit={handleSubmit}
    >
      {() => (
        <Form className="login-form ">
          <TextInput
            autoFocus
            layout="vertical"
            className="margin-b-5"
            label="password"
            iconProps={{ iconId: 'lock', className: 'form-icon form-mark' }}
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="**********"
            children={
              <div className="password-wrap password-box" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <SvgIcon className="icon-eye" iconId="hide-eye" />
                ) : (
                  <SvgIcon className="icon-eye" iconId="show-eye" />
                )}
              </div>
            }
          />
          <div className="flex-end forgot-pass">
            {/* <div className="remember-box">
              <input type="checkbox" id="remember" name="remember" />
              <label className="custom-checkbox" htmlFor="remember"></label>
              <label className="label-line" htmlFor="remember">
                {t('remember_me')}
              </label>
            </div> */}

            <div className="recover-ease" onClick={() => dispatch(setScreen('forgotPassword'))}>
              {t('forgot_password')}
            </div>
          </div>
          <SolidButton title="login" type="submit" color="primary" className="w-100 Login-btn" loading={loading} />
        </Form>
      )}
    </Formik>
  )
}
export default PasswordForm
