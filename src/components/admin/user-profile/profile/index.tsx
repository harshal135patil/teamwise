import { ChangeEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Col, Container, Row } from 'reactstrap'
import { ImageBaseUrl } from '../../../../constants'
import CardWrapper from '../../../../shared/card/CardWrapper'
import SvgIcon from '../../../../shared/icons/SvgIcon'
import { Image } from '../../../../shared/image'
import { useAppSelector } from '../../../../store/hooks'
import { getInitials } from '../../../../utils'
import { useImagePreview } from '../../../../utils/hooks'
import EditProfileForm from './EditProfile'

const Profile = () => {
  const { t } = useTranslation()
  const { user } = useAppSelector((store) => store.auth)

  const [profileImageFile, setProfileImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState(false)
  const { previewUrl: previewImage, handleFileSelect } = useImagePreview()

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setProfileImageFile(file)
    handleFileSelect(file)
  }

  return (
    <Col xl="12">
      <CardWrapper
        heading={{
          title: t('profile'),
          subtitle: t('view_and_control_user_access_and_permissions'),
        }}
      >
        <Row>
          <Col lg="4">
            <div className="profile-bg">
              <div className="user-image">
                <div className="avatar position-relative mb-4">
                  <Image
                    src={previewImage || ImageBaseUrl + user?.avatar}
                    alt={t('user_avatar')}
                    className="img-fluid"
                    onError={() => setImageError(true)}
                    onLoad={() => setImageError(false)}
                  />
                  {imageError && (
                    <div className="profile-placeholder">
                      <span className="profile-placeholder-text">{getInitials(user?.name)}</span>
                    </div>
                  )}
                  <input id="avatar-upload" type="file" accept="image/*" hidden onChange={handleImageChange} />
                  <label htmlFor="avatar-upload" className="icon-wrapper cursor-pointer">
                    <SvgIcon iconId={!user?.avatar ? 'table-edit' : 'camera'} />
                  </label>
                </div>
              </div>
              <div className="profile-data">
                <Container>
                  <h5 className="profile-title">{user?.name}</h5>
                  <p className="contact-details mb-0">
                    {user?.email && (
                      <>
                        <SvgIcon iconId="sms" /> <span>{user?.email}</span>
                      </>
                    )}
                  </p>
                  {(user?.country_code || user?.phone) && (
                    <p className="contact-details">
                      <SvgIcon iconId="call" />
                      <span>
                        +{user?.country_code} {user?.phone}
                      </span>
                    </p>
                  )}
                </Container>
              </div>
            </div>
          </Col>

          <Col lg="8">
            <EditProfileForm profileImageFile={profileImageFile} />
          </Col>
        </Row>
      </CardWrapper>
    </Col>
  )
}

export default Profile
