import { CHAT_CONSTANTS, TeamRole } from '../../constants'
import { FileTypes } from '../../data'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { hidePermissionModal, showPermissionModal } from '../../store/slices/teamSettingSlice'

// Define the type for FileTypes to ensure type safety
type FileTypeKey = keyof typeof FileTypes

const useTeamPermissions = () => {
  const dispatch = useAppDispatch()
  const { isTeamAdmin } = useAppSelector((store) => store.team)
  const { user } = useAppSelector((state) => state.auth)
  const { teamSetting } = useAppSelector((state) => state.teamSetting)
  console.log("🚀 ~ useTeamPermissions ~ teamSetting:", teamSetting)

  const hasPermission = (action: string): boolean => {
    if (!teamSetting || !user) return false
    const currentUserId = user.id

    switch (action) {
      case 'upload_file':
        const fileAccess = teamSetting.file_sharing_access
        if (fileAccess === TeamRole.Admin && !isTeamAdmin) return false
        if (
          fileAccess === 'specified_members' &&
          !(teamSetting.allowed_file_upload_member_ids || [])?.includes(currentUserId)
        )
          return false
        return true
      case 'upload_file_with_limit':
        const fileAccessLimit = teamSetting.file_sharing_access
        if (fileAccessLimit === TeamRole.Admin && !isTeamAdmin) return false
        if (
          fileAccessLimit === 'specified_members' &&
          !(teamSetting.allowed_file_upload_member_ids || [])?.includes(currentUserId)
        )
          return false

        // Check if user has a file limit configured
        const userFileLimit = teamSetting.member_file_upload_limit_mb || 0
        if (userFileLimit <= 0) return true // No limit set means unlimited (fallback to basic upload_file permission)

        return true // Permission granted, file size will be checked during upload
      case 'create_public_channel':
        const pubPerm = teamSetting.public_channel_creation_permission
        if (pubPerm === TeamRole.Admin && !isTeamAdmin) return false
        if (
          pubPerm === 'specified_members' &&
          !(teamSetting.allowed_public_channel_creator_ids || []).includes(currentUserId)
        )
          return false
        return true
      case 'create_private_channel':
        const privPerm = teamSetting.private_channel_creation_permission
        if (privPerm === TeamRole.Admin && !isTeamAdmin) return false
        if (
          privPerm === 'specified_members' &&
          !(teamSetting.allowed_private_channel_creator_ids || [])?.includes(currentUserId)
        )
          return false
        return true
      case 'invite_member':
        return teamSetting.invitation_permission === 'all' || isTeamAdmin
      default:
        return isTeamAdmin
    }
  }

  const checkPermission = (
    action: string,
    modalConfig?: { title: string; content: string; variant?: 'info' | 'warning' | 'success' | 'danger' },
  ) => {
    const allowed = hasPermission(action)
    if (!allowed && modalConfig) {
      dispatch(showPermissionModal(modalConfig))
    }
    return allowed
  }

  const hideModal = () => {
    dispatch(hidePermissionModal())
  }

  const checkFileSizeLimit = (
    files: File[],
  ): { validFiles: File[]; invalidFiles: { file: File; reason: string }[] } => {
    const userFileLimit = teamSetting?.member_file_upload_limit_mb || 0
    const maxSize = userFileLimit * 1024 * 1024

    const totalSize = files.reduce((sum, file) => sum + file.size, 0)

    const validFiles: File[] = []
    const invalidFiles: { file: File; reason: string }[] = []

    if (userFileLimit > 0 && totalSize > maxSize) {
      files.forEach((file) => {
        invalidFiles.push({
          file,
          reason: `Total file size (${(totalSize / 1024 / 1024).toFixed(2)}MB) exceeds the limit of ${userFileLimit}MB.`,
        })
      })
    } else {
      validFiles.push(...files)
    }

    return { validFiles, invalidFiles }
  }

  // const getAllowedFileTypes = (): string[] => {
  //   const allowedTypes = teamSetting?.allowed_file_upload_types || []

  //   if (allowedTypes.length === 0) {
  //     return Object.values(FileTypes)
  //       .filter((type) => !type?.extensions?.startsWith('.')) // Exclude direct extensions
  //       .flatMap((type) => type?.mime)
  //   }

  //   const mimeTypes: Set<string> = new Set()

  //   allowedTypes.forEach((type: string) => {
  //     const normalizedType = type.toLowerCase().trim()

  //     if (normalizedType.includes('/')) {
  //       mimeTypes.add(normalizedType)
  //       return
  //     }

  //     const fileType = FileTypes[normalizedType as FileTypeKey]
  //     if (fileType && fileType.mime) {
  //       fileType.mime.forEach((mime: string) => mimeTypes.add(mime))
  //       return
  //     }

  //     if (!normalizedType.startsWith('.')) {
  //       const category = FileTypes[normalizedType as FileTypeKey]
  //       if (category && category.mime) {
  //         category.mime.forEach((mime: string) => mimeTypes.add(mime))
  //         return
  //       }
  //     }

  //     if (normalizedType.startsWith('.')) {
  //       Object.values(FileTypes).forEach((ft) => {
  //         if (
  //           ft &&
  //           ft.extensions &&
  //           ft.mime &&
  //           ft.extensions.split(',').some((ext: string) => ext.trim() === normalizedType)
  //         ) {
  //           ft.mime.forEach((mime: string) => mimeTypes.add(mime))
  //         }
  //       })
  //     }
  //   })

  //   return Array.from(mimeTypes)
  // }

  
  const getAllowedFileTypes = (): string[] => {
  const allowedTypes = teamSetting?.allowed_file_upload_types || []

  if (allowedTypes.length === 0) {
    // When no specific types are allowed, return all MIME types from FileTypes
    return Object.values(FileTypes)
      .flatMap((type) => type?.mime || []) // Include all MIME types, including direct extensions
      .filter((mime, index, self) => self.indexOf(mime) === index) // Remove duplicates
  }

  const mimeTypes: Set<string> = new Set()

  allowedTypes.forEach((type: string) => {
    const normalizedType = type.toLowerCase().trim()

    if (normalizedType.includes('/')) {
      // Direct MIME type
      mimeTypes.add(normalizedType)
      return
    }

    const fileType = FileTypes[normalizedType as FileTypeKey]
    if (fileType && fileType.mime) {
      // Category or specific extension
      fileType.mime.forEach((mime: string) => mimeTypes.add(mime))
      return
    }

    if (normalizedType.startsWith('.')) {
      // Handle direct extensions
      Object.values(FileTypes).forEach((ft) => {
        if (
          ft &&
          ft.extensions &&
          ft.mime &&
          ft.extensions.split(',').some((ext: string) => ext.trim() === normalizedType)
        ) {
          ft.mime.forEach((mime: string) => mimeTypes.add(mime))
        }
      })
    }
  })

  return Array.from(mimeTypes)
}
  const getAcceptAttribute = (): string => {
    const allowedTypes = teamSetting?.allowed_file_upload_types || []

    if (allowedTypes.length === 0) {
      return CHAT_CONSTANTS.FILE_TYPE_ALLOWANCE
    }

    const extensions: Set<string> = new Set()

    allowedTypes.forEach((type: string) => {
      const normalizedType = type.toLowerCase().trim()

      if (normalizedType.startsWith('.')) {
        extensions.add(normalizedType)

        const fileType = FileTypes[normalizedType as FileTypeKey]
        if (fileType && fileType.extensions) {
          fileType.extensions.split(',').forEach((ext: string) => extensions.add(ext.trim()))
        } else {
          Object.values(FileTypes).forEach((ft) => {
            if (ft && ft.extensions && ft.extensions.split(',').some((ext: string) => ext.trim() === normalizedType)) {
              ft.extensions.split(',').forEach((ext: string) => extensions.add(ext.trim()))
            }
          })
        }
      } else {
        const fileType = FileTypes[normalizedType as FileTypeKey]
        if (fileType && fileType.extensions) {
          fileType.extensions.split(',').forEach((ext: string) => extensions.add(ext.trim()))
        } else if (normalizedType.includes('/')) {
          Object.values(FileTypes).forEach((ft) => {
            if (ft && ft.mime && ft.extensions && ft.mime.includes(normalizedType)) {
              ft.extensions.split(',').forEach((ext: string) => extensions.add(ext.trim()))
            }
          })
        }
      }
    })

    return Array.from(extensions).join(',')
  }

  const validateFileType = (file: File): { isValid: boolean; reason?: string } => {
    const allowedMimeTypes = getAllowedFileTypes()

    const isValid = allowedMimeTypes.some((type) => file.type.startsWith(type) || file.type === type)

    if (!isValid) {
      const allowedCategories = teamSetting?.allowed_file_upload_types || []
      const categoryList = allowedCategories.length > 0 ? allowedCategories.join(', ') : 'all supported types'

      return {
        isValid: false,
        reason: `File type '${file.type}' is not allowed. Allowed types: ${categoryList}.`,
      }
    }

    return { isValid: true }
  }

  return {
    hasPermission,
    checkPermission,
    hidePermissionModal: hideModal,
    checkFileSizeLimit,
    getAllowedFileTypes,
    getAcceptAttribute,
    validateFileType,
  }
}

export default useTeamPermissions
