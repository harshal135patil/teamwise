import { useField } from 'formik'
import { useTranslation } from 'react-i18next'
import Select from 'react-select'
import { Col, FormFeedback, FormGroup, Input, Label, Row } from 'reactstrap'
import { countryCodes } from '../../data'
import { PhoneInputGroupProps } from '../../types'
import { Image } from '../image'
import { SvgIcon } from '../icons'

const PhoneInput = ({ user, label, name, codeName, formGroupClass = '' }: PhoneInputGroupProps) => {
  const [codeField, codeMeta, codeHelpers] = useField(codeName)
  const [phoneField, phoneMeta] = useField(name)
  const { t } = useTranslation()

  const countryCodeOptions = countryCodes.map((c) => ({
    label: c.name,
    value: c.code.replace('+', ''),
    flag: c.flag,
    displayCode: c.code,
  }))

  const selectedCode = countryCodeOptions.find((opt) => opt.value === codeField.value)

  return (
    <FormGroup className={`${formGroupClass} text-start margin-b-19 `}>
      {label && <Label>{t(label)}</Label>}
      <Row className="g-3">
        <Col xxl={2} xl={4} sm={4} xs={5}>
          <Select
            className="phone-input"
            options={countryCodeOptions}
            value={selectedCode}
            onChange={(option) => {
              codeHelpers.setValue(option?.value || '')
            }}
            onBlur={() => codeHelpers.setTouched(true)}
            isClearable={false}
            isSearchable
            classNamePrefix="react-select"
            placeholder={t('select')}
            formatOptionLabel={(option) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {option.flag.startsWith('http') ? (
                  <Image src={option.flag} alt={option.label} width={20} height={15} style={{ objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '1.2rem' }}>{option.flag}</span>
                )}
                <span>{option.displayCode}</span> {/* Show with + */}
              </div>
            )}
          />
          {codeMeta.touched && codeMeta.error && (
            <FormFeedback style={{ display: 'block' }}>{codeMeta.error}</FormFeedback>
          )}
        </Col>
        <Col xxl={4} xl={8} sm="8" xs={7} >
          <Input
            autoComplete="off"
            {...phoneField}
            type="tel"
            className="custom-input"
            placeholder={t('type_a_number')}
            invalid={phoneMeta.touched && !!phoneMeta.error}
            pattern="[0-9]*"
            inputMode="numeric"
            onKeyDown={(e) => {
              const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab']
              if (!/[0-9]/.test(e.key) && !allowedKeys.includes(e.key)) {
                e.preventDefault()
              }
            }}
          />
          {phoneMeta.touched && phoneMeta.error && <FormFeedback>{phoneMeta.error}</FormFeedback>}
        </Col>
        <Col xxl={6} xl={8} sm="8" xs={7}>
          <div className="account-section">
            <div className="account-info">
              <SvgIcon iconId="mail-icon" className='mail-info' />
              <div className='account-details'>
                <p className='mb-0' >{user?.email}</p>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </FormGroup>
  )
}

export default PhoneInput
