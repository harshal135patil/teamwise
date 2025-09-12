import { useTranslation } from 'react-i18next'
import { SvgIcon } from '../shared/icons'
import { SolidButton } from '../shared/button'

interface NoInternetPageProps {
  onRetry: () => void
  isRetrying?: boolean
}

const NoInternetPage = ({ onRetry, isRetrying = false }: NoInternetPageProps) => {
  const { t } = useTranslation()

  return (
    <div className="no-internet-page d-flex align-items-center justify-content-center min-vh-100">
      <div className="text-center p-4">
        <div className="mb-4">
          <div className="no-internet-icon" style={{ fontSize: '4rem', color: '#6c757d' }}>
            <SvgIcon iconId="alert-triangle" />
          </div>
        </div>
        
        <h2 className="mb-3 text-muted">{t('No Internet Connection')}</h2>
        
        <p className="mb-4 text-muted">
          {t('Please check your internet connection and try again.')}
        </p>
        
        <SolidButton
          onClick={onRetry}
          loading={isRetrying}
          disabled={isRetrying}
          color="primary"
          className="px-4 py-2"
          title={isRetrying ? t('Checking...') : t('Retry')}
        />
        
        {isRetrying && (
          <div className="mt-3">
            <small className="text-info">
              {t('Checking internet connection...')}
            </small>
          </div>
        )}
        
        <div className="mt-3">
          <small className="text-muted">
            {t('Make sure you are connected to the internet and try again.')}
          </small>
        </div>
      </div>
    </div>
  )
}

export default NoInternetPage
