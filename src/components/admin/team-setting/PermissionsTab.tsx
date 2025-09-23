import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { SwitchInput } from '../../../shared/form-fields'

const PermissionsTab = () => {
  const { t } = useTranslation()
  const { values, setFieldValue } = useFormikContext<any>()

  return (
    <Container fluid>
      <SwitchInput
        helperText="invite_only_helper"
        formGroupClass="margin-b-20"
        name="invite_only"
        label={t('Restricted Access')}
        onToggle={(checked) => setFieldValue('invite_only', checked)}
        checked={values?.invite_only}
        // disabled={isSubmitting}
        labelClass="mb-0"
      />
    </Container>
  )
}

export default PermissionsTab
