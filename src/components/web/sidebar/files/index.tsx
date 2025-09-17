import { FC, useMemo, useState, MouseEvent } from 'react';
import { queries } from '../../../../api';
import { ImageBaseUrl } from '../../../../constants';
import { SvgIcon } from '../../../../shared/icons';
import { MediaGallery, GalleryMedia } from '../../../../shared/swiper';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { setFileModalOpen } from '../../../../store/slices/admin/layoutSlice';
import { ChatParams, FileItem } from '../../../../types/common';
import { downloadFile, getFileColor, getFileIcon } from '../../utils/custom-functions';

interface FilesProps {
    selectedChatId?: string;
}

const Files: FC<FilesProps> = () => {
    const { selectedChat } = useAppSelector((store) => store.chat);
    const dispatch = useAppDispatch();
    const [expandedSection, setExpandedSection] = useState<string | null>('images');
    const [showMediaModal, setShowMediaModal] = useState(false);
    const [activeMediaIndex, setActiveMediaIndex] = useState(0);

    // Use the new API to fetch all files for the conversation
    const chatParams: ChatParams = selectedChat
        ? { id: selectedChat.id, type: selectedChat.type }
        : { id: '', type: '' };

    const {
        data: filesData,
        isLoading: filesLoading,
        error: filesError,
    } = queries.useGetAllFiles(
        chatParams
    );

    // Extract all files from API response
    const allFiles = useMemo(() => {
        if (!filesData?.files) return [];
        return filesData.files;
    }, [filesData]);

    // Group files by type
    const filesByType = useMemo(() => {
        return {
            images: allFiles.filter((file: FileItem) => file.type === 'image'),
            videos: allFiles.filter((file: FileItem) => file.type === 'video'),
            files: allFiles.filter((file: FileItem) => file.type === 'file'),
            links: [],
        };
    }, [allFiles]);

    const galleryMedia = useMemo((): GalleryMedia[] => {
        const images = filesByType.images.map((file: FileItem) => ({
            src: `${ImageBaseUrl || ''}${file.fileUrl}`,
            alt: file.fileName,
            messageId: file.messageId,
            fileName: file.fileName,
            type: 'image' as const,
            fileType: file.fileType,
        }));

        const videos = filesByType.videos.map((file: FileItem) => ({
            src: `${ImageBaseUrl || ''}${file.fileUrl}`,
            alt: file.fileName,
            messageId: file.messageId,
            fileName: file.fileName,
            type: 'video' as const,
            fileType: file.fileType,
        }));

        return [...images, ...videos];
    }, [filesByType.images, filesByType.videos]);

    const handleDownload = async (file: FileItem, e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        await downloadFile(file.fileUrl, file.fileName, file.fileType);
    };

    const toggleSection = (section: string) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleMediaClick = (_file: FileItem, index: number) => {
        setActiveMediaIndex(index);
        setShowMediaModal(true);
        dispatch(setFileModalOpen(true));
    };

    const handleCloseMediaModal = () => {
        setShowMediaModal(false);
        dispatch(setFileModalOpen(false));
    };

    const renderFileGrid = (files: FileItem[]) => {
        if (filesLoading) {
            return (
                <div className="files-loading-state">
                    <p>Loading files...</p>
                </div>
            );
        }

        if (filesError) {
            return (
                <div className="files-error-state">
                    <p>Error loading files</p>
                </div>
            );
        }

        if (files.length === 0) {
            return (
                <div className="files-empty-state">
                    <p>No files found</p>
                </div>
            );
        }

        return (
            <div className="files-grid custom-scrollbar">
                {files.map((file: FileItem, index: number) => (
                    <div
                        key={file.id}
                        className="file-grid-item"
                        onClick={() => {
                            if (file.type === 'image' || file.type === 'video') {
                                handleMediaClick(file, index);
                            }
                        }}
                    >
                     
                        <div className="file-preview">
                            {file.type === 'image' ? (
                                <img
                                    src={`${ImageBaseUrl || ''}${file.fileUrl}`}
                                    alt={file.fileName}
                                    className="file-thumbnail image-thumbnail"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = '/images/user/placeholder.png';
                                    }}
                                />
                            ) : file.type === 'video' ? (
                                <div className="file-thumbnail video-thumbnail">
                                    <SvgIcon iconId="video" className="video-icon" />
                                </div>
                            ) : (
                                <div
                                    className="file-thumbnail file-thumbnail-generic"
                                    style={{
                                        backgroundColor: `${getFileColor(file.fileType, file.fileName)}15`,
                                        border: `1px solid ${getFileColor(file.fileType, file.fileName)}30`,
                                    }}
                                >
                                    <span className="file-icon">{getFileIcon(file.fileType, file.fileName)}</span>
                                </div>
                            )}
                        </div>
                        <div className="files-details">
                            <div className="file-info">
                                <h4 className="file-name" title={file.fileName}>
                                    {file.fileName.length > 15 ? `${file.fileName.substring(0, 12)}...` : file.fileName}
                                </h4>
                                <p className="file-date">{formatDate(file.createdAt)}</p>
                            </div>
                            <div className='download-icon-svg'> 
                                <SvgIcon iconId="download-icon" onClick={(e) => handleDownload(file, e)} className="download-icon" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    if (!selectedChat) {
        return (
            <div className="files-empty-state">
                <div className="empty-state-content">
                    <SvgIcon iconId="folder-open" className="empty-state-icon" />
                    <p>Select a chat to view files</p>
                </div>
            </div>
        );
    }

    const accordionSections = [
        {
            key: 'images',
            label: 'Images',
            icon: 'image',
            count: filesByType.images.length,
            files: filesByType.images,
        },
        {
            key: 'files',
            label: 'Files',
            icon: 'files',
            count: filesByType.files.length,
            files: filesByType.files,
        },
        {
            key: 'videos',
            label: 'Videos',
            icon: 'video-img',
            count: filesByType.videos.length,
            files: filesByType.videos,
        },
        {
            key: 'links',
            label: 'Links',
            icon: 'link',
            count: filesByType.links.length,
            files: filesByType.links,
        },
    ];

    return (
        <div className="files-accordion-container cusotm-scrollbar">
            {accordionSections.map((section) => (
                <div key={section.key} className="files-accordion-section">
                    <div
                        className={`files-accordion-header ${expandedSection === section.key ? 'expanded' : ''}`}
                        onClick={() => toggleSection(section.key)}
                    >
                        <div className="accordion-header-left">
                            <SvgIcon iconId={section.icon} className="section-icon" />
                            <span className="section-label">{section.label}</span>
                        </div>
                        <div className="accordion-header-right">
                            <span className="section-count">{section.count}</span>
                            <SvgIcon
                                iconId="chevron-down"
                                className={`chevron-icon ${expandedSection === section.key ? 'rotated' : ''}`}
                            />
                        </div>
                    </div>

                    {expandedSection === section.key && (
                        <div className={`files-accordion-content ${section.files.length===0? 'no-data-found': ''} custom-scrollbar`}>{renderFileGrid(section.files)}</div>
                    )}
                </div>
            ))}

            {/* Media Modal */}
            {showMediaModal && (
                <MediaGallery
                    media={galleryMedia}
                    initialIndex={activeMediaIndex}
                    onClose={handleCloseMediaModal}
                    onSlideChange={(index: number) => setActiveMediaIndex(index)}
                    className="image-modal-overlay fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
                />
            )}
        </div>
    );
};

export default Files;