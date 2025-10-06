export interface EditProfileFormValues {
  first_name: string
  last_name: string
  country_code: string
  phone: string
  email?: string
  avatar?: string
}


export interface EditProfileProps {
  profileImageFile: File | null
}

export interface UpdatePasswordFormValues {
  new_password: string
  old_password: string
  confirm_password: string
}
