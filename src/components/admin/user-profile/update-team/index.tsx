import { ChangeEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Col, Container, Row } from 'reactstrap';
import { ImageBaseUrl } from '../../../../constants';
import CardWrapper from '../../../../shared/card/CardWrapper';
import SvgIcon from '../../../../shared/icons/SvgIcon';
import { Image } from '../../../../shared/image';
import { useAppSelector } from '../../../../store/hooks';
import { getInitials } from '../../../../utils';
import UpdateTeamForm from './UpdateTeam';

const UpdateTeam = () => {
  const { t } = useTranslation();
  const { team } = useAppSelector((store) => store.team);

  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfileImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Col xl="12">
      <CardWrapper
        heading={{
          title: t('team_profile'),
          subtitle: t('view_and_control_user_access_and_permissions'),
        }}
      >
        <Row>
          <Col lg="4">
            <div className="profile-bg">
              <div className="user-image">
                <div className="avatar position-relative mb-4">
                  <Image
                    src={previewImage || ImageBaseUrl + team?.avatar}
                    alt={t('team_avatar')}
                    className="img-fluid"
                    onError={() => setImageError(true)}
                    onLoad={() => setImageError(false)}
                  />
                  {imageError && (
                    <div className="profile-placeholder">
                      <span className="profile-placeholder-text">{getInitials(team?.name)}</span>
                    </div>
                  )}
                  <input id="team-avatar-upload" type="file" accept="image/*" hidden onChange={handleImageChange} />
                  <label htmlFor="team-avatar-upload" className="icon-wrapper cursor-pointer">
                    <SvgIcon iconId={!team?.avatar ? 'table-edit' : 'camera'} />
                  </label>
                </div>
              </div>
              <div className="profile-data">
                <Container>
                  <h5 className="profile-title">{team?.name}</h5>
                </Container>
              </div>
            </div>
          </Col>
          <Col lg="8">
            <UpdateTeamForm profileImageFile={profileImageFile} />
          </Col>
        </Row>
      </CardWrapper>
    </Col>
  );
};

export default UpdateTeam;