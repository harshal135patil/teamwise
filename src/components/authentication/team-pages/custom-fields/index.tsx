import { useTranslation } from 'react-i18next'
import { STORAGE_KEYS } from '../../../../constants'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { getStorage } from '../../../../utils'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'
import CustomFieldForm from './CustomFieldsForm'

const CustomFields = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const handleCustomFieldsSubmit = () => {
    const storage = getStorage()
    storage.removeItem(STORAGE_KEYS.CUSTOM_FIELDS_RESPONSE)

    dispatch(setScreen('webScreen'))
  }

  const handleSkip = () => {
    dispatch(setScreen('webScreen'))
  }

  return (
    <OnboardingWrapper wrapperClass="custom-fields">
      <div className="content-title">
        <h1>{t('custom_fields')}</h1>
      </div>
      <p>{t('please_fill_out_the_following_custom_fields')}</p>

      <CustomFieldForm onSubmit={handleCustomFieldsSubmit} />

      <div className="mt-3 text-center">
        <button type="button" className="link-text btn btn-link text-muted" onClick={handleSkip}>
          {t('skip_for_now')}
        </button>
      </div>
    </OnboardingWrapper>
  )
}

export default CustomFields
