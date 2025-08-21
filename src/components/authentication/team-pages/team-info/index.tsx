import { Form, Formik } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Col, Row } from 'reactstrap'
import { STORAGE_KEYS } from '../../../../constants'
import { SolidButton } from '../../../../shared/button'
import { SearchableSelectInput } from '../../../../shared/form-fields'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { OptionType } from '../../../../types'
import { getStorage } from '../../../../utils'
import { toaster } from '../../../../utils/custom-functions'
import { nameSchema } from '../../../../utils/validation-schemas'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

const TeamInfo = () => {
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const { t } = useTranslation()
  const [selectedOption, setSelectedOption] = useState<OptionType | null>(null)

  const handleChange = (option: OptionType | OptionType[] | null) => {
    if (Array.isArray(option)) return // Optional: guard against multi-select (not expected here)
    setSelectedOption(option)
  }

  const options: OptionType[] = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana' },
    { label: 'Cherry', value: 'cherry' },
  ]

  const handleCreateTeam = async ({ name }: { name: string }) => {
    try {
      storage.setItem(STORAGE_KEYS.TEAM_NAME, name)
      dispatch(setScreen('termsAndConditions'))
    } catch (error: any) {
      toaster('error', error?.message)
    }
  }

  return (
    <OnboardingWrapper wrapperClass="custom-fields">
      <div className="content-title">
        <h1>{t('the_following_information_is_required_for_your_team')}</h1>
      </div>
      <p className="margin-b-15">{t('providing_this_information_ensures_a_tailored_experience_for_your_team')}</p>
      <Formik initialValues={{ name: '' }} validationSchema={nameSchema} onSubmit={handleCreateTeam}>
        {() => (
          <Form className="login-form">
            <div className="margin-b-30">
              <Row>
                <Col>
                  <div className="login-input margin-b-15">
                    <SearchableSelectInput
                      formGroupClass="mb-3"
                      label="My Lead"
                      options={options}
                      value={selectedOption}
                      onOptionChange={(option) => handleChange(option)}
                      name="myLead"
                      isClearable
                      className="custom-input"
                    />
                  </div>
                </Col>
                <Col>
                  <div className="login-input margin-b-15">
                    <SearchableSelectInput
                      formGroupClass="mb-3"
                      label="Contact"
                      options={options}
                      value={selectedOption}
                      onOptionChange={(option) => handleChange(option)}
                      name="contact"
                      isClearable
                      className="custom-input"
                    />
                  </div>
                </Col>
              </Row>

              <Row>
                <Col>
                  <div className="login-input margin-b-15">
                    <SearchableSelectInput
                      formGroupClass="mb-3"
                      label="Technologies I know"
                      options={options}
                      value={selectedOption}
                      onOptionChange={(option) => handleChange(option)}
                      name="technologies"
                      isClearable
                      className="custom-input"
                    />
                  </div>
                </Col>
                <Col>
                  <div className="login-input margin-b-15">
                    <SearchableSelectInput
                      formGroupClass="mb-3"
                      label="My T-shirt Size"
                      options={options}
                      value={selectedOption}
                      onOptionChange={(option) => handleChange(option)}
                      name="t-shirt"
                      isClearable
                      className="custom-input"
                    />
                  </div>
                </Col>
              </Row>
            </div>

            <SolidButton type="submit" color="primary" className="w-100 Login-btn" title="next" />

            <div>
              <div className="recover-ease">{t('remind_me_later')}</div>
            </div>
          </Form>
        )}
      </Formik>
    </OnboardingWrapper>
  )
}

export default TeamInfo
