import { getStorage } from '..';
import { RoleType, STORAGE_KEYS } from '../../constants';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { hidePermissionModal, showPermissionModal } from '../../store/slices/teamSettingSlice';

const useTeamPermissions = () => {
    const dispatch = useAppDispatch();
    const storage = getStorage();
    const teamMemberRole = storage.getItem(STORAGE_KEYS.Team_Member_Role) || storage.getItem(STORAGE_KEYS.Team)?.teamRole

    const { user } = useAppSelector((state) => state.auth);
    const { teamSetting } = useAppSelector((state) => state.teamSetting);

    const hasPermission = (action: string): boolean => {
        if (!teamSetting || !user) return false;
        const currentUserId = user.id;
        const isAdmin = teamMemberRole === RoleType.Admin;

        switch (action) {
            case 'upload_file':
                const fileAccess = teamSetting.file_sharing_access;
                if (fileAccess === RoleType.Admin && !isAdmin) return false;
                if (fileAccess === 'specified_members' && !(teamSetting.allowed_file_upload_member_ids || [])?.includes(currentUserId)) return false;
                return true;
            case 'upload_file_with_limit':
                const fileAccessLimit = teamSetting.file_sharing_access;
                if (fileAccessLimit === RoleType.Admin && !isAdmin) return false;
                if (fileAccessLimit === 'specified_members' && !(teamSetting.allowed_file_upload_member_ids || [])?.includes(currentUserId)) return false;

                // Check if user has a file limit configured
                const userFileLimit = teamSetting.member_file_upload_limit_mb || 0;
                if (userFileLimit <= 0) return true; // No limit set means unlimited (fallback to basic upload_file permission)

                return true; // Permission granted, file size will be checked during upload
            case 'create_public_channel':
                const pubPerm = teamSetting.public_channel_creation_permission;
                if (pubPerm === RoleType.Admin && !isAdmin) return false;
                if (pubPerm === 'specified_members' && !(teamSetting.allowed_public_channel_creator_ids || []).includes(currentUserId)) return false;
                return true;
            case 'create_private_channel':
                const privPerm = teamSetting.private_channel_creation_permission;
                if (privPerm === RoleType.Admin && !isAdmin) return false;
                if (privPerm === 'specified_members' && !(teamSetting.allowed_private_channel_creator_ids || [])?.includes(currentUserId)) return false;
                return true;
            case 'invite_member':
                return teamSetting.invitation_permission === 'all' || isAdmin;
            default:
                return isAdmin;
        }
    };

    const checkPermission = (
        action: string,
        // userId?: number,
        modalConfig?: { title: string; content: string; variant?: 'info' | 'warning' | 'success' | 'danger' }
    ) => {
        const allowed = hasPermission(action);
        if (!allowed && modalConfig) {
            dispatch(showPermissionModal(modalConfig));
        }
        return allowed;
    };

    const hideModal = () => {
        dispatch(hidePermissionModal());
    };

    const checkFileSizeLimit = (files: File[]): { validFiles: File[]; invalidFiles: { file: File; reason: string }[] } => {
        const userFileLimit = teamSetting?.member_file_upload_limit_mb || 0;
        const maxSize = userFileLimit * 1024 * 1024; // Convert MB to bytes

        const totalSize = files.reduce((sum, file) => sum + file.size, 0);

        const validFiles: File[] = [];
        const invalidFiles: { file: File; reason: string }[] = [];

        if (userFileLimit > 0 && totalSize > maxSize) {
            files.forEach((file) => {
                invalidFiles.push({
                    file,
                    reason: `Total file size (${(totalSize / 1024 / 1024).toFixed(2)}MB) exceeds the limit of ${userFileLimit}MB.`
                });
            });
        } else {
            validFiles.push(...files);
        }

        return { validFiles, invalidFiles };
    };

    return { hasPermission, checkPermission, hidePermissionModal: hideModal, checkFileSizeLimit };
};
export default useTeamPermissions;