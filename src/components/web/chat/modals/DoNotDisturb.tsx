import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mutations } from '../../../../api'
import { SolidButton } from '../../../../shared/button'
import { SimpleModal } from '../../../../shared/modal'

interface DoNotDisturbModalProps {
  isOpen: boolean
  toggle: () => void
  toggleModal: () => void
}

const DoNotDisturbModal = ({ isOpen, toggle, toggleModal }: DoNotDisturbModalProps) => {
  const { t } = useTranslation()
  const { mutate: doNotDisturb, isPending } = mutations.useDoNotDisturb()
  const [selectedDuration, setSelectedDuration] = useState<'1h' | '8h' | '1w' | 'forever'>('1h')

  const durationOptions = [
    { value: '1h', label: t('1 hour') },
    { value: '8h', label: t('8 hours') },
    { value: '1w', label: t('1 week') },
    { value: 'forever', label: t('Forever') },
  ]

  const handleDND = () => {
    doNotDisturb(
      {
        duration: selectedDuration,
        value: true,
      },
      {
        onSuccess: () => {
          toggleModal()
          toggle()
        },
      },
    )
  }

  return (
    <SimpleModal
      isOpen={isOpen}
      onClose={toggleModal}
      title={t('Do Not Disturb')}
      subtitle={t('Select how long you want to Do Not Disturb')}
      size="sm"
    >
      <div className="mute-options">
        {durationOptions.map((option) => (
          <div key={option.value} className="form-check mb-3">
            <input
              className="form-check-input"
              type="radio"
              name="dndDuration"
              id={option.value}
              value={option.value}
              checked={selectedDuration === option.value}
              onChange={(e) => setSelectedDuration(e.target.value as any)}
            />
            <label className="form-check-label" htmlFor={option.value}>
              {option.label}
            </label>
          </div>
        ))}
      </div>

      <div className="d-flex gap-2 mt-4">
        <SolidButton title={t('DND')} loading={isPending} color="primary" onClick={handleDND} className="flex-grow-1" />
        <SolidButton title={t('Cancel')} color="secondary" onClick={toggleModal} className="flex-grow-1" />
      </div>
    </SimpleModal>
  )
}

export default DoNotDisturbModal
