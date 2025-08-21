// components/widgets/ConfirmationModal.tsx

import { Modal, ModalBody } from 'reactstrap'
import { SolidButton } from '../../../shared/button/SolidButton'
import SvgIcon from '../../../shared/icons/SvgIcon'

interface ConfirmationModalProps {
  isOpen: boolean
  toggle: () => void
  onConfirm: () => void
  isLoading?: boolean
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  iconId?: string
}

const ConfirmationModal = ({
  isOpen,
  toggle,
  onConfirm,
  isLoading = false,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Yes',
  cancelLabel = 'No',
  iconId = 'table-delete',
}: ConfirmationModalProps) => {
  return (
    <Modal centered isOpen={isOpen} toggle={toggle}>
      <ModalBody className="text-center custom-delete-modal">
        <ul className="decoration common-flex p-0">
          <li className="loader-gif">
            <span className="loader-1">
              <SvgIcon iconId={iconId} className="modal-common-svg-hw delete-icon" />
            </span>
          </li>
        </ul>
        <div className="margin-b-25">
          <h4>{title}</h4>
          <span className="sub-title margin-b-25">{description}</span>
        </div>
        <div className="common-flex gap-2">
          <SolidButton className="w-100 btn" color="light" onClick={toggle} disabled={isLoading} title={cancelLabel} />
          <SolidButton
            loading={isLoading}
            className="w-100 btn" 
            color="danger"
            onClick={onConfirm}
            disabled={isLoading}
            title={confirmLabel}
          />
        </div>
      </ModalBody>
    </Modal>
  )
}

export default ConfirmationModal
