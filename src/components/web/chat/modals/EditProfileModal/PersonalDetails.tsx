import { Field, Form, Formik } from 'formik'
import { ChangeEvent, FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Col, FormGroup, Input, Label, Row } from 'reactstrap'
import { SolidButton } from '../../../../../shared/button/SolidButton'
import { SvgIcon } from '../../../../../shared/icons'
import { Image } from '../../../../../shared/image'
import { EditProfileFormValues } from '../../../../../types'
import { nameSchema, phoneSchema, yupObject } from '../../../../../utils/validation-schemas'
import { PhoneInput } from '../../../../../shared/form-fields'

interface PersonalDetailsProps {
    user: any
    hasAvatar: boolean
    avatarPreview: string | null
    onAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void
    onRemoveAvatar: () => void
    onSubmit: (values: EditProfileFormValues) => Promise<void>
    isPending: boolean
}

const PersonalDetails: FC<PersonalDetailsProps> = ({
    user,
    hasAvatar,
    avatarPreview,
    onAvatarChange,
    onRemoveAvatar,
    onSubmit,
    isPending,
}) => {
    const { t } = useTranslation()

    return (
        <div className="profile-section mb-4">
            {/* <div className="section-header d-flex align-items-center justify-content-between">
                <h6 className="mb-0">Personal details</h6>
            </div> */}
            <Formik
                initialValues={{
                    first_name: user?.name?.split(' ')[0] || '',
                    last_name: user?.name?.split(' ')[1] || '',
                    phone: user?.phone || '',
                    country_code: user?.country_code || '',
                    email: user?.email || '',
                }}
                validationSchema={yupObject({
                    first_name: nameSchema(t('first_name')),
                    last_name: nameSchema(t('last_name')),
                    phone: phoneSchema,
                })}
                enableReinitialize
                onSubmit={onSubmit}
            >
                {({ values, errors, touched, submitForm }) => (
                    <Form>
                        <div className="profile-avatar-section d-flex align-items-start mt-3">
                            <div className="avatar-upload-container position-relative me-3">
                                <div className="profile-avatar">
                                    {hasAvatar ? (
                                        <Image
                                            src={avatarPreview!}
                                            alt="Profile"
                                            className="rounded-circle"
                                        />
                                    ) : (
                                        <div className="profile-placeholder rounded-circle d-flex align-items-center justify-content-center">
                                            {(values.first_name || values.last_name || 'U').charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <Input
                                    type="file"
                                    id="avatar-upload"
                                    accept="image/*"
                                    onChange={onAvatarChange}
                                    style={{ display: 'none' }}
                                />
                                <label htmlFor="avatar-upload" className="avatar-upload-btn">
                                    <SvgIcon iconId="camera" className="common-svg-hw" />
                                </label>
                                {hasAvatar && (
                                    <button
                                        type="button"
                                        className="avatar-remove-btn position-absolute"
                                        onClick={onRemoveAvatar}
                                        title="Remove image"
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                            <div className="flex-grow-1">
                                <Row>
                                    <Col md={6}>
                                        <FormGroup>
                                            <Label>First Name</Label>
                                            <Field
                                                name="first_name"
                                                as={Input}
                                                placeholder="First Name"
                                                className="custom-input"
                                                invalid={!!(errors.first_name && touched.first_name)}
                                            />
                                            {errors.first_name && touched.first_name && (
                                                <div className="text-danger small">{errors.first_name as string}</div>
                                            )}
                                        </FormGroup>
                                    </Col>
                                    <Col md={6}>
                                        <FormGroup>
                                            <Label>Last Name</Label>
                                            <Field
                                                name="last_name"
                                                as={Input}
                                                placeholder="Last Name"
                                                className="custom-input"
                                                invalid={!!(errors.last_name && touched.last_name)}
                                            />
                                            {errors.last_name && touched.last_name && (
                                                <div className="text-danger small">{errors.last_name as string}</div>
                                            )}
                                        </FormGroup>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col md={12}>
                                        {/* <FormGroup>
                                            <Label>Phone</Label>
                                            <Field
                                                name="phone"
                                                as={Input}
                                                placeholder="Phone Number"
                                                invalid={!!(errors.phone && touched.phone)}
                                            />
                                            {errors.phone && touched.phone && <div className="text-danger small">{errors.phone as string}</div>}
                                        </FormGroup> */}
                                        <PhoneInput codeName="country_code" name="phone" label={t('phone')} />
                                    </Col>
                                </Row>
                            </div>
                        </div>

                        <div className="d-flex justify-content-end mt-3">
                            <SolidButton
                                loading={isPending}
                                title={t('save')}
                                type="button"
                                color="primary"
                                onClick={() => submitForm()}
                            />
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    )
}

export default PersonalDetails

