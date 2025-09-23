import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch } from '../../../../store/hooks'
import { setScreen } from '../../../../store/slices/screenSlice'
import { toaster } from '../../../../utils/custom-functions'
import { getStorage } from '../../../../utils'
import { STORAGE_KEYS } from '../../../../constants'
import AuthWrapper from '../../widgets/AuthWrapper'
import CustomFieldForm from './CustomFieldsForm'
import { safeJsonParse } from '../../../web/utils/custom-functions'
import { queries } from '../../../../api'
import OnboardingWrapper from '../../widgets/OnboardingWrapper'

// Define the API response type
interface CustomFieldsApiResponse {
  message: string
  token: string
  user: {
    id: number
    email: string
    name: string
  }
  showTeamsScreen: boolean
  teamId: number
  teamMemberRole: string
  fields: Array<{
    id: number
    team_id: number
    field_name: string
    description: string
    value: string
    is_user_add_value: boolean
    parent_field_condition: string | null
    is_mandatory: boolean
    is_user_editable: boolean
    created_at: string
    updated_at: string
  }>
}

const CustomFields = () => {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [apiResponse, setApiResponse] = useState<CustomFieldsApiResponse | null>(null)
  const { data: teamList, refetch: fetchTeams } = queries.useGetTeamList()

  // Get the API response from storage (set by setup profile)
  useEffect(() => {
    const storage = getStorage()
    const customFieldsResponse = storage.getItem(STORAGE_KEYS.CUSTOM_FIELDS_RESPONSE)

    if (customFieldsResponse) {
      try {
        const parsedResponse = safeJsonParse(customFieldsResponse)
        setApiResponse(parsedResponse)
      } catch (error) {
        console.error('Error parsing custom fields response:', error)
        // If parsing fails, redirect to web screen
        dispatch(setScreen('webScreen'))
      }
    } else {
      dispatch(setScreen('webScreen'))
    }
  }, [dispatch])

  const handleCustomFieldsSubmit = (values: Record<string, string | string[]>) => {
    console.log('Custom fields submitted:', values)
    toaster('success', 'Custom fields saved successfully!')

    // Clear the custom fields response from storage
    const storage = getStorage()
    storage.removeItem(STORAGE_KEYS.CUSTOM_FIELDS_RESPONSE)

    // Navigate to next screen based on team list
    fetchTeams().then(() => {
      if (teamList?.teams?.length && teamList?.teams?.length > 1) {
        dispatch(setScreen('welcome'))
      } else {
        dispatch(setScreen('webScreen'))
      }
    })
  }

  const handleSkip = () => {
    console.log('Skipping custom fields')
    toaster('info', 'Custom fields skipped')

    // Clear the custom fields response from storage
    const storage = getStorage()
    storage.removeItem(STORAGE_KEYS.CUSTOM_FIELDS_RESPONSE)

  
  }

  // If no fields are available, skip to next screen
  useEffect(() => {
    if (apiResponse && (!apiResponse.fields || apiResponse.fields.length === 0)) {
      dispatch(setScreen('webScreen'))
    }
  }, [apiResponse, dispatch])

  // Show loading while API response is being loaded
  if (!apiResponse) {
    return (
      <AuthWrapper>
        <div className="content-title">
          <h1>Loading...</h1>
        </div>
      </AuthWrapper>
    )
  }

  return (
    <OnboardingWrapper>
      <div className="content-title">
        <h1>{t('custom_fields')}</h1>
      </div>
      <p>{t('please_fill_out_the_following_custom_fields')}</p>

      <CustomFieldForm apiResponse={apiResponse} onSubmit={handleCustomFieldsSubmit} />

      <div className="mt-3 text-center">
        <button type="button" className="btn btn-link text-muted" onClick={handleSkip}>
          {t('skip_for_now')}
        </button>
      </div>
    </OnboardingWrapper>
  )
}

export default CustomFields
