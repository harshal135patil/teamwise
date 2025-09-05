import TermReviewForm from './TermReviewForm'
import { useTranslation } from 'react-i18next'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'
import { SvgIcon } from '../../../../shared/icons'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { getStorage } from '../../../../utils'
import { STORAGE_KEYS } from '../../../../constants'

const TermReview = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const storage = getStorage()
  const handleRedirectToTeams = () => {
    storage.removeItem(STORAGE_KEYS.TEAM_NAME)
    dispatch(setScreen('createTeam'))
  }
  return (
    <OnboardingWrapper>
      <div className="content-title">
        <div className='back-btn-badge' onClick={handleRedirectToTeams}>
          <SvgIcon className="back-btn-icon" iconId="back-arrow-icon"  />
        </div>
        <h1>{t('please_review_the_user_terms_of_service')}</h1>
      </div>
      <p className="mb-1"> 
        {t('effective')}: <span className="date-title">May 23, 2025</span>
      </p>
      <TermReviewForm />
    </OnboardingWrapper>
  )
}

export default TermReview
