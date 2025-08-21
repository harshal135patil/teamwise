import TermReviewForm from './TermReviewForm'
import { useTranslation } from 'react-i18next'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

const TermReview = () => {
  const { t } = useTranslation()
  return (
    <OnboardingWrapper>
      <div className="content-title">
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
