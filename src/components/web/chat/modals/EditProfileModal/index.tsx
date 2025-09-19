import { useState, useEffect, useCallback, FC, ChangeEvent } from 'react'
import { toast } from 'react-toastify'
import { mutations, queries } from '../../../../../api'
import { ImageBaseUrl } from '../../../../../constants'
import { useTranslation } from 'react-i18next'
import { EditProfileModalProps } from '../../../../../types/common'
import { EditProfileFormValues, UpdatePasswordFormValues } from '../../../../../types'
import { SimpleModal } from '../../../../../shared/modal'
import { useImagePreview } from '../../../../../utils/hooks'
import { toaster } from '../../../../../utils/custom-functions'
import PersonalDetails from './PersonalDetails'
import ChangePassword from './ChangePassword'

const EditProfileModal: FC<EditProfileModalProps> = ({ isOpen, toggle }) => {
  const { data, refetch } = queries.useGetUserDetails()
  const user = data?.user
  const { mutate: updateProfile, isPending } = mutations.useUpdateProfile()
  const { mutate: updatePassword, isPending: isPasswordPending } = mutations.useUpdatePassword()
  const [avatar, setAvatar] = useState<File | null>(null)
  const [removeAvatar, setRemoveAvatar] = useState<boolean>(false)
  const { t } = useTranslation()
  const { previewUrl: avatarPreview, handleFileSelect, clearPreview, setPreviewUrl } = useImagePreview()

  useEffect(() => {
    if (isOpen && user) {
      setPreviewUrl(user.avatar ? ImageBaseUrl + `${user.avatar}` : null)
      setRemoveAvatar(false)
      setAvatar(null)
    }
  }, [isOpen, user, setPreviewUrl])

  const handleAvatarChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatar(file)
      setRemoveAvatar(false)
      handleFileSelect(file)
    }
  }, [handleFileSelect])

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
      <PersonalDetails
        user={user}
        hasAvatar={hasAvatar}
        avatarPreview={avatarPreview}
        onAvatarChange={handleAvatarChange}
        onRemoveAvatar={handleRemoveAvatar}
        onSubmit={handleProfileSubmit}
        isPending={isPending}
      />

      <ChangePassword
        onSubmit={handlePasswordSubmit}
        isPending={isPasswordPending}
      />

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
