import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { FormGroup, Label, Input, Row, Col } from 'reactstrap'
import { Field, Formik, Form } from 'formik'
import { toast } from 'react-toastify'
import { mutations, queries } from '../../../../api'
import { SvgIcon } from '../../../../shared/icons'
import { Image } from '../../../../shared/image'
import { ImageBaseUrl } from '../../../../constants'
import { nameSchema, phoneSchema, yupObject } from '../../../../utils/validation-schemas'
import { useTranslation } from 'react-i18next'
import { EditProfileModalProps } from '../../../../types/common'
import { EditProfileFormValues } from '../../../../types'
import { SimpleModal } from '../../../../shared/modal'

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, toggle }) => {
  const { data, refetch } = queries.useGetUserDetails()
  const user = data?.user
  const { mutate: updateProfile, isPending } = mutations.useUpdateProfile()
  const [avatar, setAvatar] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [removeAvatar, setRemoveAvatar] = useState<boolean>(false)
  const [submitForm, setSubmitForm] = useState<(() => void) | null>(null)
  const { t } = useTranslation()

  useEffect(() => {
    if (isOpen && user) {
      setAvatarPreview(user.avatar ? ImageBaseUrl + `${user.avatar}` : null)
      setRemoveAvatar(false)
      setAvatar(null)
    }
  }, [isOpen, user])

  const handleAvatarChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatar(file)
      setRemoveAvatar(false)
      const reader = new FileReader()
      reader.onload = (ev) => setAvatarPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }, [])

  const handleRemoveAvatar = useCallback(() => {
    setAvatar(null)
    setAvatarPreview(null)
    setRemoveAvatar(true)
    // Reset the file input
    const fileInput = document.getElementById('avatar-upload') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }, [])

  const handleSubmit = useCallback(
    async (values: EditProfileFormValues) => {
      const formData = new FormData()
      formData.append('name', `${values.first_name} ${values.last_name}`)
      formData.append('country_code', values.country_code)
      formData.append('phone', values.phone)

      if (removeAvatar) {
        // Send a flag to remove the avatar
        formData.append('remove_avatar', 'true')
      } else if (avatar instanceof File) {
        formData.append('avatar', avatar)
      }

      return new Promise<void>((resolve, reject) => {
        updateProfile(formData, {
          onSuccess: (response: any) => {
            const message = response?.message || 'Profile updated successfully'
            toast.success(message)
            refetch()
            resolve()
          },
          onError: (err: any) => {
            toast.error(err.message || 'Failed to update profile')
            reject(err)
          },
        })
      })
    },
    [avatar, removeAvatar, updateProfile, refetch],
  )

  const modalActions = useMemo(
    () => [
      {
        text: 'Cancel',
        color: 'secondary' as const,
        onClick: () => { },
        autoClose: true,
      },
      {
        text: 'Save Changes',
        color: 'primary' as const,
        loading: isPending,
        onClick: async () => {
          if (submitForm) {
            submitForm()
          }
        },
        autoClose: false,
      },
    ],
    [isPending, submitForm],
  )

  const onFormSubmit = useCallback(
    async (values: EditProfileFormValues) => {
      try {
        await handleSubmit(values)
        toggle()
      } catch (error) { }
    },
    [handleSubmit, toggle],
  )

  const hasAvatar = avatarPreview && !removeAvatar

  return (
    <SimpleModal
      isOpen={isOpen}
      onClose={toggle}
      title="Preferences"
      size="lg"
      className="edit-profile-modal"
      actions={modalActions}
      closeOnBackdrop={!isPending}
      closeOnEscape={!isPending}
      closable={!isPending}
    >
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
        onSubmit={onFormSubmit}
      >
        {({ values, errors, touched, submitForm: formikSubmit }) => {
          React.useEffect(() => {
            setSubmitForm(() => formikSubmit)
          }, [formikSubmit])

          return (
            <Form>
              <div className="profile-section mb-4">
                <div className="section-header d-flex align-items-center justify-content-between">
                  <h6 className="mb-0">Personal details</h6>
                </div>

                <div className="profile-avatar-section d-flex align-items-start mt-3">
                  <div className="avatar-upload-container position-relative me-3">
                    <div className="profile-avatar">
                      {hasAvatar ? (
                        <Image
                          src={avatarPreview}
                          alt="Profile"
                          className="rounded-circle"
                          style={{ width: 60, height: 60, objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          className="profile-placeholder rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: 60,
                            height: 60,
                            backgroundColor: '#f0f0f0',
                            fontSize: 18,
                            fontWeight: 'bold',
                            color: '#666',
                          }}
                        >
                          {(values.first_name || values.last_name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <Input
                      type="file"
                      id="avatar-upload"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="avatar-upload" className="avatar-upload-btn">
                      <SvgIcon iconId="camera" className="common-svg-hw" />
                    </label>
                    {hasAvatar && (
                      <button
                        type="button"
                        className="avatar-remove-btn position-absolute"
                        onClick={handleRemoveAvatar}
                        style={{
                          top: '-5px',
                          right: '-5px',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          zIndex: 10
                        }}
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
                            invalid={!!(errors.first_name && touched.first_name)}
                          />
                          {errors.first_name && touched.first_name && (
                            <div className="text-danger small">{errors.first_name}</div>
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
                            invalid={!!(errors.last_name && touched.last_name)}
                          />
                          {errors.last_name && touched.last_name && (
                            <div className="text-danger small">{errors.last_name}</div>
                          )}
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={12}>
                        <FormGroup>
                          <Label>Phone</Label>
                          <Field
                            name="phone"
                            as={Input}
                            placeholder="Phone Number"
                            invalid={!!(errors.phone && touched.phone)}
                          />
                          {errors.phone && touched.phone && <div className="text-danger small">{errors.phone}</div>}
                        </FormGroup>
                      </Col>
                    </Row>
                  </div>
                </div>
              </div>
              <div className="account-section mb-4">
                <div
                  className="account-info d-flex align-items-center justify-content-between p-3"
                  style={{ backgroundColor: '#f8f9fa', borderRadius: '6px' }}
                >
                  <div>
                    <p className="mb-1">{values.email}</p>
                    <small className="text-muted">Change account password or manage your teams</small>
                  </div>
                  <button type="button" className="btn btn-outline-success btn-sm">
                    Manage account
                  </button>
                </div>
              </div>
            </Form>
          )
        }}
      </Formik>
    </SimpleModal>
  )
}

export default EditProfileModal
