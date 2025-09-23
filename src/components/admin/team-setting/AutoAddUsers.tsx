import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import { Container } from 'reactstrap'
import { SwitchInput } from '../../../shared/form-fields'

const AutoAddUsers = () => {
  const { t } = useTranslation()
  const { values } = useFormikContext<any>()

  return (
    <Container fluid>
      <SwitchInput
        formGroupClass="margin-b-20"
        helperText="direct_join_helper"
        name="direct_join_enabled"
        label={t('auto_join')}
        labelClass="mb-0"
        //   onToggle={handleToggle}
        checked={values?.direct_join_enabled}
        //   disabled={loading}
      />
    </Container>
  )
}

export default AutoAddUsers
