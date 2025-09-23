import { ChangeEvent, FC, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { TabContent, TabPane } from 'reactstrap'
import { mutations, queries } from '../../../../../api'
import { ImageBaseUrl } from '../../../../../constants'
import { SimpleModal } from '../../../../../shared/modal'
import TabHeader from '../../../../../shared/tab/TabHeader'
import { EditProfileFormValues, UpdatePasswordFormValues } from '../../../../../types'
import { EditProfileModalProps } from '../../../../../types/common'
import { toaster } from '../../../../../utils/custom-functions'
import { useImagePreview } from '../../../../../utils/hooks'
import { Form, Formik } from 'formik'
import { TextInput } from '../../../../../shared/form-fields'
import { SolidButton } from '../../../../../shared/button'
import ChangePassword from './ChangePassword'
import PersonalDetails from './PersonalDetails'

const EditProfileModal: FC<EditProfileModalProps> = ({ isOpen, toggle }) => {
  const { data, refetch } = queries.useGetUserDetails()
  const user = data?.user
  const { mutate: updateProfile, isPending } = mutations.useUpdateProfile()
  const { mutate: updatePassword, isPending: isPasswordPending } = mutations.useUpdatePassword()
  const { mutate: updateCustomFields, isPending: isCustomFieldsPending } = mutations.useUpdateCustomFields()
  const [avatar, setAvatar] = useState<File | null>(null)
  const [removeAvatar, setRemoveAvatar] = useState<boolean>(false)
  const { t } = useTranslation()
  const { previewUrl: avatarPreview, handleFileSelect, clearPreview, setPreviewUrl } = useImagePreview()
  const [activeTab, setActiveTab] = useState('1')

  // Safely parse member custom fields (may be null or JSON string or object)
  const rawCustomField = (data as any)?.member?.custom_field as unknown
  const customFieldValues = useMemo<Record<string, string>>(() => {
    if (!rawCustomField) return {}
    if (typeof rawCustomField === 'object') {
      try {
        // Ensure string values
        return Object.entries(rawCustomField as Record<string, unknown>).reduce<Record<string, string>>(
          (acc, [k, v]) => ({ ...acc, [k]: v == null ? '' : String(v) }),
          {},
        )
      } catch {
        return {}
      }
    }
    if (typeof rawCustomField === 'string') {
      try {
        const parsed = JSON.parse(rawCustomField)
        if (parsed && typeof parsed === 'object') {
          return Object.entries(parsed as Record<string, unknown>).reduce<Record<string, string>>(
            (acc, [k, v]) => ({ ...acc, [k]: v == null ? '' : String(v) }),
            {},
          )
        }
        return {}
      } catch {
        return {}
      }
    }
    return {}
  }, [rawCustomField])

  const hasOtherDetails = Object.keys(customFieldValues).length > 0

  useEffect(() => {
    if (isOpen && user) {
      setPreviewUrl(user.avatar ? ImageBaseUrl + `${user.avatar}` : null)
      setRemoveAvatar(false)
      setAvatar(null)
    }
  }, [isOpen, user, setPreviewUrl])

  const handleAvatarChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        setAvatar(file)
        setRemoveAvatar(false)
        handleFileSelect(file)
      }
    },
    [handleFileSelect],
  )

  const handleRemoveAvatar = useCallback(() => {
    setAvatar(null)
    clearPreview()
    setRemoveAvatar(true)
    // Reset the file input
    const fileInput = document.getElementById('avatar-upload') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }, [clearPreview])

  const handleProfileSubmit = useCallback(
    async (values: EditProfileFormValues) => {
      const formData = new FormData()
      formData.append('name', `${values.first_name} ${values.last_name}`)
      formData.append('country_code', values.country_code)
      formData.append('phone', values.phone)

      if (removeAvatar) {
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
            toggle()
            resolve()
          },
          onError: (err: any) => {
            toast.error(err.message || 'Failed to update profile')
            reject(err)
          },
        })
      })
    },
    [avatar, removeAvatar, updateProfile, refetch, toggle],
  )

  const handlePasswordSubmit = useCallback(
    async (values: UpdatePasswordFormValues) => {
      return new Promise<void>((resolve, reject) => {
        updatePassword(
          {
            password: values?.new_password,
            old_password: values?.old_password,
          },
          {
            onSuccess: (response: any) => {
              const message = response?.message || t('password_updated_successfully')
              toaster('success', message)
              resolve()
            },
            onError: (err: any) => {
              toaster('error', err.message || 'Failed to update password')
              reject(err)
            },
          },
        )
      })
    },
    [updatePassword, t],
  )

  const hasAvatar = Boolean(avatarPreview && !removeAvatar)

  const tabItems = useMemo(() => {
    const items = [
      { id: '1', icon: 'security-user-tick', label: 'Personal Details' },
      { id: '2', icon: 'security-password', label: 'Change Password' },
    ] as { id: string; icon: string; label: string }[]
    if (hasOtherDetails) items.push({ id: '3', icon: 'security-password', label: 'Other Details' })
    return items
  }, [hasOtherDetails])

  return (
    <SimpleModal
      isOpen={isOpen}
      onClose={toggle}
      title="Preferences"
      size="lg"
      className="edit-profile-modal"
      closeOnBackdrop={!isPending && !isPasswordPending}
      closeOnEscape={!isPending && !isPasswordPending}
      closable={!isPending && !isPasswordPending}
    >
      <TabHeader
        activeId={activeTab}
        setActiveId={(id) => {
          setActiveTab(id)
        }}
        tabs={tabItems}
      />
      <TabContent activeTab={activeTab}>
        <TabPane tabId="1">
          <PersonalDetails
            user={user}
            hasAvatar={hasAvatar}
            avatarPreview={avatarPreview}
            onAvatarChange={handleAvatarChange}
            onRemoveAvatar={handleRemoveAvatar}
            onSubmit={handleProfileSubmit}
            isPending={isPending}
          />
        </TabPane>

        <TabPane tabId="2">
          <ChangePassword onSubmit={handlePasswordSubmit} isPending={isPasswordPending} />
        </TabPane>
        {hasOtherDetails && (
          <TabPane tabId="3">
            <Formik
              enableReinitialize
              initialValues={customFieldValues}
              onSubmit={(values, { setSubmitting }) => {
                updateCustomFields(
                  { value: JSON.stringify(values) },
                  {
                    onSuccess: () => {
                      toaster('success', 'Custom fields updated successfully')
                      refetch()
                      setSubmitting(false)
                    },
                    onError: (err: any) => {
                      toaster('error', err?.message || 'Failed to update custom fields')
                      setSubmitting(false)
                    },
                  },
                )
              }}
            >
              {({ isSubmitting }) => (
                <Form className="p-2">
                  {Object.keys(customFieldValues).map((fieldKey) => (
                    <div className="mb-3" key={fieldKey}>
                      <TextInput
                        layout="vertical"
                        label={fieldKey}
                        name={fieldKey}
                        type="text"
                        placeholder={`Enter ${fieldKey}`}
                      />
                    </div>
                  ))}
                  <SolidButton
                    type="submit"
                    color="primary"
                    className="mt-2"
                    title="Save"
                    loading={isSubmitting || isCustomFieldsPending}
                  />
                </Form>
              )}
            </Formik>
          </TabPane>
        )}
      </TabContent>

      <div className="account-section">
        <div className="account-info">
          <div>
            <small className="text-muted">Logged in as -</small>
            <p className="mb-1">{user?.email}</p>
          </div>
        </div>
      </div>
    </SimpleModal>
  )
}

export default EditProfileModal
