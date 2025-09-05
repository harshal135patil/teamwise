import { Form, Formik } from 'formik'
import { useState } from 'react'
import { Col, Row } from 'reactstrap'
import { mutations, queries } from '../../../../api'
import { RoleType, STORAGE_KEYS } from '../../../../constants'
import { SolidButton } from '../../../../shared/button'
import { PhoneInput, TextInput } from '../../../../shared/form-fields'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch } from '../../../../store/hooks'
import { createTeamSuccess, loginSuccess } from '../../../../store/slices/authSlice'
import { setScreen } from '../../../../store/slices/screenSlice'
import { getStorage } from '../../../../utils'
import { toaster } from '../../../../utils/custom-functions'
import {
  dynamicNameSchema,
  passwordSchema,
  phoneSchema,
  verifyPasswordSchema,
  yupObject,
} from '../../../../utils/validation-schemas'

const SetupProfileForm = () => {
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const { mutate: setProfile, isPending: setupProfileLoading } = mutations.useSetupProfile()
  const { mutate: createTeam, isPending: createTeamLoading } = mutations.useTeamCreate()
  const showProfileScreenRaw = storage.getItem(STORAGE_KEYS.SHOW_PROFILE_SCREEN)
  const showProfileScreen = showProfileScreenRaw === 'true'
  const teamName = storage.getItem(STORAGE_KEYS.TEAM_NAME) || null
  const checkEmail = storage.getItem(STORAGE_KEYS.CHECK_EMAIL) || null
  const { data: teamList, refetch: fetchTeams } = queries.useGetTeamList()

  const [showPassword, setShowPassword] = useState({
    password: false,
    confirm_password: false,
  })

  const handleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword({ ...showPassword, [field]: !showPassword[field] })
  }

  const handleSetupProfile = async (values: {
    firstName: string
    lastName: string
    password: string
    phoneNumber: string
    countryCode: string
  }) => {
    try {
      const fullName = `${values.firstName} ${values.lastName}`.trim()
      if (!showProfileScreen && teamName) {
        createTeam(
          {
            email: checkEmail,
            name: fullName,
            team_name: teamName,
            password: values.password,
          },
          {
            onSuccess: (response) => {
              if (response?.teamMember?.role == RoleType.Admin) {
                dispatch(createTeamSuccess(response))
                dispatch(setScreen('inviteTeam'))
                storage.removeItem(STORAGE_KEYS.TEAM_NAME)
              }
            },
          },
        )
      } else {
        setProfile(
          {
            email: checkEmail,
            name: fullName,
            password: values.password,
            phone: values.phoneNumber,
            country_code: values.countryCode,
          },
          {
            onSuccess: (res) => {
              if (res.token) {
                // storage.setItem(STORAGE_KEYS.TOKEN, res.token)
                dispatch(loginSuccess(res))
                fetchTeams().then(() => {
                  if (teamList?.teams?.length && teamList?.teams?.length > 1) {
                    dispatch(setScreen('welcome'))
                  } else {
                    storage.setItem(STORAGE_KEYS.Team_Member_Role,res.teamMemberRole)
                    dispatch(setScreen('webScreen'))
                  }
                })
              }
            },
          },
        )
      }
    } catch (error: any) {
      toaster('error', error?.message)
    }
  }

  return (
    <Formik
      initialValues={{
        firstName: '',
        lastName: '',
        phoneNumber: '',
        countryCode: '1',
        password: '',
        email: storage.getItem('check_email') || '',
        confirmPassword: '',
      }}
      validationSchema={yupObject({
        firstName: dynamicNameSchema('First Name'),
        lastName: dynamicNameSchema('Last Name'),
        phoneNumber: phoneSchema,
        password: passwordSchema,
        confirmPassword: verifyPasswordSchema,
      })}
      onSubmit={handleSetupProfile}
    >
      {() => (
        <Form className="login-form">
          <div className="login-input">
            <Row className="margin-b-19">
              <Col>
                <TextInput
                  layout="vertical"
                  className="custom-input"
                  placeholder="Ethan"
                  label="first_name"
                  name="firstName"
                  type="text"
                  onlyAlphabets={true}
                />
              </Col>
              <Col>
                <TextInput
                  layout="vertical"
                  className="custom-input"
                  placeholder="Walker"
                  label="last_name"
                  name="lastName"
                  type="text"
                  onlyAlphabets={true}
                />
              </Col>
            </Row>
          </div>
          <TextInput
            layout="vertical"
            className="custom-input margin-b-19"
            placeholder=""
            label="email_address"
            name="email"
            type="text"
            readOnly
          />
          <PhoneInput  label="phone" name="phoneNumber" codeName="countryCode" />
          <TextInput
            layout="vertical"
            formGroupClass="margin-b-19"
            label="password"
            iconProps={{ iconId: 'lock', className: 'form-icon form-mark' }}
            name="password"
            type={showPassword.password ? 'text' : 'password'}
            placeholder="**********"
            children={
              <div
                className="password-wrap password-box "
                onClick={() => handleShowPassword('password')}
                style={{ cursor: 'pointer' }}
              >
                {showPassword.password ? (
                  <SvgIcon className="icon-eye" iconId="hide-eye" />
                ) : (
                  <SvgIcon className="icon-eye" iconId="show-eye" />
                )}
              </div>
            }
          />

          <TextInput
            layout="vertical"
            formGroupClass="margin-b-30"
            label="confirm_password"
            iconProps={{ iconId: 'lock', className: 'form-icon form-mark  ' }}
            name="confirmPassword"
            type={showPassword.confirm_password ? 'text' : 'password'}
            placeholder="**********"
            children={
              <div
                className="password-wrap password-box"
                onClick={() => handleShowPassword('confirm_password')}
                style={{ cursor: 'pointer' }}
              >
                {showPassword.confirm_password ? (
                  <SvgIcon className="icon-eye" iconId="hide-eye" />
                ) : (
                  <SvgIcon className="icon-eye" iconId="show-eye" />
                )}
              </div>
            }
          />
          <SolidButton
            loading={createTeamLoading || setupProfileLoading}
            type="submit"
            color="primary"
            className="w-100 Login-btn"
            title="submit"
          />
        </Form>
      )}
    </Formik>
  )
}

export default SetupProfileForm
